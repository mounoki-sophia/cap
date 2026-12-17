-- =============================================================
--  Cap : schéma de la base de données (PostgreSQL)
-- =============================================================
--  Exécuté à chaque démarrage : « IF NOT EXISTS » rend le script
--  sans danger s'il est relancé sur une base existante.
-- =============================================================

-- Comptes. Le mot de passe est haché avec bcrypt, jamais stocké en clair.
CREATE TABLE IF NOT EXISTS users (
  id             SERIAL PRIMARY KEY,
  nom            TEXT        NOT NULL,
  email          TEXT        NOT NULL UNIQUE,
  mot_de_passe   TEXT        NOT NULL,
  ecole          TEXT,
  formation      TEXT,
  delai_relance  INTEGER     NOT NULL DEFAULT 7 CHECK (delai_relance BETWEEN 1 AND 60),
  theme          TEXT        NOT NULL DEFAULT 'clair' CHECK (theme IN ('clair', 'sombre')),
  cree_le        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Une candidature appartient à un utilisateur.
CREATE TABLE IF NOT EXISTS candidatures (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entreprise    TEXT        NOT NULL,
  poste         TEXT        NOT NULL,
  ville         TEXT,
  lien          TEXT,
  contact       TEXT,
  source        TEXT,                    -- LinkedIn, Indeed, Welcome to the Jungle…
  rythme        TEXT,                    -- ex. « 3 semaines / 1 semaine »
  duree         TEXT,                    -- ex. « 2 ans »
  salaire       TEXT,                    -- texte libre, ex. « 1 250 € brut / mois »
  priorite      BOOLEAN     NOT NULL DEFAULT false,
  statut        TEXT        NOT NULL DEFAULT 'envoyee'
                CHECK (statut IN ('envoyee', 'entretien', 'refus', 'acceptee')),
  date_envoi    DATE        NOT NULL,
  date_relance  DATE,                    -- prochaine relance prévue
  date_reponse  DATE,                    -- 1re réponse (sert au délai moyen)
  notes         TEXT,
  cree_le       TIMESTAMPTZ NOT NULL DEFAULT now(),
  modifie_le    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Entretiens, appels et tests techniques.
CREATE TABLE IF NOT EXISTS evenements (
  id              SERIAL PRIMARY KEY,
  candidature_id  INTEGER   NOT NULL REFERENCES candidatures(id) ON DELETE CASCADE,
  type            TEXT      NOT NULL CHECK (type IN ('entretien', 'appel', 'test_technique')),
  date_heure      TIMESTAMP NOT NULL,     -- heure locale, sans fuseau
  lieu            TEXT,
  notes           TEXT,
  cree_le         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Journal automatique de tout ce qui arrive à une candidature.
CREATE TABLE IF NOT EXISTS historique (
  id              SERIAL PRIMARY KEY,
  candidature_id  INTEGER     NOT NULL REFERENCES candidatures(id) ON DELETE CASCADE,
  type            TEXT        NOT NULL,   -- creation, statut, relance, evenement
  titre           TEXT        NOT NULL,
  detail          TEXT,
  cree_le         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Données structurées de l'historique (pour l'afficher en français ou en anglais)
ALTER TABLE historique ADD COLUMN IF NOT EXISTS donnees JSONB;

CREATE INDEX IF NOT EXISTS idx_candidatures_user ON candidatures(user_id);
CREATE INDEX IF NOT EXISTS idx_evenements_cand   ON evenements(candidature_id);
CREATE INDEX IF NOT EXISTS idx_historique_cand   ON historique(candidature_id);
