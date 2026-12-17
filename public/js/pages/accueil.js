// Page d'accueil publique
if (session.token) {
  $('#actions-entete').innerHTML = `${boutonLangue()}<a class="btn btn-primary" href="/tableau-de-bord">${t('accueil.ouvrir')}</a>`;
}

// « Voir la démo » : connexion au compte de démonstration
$('#demo').addEventListener('click', (e) => occupe(e.currentTarget, async () => {
  try {
    session.enregistrer(await api('POST', '/auth/demo'));
    location.href = '/tableau-de-bord';
  } catch (err) {
    messageErreur($('#demo-erreur'), err);
  }
}));
