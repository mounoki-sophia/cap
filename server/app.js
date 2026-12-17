// L'application Express : sécurité, routes de l'API et fichiers du site.
const path = require('node:path');
const express = require('express');
const helmet = require('helmet');

const auth = require('./routes/auth');
const candidatures = require('./routes/candidatures');
const stats = require('./routes/stats');
const profil = require('./routes/profil');
const outils = require('./routes/outils');
const { erreur, ErreurApi } = require('./lib/erreurs');

const app = express();
app.set('trust proxy', 1); // derrière l'hébergeur (Render), pour la limite de tentatives

// En-têtes de sécurité, dont une politique qui n'autorise que nos propres scripts
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", 'https://fonts.googleapis.com', "'unsafe-inline'"],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      manifestSrc: ["'self'"],
      workerSrc: ["'self'"],
    },
  },
}));

app.use(express.json({ limit: '100kb' }));

// --- API ----------------------------------------------------------------------
app.get('/api/sante', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth.router);
app.use('/api/candidatures', auth.requireAuth, candidatures.router);
app.use('/api/me', auth.requireAuth, profil);
app.use('/api', auth.requireAuth, stats, outils);
app.use('/api', (req, res) => erreur(res, 404, 'ROUTE_INCONNUE'));

// --- Site -----------------------------------------------------------------------
const PUBLIC = path.join(__dirname, '..', 'public');

// Le service worker ne doit jamais être mis en cache par le navigateur
app.get('/sw.js', (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.sendFile(path.join(PUBLIC, 'sw.js'));
});

// Adresses propres : /connexion sert connexion.html
app.use(express.static(PUBLIC, { extensions: ['html'], maxAge: '1h' }));
app.use((req, res) => res.status(404).sendFile(path.join(PUBLIC, '404.html')));

// --- Erreurs --------------------------------------------------------------------
app.use((err, req, res, next) => {
  if (err instanceof ErreurApi) return erreur(res, err.status, err.code);
  if (err.type === 'entity.parse.failed') return erreur(res, 400, 'DONNEES_INVALIDES');
  if (err.type === 'entity.too.large') return erreur(res, 413, 'TROP_VOLUMINEUX');
  console.error(err);
  erreur(res, 500, 'ERREUR_SERVEUR');
});

module.exports = app;
