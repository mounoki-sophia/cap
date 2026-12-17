// Connexion et inscription
if (session.token) location.replace('/tableau-de-bord');

const msg = $('#message');
const onglets = { connexion: $('#tab-connexion'), inscription: $('#tab-inscription') };
const forms = { connexion: $('#form-connexion'), inscription: $('#form-inscription') };

function afficher(mode) {
  for (const m of Object.keys(forms)) {
    onglets[m].setAttribute('aria-selected', String(m === mode));
    onglets[m].tabIndex = m === mode ? 0 : -1;
    forms[m].hidden = m !== mode;
  }
  message(msg, '');
  history.replaceState(null, '', mode === 'inscription' ? '?mode=inscription' : location.pathname);
  forms[mode].querySelector('input').focus();
}
onglets.connexion.addEventListener('click', () => afficher('connexion'));
onglets.inscription.addEventListener('click', () => afficher('inscription'));
if (new URLSearchParams(location.search).get('mode') === 'inscription') afficher('inscription');

// Afficher / masquer le mot de passe
$$('[data-voir]').forEach((b) => {
  b.innerHTML = ICONES.oeil(false);
  b.addEventListener('click', () => {
    const champ = $(`#${b.dataset.voir}`);
    const visible = champ.type === 'password';
    champ.type = visible ? 'text' : 'password';
    b.innerHTML = ICONES.oeil(visible);
    b.setAttribute('aria-pressed', String(visible));
    champ.focus();
  });
});

async function entrer(appel, bouton) {
  message(msg, '');
  await occupe(bouton, async () => {
    try {
      session.enregistrer(await appel());
      location.href = '/tableau-de-bord';
    } catch (err) {
      let html = esc(err.message);
      // Compte introuvable : on propose directement de le créer
      if (err.code === 'COMPTE_INTROUVABLE') html += ` <button type="button" class="link" id="vers-inscription">${t('connexion.creer_ce_compte')}</button>`;
      message(msg, html);
      $('#vers-inscription')?.addEventListener('click', () => {
        const email = $('#c-email').value;
        afficher('inscription');
        $('#i-email').value = email;
        $('#i-nom').focus();
      });
    }
  });
}

forms.connexion.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = $('#c-email').value.trim();
  const mdp = $('#c-mdp').value;
  if (!email || !mdp) { message(msg, t('erreur.CHAMPS_OBLIGATOIRES')); return; }
  entrer(() => api('POST', '/auth/login', { email, mot_de_passe: mdp }), e.submitter);
});
forms.inscription.addEventListener('submit', (e) => {
  e.preventDefault();
  const nom = $('#i-nom').value.trim();
  const email = $('#i-email').value.trim();
  const mdp = $('#i-mdp').value;
  if (!nom || !email || !mdp) { message(msg, t('erreur.CHAMPS_OBLIGATOIRES')); return; }
  if (mdp.length < 8) { message(msg, t('erreur.MDP_TROP_COURT')); return; }
  entrer(() => api('POST', '/auth/register', { nom, email, mot_de_passe: mdp }), e.submitter);
});
$('#demo').addEventListener('click', (e) => entrer(() => api('POST', '/auth/demo'), e.currentTarget));
