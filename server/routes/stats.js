const express = require('express');
const db = require('../db');
const { aujourdhui, ajouterJours, lundi, maintenant } = require('../lib/dates');

const router = express.Router();
const NB_SEMAINES = 8;

// GET /api/stats : tout ce qu'affichent le tableau de bord et la page Statistiques
router.get('/stats', async (req, res) => {
  const uid = req.user.id;
  const rows = await db.all(
    `SELECT c.statut, c.source, c.date_envoi, c.date_reponse,
            EXISTS (SELECT 1 FROM evenements e WHERE e.candidature_id = c.id AND e.type = 'entretien') AS a_entretien
       FROM candidatures c WHERE c.user_id = $1`,
    [uid],
  );

  const par_statut = { envoyee: 0, entretien: 0, refus: 0, acceptee: 0 };
  for (const r of rows) par_statut[r.statut]++;
  const total = rows.length;
  const reponses = total - par_statut.envoyee;

  // Délai moyen entre l'envoi et la première réponse, en jours
  const delais = rows
    .filter((r) => r.date_reponse)
    .map((r) => (new Date(r.date_reponse + 'T12:00:00') - new Date(r.date_envoi + 'T12:00:00')) / 86400000)
    .filter((d) => d >= 0);
  const delai_moyen = delais.length ? Math.round(delais.reduce((a, b) => a + b, 0) / delais.length) : null;

  // Candidatures envoyées par semaine (les 8 dernières, de lundi à dimanche)
  const debut = lundi(aujourdhui());
  const par_semaine = [];
  for (let i = NB_SEMAINES - 1; i >= 0; i--) {
    const d = ajouterJours(debut, -7 * i);
    const f = ajouterJours(d, 7);
    par_semaine.push({ debut: d, total: rows.filter((r) => r.date_envoi >= d && r.date_envoi < f).length });
  }

  const entretiens = rows.filter((r) => r.statut === 'entretien' || r.statut === 'acceptee' || r.a_entretien).length;

  // Taux de réponse par source
  const sources = {};
  for (const r of rows) {
    const s = r.source || 'Non précisée';
    sources[s] ??= { source: s, total: 0, reponses: 0 };
    sources[s].total++;
    if (r.statut !== 'envoyee') sources[s].reponses++;
  }
  const par_source = Object.values(sources).sort((a, b) =>
    b.reponses / b.total - a.reponses / a.total || b.total - a.total);

  const aRelancer = await db.one(
    `SELECT COUNT(*)::int AS n FROM candidatures
      WHERE user_id = $1 AND statut = 'envoyee' AND date_relance IS NOT NULL AND date_relance <= $2`,
    [uid, aujourdhui()],
  );

  res.json({
    total,
    par_statut,
    a_relancer: aRelancer.n,
    taux_reponse: total ? Math.round((reponses / total) * 100) : 0,
    delai_moyen,
    entretiens_obtenus: entretiens,
    cette_semaine: par_semaine[par_semaine.length - 1].total,
    par_semaine,
    entonnoir: { envoyees: total, reponses, entretiens, acceptees: par_statut.acceptee },
    par_source,
  });
});

// GET /api/evenements/prochains : les 5 prochains entretiens, appels ou tests
router.get('/evenements/prochains', async (req, res) => {
  const rows = await db.all(
    `SELECT e.*, c.entreprise, c.poste
       FROM evenements e JOIN candidatures c ON c.id = e.candidature_id
      WHERE c.user_id = $1 AND e.date_heure >= $2
      ORDER BY e.date_heure LIMIT 5`,
    [req.user.id, maintenant().replace('T', ' ') + ':00'],
  );
  res.json(rows);
});

module.exports = router;
