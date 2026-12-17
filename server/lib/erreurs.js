// Messages d'erreur de l'API.
//
// Chaque erreur a un code stable (ex. MDP_INCORRECT) et un message en français.
// Le site affiche le message, ou sa traduction anglaise à partir du code.

const MESSAGES = {
  CHAMPS_OBLIGATOIRES: 'Nom, e-mail et mot de passe sont obligatoires',
  EMAIL_INVALIDE: "Cette adresse e-mail n'est pas valide",
  MDP_TROP_COURT: 'Le mot de passe doit faire au moins 8 caractères',
  EMAIL_DEJA_UTILISE: 'Un compte existe déjà avec cette adresse',
  COMPTE_INTROUVABLE: "Aucun compte n'existe avec cette adresse e-mail. Vérifie l'adresse ou crée un compte.",
  MDP_INCORRECT: 'Mot de passe incorrect',
  CONNEXION_REQUISE: 'Connexion requise',
  SESSION_EXPIREE: 'Session expirée, reconnecte-toi',
  TROP_DE_TENTATIVES: 'Trop de tentatives. Réessaie dans quelques minutes.',

  CANDIDATURE_INTROUVABLE: 'Candidature introuvable',
  EVENEMENT_INTROUVABLE: 'Événement introuvable',
  ENTREPRISE_OBLIGATOIRE: "Le nom de l'entreprise est obligatoire",
  POSTE_OBLIGATOIRE: 'Le poste est obligatoire',
  DATE_ENVOI_OBLIGATOIRE: "La date d'envoi est obligatoire",
  DATE_INVALIDE: 'Date invalide (format attendu : AAAA-MM-JJ)',
  DATE_HEURE_INVALIDE: 'Date et heure invalides',
  STATUT_INVALIDE: 'Statut invalide',
  TYPE_EVENEMENT_INVALIDE: "Type d'événement invalide",
  LIEN_INVALIDE: "Ce lien ne semble pas valide. Copie l'adresse complète de l'offre depuis la barre du navigateur.",
  CHAMP_TROP_LONG: 'Un des champs est trop long',
  AUCUN_CHAMP: 'Aucun champ à modifier',

  NOM_OBLIGATOIRE: 'Le nom est obligatoire',
  DELAI_INVALIDE: 'Délai de relance invalide (1 à 60 jours)',
  THEME_INVALIDE: 'Thème invalide',
  MDP_ACTUEL_INCORRECT: 'Mot de passe actuel incorrect',
  DEMO_PROTEGEE: 'Le compte de démo ne peut pas être modifié de cette façon',

  OFFRE_LIEN_INVALIDE: "Ce lien n'est pas valide.",
  OFFRE_SITE_INTROUVABLE: 'Ce site est introuvable. Vérifie le lien.',
  OFFRE_LIEN_INTERDIT: "Ce lien n'est pas autorisé.",
  OFFRE_INACCESSIBLE: "Impossible d'ouvrir cette page.",
  OFFRE_REFUSEE: 'Le site a refusé la lecture de la page.',
  OFFRE_TROP_DE_REDIRECTIONS: 'Trop de redirections.',
  OFFRE_PAS_HTML: "Ce lien ne mène pas à une page web d'offre.",
  OFFRE_RIEN_TROUVE: 'Aucune information trouvée sur cette page. Remplis le formulaire à la main.',

  IMPORT_VIDE: 'Le fichier est vide',
  IMPORT_TROP_COURT: 'Le fichier doit contenir une ligne de titres et au moins une candidature',
  IMPORT_TROP_LONG: '500 candidatures maximum par import',
  IMPORT_COLONNES: 'Il faut au moins une colonne « entreprise » et une colonne « poste »',

  ROUTE_INCONNUE: 'Route inconnue',
  DONNEES_INVALIDES: 'Données invalides',
  TROP_VOLUMINEUX: 'Fichier ou données trop volumineux',
  ERREUR_SERVEUR: 'Erreur interne du serveur',
};

// Envoie une erreur : erreur(res, 400, 'STATUT_INVALIDE')
function erreur(res, status, code) {
  return res.status(status).json({ code, erreur: MESSAGES[code] || code });
}

// Erreur « métier » levée au fond d'une fonction, renvoyée telle quelle par l'API
class ErreurApi extends Error {
  constructor(code, status = 400) {
    super(MESSAGES[code] || code);
    this.code = code;
    this.status = status;
  }
}

module.exports = { MESSAGES, erreur, ErreurApi };
