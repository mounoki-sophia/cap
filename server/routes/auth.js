const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const db = require('../db');
const { reinitialiserDemo } = require('../demo');
const { erreur, MESSAGES } = require('../lib/erreurs');

const router = express.Router();

// Limite les tentatives (protection contre les essais de mots de passe en boucle)
router.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { code: 'TROP_DE_TENTATIVES', erreur: MESSAGES.TROP_DE_TENTATIVES },
}));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const normaliserEmail = (v) => String(v || '').trim().toLowerCase();

function creerJeton(user) {
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function profilPublic(u) {
  return {
    id: u.id, nom: u.nom, email: u.email, ecole: u.ecole, formation: u.formation,
    delai_relance: u.delai_relance, theme: u.theme, cree_le: u.cree_le,
  };
}

// POST /api/auth/register  { nom, email, mot_de_passe }
router.post('/register', async (req, res) => {
  const nom = String(req.body.nom || '').trim();
  const email = normaliserEmail(req.body.email);
  const mdp = String(req.body.mot_de_passe || '');

  if (!nom || !email || !mdp) return erreur(res, 400, 'CHAMPS_OBLIGATOIRES');
  if (!EMAIL_RE.test(email)) return erreur(res, 400, 'EMAIL_INVALIDE');
  if (mdp.length < 8) return erreur(res, 400, 'MDP_TROP_COURT');
  if (await db.one('SELECT id FROM users WHERE email = $1', [email])) return erreur(res, 409, 'EMAIL_DEJA_UTILISE');

  const user = await db.one(
    'INSERT INTO users (nom, email, mot_de_passe) VALUES ($1, $2, $3) RETURNING *',
    [nom.slice(0, 100), email, await bcrypt.hash(mdp, 10)],
  );
  res.status(201).json({ token: creerJeton(user), user: profilPublic(user) });
});

// POST /api/auth/login  { email, mot_de_passe }
// Les messages distinguent « compte inconnu » et « mauvais mot de passe » : c'est plus clair,
// et l'inscription indique déjà si une adresse est utilisée, donc rien de plus n'est révélé.
router.post('/login', async (req, res) => {
  const email = normaliserEmail(req.body.email);
  const mdp = String(req.body.mot_de_passe || '');
  if (!email || !mdp) return erreur(res, 400, 'CHAMPS_OBLIGATOIRES');

  const user = await db.one('SELECT * FROM users WHERE email = $1', [email]);
  if (!user) return erreur(res, 401, 'COMPTE_INTROUVABLE');
  if (!(await bcrypt.compare(mdp, user.mot_de_passe))) return erreur(res, 401, 'MDP_INCORRECT');

  res.json({ token: creerJeton(user), user: profilPublic(user) });
});

// POST /api/auth/demo : ouvre le compte de démonstration avec des données neuves
router.post('/demo', async (req, res) => {
  const user = await reinitialiserDemo();
  res.json({ token: creerJeton(user), user: profilPublic(user) });
});

// Middleware : vérifie le jeton « Authorization: Bearer … »
async function requireAuth(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return erreur(res, 401, 'CONNEXION_REQUISE');

  let id;
  try {
    ({ id } = jwt.verify(token, process.env.JWT_SECRET));
  } catch {
    return erreur(res, 401, 'SESSION_EXPIREE');
  }
  const user = await db.one('SELECT * FROM users WHERE id = $1', [id]);
  if (!user) return erreur(res, 401, 'SESSION_EXPIREE');
  req.user = user;
  next();
}

module.exports = { router, requireAuth, profilPublic };
