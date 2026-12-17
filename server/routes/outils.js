const express = require('express');
const db = require('../db');
const csv = require('../lib/csv');
const { extraire } = require('../lib/extraire');
const { lireDate } = require('../lib/dates');
const { erreur, ErreurApi } = require('../lib/erreurs');
const { creer, valider, STATUTS } = require('./candidatures');

const router = express.Router();

// GET /api/suggestions : pour proposer ce qui a déjà été saisi
router.get('/suggestions', async (req, res) => {
  const uid = req.user.id;
  // Le nom de colonne vient de la liste fixe ci-dessous, jamais de la requête
  const distinct = (col) => db.all(
    `SELECT ${col} AS v, COUNT(*) AS n FROM candidatures
      WHERE user_id = $1 AND ${col} IS NOT NULL GROUP BY ${col} ORDER BY n DESC, v LIMIT 50`,
    [uid],
  ).then((rows) => rows.map((r) => r.v));

  const [entreprises, villes, sources, rythmes] = await Promise.all(['entreprise', 'ville', 'source', 'rythme'].map(distinct));
  const contacts = await db.all(
    `SELECT DISTINCT ON (contact) contact, entreprise FROM candidatures
      WHERE user_id = $1 AND contact IS NOT NULL ORDER BY contact, modifie_le DESC LIMIT 50`,
    [uid],
  );
  res.json({ entreprises, villes, sources, rythmes, contacts });
});

// POST /api/extraire  { url } : lit l'offre et renvoie les champs trouvés
router.post('/extraire', async (req, res) => {
  const r = await extraire(req.body?.url);
  if (!r.entreprise && !r.poste) throw new ErreurApi('OFFRE_RIEN_TROUVE', 422);
  res.json(r);
});

// --- Import CSV -------------------------------------------------------------------

const normaliser = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '');

// Noms de colonnes acceptés (français ou anglais, avec ou sans accents)
const COLONNES = {
  entreprise: ['entreprise', 'societe', 'company', 'employeur', 'employer', 'organisation'],
  poste: ['poste', 'intitule', 'intitule_du_poste', 'titre', 'job', 'job_title', 'offre', 'position', 'title'],
  ville: ['ville', 'lieu', 'localisation', 'city', 'location'],
  lien: ['lien', 'url', 'lien_de_l_offre', 'link'],
  contact: ['contact', 'recruteur', 'recruteuse', 'recruiter'],
  source: ['source', 'site', 'canal'],
  statut: ['statut', 'etat', 'status'],
  date_envoi: ['date_envoi', 'date_d_envoi', 'date', 'date_de_candidature', 'envoyee_le', 'applied', 'date_applied'],
  date_relance: ['date_relance', 'date_de_relance', 'relance', 'follow_up'],
  rythme: ['rythme', 'schedule'],
  duree: ['duree', 'duree_du_contrat', 'duration'],
  salaire: ['salaire', 'remuneration', 'salary'],
  priorite: ['priorite', 'prioritaire', 'favori', 'priority'],
  notes: ['notes', 'note', 'commentaire', 'commentaires', 'remarques', 'comments'],
};

function lireStatut(v) {
  const s = normaliser(v || '');
  if (!s) return undefined;
  if (s.startsWith('entretien') || s.includes('interview')) return 'entretien';
  if (s.startsWith('refus') || s.includes('rejet') || s.includes('reject')) return 'refus';
  if (s.startsWith('accept') || s.includes('signe') || s.includes('offer')) return 'acceptee';
  return 'envoyee';
}

const MAX_LIGNES = 500;

// POST /api/import  (corps : le texte du fichier CSV)
router.post('/import', express.text({ type: ['text/csv', 'text/plain', 'application/vnd.ms-excel'], limit: '1mb' }), async (req, res) => {
  if (typeof req.body !== 'string' || !req.body.trim()) return erreur(res, 400, 'IMPORT_VIDE');

  const lignes = csv.lire(req.body);
  if (lignes.length < 2) return erreur(res, 400, 'IMPORT_TROP_COURT');
  if (lignes.length - 1 > MAX_LIGNES) return erreur(res, 400, 'IMPORT_TROP_LONG');

  // Associe chaque colonne du fichier à un champ de Cap
  const entetes = lignes[0].map(normaliser);
  const index = {};
  for (const [champ, noms] of Object.entries(COLONNES)) {
    const i = entetes.findIndex((h) => noms.includes(h));
    if (i !== -1) index[champ] = i;
  }
  if (index.entreprise === undefined || index.poste === undefined) return erreur(res, 400, 'IMPORT_COLONNES');

  let importees = 0;
  const erreurs = [];
  for (let n = 1; n < lignes.length; n++) {
    const brut = {};
    for (const [champ, i] of Object.entries(index)) brut[champ] = (lignes[n][i] ?? '').trim();

    const statut = lireStatut(brut.statut);
    if (statut) brut.statut = statut; else delete brut.statut;

    for (const d of ['date_envoi', 'date_relance']) {
      if (!(d in brut)) continue;
      const date = lireDate(brut[d]);
      if (brut[d] && !date) erreurs.push({ ligne: n + 1, code: 'DATE_INVALIDE', valeur: brut[d] });
      if (date) brut[d] = date; else delete brut[d];
    }
    if ('priorite' in brut) brut.priorite = ['oui', 'x', '1', 'true', 'yes', '★', '*'].includes(brut.priorite.toLowerCase());

    try {
      const data = valider(brut, true);
      await creer(req.user, data);
      importees++;
    } catch (e) {
      if (!(e instanceof ErreurApi)) throw e;
      // Un lien mal formé n'empêche pas l'import du reste de la ligne
      if (e.code === 'LIEN_INVALIDE') {
        delete brut.lien;
        await creer(req.user, valider(brut, true));
        importees++;
      } else {
        erreurs.push({ ligne: n + 1, code: e.code });
      }
    }
  }
  res.json({ importees, ignorees: lignes.length - 1 - importees, erreurs: erreurs.slice(0, 20) });
});

// GET /api/export.csv : toutes les candidatures, pour Excel
router.get('/export.csv', async (req, res) => {
  const rows = await db.all('SELECT * FROM candidatures WHERE user_id = $1 ORDER BY date_envoi DESC, id DESC', [req.user.id]);
  const en = req.query.lang === 'en';
  const entetes = en
    ? ['Company', 'Position', 'City', 'Status', 'Priority', 'Source', 'Schedule', 'Duration', 'Salary', 'Contact', 'Date applied', 'Follow-up date', 'Link', 'Notes']
    : ['Entreprise', 'Poste', 'Ville', 'Statut', 'Prioritaire', 'Source', 'Rythme', 'Durée', 'Salaire', 'Contact', "Date d'envoi", 'Date de relance', 'Lien', 'Notes'];
  const statutEn = { envoyee: 'Sent', entretien: 'Interview', refus: 'Rejected', acceptee: 'Accepted' };
  const data = rows.map((c) => [c.entreprise, c.poste, c.ville, en ? statutEn[c.statut] : STATUTS[c.statut],
    c.priorite ? (en ? 'yes' : 'oui') : '', c.source, c.rythme, c.duree, c.salaire, c.contact,
    c.date_envoi, c.date_relance, c.lien, c.notes]);
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="cap-${en ? 'applications' : 'candidatures'}.csv"`);
  res.send(csv.ecrire(entetes, data));
});

module.exports = router;
