// Profil : informations, préférences, installation, mot de passe, compte
exigerConnexion();
barre('profil');
const main = $('#main');
main.classList.add('page-narrow');

const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);

(async () => {
  const me = await api('GET', '/me');
  session.enregistrer({ user: me });
  const demo = me.email === 'demo@cap.fr';
  const depuis = new Date(me.cree_le).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' });

  main.innerHTML = `
    <div style="display:flex;align-items:center;gap:18px">
      <div class="big-avatar" aria-hidden="true">${esc(initiales(me.nom))}</div>
      <div><h1>${esc(me.nom)}</h1><p class="muted" style="margin-top:4px">${esc(me.email)} · ${t('profil.membre', { date: depuis })}</p></div>
    </div>
    ${demo ? `<p class="message message-info"><span>${t('profil.demo')} <a href="/connexion?mode=inscription" id="creer-compte" style="color:inherit;font-weight:700">${t('profil.demo_lien')}</a></span></p>` : ''}

    <form class="card" id="form-infos" novalidate>
      <h2>${t('profil.infos')}</h2>
      <div class="fields" style="margin-top:16px">
        <div class="field"><label for="nom">${t('profil.nom')}</label><input id="nom" value="${esc(me.nom)}" required maxlength="100" autocomplete="name"></div>
        <div class="field"><label for="email">${t('profil.email')}</label><input id="email" type="email" value="${esc(me.email)}" required autocomplete="email" ${demo ? 'readonly' : ''}></div>
        <div class="field"><label for="ecole">${t('profil.ecole')}</label><input id="ecole" value="${esc(me.ecole)}" maxlength="150" placeholder="${t('profil.ecole_ph')}"></div>
        <div class="field"><label for="formation">${t('profil.formation')}</label><input id="formation" value="${esc(me.formation)}" maxlength="150" placeholder="${t('profil.formation_ph')}"></div>
      </div>
      <div id="msg-infos" role="status" hidden style="margin-top:16px"></div>
      <button class="btn btn-primary" style="margin-top:18px">${t('form.enregistrer')}</button>
    </form>

    <section class="card">
      <h2>${t('profil.preferences')}</h2>
      <div class="setting"><div><label for="langue" style="margin:0">${t('profil.langue')}</label><div class="list-meta">${t('profil.langue_aide')}</div></div>
        <select id="langue"><option value="fr" ${LANG === 'fr' ? 'selected' : ''}>Français</option><option value="en" ${LANG === 'en' ? 'selected' : ''}>English</option></select></div>
      <div class="setting"><div><div style="font-weight:600" id="l-theme">${t('profil.sombre')}</div><div class="list-meta">${t('profil.sombre_aide')}</div></div>
        <button type="button" class="switch" id="theme" role="switch" aria-checked="${me.theme === 'sombre'}" aria-labelledby="l-theme"></button></div>
      <div class="setting"><div><label for="delai" style="margin:0">${t('profil.delai')}</label><div class="list-meta">${t('profil.delai_aide')}</div></div>
        <select id="delai">${[3, 5, 7, 10, 14, 21].map((n) => `<option value="${n}" ${n === me.delai_relance ? 'selected' : ''}>${t('stats.jours', { n })}</option>`).join('')}</select></div>
      <div class="setting"><div><div style="font-weight:600">${t('profil.exporter')}</div><div class="list-meta">${t('profil.exporter_aide')}</div></div>
        <button type="button" class="btn" id="export">${t('profil.exporter_bouton')}</button></div>
    </section>

    <section class="card" id="installer">
      <h2>${t('profil.installer')}</h2>
      <p class="muted" style="margin-top:6px" id="txt-install"></p>
      <button type="button" class="btn btn-primary" id="btn-install" style="margin-top:16px" hidden>${t('profil.installer_bouton')}</button>
    </section>

    ${demo ? '' : `
    <form class="card" id="form-mdp" novalidate>
      <h2>${t('profil.mdp')}</h2>
      <div class="fields" style="margin-top:16px">
        <div class="field"><label for="mdp-actuel">${t('profil.mdp_actuel')}</label><input id="mdp-actuel" type="password" required autocomplete="current-password"></div>
        <div class="field"><label for="mdp-nouveau">${t('profil.mdp_nouveau')}</label><input id="mdp-nouveau" type="password" required minlength="8" autocomplete="new-password" placeholder="${t('connexion.mdp_aide')}"></div>
      </div>
      <div id="msg-mdp" role="status" hidden style="margin-top:16px"></div>
      <button class="btn" style="margin-top:18px">${t('profil.mdp_bouton')}</button>
    </form>`}

    <section class="card">
      <h2>${t('profil.session')}</h2>
      <p class="muted" style="margin:6px 0 16px">${t('profil.session_aide')}</p>
      <button type="button" class="btn" id="deconnexion">${t('profil.deconnexion')}</button>
    </section>

    ${demo ? '' : `
    <section class="card">
      <h2>${t('profil.supprimer')}</h2>
      <p class="muted" style="margin:6px 0 16px">${t('profil.supprimer_aide')}</p>
      <button type="button" class="btn btn-danger" id="supprimer">${t('profil.supprimer')}</button>
      <form id="form-suppr" hidden style="margin-top:16px" novalidate>
        <label for="mdp-suppr">${t('profil.supprimer_confirmer')}</label>
        <div class="inline"><input id="mdp-suppr" type="password" required autocomplete="current-password">
        <button class="btn btn-danger">${t('profil.supprimer_bouton')}</button></div>
        <div id="msg-suppr" role="alert" hidden style="margin-top:12px"></div>
      </form>
    </section>`}`;
  main.removeAttribute('aria-busy');

  // Depuis la démo, « créer un compte » doit d'abord quitter la session de démo
  $('#creer-compte')?.addEventListener('click', (e) => {
    e.preventDefault();
    session.quitter('/connexion?mode=inscription');
  });

  // --- Informations ---
  $('#form-infos').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const u = await occupe(e.submitter, () => api('PUT', '/me', {
        nom: $('#nom').value, email: $('#email').value, ecole: $('#ecole').value, formation: $('#formation').value,
      }));
      session.enregistrer({ user: u });
      $('.avatar').textContent = initiales(u.nom);
      $('.big-avatar').textContent = initiales(u.nom);
      $('h1').textContent = u.nom;
      message($('#msg-infos'), t('profil.enregistre'), 'ok');
    } catch (err) { messageErreur($('#msg-infos'), err); }
  });

  // --- Préférences (enregistrées tout de suite) ---
  $('#langue').addEventListener('change', (e) => changerLangue(e.target.value));
  $('#theme').addEventListener('click', async (e) => {
    const bouton = e.currentTarget;
    const sombre = bouton.getAttribute('aria-checked') !== 'true';
    bouton.setAttribute('aria-checked', String(sombre));
    appliquerTheme(sombre ? 'sombre' : 'clair');
    try {
      session.enregistrer({ user: await api('PUT', '/me', { theme: sombre ? 'sombre' : 'clair' }) });
    } catch (err) { toast(err.message); }
  });
  $('#delai').addEventListener('change', async (e) => {
    try {
      session.enregistrer({ user: await api('PUT', '/me', { delai_relance: Number(e.target.value) }) });
      toast(t('toast.delai', { n: e.target.value }));
    } catch (err) { toast(err.message); }
  });
  $('#export').addEventListener('click', () => exporterCsv().catch((err) => toast(err.message)));

  // --- Installation (PWA) ---
  const txt = $('#txt-install');
  const btn = $('#btn-install');
  function majInstallation() {
    btn.hidden = true;
    if (estInstallee()) txt.textContent = t('profil.installee');
    else if (invitationInstallation) {
      txt.textContent = t('profil.installer_aide');
      btn.hidden = false;
    } else txt.innerHTML = t(ios ? 'profil.installer_ios' : 'profil.installer_menu');
  }
  majInstallation();
  document.addEventListener('cap:installable', majInstallation);
  btn.addEventListener('click', async () => {
    if (!invitationInstallation) return;
    invitationInstallation.prompt();
    await invitationInstallation.userChoice;
    invitationInstallation = null;
    majInstallation();
  });

  // --- Mot de passe ---
  $('#form-mdp')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await occupe(e.submitter, () => api('PUT', '/me/mot-de-passe', { actuel: $('#mdp-actuel').value, nouveau: $('#mdp-nouveau').value }));
      e.target.reset();
      message($('#msg-mdp'), t('profil.mdp_change'), 'ok');
    } catch (err) { messageErreur($('#msg-mdp'), err); }
  });

  // --- Session et suppression ---
  $('#deconnexion').addEventListener('click', () => session.quitter());
  $('#supprimer')?.addEventListener('click', () => {
    $('#form-suppr').hidden = false;
    $('#mdp-suppr').focus();
  });
  $('#form-suppr')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!confirm(t('confirmer.supprimer_compte'))) return;
    try {
      await api('DELETE', '/me', { mot_de_passe: $('#mdp-suppr').value });
      localStorage.removeItem('cap-token');
      localStorage.removeItem('cap-user');
      location.href = '/';
    } catch (err) { messageErreur($('#msg-suppr'), err); }
  });
})().catch((e) => erreurPage(main, e));
