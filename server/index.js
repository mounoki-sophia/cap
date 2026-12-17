// Point d'entrée : charge la configuration, prépare la base, lance le serveur.
require('dotenv').config({ quiet: true });
process.env.TZ ||= 'Europe/Paris';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET manquant ou trop court (32 caractères minimum). Voir .env.example.');
  process.exit(1);
}

const db = require('./db');
const app = require('./app');
const { reinitialiserDemo } = require('./demo');

(async () => {
  await db.connecter();
  await reinitialiserDemo();
  console.log(process.env.DATABASE_URL ? 'Base PostgreSQL connectée.' : 'Base locale prête (dossier data/).');

  const port = process.env.PORT || 3000;
  const serveur = app.listen(port, () => console.log(`Cap est lancé sur http://localhost:${port}`));

  // Arrêt propre (Ctrl+C, redémarrage automatique, hébergeur) : on ferme la base
  // pour que toutes les données soient bien écrites sur le disque.
  let arret = false;
  const arreter = async (signal) => {
    if (arret) return;
    arret = true;
    console.log(`\nArrêt de Cap (${signal})…`);
    serveur.close();
    await db.fermer().catch(() => {});
    process.exit(0);
  };
  for (const s of ['SIGINT', 'SIGTERM', 'SIGBREAK', 'SIGHUP']) process.on(s, () => arreter(s));
})().catch((err) => {
  console.error('Démarrage impossible :', err.message);
  process.exit(1);
});
