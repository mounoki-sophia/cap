# Cap · Suivi d'alternance

**Ta recherche d'alternance, enfin sous contrôle.**

Cap suit chacune de tes candidatures, te rappelle quand relancer et te montre ce qui fonctionne. C'est une application web installable (PWA), conçue et développée par **Sophia Mounoki** pour sa propre recherche d'alternance.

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

## Lancer Cap sur ton ordinateur

Il te faut **Node.js 20 ou plus récent**. Vérifie avec `node --version`, et télécharge-le sur [nodejs.org](https://nodejs.org) si besoin.

```bash
npm install
cp .env.example .env        # sous Windows : copy .env.example .env
npm run dev
```

Ouvre ensuite **http://localhost:3000**.

- Pas besoin d'installer PostgreSQL : en local, les données sont rangées dans le dossier `data/`.
- Pour repartir de zéro, arrête le serveur et supprime le dossier `data/`.
- Compte de démo : bouton « Voir la démo », ou `demo@cap.fr` / `demo1234`.
- Change `JWT_SECRET` dans `.env`. Pour générer une valeur : `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### Lancer les tests

```bash
npm test
```

Les tests utilisent une base en mémoire ou temporaire : tes données ne sont jamais touchées.

### Problème de connexion ?

- Le message indique précisément le problème : **« Aucun compte n'existe avec cette adresse »** ou **« Mot de passe incorrect »**. L'œil à droite du champ permet d'afficher le mot de passe pour vérifier la saisie.
- **Chaque copie du dossier Cap a sa propre base de données** (dossier `data/`). Si tu décompresses une nouvelle version dans un autre dossier, tes comptes et candidatures n'y sont pas. Pour les garder, copie le dossier `data/` de l'ancienne version dans la nouvelle, **Cap arrêté**. Une fois Cap en ligne, ce problème disparaît : il n'y a plus qu'une seule base.
- **Mot de passe oublié** (en local) : arrête Cap (Ctrl+C), puis lance :
  ```bash
  npm run mot-de-passe -- ton@email.fr nouveaumotdepasse
  ```
  Le script affiche la liste des comptes existants si l'adresse n'est pas trouvée.

---

## Mettre Cap en ligne (gratuit)

Il y a trois étapes : déposer le code sur **GitHub**, créer la base de données chez **Neon**, puis laisser **Render** mettre le site en ligne. Compte environ 20 minutes la première fois.

### 1. Déposer le code sur GitHub

1. Crée un compte sur [github.com](https://github.com).
2. Clique sur **New repository**. Nom : `cap`, **Public** (pour le montrer aux recruteurs). Ne coche aucune case, puis clique sur **Create repository**.
3. Dans un terminal, depuis le dossier de Cap :

```bash
git init
git add .
git commit -m "Cap : première version"
git branch -M main
git remote add origin https://github.com/mounoki-sophia/cap.git
git push -u origin main
```

Le fichier `.gitignore` empêche d'envoyer `.env` (tes secrets), `node_modules/` et `data/`.

### 2. Créer la base de données (Neon, gratuit sans limite de durée)

1. Crée un compte sur [neon.com](https://neon.com).
2. Crée un projet : nom `cap`, région **AWS US West 2 (Oregon)**, la même que Render, pour que le site réponde vite.
3. Clique sur **Connect** et copie l'adresse de connexion (elle commence par `postgresql://`). Garde-la secrète : elle contient le mot de passe de la base.

Cap crée lui-même ses tables au premier démarrage.

### 3. Mettre en ligne avec Render

1. Crée un compte sur [render.com](https://render.com) avec **Sign in with GitHub**.
2. Clique sur **New +** puis **Blueprint**, et choisis ton dépôt `cap`.
3. Render lit le fichier `render.yaml` et prépare le site **cap**. Le secret `JWT_SECRET` est généré automatiquement.
4. Render te demande la valeur de `DATABASE_URL` : colle l'adresse Neon.
5. Clique sur **Deploy Blueprint**. Après quelques minutes, ton adresse s'affiche, du type `https://cap-xxxx.onrender.com`.

Ensuite, chaque `git push` sur `main` met le site à jour automatiquement.

### À savoir sur les offres gratuites

- **Render, mise en veille** : sans visite pendant 15 minutes, le site s'endort, et la visite suivante attend environ une minute qu'il se réveille. Une offre payante le garde allumé en permanence.
- **Neon** : l'offre gratuite n'expire pas (1 Go de stockage par projet). La base se met en pause après 5 minutes sans activité et se réveille en une fraction de seconde. Pas de sauvegarde automatique longue durée : exporte de temps en temps tes candidatures en CSV (page **Profil**).
- Pourquoi pas la base de Render ? Sa base PostgreSQL gratuite expire 30 jours après sa création, puis est supprimée 14 jours plus tard.

Les prix et limites peuvent évoluer : vérifie-les sur [render.com/pricing](https://render.com/pricing) et [neon.com/pricing](https://neon.com/pricing).

### Autres hébergeurs

Cap fonctionne partout où tourne Node.js et une base PostgreSQL. Il suffit de définir trois variables d'environnement : `DATABASE_URL`, `JWT_SECRET` (32 caractères minimum) et `TZ=Europe/Paris`.

---

## Installer Cap comme une application

Une fois Cap en ligne :

- **Ordinateur (Chrome, Edge)** : clique sur l'icône d'installation dans la barre d'adresse, ou va dans **Profil**, puis **Installer Cap**.
- **Android** : menu ⋮ de Chrome, puis **Installer l'application**.
- **iPhone** : dans Safari, bouton **Partager**, puis **Sur l'écran d'accueil**.

Cap s'ouvre alors dans sa propre fenêtre, avec son icône. Des raccourcis « Nouvelle candidature » et « Mes candidatures » sont disponibles d'un appui long sur l'icône.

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

## Licence

MIT. Voir [LICENSE](LICENSE).
