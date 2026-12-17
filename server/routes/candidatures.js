const express = require('express');
const db = require('../db');
const { aujourdhui, ajouterJours, estDate, estDateHeure, dateHeureCourte } = require('../lib/dates');
const { erreur, ErreurApi } = require('../lib/erreurs');

const router = express.Router();

const STATUTS = { envoyee: 'Envoyée', entretien: 'Entretien', refus: 'Refus', acceptee: 'Acceptée' };
const TYPES_EVENEMENT = { entretien: 'Entretien', appel: 'Appel', test_technique: 'Test technique' };
const TEXTES = ['entreprise', 'poste', 'ville', 'lien', 'contact', 'source', 'rythme', 'duree', 'salaire', 'notes'];
const CHAMPS = [...TEXTES, 'priorite', 'statut', 'date_envoi', 'date_relance'];
const LONGUEUR_MAX = { notes: 5000, lien: 2000 };

const vide = (v) => (v === undefined || v === null || String(v).trim() === '' ? null : String(v).trim());

// « www.airbus.com/carrieres » → « https://www.airbus.com/carrieres »
function normaliserLien(v) {
  const t = vide(v)?.replace(/\s+/g, '');
  if (!t) return null;
  if (/^https?:\/\//i.test(t)) return t;
  if (/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[^/:]+\.[a-z]{2,}(:\d+)?(\/|$)/i.test(t)) return t; // autre protocole : refusé ensuite
  return 'https://' + t.replace(/^\/+/, '');
}
const lienValide = (l) => /^https?:\/\/[^\s/.]+(\.[^\s/.]+)+/i.test(l);

// Vérifie et nettoie les données envoyées. Lève une ErreurApi si quelque chose ne va pas.
function valider(body, creation) {
  const data = {};
  for (const champ of CHAMPS) {
    if (!(champ in body)) continue;
    const v = body[champ];
    if (TEXTES.includes(champ)) {
      data[champ] = champ === 'lien' ? normaliserLien(v) : vide(v);
      if (data[champ] && data[champ].length > (LONGUEUR_MAX[champ] || 200)) throw new ErreurApi('CHAMP_TROP_LONG');
    } else if (champ === 'priorite') {
      data.priorite = v === true || v === 'true' || v === 1 || v === '1';
    } else if (champ === 'statut') {
      if (!STATUTS[v]) throw new ErreurApi('STATUT_INVALIDE');
      data.statut = v;
    } else {
      data[champ] = vide(v);
      if (data[champ] && !estDate(data[champ])) throw new ErreurApi('DATE_INVALIDE');
    }
  }
  if ((creation || 'entreprise' in data) && !data.entreprise) throw new ErreurApi('ENTREPRISE_OBLIGATOIRE');
  if ((creation || 'poste' in data) && !data.poste) throw new ErreurApi('POSTE_OBLIGATOIRE');
  if ('date_envoi' in data && !data.date_envoi) throw new ErreurApi('DATE_ENVOI_OBLIGATOIRE');
  if (data.lien && !lienValide(data.lien)) throw new ErreurApi('LIEN_INVALIDE');
  return data;
}

async function trouver(id, userId) {
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) return null;
  return db.one('SELECT * FROM candidatures WHERE id = $1 AND user_id = $2', [n, userId]);
}

// Ajoute une ligne à l'historique. « donnees » permet au site de l'afficher dans chaque langue.
function journal(candidatureId, type, titre, detail, donnees) {
  return db.query(
    'INSERT INTO historique (candidature_id, type, titre, detail, donnees) VALUES ($1, $2, $3, $4, $5)',
    [candidatureId, type, titre, detail, donnees ? JSON.stringify(donnees) : null],
  );
}

// Crée une candidature (utilisé aussi par l'import CSV)
async function creer(user, data) {
  const dateEnvoi = data.date_envoi || aujourdhui();
  const statut = data.statut || 'envoyee';
  const c = await db.one(
    `INSERT INTO candidatures
       (user_id, entreprise, poste, ville, lien, contact, source, rythme, duree, salaire, priorite,
        statut, date_envoi, date_relance, date_reponse, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING *`,
    [
      user.id, data.entreprise, data.poste, data.ville ?? null, data.lien ?? null, data.contact ?? null,
      data.source ?? null, data.rythme ?? null, data.duree ?? null, data.salaire ?? null, data.priorite ?? false,
      statut, dateEnvoi,
      // Relance proposée automatiquement, selon le délai choisi dans le profil
      data.date_relance ?? (statut === 'envoyee' ? ajouterJours(dateEnvoi, user.delai_relance) : null),
      statut === 'envoyee' ? null : aujourdhui(),
      data.notes ?? null,
    ],
  );
  await journal(c.id, 'creation', 'Candidature ajoutée', c.source ? `Via ${c.source}` : null, { source: c.source });
  return c;
}

// ---------------------------------------------------------------------------
// Attention à l'ordre : les routes fixes (/relances) avant les routes /:id.

// GET /api/candidatures?statut=&q=&source=&priorite=1
router.get('/', async (req, res) => {
  const where = ['user_id = $1'];
  const params = [req.user.id];
  const { statut, q, source, priorite } = req.query;

  if (statut) {
    if (!STATUTS[statut]) return erreur(res, 400, 'STATUT_INVALIDE');
    params.push(statut);
    where.push(`statut = $${params.length}`);
  }
  if (source) {
    params.push(String(source));
    where.push(`source = $${params.length}`);
  }
  if (priorite === '1') where.push('priorite = true');
  if (q) {
    // Les caractères spéciaux de LIKE (% et _) sont recherchés tels quels
    params.push(`%${String(q).replace(/[\\%_]/g, (m) => '\\' + m)}%`);
    const n = params.length;
    where.push(`(entreprise ILIKE $${n} OR poste ILIKE $${n} OR ville ILIKE $${n} OR contact ILIKE $${n})`);
  }

  res.json(await db.all(
    `SELECT * FROM candidatures WHERE ${where.join(' AND ')} ORDER BY date_envoi DESC, id DESC`,
    params,
  ));
});

// GET /api/candidatures/relances : statut « envoyée » et date de relance atteinte
router.get('/relances', async (req, res) => {
  res.json(await db.all(
    `SELECT * FROM candidatures
      WHERE user_id = $1 AND statut = 'envoyee' AND date_relance IS NOT NULL AND date_relance <= $2
      ORDER BY date_relance, id`,
    [req.user.id, aujourdhui()],
  ));
});

// GET /api/candidatures/:id : détail, événements et historique
router.get('/:id', async (req, res) => {
  const c = await trouver(req.params.id, req.user.id);
  if (!c) return erreur(res, 404, 'CANDIDATURE_INTROUVABLE');
  c.evenements = await db.all('SELECT * FROM evenements WHERE candidature_id = $1 ORDER BY date_heure, id', [c.id]);
  c.historique = await db.all('SELECT * FROM historique WHERE candidature_id = $1 ORDER BY cree_le DESC, id DESC', [c.id]);
  res.json(c);
});

// POST /api/candidatures
router.post('/', async (req, res) => {
  res.status(201).json(await creer(req.user, valider(req.body, true)));
});

// PUT /api/candidatures/:id : ne modifie que les champs envoyés
router.put('/:id', async (req, res) => {
  const avant = await trouver(req.params.id, req.user.id);
  if (!avant) return erreur(res, 404, 'CANDIDATURE_INTROUVABLE');

  const data = valider(req.body, false);
  if (!Object.keys(data).length) return erreur(res, 400, 'AUCUN_CHAMP');

  // Première réponse de l'entreprise : on note la date (sert au délai moyen)
  if (data.statut && data.statut !== 'envoyee' && !avant.date_reponse) data.date_reponse = aujourdhui();

  const champs = Object.keys(data);
  const sets = champs.map((c, i) => `${c} = $${i + 1}`).join(', ');
  const apres = await db.one(
    `UPDATE candidatures SET ${sets}, modifie_le = now()
      WHERE id = $${champs.length + 1} AND user_id = $${champs.length + 2} RETURNING *`,
    [...champs.map((c) => data[c]), avant.id, req.user.id],
  );

  if (data.statut && data.statut !== avant.statut) {
    await journal(avant.id, 'statut', 'Statut changé', `${STATUTS[avant.statut]} → ${STATUTS[data.statut]}`,
      { de: avant.statut, vers: data.statut });
  }
  res.json(apres);
});

// DELETE /api/candidatures/:id (événements et historique supprimés en cascade)
router.delete('/:id', async (req, res) => {
  const c = await trouver(req.params.id, req.user.id);
  if (!c) return erreur(res, 404, 'CANDIDATURE_INTROUVABLE');
  await db.query('DELETE FROM candidatures WHERE id = $1', [c.id]);
  res.status(204).end();
});

// POST /api/candidatures/:id/relance : « J'ai relancé », la prochaine relance est repoussée
router.post('/:id/relance', async (req, res) => {
  const c = await trouver(req.params.id, req.user.id);
  if (!c) return erreur(res, 404, 'CANDIDATURE_INTROUVABLE');
  const maj = await db.one(
    'UPDATE candidatures SET date_relance = $1, modifie_le = now() WHERE id = $2 RETURNING *',
    [ajouterJours(aujourdhui(), req.user.delai_relance), c.id],
  );
  await journal(c.id, 'relance', 'Relance envoyée', c.contact ? `À ${c.contact}` : null, { contact: c.contact });
  res.json(maj);
});

// POST /api/candidatures/:id/evenements  { type, date_heure, lieu, notes }
router.post('/:id/evenements', async (req, res) => {
  const c = await trouver(req.params.id, req.user.id);
  if (!c) return erreur(res, 404, 'CANDIDATURE_INTROUVABLE');

  const { type, date_heure: dateHeure } = req.body;
  if (!TYPES_EVENEMENT[type]) return erreur(res, 400, 'TYPE_EVENEMENT_INVALIDE');
  if (!estDateHeure(dateHeure)) return erreur(res, 400, 'DATE_HEURE_INVALIDE');
  const lieu = vide(req.body.lieu)?.slice(0, 200) ?? null;
  const notes = vide(req.body.notes)?.slice(0, 1000) ?? null;

  const ev = await db.one(
    'INSERT INTO evenements (candidature_id, type, date_heure, lieu, notes) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [c.id, type, `${dateHeure.replace('T', ' ')}:00`, lieu, notes],
  );
  await journal(c.id, 'evenement', `${TYPES_EVENEMENT[type]} planifié`,
    dateHeureCourte(dateHeure) + (lieu ? ` · ${lieu}` : ''), { type, date_heure: dateHeure, lieu });

  // Un entretien obtenu fait passer la candidature au statut « entretien »
  if (type === 'entretien' && c.statut === 'envoyee') {
    await db.query(
      `UPDATE candidatures SET statut = 'entretien', date_reponse = COALESCE(date_reponse, $1), modifie_le = now()
        WHERE id = $2`,
      [aujourdhui(), c.id],
    );
    await journal(c.id, 'statut', 'Statut changé', 'Envoyée → Entretien', { de: 'envoyee', vers: 'entretien' });
  }
  res.status(201).json(ev);
});

// DELETE /api/candidatures/:id/evenements/:evId
router.delete('/:id/evenements/:evId', async (req, res) => {
  const c = await trouver(req.params.id, req.user.id);
  if (!c) return erreur(res, 404, 'CANDIDATURE_INTROUVABLE');
  const evId = Number(req.params.evId);
  const r = Number.isInteger(evId)
    ? await db.query('DELETE FROM evenements WHERE id = $1 AND candidature_id = $2', [evId, c.id])
    : { count: 0 };
  if (!r.count) return erreur(res, 404, 'EVENEMENT_INTROUVABLE');
  res.status(204).end();
});

module.exports = { router, creer, valider, journal, STATUTS };
