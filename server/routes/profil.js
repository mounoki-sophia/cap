const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { profilPublic } = require('./auth');
const { DEMO_EMAIL } = require('../demo');
const { erreur } = require('../lib/erreurs');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const vide = (v) => (v === undefined || v === null || String(v).trim() === '' ? null : String(v).trim());

// GET /api/me
router.get('/', (req, res) => res.json(profilPublic(req.user)));

// PUT /api/me  { nom, email, ecole, formation, delai_relance, theme }
router.put('/', async (req, res) => {
  const b = req.body;
  const u = { ...req.user };

  if ('nom' in b) {
    if (!vide(b.nom)) return erreur(res, 400, 'NOM_OBLIGATOIRE');
    u.nom = vide(b.nom).slice(0, 100);
  }
  if ('email' in b) {
    const email = String(b.email || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return erreur(res, 400, 'EMAIL_INVALIDE');
    if (req.user.email === DEMO_EMAIL && email !== DEMO_EMAIL) {
      return erreur(res, 400, 'DEMO_PROTEGEE');
    }
    const pris = await db.one('SELECT id FROM users WHERE email = $1 AND id <> $2', [email, u.id]);
    if (pris) return erreur(res, 409, 'EMAIL_DEJA_UTILISE');
    u.email = email;
  }
  if ('ecole' in b) u.ecole = vide(b.ecole)?.slice(0, 150) ?? null;
  if ('formation' in b) u.formation = vide(b.formation)?.slice(0, 150) ?? null;
  if ('delai_relance' in b) {
    const n = Number(b.delai_relance);
    if (!Number.isInteger(n) || n < 1 || n > 60) return erreur(res, 400, 'DELAI_INVALIDE');
    u.delai_relance = n;
  }
  if ('theme' in b) {
    if (!['clair', 'sombre'].includes(b.theme)) return erreur(res, 400, 'THEME_INVALIDE');
    u.theme = b.theme;
  }

  const maj = await db.one(
    `UPDATE users SET nom = $1, email = $2, ecole = $3, formation = $4, delai_relance = $5, theme = $6
      WHERE id = $7 RETURNING *`,
    [u.nom, u.email, u.ecole, u.formation, u.delai_relance, u.theme, u.id],
  );
  res.json(profilPublic(maj));
});

// PUT /api/me/mot-de-passe  { actuel, nouveau }
router.put('/mot-de-passe', async (req, res) => {
  const { actuel, nouveau } = req.body;
  if (req.user.email === DEMO_EMAIL) return erreur(res, 400, 'DEMO_PROTEGEE');
  if (!(await bcrypt.compare(String(actuel || ''), req.user.mot_de_passe))) {
    return erreur(res, 400, 'MDP_ACTUEL_INCORRECT');
  }
  if (String(nouveau || '').length < 8) return erreur(res, 400, 'MDP_TROP_COURT');
  await db.query('UPDATE users SET mot_de_passe = $1 WHERE id = $2', [await bcrypt.hash(nouveau, 10), req.user.id]);
  res.json({ ok: true });
});

// DELETE /api/me  { mot_de_passe } : supprime le compte et toutes ses données
router.delete('/', async (req, res) => {
  if (req.user.email === DEMO_EMAIL) return erreur(res, 400, 'DEMO_PROTEGEE');
  if (!(await bcrypt.compare(String(req.body?.mot_de_passe || ''), req.user.mot_de_passe))) {
    return erreur(res, 400, 'MDP_INCORRECT');
  }
  await db.query('DELETE FROM users WHERE id = $1', [req.user.id]);
  res.status(204).end();
});

module.exports = router;
