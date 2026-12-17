// =====================================================================
// Cap : textes de l'interface, en français et en anglais
// Chargé tout en haut de chaque page, avant les autres scripts.
// =====================================================================

const TEXTES = {
  fr: {
    'langue.changer': 'Switch to English',

    'nav.tableau': 'Tableau de bord', 'nav.candidatures': 'Candidatures', 'nav.statistiques': 'Statistiques',
    'nav.nouvelle': 'Nouvelle candidature', 'nav.profil': 'Mon profil', 'nav.principale': 'Navigation principale',
    'nav.accueil_app': 'Cap, tableau de bord',

    'statut.envoyee': 'Envoyée', 'statut.entretien': 'Entretien', 'statut.refus': 'Refus', 'statut.acceptee': 'Acceptée',
    'statuts.envoyee': 'Envoyées', 'statuts.entretien': 'Entretiens', 'statuts.refus': 'Refus', 'statuts.acceptee': 'Acceptées',
    'evenement.entretien': 'Entretien', 'evenement.appel': 'Appel', 'evenement.test_technique': 'Test technique',

    'champ.entreprise': 'Entreprise', 'champ.poste': 'Poste', 'champ.ville': 'Ville', 'champ.source': 'Source',
    'champ.rythme': 'Rythme', 'champ.duree': 'Durée', 'champ.salaire': 'Salaire', 'champ.contact': 'Contact',
    'champ.offre': 'Offre', 'champ.statut': 'Statut', 'champ.priorite': 'Priorité', 'champ.notes': 'Notes',
    'champ.envoyee_le': 'Envoyée le', 'champ.relance': 'Relance', 'champ.date_envoi': "Date d'envoi",
    'champ.date_relance': 'Date de relance',

    'action.annuler': 'Annuler', 'action.retour': 'Retour', 'action.actions': 'Actions',
    'action.actions_pour': 'Actions pour {entreprise}', 'action.marquer_prio': 'Marquer comme prioritaire',
    'action.retirer_prio': 'Retirer des prioritaires',
    'menu.ouvrir': 'Ouvrir la fiche', 'menu.modifier': 'Modifier', 'menu.supprimer': 'Supprimer',
    'menu.changer_statut': 'Changer le statut',
    'confirmer.supprimer': 'Supprimer la candidature chez {entreprise} ? Ses entretiens et son historique seront aussi effacés. Cette action est définitive.',
    'confirmer.retirer_ev': 'Retirer cet événement ?',
    'confirmer.supprimer_compte': 'Dernière vérification : supprimer ton compte et toutes tes candidatures ?',

    'date.a': '{jour} à {heure}',
    'relance.aujourdhui': "À relancer aujourd'hui", 'relance.retard': 'En retard de {n} jour', 'relance.retard_pl': 'En retard de {n} jours',

    'histo.creation': 'Candidature ajoutée', 'histo.via': 'Via {source}', 'histo.statut': 'Statut changé',
    'histo.relance': 'Relance envoyée', 'histo.a': 'À {contact}',
    'histo.evenement.entretien': 'Entretien planifié', 'histo.evenement.appel': 'Appel planifié',
    'histo.evenement.test_technique': 'Test technique planifié',

    'toast.supprimee': 'Candidature supprimée', 'toast.relance': 'Relance notée. Prochaine dans {n} jours.',
    'toast.relance_notee': "Relance notée dans l'historique", 'toast.prio_on': 'Ajoutée aux prioritaires',
    'toast.prio_off': 'Retirée des prioritaires', 'toast.statut': 'Statut : {statut}',
    'toast.evenement': 'Ajouté à tes prochains entretiens', 'toast.delai': "Relances proposées {n} jours après l'envoi",

    'import.ok': '{n} candidature importée', 'import.ok_pl': '{n} candidatures importées',
    'import.ignorees': ', {n} ligne ignorée', 'import.ignorees_pl': ', {n} lignes ignorées',
    'import.impossible': 'Import impossible : {message}', 'export.fichier': 'cap-candidatures',

    // Accueil
    'accueil.titre_page': "Cap · Ta recherche d'alternance, enfin sous contrôle",
    'accueil.se_connecter': 'Se connecter', 'accueil.creer_compte': 'Créer un compte', 'accueil.ouvrir': 'Ouvrir mon tableau de bord',
    'accueil.badge': "Pour les étudiants en recherche d'alternance",
    'accueil.titre': "Ta recherche d'alternance, enfin sous contrôle.",
    'accueil.intro': 'Cap suit chacune de tes candidatures, te rappelle quand relancer et te montre ce qui fonctionne. Toi, tu te concentres sur tes entretiens.',
    'accueil.commencer': 'Commencer gratuitement', 'accueil.demo': 'Voir la démo',
    'accueil.apercu_bonjour': 'Bonjour Camille', 'accueil.apercu_relance': 'Relance du jour', 'accueil.apercu_a_relancer': 'À relancer',
    'accueil.apercu_mois': 'déc.', 'accueil.apercu_entretien': 'Entretien Capgemini', 'accueil.apercu_heure': 'Samedi à 14:30',
    'accueil.atouts': "Tout ce qu'il faut, rien de plus",
    'accueil.atout1_titre': 'Tout centraliser',
    'accueil.atout1_texte': "Entreprise, poste, lien, contact, rythme, salaire : chaque candidature a sa fiche, avec son historique. Colle le lien d'une offre, Cap remplit le reste.",
    'accueil.atout2_titre': 'Ne jamais oublier de relancer',
    'accueil.atout2_texte': "Une date de relance est proposée après chaque envoi, et ton tableau de bord te dit qui relancer aujourd'hui.",
    'accueil.atout3_titre': 'Voir ce qui marche',
    'accueil.atout3_texte': 'Taux de réponse, délai moyen, sources les plus efficaces : tu sais où mettre ton énergie.',
    'accueil.comment': 'Comment ça marche',
    'accueil.etape1_titre': 'Ajoute tes candidatures', 'accueil.etape1_texte': "En quelques secondes, depuis le lien de l'offre.",
    'accueil.etape2_titre': 'Suis leur avancement', 'accueil.etape2_texte': 'En liste ou en Kanban, avec relances et entretiens.',
    'accueil.etape3_titre': 'Décroche ton contrat', 'accueil.etape3_texte': "Et garde l'historique de tout ton parcours.",
    'accueil.cta': 'Prêt à garder le cap sur ta recherche ?', 'accueil.cta_bouton': 'Créer mon compte',
    'accueil.credit': 'Conçu et développé par',

    // Connexion
    'connexion.titre_page': 'Connexion · Cap', 'connexion.slogan': 'Garde le cap sur ton alternance.',
    'connexion.point1': 'Toutes tes candidatures au même endroit', 'connexion.point2': 'Une relance proposée au bon moment',
    'connexion.point3': "Tes entretiens et tes statistiques d'un coup d'œil",
    'connexion.credit': "Conçu par un étudiant, pour les étudiants en recherche d'alternance.",
    'connexion.onglet_connexion': 'Connexion', 'connexion.onglet_inscription': 'Inscription',
    'connexion.email_ph': 'toi@email.fr', 'connexion.mdp': 'Mot de passe', 'connexion.mdp_aide': '8 caractères minimum',
    'connexion.voir_mdp': 'Afficher le mot de passe', 'connexion.se_connecter': 'Se connecter', 'connexion.creer': 'Créer mon compte',
    'connexion.ou': 'ou', 'connexion.demo': 'Essayer avec le compte de démo', 'connexion.creer_ce_compte': 'Créer un compte avec cette adresse',

    // Tableau de bord
    'tableau.bonjour': 'Bonjour {prenom}',
    'tableau.resume': '{n} candidature envoyée, {taux} % de réponses.', 'tableau.resume_pl': '{n} candidatures envoyées, {taux} % de réponses.',
    'tableau.encouragement': 'Tu avances bien.', 'tableau.total': 'Total',
    'tableau.a_relancer': '{n} à relancer', 'tableau.rien_relancer': 'Rien à relancer', 'tableau.prochain': 'Prochain le {date}',
    'tableau.aucun_prevu': 'Aucun prévu', 'tableau.refus_texte': 'Ça arrive, continue', 'tableau.refus_aucun': 'Aucun, bravo',
    'tableau.bravo': 'Bravo !', 'tableau.ca_va_venir': 'Ça va venir',
    'tableau.relances': 'Relances du jour', 'tableau.a_faire': '{n} à faire', 'tableau.envoyee_le': 'envoyée le {date}',
    'tableau.relancee': 'Relancée ✓', 'tableau.relancee_aide': 'Note la relance et en programme une nouvelle dans {n} jours',
    'tableau.relances_vide': "Rien à relancer aujourd'hui.", 'tableau.entretiens': 'Prochains entretiens',
    'tableau.entretiens_vide': 'Aucun entretien prévu pour le moment.', 'tableau.dernieres': 'Dernières candidatures',
    'tableau.voir_tout': 'Voir les {n}',

    // Bienvenue
    'bienvenue.titre': 'Bienvenue, {prenom}',
    'bienvenue.intro': "Ajoute ta première candidature pour commencer. Cap s'occupe du reste : relances, entretiens et statistiques.",
    'bienvenue.rapide': 'Le plus rapide', 'bienvenue.lien_titre': "Coller le lien d'une offre",
    'bienvenue.lien_texte': "Cap lit l'annonce et remplit la fiche pour toi.",
    'bienvenue.main_titre': 'Remplir à la main', 'bienvenue.main_texte': 'Entreprise et poste suffisent, tu compléteras plus tard.',
    'bienvenue.main_bouton': 'Ouvrir le formulaire', 'bienvenue.csv_titre': 'Importer un fichier CSV',
    'bienvenue.csv_texte': 'Tu as déjà un suivi dans Excel ou Google&nbsp;Sheets&nbsp;? Récupère-le d\'un coup.',
    'bienvenue.csv_bouton': 'Choisir un fichier', 'bienvenue.demarrer': 'Bien démarrer', 'bienvenue.progression': '{n} sur {total}',
    'bienvenue.etape_compte': 'Créer ton compte', 'bienvenue.etape_candidature': 'Ajouter ta première candidature',
    'bienvenue.etape_profil': 'Compléter ton profil (école, formation)',
    'bienvenue.etape_installer': 'Installer Cap sur ton téléphone ou ton ordinateur',
    'bienvenue.relances_vide': 'Elles apparaîtront ici, {n} jours après chaque envoi.',
    'bienvenue.entretiens_vide': "Planifie un entretien depuis la fiche d'une candidature : il s'affichera ici.",

    // Liste
    'liste.titre': 'Mes candidatures', 'liste.importer': 'Importer un CSV', 'liste.affichage': 'Affichage',
    'liste.vue_liste': 'Liste', 'liste.vue_kanban': 'Kanban', 'liste.rechercher': 'Rechercher',
    'liste.recherche_ph': 'Rechercher une entreprise, un poste, une ville, un contact…', 'liste.toutes_sources': 'Toutes les sources',
    'liste.prioritaires': 'Prioritaires seulement', 'liste.filtrer_statut': 'Filtrer par statut', 'liste.toutes': 'Toutes',
    'liste.nb': '{n} candidature', 'liste.nb_pl': '{n} candidatures',
    'liste.aide_liste': 'clique sur une entreprise pour ouvrir sa fiche',
    'liste.aide_kanban': "glisse une carte d'une colonne à l'autre pour changer son statut",
    'liste.aucune': 'Aucune candidature pour le moment.', 'liste.aucun_resultat': 'Aucune candidature ne correspond à ces filtres.',
    'liste.ajouter_premiere': 'Ajouter ma première candidature', 'liste.deposer': 'Dépose la carte ici',

    // Fiche
    'fiche.titre_page': 'Candidature', 'fiche.retour': 'Toutes les candidatures', 'fiche.introuvable': 'Candidature introuvable',
    'fiche.relance_inutile': 'Plus nécessaire', 'fiche.jai_relance': "J'ai relancé", 'fiche.voir_offre': "Voir l'offre",
    'fiche.statut_option': 'Statut : {statut}', 'fiche.details': 'Détails',
    'fiche.notes_vide': "Pas encore de notes : ce qui t'a plu, les questions à poser, les retours de l'entretien…",
    'fiche.entretiens': 'Entretiens et échanges', 'fiche.planifier': 'Planifier', 'fiche.type': 'Type',
    'fiche.date_heure': 'Date et heure', 'fiche.lieu': 'Lieu ou lien visio', 'fiche.lieu_ph': 'Adresse, Teams, Meet…',
    'fiche.notes_ev_ph': 'Avec qui ? Quoi préparer ?', 'fiche.ajouter': 'Ajouter', 'fiche.passe': 'passé',
    'fiche.retirer': 'Retirer', 'fiche.retirer_ev': 'Retirer : {type} du {date}', 'fiche.aucun_entretien': 'Aucun entretien prévu.',
    'fiche.historique': 'Historique',

    // Formulaire
    'form.titre_nouvelle': 'Nouvelle candidature', 'form.titre_modifier': 'Modifier la candidature',
    'form.intro_nouvelle': "Renseigne l'essentiel maintenant, tu pourras compléter plus tard.",
    'form.intro_modifier': 'Mets à jour les informations, puis enregistre.',
    'form.lien_titre': "Coller le lien de l'offre", 'form.lien_texte': "Cap lit l'annonce et remplit le formulaire pour toi.",
    'form.lien': "Lien de l'offre", 'form.lien_ph': 'https://… ou www.…', 'form.preremplir': 'Préremplir',
    'form.lecture': "Lecture de l'offre en cours…",
    'form.rempli_page': '<strong>{n} champ{s} rempli{s}</strong> depuis {hote}. Vérifie-les avant d\'enregistrer.',
    'form.rempli_lien': '<strong>{n} champ{s} déduit{s} du lien.</strong> La page de {hote} ne contient pas la fiche de l\'offre (offre expirée ou lecture bloquée) : vérifie les champs en bleu, des accents peuvent manquer.',
    'form.rempli_titre': '<strong>{n} champ{s} rempli{s}</strong> à partir du titre de la page {hote}. Vérifie-les et complète l\'entreprise si besoin.',
    'form.expiree': 'Attention : cette offre semble expirée.',
    'form.lien_garde': "Le lien a quand même été ajouté à la fiche.",
    'form.section_offre': "L'offre", 'form.section_alternance': "L'alternance", 'form.section_suivi': 'Le suivi',
    'form.poste_ph': 'Ex. Développeur web en alternance', 'form.source_ph': 'LinkedIn, Indeed…',
    'form.legende_auto': "Rempli automatiquement : vérifie avant d'enregistrer",
    'form.rythme_ph': 'Ex. 3 semaines / 1 semaine', 'form.duree_ph': 'Ex. 2 ans', 'form.salaire_ph': 'Ex. 1 250 € brut / mois',
    'form.prioritaire': 'Prioritaire', 'form.contact_ph': 'Nom, e-mail ou téléphone du recruteur',
    'form.contacts_connus': 'Contacts déjà enregistrés', 'form.notes_ph': "Ce qui t'a plu dans l'offre, questions à poser…",
    'form.ajouter': 'Ajouter la candidature', 'form.enregistrer': 'Enregistrer',
    'form.obligatoires': "L'entreprise et le poste sont obligatoires.",
    'form.relance_aide': "Proposée {n} jours après l'envoi.", 'form.relance_aide_modif': 'Laisse vide pour ne plus être rappelé.',

    // Statistiques
    'stats.titre': 'Statistiques', 'stats.intro': 'Ce qui marche dans ta recherche, pour savoir où mettre ton énergie.',
    'stats.exporter': 'Exporter en CSV', 'stats.vide': 'Tes statistiques apparaîtront dès ta première candidature.',
    'stats.taux': 'Taux de réponse', 'stats.reponses_sur': '{n} réponse sur {total}', 'stats.reponses_sur_pl': '{n} réponses sur {total}',
    'stats.delai': 'Délai moyen de réponse', 'stats.jour': '{n} jour', 'stats.jours': '{n} jours',
    'stats.delai_aide': "Entre l'envoi et la 1re réponse", 'stats.entretiens': 'Entretiens obtenus', 'stats.sur': 'Sur {total} candidatures',
    'stats.semaine': 'Cette semaine', 'stats.envoyees': 'candidature envoyée', 'stats.envoyees_pl': 'candidatures envoyées',
    'stats.par_semaine': 'Candidatures par semaine', 'stats.cette_sem': 'Cette sem.', 'stats.semaine_du': 'semaine du {date} : {n}',
    'stats.entonnoir': 'Entonnoir', 'stats.e_envoyees': 'Envoyées', 'stats.e_reponses': 'Réponses', 'stats.e_entretiens': 'Entretiens',
    'stats.e_acceptees': 'Acceptées', 'stats.entonnoir_aide': 'Part des candidatures qui atteignent chaque étape.',
    'stats.par_source': 'Taux de réponse par source', 'stats.col_candidatures': 'Candidatures', 'stats.col_reponses': 'Réponses',
    'stats.source_inconnue': 'Non précisée',

    // Profil
    'profil.membre': 'membre depuis {date}',
    'profil.demo': 'Tu es sur le compte de démo : ses données sont remises à zéro à chaque visite.',
    'profil.demo_lien': 'Crée ton compte pour garder les tiennes.',
    'profil.infos': 'Mes informations', 'profil.nom': 'Prénom et nom', 'profil.email': 'E-mail', 'profil.ecole': 'École',
    'profil.ecole_ph': 'Ex. IUT de Lille', 'profil.formation': 'Formation', 'profil.formation_ph': 'Ex. BUT Informatique, 2e année',
    'profil.enregistre': 'Informations enregistrées.', 'profil.preferences': 'Préférences',
    'profil.langue': 'Langue', 'profil.langue_aide': "Langue de l'interface sur cet appareil",
    'profil.sombre': 'Mode sombre', 'profil.sombre_aide': 'Interface foncée, plus reposante le soir',
    'profil.delai': 'Délai de relance par défaut', 'profil.delai_aide': 'Proposé automatiquement après chaque envoi',
    'profil.exporter': 'Exporter mes données', 'profil.exporter_aide': 'Toutes tes candidatures dans un fichier CSV, pour Excel',
    'profil.exporter_bouton': 'Exporter', 'profil.installer': "Installer l'application", 'profil.installer_bouton': 'Installer Cap',
    'profil.installee': 'Cap est installée sur cet appareil.',
    'profil.installer_aide': "Ajoute Cap à ton écran d'accueil ou à ton bureau : elle s'ouvrira comme une vraie application.",
    'profil.installer_ios': "Sur iPhone : touche le bouton <b>Partager</b> de Safari, puis <b>Sur l'écran d'accueil</b>.",
    'profil.installer_menu': "Ouvre le menu de ton navigateur, puis choisis <b>Installer Cap</b> (ou <b>Ajouter à l'écran d'accueil</b>). L'installation n'est proposée que sur un site en ligne (adresse en https).",
    'profil.mdp': 'Mot de passe', 'profil.mdp_actuel': 'Mot de passe actuel', 'profil.mdp_nouveau': 'Nouveau mot de passe',
    'profil.mdp_bouton': 'Changer le mot de passe', 'profil.mdp_change': 'Mot de passe changé.',
    'profil.session': 'Session', 'profil.session_aide': 'Tu restes connecté 7 jours sur cet appareil.',
    'profil.deconnexion': 'Se déconnecter', 'profil.supprimer': 'Supprimer mon compte',
    'profil.supprimer_aide': 'Toutes tes candidatures seront définitivement effacées.',
    'profil.supprimer_confirmer': 'Confirme avec ton mot de passe', 'profil.supprimer_bouton': 'Supprimer définitivement',

    'introuvable.titre': 'Page introuvable', 'introuvable.texte': "Cette page n'existe pas ou a été déplacée.",
    'introuvable.retour': "Revenir à l'accueil",

    // Erreurs (codes envoyés par le serveur)
    'erreur.HORS_LIGNE': 'Pas de connexion internet, ou Cap est arrêté. Réessaie dans un instant.',
    'erreur.CHAMPS_OBLIGATOIRES': 'Remplis tous les champs.',
    'erreur.EMAIL_INVALIDE': "Cette adresse e-mail n'est pas valide.",
    'erreur.MDP_TROP_COURT': 'Le mot de passe doit faire au moins 8 caractères.',
    'erreur.EMAIL_DEJA_UTILISE': 'Un compte existe déjà avec cette adresse. Connecte-toi.',
    'erreur.COMPTE_INTROUVABLE': "Aucun compte n'existe avec cette adresse e-mail.",
    'erreur.MDP_INCORRECT': 'Mot de passe incorrect. Attention aux majuscules.',
    'erreur.CONNEXION_REQUISE': 'Connecte-toi pour continuer.',
    'erreur.SESSION_EXPIREE': 'Ta session a expiré, reconnecte-toi.',
    'erreur.TROP_DE_TENTATIVES': 'Trop de tentatives. Réessaie dans quelques minutes.',
    'erreur.CANDIDATURE_INTROUVABLE': 'Candidature introuvable.',
    'erreur.EVENEMENT_INTROUVABLE': 'Événement introuvable.',
    'erreur.ENTREPRISE_OBLIGATOIRE': "Le nom de l'entreprise est obligatoire.",
    'erreur.POSTE_OBLIGATOIRE': 'Le poste est obligatoire.',
    'erreur.DATE_ENVOI_OBLIGATOIRE': "La date d'envoi est obligatoire.",
    'erreur.DATE_INVALIDE': "Cette date n'existe pas.",
    'erreur.DATE_HEURE_INVALIDE': 'Indique une date et une heure valides.',
    'erreur.STATUT_INVALIDE': 'Statut invalide.',
    'erreur.TYPE_EVENEMENT_INVALIDE': "Type d'événement invalide.",
    'erreur.LIEN_INVALIDE': "Ce lien ne semble pas valide. Copie l'adresse complète de l'offre depuis la barre du navigateur.",
    'erreur.CHAMP_TROP_LONG': 'Un des champs est trop long.',
    'erreur.AUCUN_CHAMP': 'Aucune modification à enregistrer.',
    'erreur.NOM_OBLIGATOIRE': 'Le nom est obligatoire.',
    'erreur.DELAI_INVALIDE': 'Délai de relance invalide.',
    'erreur.THEME_INVALIDE': 'Thème invalide.',
    'erreur.MDP_ACTUEL_INCORRECT': 'Mot de passe actuel incorrect.',
    'erreur.DEMO_PROTEGEE': 'Impossible sur le compte de démo. Crée ton compte pour le faire.',
    'erreur.OFFRE_LIEN_INVALIDE': "Ce lien n'est pas valide.",
    'erreur.OFFRE_SITE_INTROUVABLE': 'Ce site est introuvable. Vérifie le lien.',
    'erreur.OFFRE_LIEN_INTERDIT': "Ce lien n'est pas autorisé.",
    'erreur.OFFRE_INACCESSIBLE': "Impossible d'ouvrir cette page pour le moment.",
    'erreur.OFFRE_REFUSEE': "Le site a refusé la lecture de la page, ou l'offre n'existe plus.",
    'erreur.OFFRE_TROP_DE_REDIRECTIONS': 'Cette page redirige trop de fois.',
    'erreur.OFFRE_PAS_HTML': "Ce lien ne mène pas à une page d'offre.",
    'erreur.OFFRE_RIEN_TROUVE': 'Aucune information trouvée sur cette page. Remplis le formulaire à la main.',
    'erreur.IMPORT_VIDE': 'Le fichier est vide.',
    'erreur.IMPORT_TROP_COURT': 'Le fichier doit contenir une ligne de titres et au moins une candidature.',
    'erreur.IMPORT_TROP_LONG': '500 candidatures maximum par import.',
    'erreur.IMPORT_COLONNES': 'Il faut au moins une colonne « entreprise » et une colonne « poste ».',
    'erreur.ROUTE_INCONNUE': 'Action inconnue.',
    'erreur.DONNEES_INVALIDES': 'Données invalides.',
    'erreur.TROP_VOLUMINEUX': 'Fichier trop volumineux (1 Mo maximum).',
    'erreur.ERREUR_SERVEUR': 'Une erreur est survenue. Réessaie dans un instant.',
  },

  en: {
    'langue.changer': 'Passer en français',

    'nav.tableau': 'Dashboard', 'nav.candidatures': 'Applications', 'nav.statistiques': 'Statistics',
    'nav.nouvelle': 'New application', 'nav.profil': 'My profile', 'nav.principale': 'Main navigation',
    'nav.accueil_app': 'Cap, dashboard',

    'statut.envoyee': 'Sent', 'statut.entretien': 'Interview', 'statut.refus': 'Rejected', 'statut.acceptee': 'Accepted',
    'statuts.envoyee': 'Sent', 'statuts.entretien': 'Interviews', 'statuts.refus': 'Rejected', 'statuts.acceptee': 'Accepted',
    'evenement.entretien': 'Interview', 'evenement.appel': 'Call', 'evenement.test_technique': 'Technical test',

    'champ.entreprise': 'Company', 'champ.poste': 'Position', 'champ.ville': 'City', 'champ.source': 'Source',
    'champ.rythme': 'Schedule', 'champ.duree': 'Duration', 'champ.salaire': 'Salary', 'champ.contact': 'Contact',
    'champ.offre': 'Job ad', 'champ.statut': 'Status', 'champ.priorite': 'Priority', 'champ.notes': 'Notes',
    'champ.envoyee_le': 'Applied on', 'champ.relance': 'Follow-up', 'champ.date_envoi': 'Date applied',
    'champ.date_relance': 'Follow-up date',

    'action.annuler': 'Cancel', 'action.retour': 'Back', 'action.actions': 'Actions',
    'action.actions_pour': 'Actions for {entreprise}', 'action.marquer_prio': 'Mark as priority',
    'action.retirer_prio': 'Remove from priorities',
    'menu.ouvrir': 'Open details', 'menu.modifier': 'Edit', 'menu.supprimer': 'Delete', 'menu.changer_statut': 'Change status',
    'confirmer.supprimer': 'Delete the application to {entreprise}? Its interviews and history will also be erased. This cannot be undone.',
    'confirmer.retirer_ev': 'Remove this event?',
    'confirmer.supprimer_compte': 'Final check: delete your account and all your applications?',

    'date.a': '{jour} at {heure}',
    'relance.aujourdhui': 'Follow up today', 'relance.retard': '{n} day overdue', 'relance.retard_pl': '{n} days overdue',

    'histo.creation': 'Application added', 'histo.via': 'Via {source}', 'histo.statut': 'Status changed',
    'histo.relance': 'Follow-up sent', 'histo.a': 'To {contact}',
    'histo.evenement.entretien': 'Interview scheduled', 'histo.evenement.appel': 'Call scheduled',
    'histo.evenement.test_technique': 'Technical test scheduled',

    'toast.supprimee': 'Application deleted', 'toast.relance': 'Follow-up recorded. Next one in {n} days.',
    'toast.relance_notee': 'Follow-up added to the history', 'toast.prio_on': 'Added to priorities',
    'toast.prio_off': 'Removed from priorities', 'toast.statut': 'Status: {statut}',
    'toast.evenement': 'Added to your upcoming interviews', 'toast.delai': 'Follow-ups suggested {n} days after applying',

    'import.ok': '{n} application imported', 'import.ok_pl': '{n} applications imported',
    'import.ignorees': ', {n} row skipped', 'import.ignorees_pl': ', {n} rows skipped',
    'import.impossible': 'Import failed: {message}', 'export.fichier': 'cap-applications',

    'accueil.titre_page': 'Cap · Your apprenticeship search, finally under control',
    'accueil.se_connecter': 'Log in', 'accueil.creer_compte': 'Sign up', 'accueil.ouvrir': 'Open my dashboard',
    'accueil.badge': 'For students looking for an apprenticeship',
    'accueil.titre': 'Your apprenticeship search, finally under control.',
    'accueil.intro': 'Cap tracks every application, reminds you when to follow up and shows you what works. You focus on your interviews.',
    'accueil.commencer': 'Get started for free', 'accueil.demo': 'Try the demo',
    'accueil.apercu_bonjour': 'Hello Camille', 'accueil.apercu_relance': "Today's follow-up", 'accueil.apercu_a_relancer': 'Follow up',
    'accueil.apercu_mois': 'Dec', 'accueil.apercu_entretien': 'Capgemini interview', 'accueil.apercu_heure': 'Saturday at 14:30',
    'accueil.atouts': 'Everything you need, nothing more',
    'accueil.atout1_titre': 'Keep everything in one place',
    'accueil.atout1_texte': 'Company, position, link, contact, schedule, salary: each application has its own page and history. Paste a job ad link and Cap fills in the rest.',
    'accueil.atout2_titre': 'Never forget to follow up',
    'accueil.atout2_texte': 'A follow-up date is suggested after each application, and your dashboard tells you who to chase today.',
    'accueil.atout3_titre': 'See what works',
    'accueil.atout3_texte': 'Response rate, average response time, best sources: you know where to put your energy.',
    'accueil.comment': 'How it works',
    'accueil.etape1_titre': 'Add your applications', 'accueil.etape1_texte': 'In seconds, from the job ad link.',
    'accueil.etape2_titre': 'Track their progress', 'accueil.etape2_texte': 'As a list or a Kanban board, with follow-ups and interviews.',
    'accueil.etape3_titre': 'Land your contract', 'accueil.etape3_texte': 'And keep the history of your whole journey.',
    'accueil.cta': 'Ready to take control of your search?', 'accueil.cta_bouton': 'Create my account',
    'accueil.credit': 'Designed and built by',

    'connexion.titre_page': 'Log in · Cap', 'connexion.slogan': 'Stay on course for your apprenticeship.',
    'connexion.point1': 'All your applications in one place', 'connexion.point2': 'A follow-up suggested at the right time',
    'connexion.point3': 'Your interviews and statistics at a glance',
    'connexion.credit': 'Built by a student, for students looking for an apprenticeship.',
    'connexion.onglet_connexion': 'Log in', 'connexion.onglet_inscription': 'Sign up',
    'connexion.email_ph': 'you@email.com', 'connexion.mdp': 'Password', 'connexion.mdp_aide': 'At least 8 characters',
    'connexion.voir_mdp': 'Show password', 'connexion.se_connecter': 'Log in', 'connexion.creer': 'Create my account',
    'connexion.ou': 'or', 'connexion.demo': 'Try with the demo account', 'connexion.creer_ce_compte': 'Create an account with this email',

    'tableau.bonjour': 'Hello {prenom}',
    'tableau.resume': '{n} application sent, {taux}% response rate.', 'tableau.resume_pl': '{n} applications sent, {taux}% response rate.',
    'tableau.encouragement': "You're making good progress.", 'tableau.total': 'Total',
    'tableau.a_relancer': '{n} to follow up', 'tableau.rien_relancer': 'Nothing to follow up', 'tableau.prochain': 'Next on {date}',
    'tableau.aucun_prevu': 'None scheduled', 'tableau.refus_texte': 'It happens, keep going', 'tableau.refus_aucun': 'None, well done',
    'tableau.bravo': 'Well done!', 'tableau.ca_va_venir': "It's coming",
    'tableau.relances': "Today's follow-ups", 'tableau.a_faire': '{n} to do', 'tableau.envoyee_le': 'applied on {date}',
    'tableau.relancee': 'Followed up ✓', 'tableau.relancee_aide': 'Records the follow-up and schedules a new one in {n} days',
    'tableau.relances_vide': 'Nothing to follow up today.', 'tableau.entretiens': 'Upcoming interviews',
    'tableau.entretiens_vide': 'No interviews scheduled yet.', 'tableau.dernieres': 'Latest applications',
    'tableau.voir_tout': 'See all {n}',

    'bienvenue.titre': 'Welcome, {prenom}',
    'bienvenue.intro': 'Add your first application to get started. Cap takes care of the rest: follow-ups, interviews and statistics.',
    'bienvenue.rapide': 'Fastest', 'bienvenue.lien_titre': 'Paste a job ad link',
    'bienvenue.lien_texte': 'Cap reads the ad and fills in the form for you.',
    'bienvenue.main_titre': 'Fill it in by hand', 'bienvenue.main_texte': "Company and position are enough, you can add the rest later.",
    'bienvenue.main_bouton': 'Open the form', 'bienvenue.csv_titre': 'Import a CSV file',
    'bienvenue.csv_texte': 'Already tracking in Excel or Google&nbsp;Sheets? Bring it all in at once.',
    'bienvenue.csv_bouton': 'Choose a file', 'bienvenue.demarrer': 'Getting started', 'bienvenue.progression': '{n} of {total}',
    'bienvenue.etape_compte': 'Create your account', 'bienvenue.etape_candidature': 'Add your first application',
    'bienvenue.etape_profil': 'Complete your profile (school, programme)',
    'bienvenue.etape_installer': 'Install Cap on your phone or computer',
    'bienvenue.relances_vide': 'They will appear here, {n} days after each application.',
    'bienvenue.entretiens_vide': "Schedule an interview from an application's page: it will show up here.",

    'liste.titre': 'My applications', 'liste.importer': 'Import a CSV', 'liste.affichage': 'View',
    'liste.vue_liste': 'List', 'liste.vue_kanban': 'Kanban', 'liste.rechercher': 'Search',
    'liste.recherche_ph': 'Search a company, position, city, contact…', 'liste.toutes_sources': 'All sources',
    'liste.prioritaires': 'Priorities only', 'liste.filtrer_statut': 'Filter by status', 'liste.toutes': 'All',
    'liste.nb': '{n} application', 'liste.nb_pl': '{n} applications',
    'liste.aide_liste': 'click a company to open its page', 'liste.aide_kanban': 'drag a card to another column to change its status',
    'liste.aucune': 'No applications yet.', 'liste.aucun_resultat': 'No application matches these filters.',
    'liste.ajouter_premiere': 'Add my first application', 'liste.deposer': 'Drop the card here',

    'fiche.titre_page': 'Application', 'fiche.retour': 'All applications', 'fiche.introuvable': 'Application not found',
    'fiche.relance_inutile': 'No longer needed', 'fiche.jai_relance': 'I followed up', 'fiche.voir_offre': 'See the job ad',
    'fiche.statut_option': 'Status: {statut}', 'fiche.details': 'Details',
    'fiche.notes_vide': 'No notes yet: what you liked, questions to ask, interview feedback…',
    'fiche.entretiens': 'Interviews and calls', 'fiche.planifier': 'Schedule', 'fiche.type': 'Type',
    'fiche.date_heure': 'Date and time', 'fiche.lieu': 'Place or video link', 'fiche.lieu_ph': 'Address, Teams, Meet…',
    'fiche.notes_ev_ph': 'With whom? What to prepare?', 'fiche.ajouter': 'Add', 'fiche.passe': 'past',
    'fiche.retirer': 'Remove', 'fiche.retirer_ev': 'Remove: {type} on {date}', 'fiche.aucun_entretien': 'No interviews scheduled.',
    'fiche.historique': 'History',

    'form.titre_nouvelle': 'New application', 'form.titre_modifier': 'Edit application',
    'form.intro_nouvelle': 'Fill in the essentials now, you can complete it later.',
    'form.intro_modifier': 'Update the information, then save.',
    'form.lien_titre': 'Paste the job ad link', 'form.lien_texte': 'Cap reads the ad and fills in the form for you.',
    'form.lien': 'Job ad link', 'form.lien_ph': 'https://… or www.…', 'form.preremplir': 'Auto-fill',
    'form.lecture': 'Reading the job ad…',
    'form.rempli_page': '<strong>{n} field{s} filled in</strong> from {hote}. Check them before saving.',
    'form.rempli_lien': '<strong>{n} field{s} guessed from the link.</strong> The {hote} page does not contain the job ad (expired or blocked): check the fields in blue, some accents may be missing.',
    'form.rempli_titre': '<strong>{n} field{s} filled in</strong> from the {hote} page title. Check them and add the company if needed.',
    'form.expiree': 'Note: this job ad seems to have expired.',
    'form.lien_garde': 'The link has still been added to the application.',
    'form.section_offre': 'The job', 'form.section_alternance': 'The apprenticeship', 'form.section_suivi': 'Tracking',
    'form.poste_ph': 'E.g. Web developer apprentice', 'form.source_ph': 'LinkedIn, Indeed…',
    'form.legende_auto': 'Filled in automatically: check before saving',
    'form.rythme_ph': 'E.g. 3 weeks / 1 week', 'form.duree_ph': 'E.g. 2 years', 'form.salaire_ph': 'E.g. €1,250 gross / month',
    'form.prioritaire': 'Priority', 'form.contact_ph': "Recruiter's name, email or phone",
    'form.contacts_connus': 'Saved contacts', 'form.notes_ph': 'What you liked about the job, questions to ask…',
    'form.ajouter': 'Add application', 'form.enregistrer': 'Save',
    'form.obligatoires': 'Company and position are required.',
    'form.relance_aide': 'Suggested {n} days after applying.', 'form.relance_aide_modif': 'Leave empty to stop reminders.',

    'stats.titre': 'Statistics', 'stats.intro': 'What works in your search, so you know where to put your energy.',
    'stats.exporter': 'Export to CSV', 'stats.vide': 'Your statistics will appear with your first application.',
    'stats.taux': 'Response rate', 'stats.reponses_sur': '{n} response out of {total}', 'stats.reponses_sur_pl': '{n} responses out of {total}',
    'stats.delai': 'Average response time', 'stats.jour': '{n} day', 'stats.jours': '{n} days',
    'stats.delai_aide': 'Between applying and the first response', 'stats.entretiens': 'Interviews landed', 'stats.sur': 'Out of {total} applications',
    'stats.semaine': 'This week', 'stats.envoyees': 'application sent', 'stats.envoyees_pl': 'applications sent',
    'stats.par_semaine': 'Applications per week', 'stats.cette_sem': 'This wk', 'stats.semaine_du': 'week of {date}: {n}',
    'stats.entonnoir': 'Funnel', 'stats.e_envoyees': 'Sent', 'stats.e_reponses': 'Responses', 'stats.e_entretiens': 'Interviews',
    'stats.e_acceptees': 'Accepted', 'stats.entonnoir_aide': 'Share of applications reaching each stage.',
    'stats.par_source': 'Response rate by source', 'stats.col_candidatures': 'Applications', 'stats.col_reponses': 'Responses',
    'stats.source_inconnue': 'Not specified',

    'profil.membre': 'member since {date}',
    'profil.demo': 'You are on the demo account: its data is reset on every visit.',
    'profil.demo_lien': 'Create your account to keep yours.',
    'profil.infos': 'My information', 'profil.nom': 'Full name', 'profil.email': 'Email', 'profil.ecole': 'School',
    'profil.ecole_ph': 'E.g. IUT de Lille', 'profil.formation': 'Programme', 'profil.formation_ph': 'E.g. Computer science degree, year 2',
    'profil.enregistre': 'Information saved.', 'profil.preferences': 'Preferences',
    'profil.langue': 'Language', 'profil.langue_aide': 'Interface language on this device',
    'profil.sombre': 'Dark mode', 'profil.sombre_aide': 'Darker interface, easier on the eyes at night',
    'profil.delai': 'Default follow-up delay', 'profil.delai_aide': 'Suggested automatically after each application',
    'profil.exporter': 'Export my data', 'profil.exporter_aide': 'All your applications in a CSV file, for Excel',
    'profil.exporter_bouton': 'Export', 'profil.installer': 'Install the app', 'profil.installer_bouton': 'Install Cap',
    'profil.installee': 'Cap is installed on this device.',
    'profil.installer_aide': 'Add Cap to your home screen or desktop: it will open like a real app.',
    'profil.installer_ios': 'On iPhone: tap Safari\'s <b>Share</b> button, then <b>Add to Home Screen</b>.',
    'profil.installer_menu': 'Open your browser menu, then choose <b>Install Cap</b> (or <b>Add to Home screen</b>). Installing is only offered on an online site (https address).',
    'profil.mdp': 'Password', 'profil.mdp_actuel': 'Current password', 'profil.mdp_nouveau': 'New password',
    'profil.mdp_bouton': 'Change password', 'profil.mdp_change': 'Password changed.',
    'profil.session': 'Session', 'profil.session_aide': 'You stay logged in for 7 days on this device.',
    'profil.deconnexion': 'Log out', 'profil.supprimer': 'Delete my account',
    'profil.supprimer_aide': 'All your applications will be permanently erased.',
    'profil.supprimer_confirmer': 'Confirm with your password', 'profil.supprimer_bouton': 'Delete permanently',

    'introuvable.titre': 'Page not found', 'introuvable.texte': 'This page does not exist or has been moved.',
    'introuvable.retour': 'Back to home',

    'erreur.HORS_LIGNE': 'No internet connection, or Cap is not running. Try again in a moment.',
    'erreur.CHAMPS_OBLIGATOIRES': 'Please fill in all the fields.',
    'erreur.EMAIL_INVALIDE': 'This email address is not valid.',
    'erreur.MDP_TROP_COURT': 'The password must be at least 8 characters long.',
    'erreur.EMAIL_DEJA_UTILISE': 'An account already exists with this email. Log in instead.',
    'erreur.COMPTE_INTROUVABLE': 'No account exists with this email address.',
    'erreur.MDP_INCORRECT': 'Wrong password. Check upper and lower case.',
    'erreur.CONNEXION_REQUISE': 'Please log in to continue.',
    'erreur.SESSION_EXPIREE': 'Your session has expired, please log in again.',
    'erreur.TROP_DE_TENTATIVES': 'Too many attempts. Try again in a few minutes.',
    'erreur.CANDIDATURE_INTROUVABLE': 'Application not found.',
    'erreur.EVENEMENT_INTROUVABLE': 'Event not found.',
    'erreur.ENTREPRISE_OBLIGATOIRE': 'The company name is required.',
    'erreur.POSTE_OBLIGATOIRE': 'The position is required.',
    'erreur.DATE_ENVOI_OBLIGATOIRE': 'The application date is required.',
    'erreur.DATE_INVALIDE': 'This date does not exist.',
    'erreur.DATE_HEURE_INVALIDE': 'Enter a valid date and time.',
    'erreur.STATUT_INVALIDE': 'Invalid status.',
    'erreur.TYPE_EVENEMENT_INVALIDE': 'Invalid event type.',
    'erreur.LIEN_INVALIDE': "This link doesn't look valid. Copy the full address of the job ad from the browser bar.",
    'erreur.CHAMP_TROP_LONG': 'One of the fields is too long.',
    'erreur.AUCUN_CHAMP': 'Nothing to save.',
    'erreur.NOM_OBLIGATOIRE': 'The name is required.',
    'erreur.DELAI_INVALIDE': 'Invalid follow-up delay.',
    'erreur.THEME_INVALIDE': 'Invalid theme.',
    'erreur.MDP_ACTUEL_INCORRECT': 'Current password is incorrect.',
    'erreur.DEMO_PROTEGEE': 'Not possible on the demo account. Create your own account to do this.',
    'erreur.OFFRE_LIEN_INVALIDE': 'This link is not valid.',
    'erreur.OFFRE_SITE_INTROUVABLE': 'This website cannot be found. Check the link.',
    'erreur.OFFRE_LIEN_INTERDIT': 'This link is not allowed.',
    'erreur.OFFRE_INACCESSIBLE': 'This page cannot be opened right now.',
    'erreur.OFFRE_REFUSEE': 'The website refused to let the page be read, or the job ad no longer exists.',
    'erreur.OFFRE_TROP_DE_REDIRECTIONS': 'This page redirects too many times.',
    'erreur.OFFRE_PAS_HTML': 'This link does not lead to a job ad page.',
    'erreur.OFFRE_RIEN_TROUVE': 'No information found on this page. Fill in the form by hand.',
    'erreur.IMPORT_VIDE': 'The file is empty.',
    'erreur.IMPORT_TROP_COURT': 'The file must contain a header row and at least one application.',
    'erreur.IMPORT_TROP_LONG': '500 applications maximum per import.',
    'erreur.IMPORT_COLONNES': 'The file needs at least a "company" column and a "position" column.',
    'erreur.ROUTE_INCONNUE': 'Unknown action.',
    'erreur.DONNEES_INVALIDES': 'Invalid data.',
    'erreur.TROP_VOLUMINEUX': 'File too large (1 MB maximum).',
    'erreur.ERREUR_SERVEUR': 'Something went wrong. Try again in a moment.',
  },
};

// --- Langue choisie (français par défaut) ----------------------------------------------
const LANG = (() => {
  try {
    const l = localStorage.getItem('cap-lang');
    if (l === 'fr' || l === 'en') return l;
  } catch { /* stockage indisponible */ }
  return 'fr';
})();
const LOCALE = LANG === 'fr' ? 'fr-FR' : 'en-GB';
document.documentElement.lang = LANG;

const aTraduction = (cle) => cle in TEXTES[LANG] || cle in TEXTES.fr;

// t('tableau.bonjour', { prenom: 'Léa' }) → « Bonjour Léa »
function t(cle, valeurs = {}) {
  let texte = TEXTES[LANG][cle] ?? TEXTES.fr[cle];
  if (texte === undefined) {
    console.warn(`[i18n] texte manquant : ${cle}`);
    return cle;
  }
  for (const [k, v] of Object.entries(valeurs)) texte = texte.split(`{${k}}`).join(String(v));
  return texte;
}

function changerLangue(langue) {
  try { localStorage.setItem('cap-lang', langue); } catch { /* ignore */ }
  location.reload();
}

// Bouton « EN » / « FR »
function boutonLangue(classe = '') {
  const autre = LANG === 'fr' ? 'en' : 'fr';
  return `<button type="button" class="lang ${classe}" data-langue="${autre}" lang="${autre}" title="${t('langue.changer')}" aria-label="${t('langue.changer')}">${autre.toUpperCase()}</button>`;
}

// Traduit les textes écrits directement dans les pages HTML (attributs data-i18n)
function traduirePage() {
  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = t(el.dataset.i18n) + (el.dataset.i18nSuffixe || '');
  }
  for (const el of document.querySelectorAll('[data-i18n-placeholder]')) el.placeholder = t(el.dataset.i18nPlaceholder);
  for (const el of document.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
  for (const el of document.querySelectorAll('[data-lang-bouton]')) el.outerHTML = boutonLangue(el.dataset.classe || '');
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-langue]');
  if (b) changerLangue(b.dataset.langue);
});
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', traduirePage);
else traduirePage();
