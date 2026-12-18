# Cap · Suivi d'alternance

**Une application web pour suivre sa recherche d'alternance.**

Cap suit chaque candidature, rappelle quand relancer et montre ce qui fonctionne. C'est une application web installable (PWA), conçue et développée par **Sophia Mounoki** pour sa propre recherche d'alternance, et qu'elle utilise au quotidien.

> « J'ai créé l'outil avec lequel je vous ai postulé. »

🔗 **Démo en ligne : [cap-ahfd.onrender.com](https://cap-ahfd.onrender.com)** (bouton « Voir la démo », aucun compte nécessaire ; hébergement gratuit, le premier chargement peut prendre une minute)

![Tableau de bord](docs/tableau-de-bord.png)

| Kanban | Fiche candidature |
|---|---|
| ![Vue Kanban](docs/kanban.png) | ![Fiche](docs/fiche.png) |

| Mode sombre | Sur mobile |
|---|---|
| ![Mode sombre](docs/mode-sombre.png) | ![Mobile](docs/mobile.png) |

---

## Fonctionnalités

- **Candidatures** : entreprise, poste, ville, source, rythme, durée, salaire, contact, lien, notes, et priorité ★.
- **Préremplissage depuis le lien d'une offre** : Cap lit l'annonce (format standard *JobPosting* de schema.org) et remplit l'entreprise, le poste, la ville et la source, ainsi que le salaire, la durée et le rythme quand l'annonce les donne. Si la page est bloquée ou l'offre expirée, Cap lit les informations directement dans le lien (Welcome to the Jungle, LinkedIn). Il signale aussi les offres expirées.
- **Suggestions** des contacts, entreprises et villes déjà saisis.
- **Quatre statuts** (envoyée, entretien, refus, acceptée), à changer depuis la liste, la fiche ou par **glisser-déposer dans le Kanban**.
- **Relances automatiques** : une date est proposée après chaque envoi (7 jours par défaut, réglable), et le tableau de bord liste les relances du jour.
- **Entretiens, appels et tests techniques** planifiés sur chaque fiche.
- **Historique automatique** de chaque candidature : envoi, changements de statut, relances, entretiens.
- **Statistiques** : taux de réponse, délai moyen de réponse, candidatures par semaine, entonnoir et taux de réponse par source.
- **Import et export CSV**, compatibles Excel et Google Sheets (séparateur `;`, accents conservés).
- **Écran de bienvenue** qui guide au premier passage.
- **Français et anglais** : bouton FR / EN sur toutes les pages. Les dates, les messages d'erreur, l'historique et l'export CSV suivent la langue choisie.
- **Mode sombre**, interface responsive, **installable** sur téléphone et ordinateur.
- **Compte de démo** recréé à chaque visite, pour tester sans s'inscrire.

## Stack technique

| Partie | Choix |
|---|---|
| Serveur | Node.js 20+ et Express 5 |
| Base de données | PostgreSQL. En local : [PGlite](https://pglite.dev), un PostgreSQL complet intégré à Node, sans rien à installer |
| Authentification | Jetons JWT valables 7 jours, mots de passe hachés avec bcrypt |
| Sécurité | Helmet (politique de sécurité du contenu stricte), limite de tentatives de connexion, isolation des données par utilisateur, protection contre les requêtes vers le réseau interne lors de la lecture des offres |
| Front | HTML, CSS et JavaScript sans framework ni étape de compilation |
| Application installable | Manifeste web et service worker (cache réseau d'abord, l'API n'est jamais mise en cache) |
| Tests | `node:test` : 26 scénarios (API, connexion après redémarrage, lecture des offres sur des pages modèles), en local et sur un vrai PostgreSQL |


## Lancer le projet en local

Il faut **Node.js 20 ou plus récent**.

```bash
npm install
cp .env.example .env        # sous Windows : copy .env.example .env
npm run dev
```

L'application s'ouvre sur **http://localhost:3000**.

- Pas besoin d'installer PostgreSQL : en local, Cap utilise PGlite et range les données dans le dossier `data/`.
- Compte de démo : bouton « Voir la démo », ou `demo@cap.fr` / `demo1234`.
- Définir une valeur longue et aléatoire pour `JWT_SECRET` dans `.env`.

### Tests

```bash
npm test
```

Les 26 tests utilisent une base en mémoire ou temporaire, jamais les données réelles.

## Mise en ligne

La démo est hébergée sur **Render**, avec une base **PostgreSQL** hébergée à part. Le fichier `render.yaml` décrit le service : le secret `JWT_SECRET` est généré automatiquement et l'adresse de la base est fournie par la variable d'environnement `DATABASE_URL`. Chaque `git push` sur `main` redéploie le site.

Cap s'installe comme une application sur ordinateur, Android et iPhone, et propose les raccourcis « Nouvelle candidature » et « Mes candidatures ».

---

## Structure du projet

```
cap/
├── server/
│   ├── index.js              démarrage : configuration, base, serveur
│   ├── app.js                Express : sécurité, routes, fichiers du site
│   ├── db.js                 PostgreSQL en ligne, PGlite en local (même SQL)
│   ├── schema.sql            tables : users, candidatures, evenements, historique
│   ├── demo.js               compte et données de démonstration
│   ├── lib/
│   │   ├── erreurs.js        codes et messages d'erreur de l'API
│   │   ├── dates.js          dates en heure locale (refuse le 31 février…)
│   │   ├── csv.js            lecture et écriture CSV (Excel)
│   │   └── extraire.js       lecture d'une offre d'emploi depuis son lien (et depuis le lien seul)
│   └── routes/
│       ├── auth.js           inscription, connexion, démo, vérification du jeton
│       ├── candidatures.js   CRUD, relances, entretiens, historique
│       ├── stats.js          statistiques, prochains entretiens
│       ├── profil.js         profil, préférences, mot de passe, suppression
│       └── outils.js         suggestions, préremplissage, import, export
├── public/
│   ├── index.html            accueil public
│   ├── connexion.html        connexion et inscription
│   ├── tableau-de-bord.html, candidatures.html, fiche.html,
│   │   formulaire.html, statistiques.html, profil.html
│   ├── css/cap.css           styles (thèmes clair et sombre)
│   ├── js/i18n.js            textes de l'interface en français et en anglais
│   ├── js/cap.js             fonctions communes (API, session, barre, menus)
│   ├── js/pages/*.js         le code de chaque page
│   ├── manifest.webmanifest  description de l'application installable
│   ├── sw.js                 service worker
│   └── icons/                icônes de l'application
├── tests/                    tests automatisés (API, connexion, lecture des offres)
├── scripts/mot-de-passe.js   réinitialiser un mot de passe
├── render.yaml               configuration de mise en ligne
└── docs/                     captures d'écran
```

## API

Toutes les routes, sauf `/api/auth/*` et `/api/sante`, demandent l'en-tête `Authorization: Bearer <jeton>`. Chaque utilisateur n'accède qu'à ses propres données.

En cas d'erreur, l'API renvoie `{ "code": "MDP_INCORRECT", "erreur": "Mot de passe incorrect" }` : le code est stable (le site s'en sert pour traduire), le message est en français.

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/auth/register` | Inscription `{ nom, email, mot_de_passe }` |
| POST | `/api/auth/login` | Connexion, renvoie `{ token, user }` |
| POST | `/api/auth/demo` | Ouvre le compte de démo, avec des données neuves |
| GET | `/api/candidatures` | Liste. Filtres : `?statut=`, `?q=`, `?source=`, `?priorite=1` |
| POST | `/api/candidatures` | Ajouter. La relance est proposée automatiquement |
| GET | `/api/candidatures/:id` | Fiche, avec ses entretiens et son historique |
| PUT | `/api/candidatures/:id` | Modifier (seulement les champs envoyés) |
| DELETE | `/api/candidatures/:id` | Supprimer |
| GET | `/api/candidatures/relances` | Relances à faire aujourd'hui ou en retard |
| POST | `/api/candidatures/:id/relance` | « J'ai relancé » : note la relance et programme la suivante |
| POST | `/api/candidatures/:id/evenements` | Planifier un entretien, un appel ou un test |
| DELETE | `/api/candidatures/:id/evenements/:evId` | Retirer un événement |
| GET | `/api/evenements/prochains` | Les 5 prochains événements |
| GET | `/api/stats` | Toutes les statistiques |
| GET | `/api/suggestions` | Entreprises, villes, sources et contacts déjà saisis |
| POST | `/api/extraire` | Lire une offre `{ url }` et renvoyer les champs trouvés |
| POST | `/api/import` | Importer un CSV (corps : le texte du fichier) |
| GET | `/api/export.csv` | Exporter toutes les candidatures (`?lang=en` pour des colonnes en anglais) |
| GET / PUT / DELETE | `/api/me` | Profil, préférences, suppression du compte |
| PUT | `/api/me/mot-de-passe` | Changer de mot de passe |

## Pistes pour la suite

- Rappel par e-mail le matin des relances.
- Modèles de message de relance, à copier en un clic.
- Extension de navigateur « Ajouter à Cap » sur les pages d'offres.
- Partage d'une vue en lecture seule avec un tuteur ou un conseiller d'orientation.

## Droits

© 2026 Sophia Mounoki. Tous droits réservés. Ce code est publié pour présenter mon travail. Il ne peut pas être copié ni réutilisé sans mon accord. Voir [LICENSE](LICENSE).
