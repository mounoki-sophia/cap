// Réinitialise le mot de passe d'un compte, sur la base locale ou en ligne (DATABASE_URL).
// Utilisation : npm run mot-de-passe -- ton@email.fr nouveaumotdepasse
require('dotenv').config({ quiet: true });
const bcrypt = require('bcryptjs');
const db = require('../server/db');

(async () => {
  const [email, mdp] = process.argv.slice(2);
  if (!email || !mdp) {
    console.log('Utilisation : npm run mot-de-passe -- ton@email.fr nouveaumotdepasse');
    process.exit(1);
  }
  // La base locale ne doit être ouverte que par un seul programme à la fois
  if (!process.env.DATABASE_URL) {
    const enMarche = await fetch(`http://localhost:${process.env.PORT || 3000}/api/sante`).then(() => true, () => false);
    if (enMarche) {
      console.log("Cap est en cours d'exécution : arrête-le d'abord (Ctrl+C), puis relance cette commande.");
      process.exit(1);
    }
  }
  if (mdp.length < 8) {
    console.log('Le mot de passe doit faire au moins 8 caractères.');
    process.exit(1);
  }
  const r = await db.query('UPDATE users SET mot_de_passe = $1 WHERE email = $2', [await bcrypt.hash(mdp, 10), email.trim().toLowerCase()]);
  if (r.count) console.log(`Mot de passe changé pour ${email}.`);
  else {
    const comptes = await db.all('SELECT email FROM users ORDER BY id');
    console.log(`Aucun compte avec l'adresse ${email}. Comptes existants : ${comptes.map((c) => c.email).join(', ') || 'aucun'}`);
  }
  await db.fermer();
})().catch((e) => { console.error(e.message); process.exit(1); });
