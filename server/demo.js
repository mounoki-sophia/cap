// Compte de démonstration : demo@cap.fr / demo1234
// Ses données sont recréées à chaque « Voir la démo », avec des dates relatives
// à aujourd'hui : il y a donc toujours des relances et des entretiens à venir.

const bcrypt = require('bcryptjs');
const db = require('./db');
const { aujourdhui, ajouterJours } = require('./lib/dates');

const DEMO_EMAIL = 'demo@cap.fr';
const DEMO_MDP = 'demo1234';

// [entreprise, poste, ville, source, rythme, duree, salaire, priorite, statut, envoi (jours), relance (jours), reponse (jours), contact, notes]
const CANDIDATURES = [
  ['Leroy Merlin', 'Développeur JavaScript', 'Lille', 'Indeed', '2 jours / 3 jours', '2 ans', null, false, 'envoyee', -3, 4, null, 'Marc Dubois', null],
  ['OVHcloud', 'Développeur Node.js', 'Roubaix', 'Welcome to the Jungle', '3 semaines / 1 semaine', '2 ans', '1 300 € brut / mois', true, 'envoyee', -7, 0, null, 'Julien Roux', null],
  ['Decathlon', 'Développeur full-stack', 'Lille', 'Site carrière', '1 semaine / 1 semaine', '1 an', null, false, 'envoyee', -12, -2, null, null, 'Candidature via le site carrière.'],
  ['BlaBlaCar', 'Développeur back-end', 'Paris', 'LinkedIn', '3 semaines / 1 semaine', '2 ans', null, true, 'entretien', -15, null, -6, null, 'Test technique à préparer : algorithmes et SQL.'],
  ['Capgemini', 'Développeur web', 'Paris', 'LinkedIn', '3 semaines / 1 semaine', '2 ans', '1 250 € brut / mois', true, 'entretien', -20, null, -10, 'Julie Martin, RH', "Premier contact très positif.\nPréparer : projet React, questions sur l'équipe et les outils."],
  ['Doctolib', 'Développeur front React', 'Paris', 'Welcome to the Jungle', '2 jours / 3 jours', '2 ans', null, false, 'refus', -30, null, -18, null, 'Réponse négative : profil encore trop junior. Retenter dans 6 mois.'],
  ['Orange', 'Développeur web', 'Rennes', 'Salon étudiant', '1 semaine / 1 semaine', '2 ans', '1 200 € brut / mois', true, 'acceptee', -40, null, -32, 'Sophie Lefèvre', 'Contrat à signer !'],
];

const LIBELLES = { envoyee: 'Envoyée', entretien: 'Entretien', refus: 'Refus', acceptee: 'Acceptée' };

async function compteDemo() {
  let user = await db.one('SELECT * FROM users WHERE email = $1', [DEMO_EMAIL]);
  if (!user) {
    user = await db.one(
      `INSERT INTO users (nom, email, mot_de_passe, ecole, formation)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      ['Camille Martin', DEMO_EMAIL, bcrypt.hashSync(DEMO_MDP, 10), 'IUT de Lille', 'BUT Informatique, 2e année'],
    );
  }
  return user;
}

// Efface et recrée toutes les candidatures du compte de démo
async function reinitialiserDemo() {
  const user = await compteDemo();
  const today = aujourdhui();
  const j = (n) => ajouterJours(today, n);

  await db.query('DELETE FROM candidatures WHERE user_id = $1', [user.id]);
  await db.query(
    "UPDATE users SET nom = 'Camille Martin', delai_relance = 7, theme = 'clair' WHERE id = $1",
    [user.id],
  );

  const ids = {};
  for (const c of CANDIDATURES) {
    const [entreprise, poste, ville, source, rythme, duree, salaire, priorite, statut, envoi, relance, reponse, contact, notes] = c;
    const row = await db.one(
      `INSERT INTO candidatures
        (user_id, entreprise, poste, ville, lien, contact, source, rythme, duree, salaire, priorite,
         statut, date_envoi, date_relance, date_reponse, notes, cree_le)
       VALUES ($1,$2,$3,$4,NULL,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING id`,
      [user.id, entreprise, poste, ville, contact, source, rythme, duree, salaire, priorite, statut,
        j(envoi), relance === null ? null : j(relance), reponse === null ? null : j(reponse), notes, j(envoi) + 'T10:00:00'],
    );
    ids[entreprise] = row.id;

    await historique(row.id, 'creation', 'Candidature ajoutée', `Via ${source}`, j(envoi) + 'T10:00:00', { source });
    if (reponse !== null) {
      await historique(row.id, 'statut', 'Statut changé', `Envoyée → ${LIBELLES[statut]}`, j(reponse) + 'T15:00:00',
        { de: 'envoyee', vers: statut });
    }
  }

  // Quelques événements pour remplir « Prochains entretiens »
  const ev = async (entreprise, type, jours, heure, lieu, notes) => {
    await db.query(
      'INSERT INTO evenements (candidature_id, type, date_heure, lieu, notes) VALUES ($1,$2,$3,$4,$5)',
      [ids[entreprise], type, `${j(jours)} ${heure}:00`, lieu, notes],
    );
  };
  await ev('Capgemini', 'appel', -10, '10:00', 'Téléphone', 'Pré-qualification RH');
  await ev('Capgemini', 'entretien', 2, '14:30', 'Paris, La Défense', 'Entretien avec le manager technique');
  await ev('BlaBlaCar', 'test_technique', 5, '09:00', 'En ligne', 'Algorithmes et SQL, 1 h 30');
  await historique(ids.Capgemini, 'relance', 'Relance envoyée', 'À Julie Martin, RH', j(-13) + 'T09:30:00', { contact: 'Julie Martin, RH' });
  await historique(ids.Capgemini, 'evenement', 'Appel planifié', 'Téléphone', j(-11) + 'T18:00:00',
    { type: 'appel', date_heure: `${j(-10)}T10:00`, lieu: 'Téléphone' });
  await historique(ids.Capgemini, 'evenement', 'Entretien planifié', 'Paris, La Défense', j(-1) + 'T11:00:00',
    { type: 'entretien', date_heure: `${j(2)}T14:30`, lieu: 'Paris, La Défense' });

  return user;
}

function historique(candidatureId, type, titre, detail, date, donnees) {
  return db.query(
    'INSERT INTO historique (candidature_id, type, titre, detail, cree_le, donnees) VALUES ($1,$2,$3,$4,$5,$6)',
    [candidatureId, type, titre, detail, date, JSON.stringify(donnees)],
  );
}

module.exports = { reinitialiserDemo, DEMO_EMAIL, DEMO_MDP };
