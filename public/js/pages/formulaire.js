// Ajout et modification d'une candidature, avec préremplissage depuis le lien d'une offre
exigerConnexion();
barre(null);
const main = $('#main');
main.classList.add('page-narrow');

const params = new URLSearchParams(location.search);
const id = params.get('id');
const CHAMPS = ['entreprise', 'poste', 'ville', 'lien', 'source', 'rythme', 'duree', 'salaire', 'statut', 'date_envoi', 'date_relance', 'contact', 'notes'];
const CHAMPS_AUTO = ['entreprise', 'poste', 'ville', 'source', 'salaire', 'duree', 'rythme'];
let priorite = false;
let relanceTouchee = Boolean(id);
let contacts = [];
let delai = session.user?.delai_relance || 7;

const options = (liste) => liste.map((v) => `<option value="${esc(v)}"></option>`).join('');
const retour = id ? `/fiche?id=${encodeURIComponent(id)}` : '/candidatures';

main.innerHTML = `
  <a class="back" href="${retour}">← ${t('action.retour')}</a>
  <div class="page-head"><div>
    <h1>${t(id ? 'form.titre_modifier' : 'form.titre_nouvelle')}</h1>
    <p>${t(id ? 'form.intro_modifier' : 'form.intro_nouvelle')}</p>
  </div></div>

  ${id ? '' : `
  <section class="card" style="border-color:#B9C9F7">
    <form id="form-lien" style="display:flex;gap:14px;align-items:flex-start" novalidate>
      <div class="icon-tile blue" style="width:44px;height:44px">${ICONES.lien}</div>
      <div style="flex:1;min-width:0">
        <h2>${t('form.lien_titre')}</h2>
        <p class="muted" style="margin-top:4px">${t('form.lien_texte')}</p>
        <div class="inline" style="margin-top:14px">
          <label class="sr-only" for="url">${t('form.lien')}</label>
          <input id="url" type="text" inputmode="url" autocomplete="off" placeholder="https://www.welcometothejungle.com/fr/companies/…">
          <button class="btn btn-primary" id="preremplir">${t('form.preremplir')}</button>
        </div>
        <div id="msg-lien" role="status" aria-live="polite" hidden style="margin-top:12px"></div>
      </div>
    </form>
  </section>`}

  <form id="form" class="stack" novalidate>
    <div id="msg" role="alert" hidden></div>

    <section class="card">
      <div class="section-title"><span>01</span><h2>${t('form.section_offre')}</h2></div>
      <div class="fields">
        <div class="field"><label for="entreprise">${t('champ.entreprise')} <span class="req">*</span></label><input id="entreprise" list="l-entreprises" required maxlength="200" autocomplete="off"></div>
        <div class="field"><label for="poste">${t('champ.poste')} <span class="req">*</span></label><input id="poste" required maxlength="200" placeholder="${t('form.poste_ph')}"></div>
        <div class="field"><label for="ville">${t('champ.ville')}</label><input id="ville" list="l-villes" maxlength="200" autocomplete="off"></div>
        <div class="field"><label for="source">${t('champ.source')}</label><input id="source" list="l-sources" maxlength="200" autocomplete="off" placeholder="${t('form.source_ph')}"></div>
      </div>
      <div class="field" style="margin-top:16px"><label for="lien">${t('form.lien')}</label><input id="lien" type="text" inputmode="url" maxlength="2000" autocomplete="off" placeholder="${t('form.lien_ph')}"></div>
      <p class="hint" id="legende-auto" hidden><span class="auto" style="display:inline-block;width:10px;height:10px;border:1px solid #B9C9F7;border-radius:3px;vertical-align:-1px;margin-right:6px"></span>${t('form.legende_auto')}</p>
    </section>

    <section class="card">
      <div class="section-title"><span>02</span><h2>${t('form.section_alternance')}</h2></div>
      <div class="fields">
        <div class="field"><label for="rythme">${t('champ.rythme')}</label><input id="rythme" list="l-rythmes" maxlength="200" autocomplete="off" placeholder="${t('form.rythme_ph')}"></div>
        <div class="field"><label for="duree">${t('champ.duree')}</label><input id="duree" list="l-durees" maxlength="200" autocomplete="off" placeholder="${t('form.duree_ph')}"></div>
        <div class="field"><label for="salaire">${t('champ.salaire')}</label><input id="salaire" maxlength="200" placeholder="${t('form.salaire_ph')}"></div>
      </div>
    </section>

    <section class="card">
      <div class="section-title"><span>03</span><h2>${t('form.section_suivi')}</h2></div>
      <div class="fields">
        <div class="field"><label for="statut">${t('champ.statut')}</label><select id="statut">${CLES_STATUTS.map((k) => `<option value="${k}">${statut(k)}</option>`).join('')}</select></div>
        <div class="field"><span class="label" id="l-prio">${t('champ.priorite')}</span><button type="button" class="btn prio" id="prio" aria-pressed="false" aria-labelledby="l-prio prio-txt"><span id="prio-icone">${ICONES.etoile(false)}</span><span id="prio-txt">${t('form.prioritaire')}</span></button></div>
        <div class="field"><label for="date_envoi">${t('champ.date_envoi')}</label><input id="date_envoi" type="date" required></div>
        <div class="field"><label for="date_relance">${t('champ.date_relance')}</label><input id="date_relance" type="date"><p class="hint" id="hint-relance"></p></div>
      </div>
      <div class="field combo" style="margin-top:16px">
        <label for="contact">${t('champ.contact')}</label>
        <input id="contact" maxlength="200" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="sugg-contacts" aria-autocomplete="list" placeholder="${t('form.contact_ph')}">
        <div class="listbox" id="sugg-contacts" role="listbox" aria-label="${t('form.contacts_connus')}" hidden></div>
      </div>
    </section>

    <section class="card">
      <div class="section-title"><span>04</span><h2><label for="notes" style="font:inherit;margin:0">${t('champ.notes')}</label></h2></div>
      <textarea id="notes" maxlength="5000" placeholder="${t('form.notes_ph')}"></textarea>
    </section>

    <div class="inline">
      <button class="btn btn-primary" id="enregistrer">${t(id ? 'form.enregistrer' : 'form.ajouter')}</button>
      <a class="btn" href="${retour}">${t('action.annuler')}</a>
    </div>
  </form>

  <datalist id="l-entreprises"></datalist><datalist id="l-villes"></datalist><datalist id="l-sources"></datalist>
  <datalist id="l-rythmes"></datalist><datalist id="l-durees">${options(DUREES)}</datalist>`;

const form = $('#form');
const champ = (n) => $(`#${n}`);

// --- Priorité ---------------------------------------------------------------------------
function majPrio() {
  $('#prio').setAttribute('aria-pressed', String(priorite));
  $('#prio-icone').innerHTML = ICONES.etoile(priorite);
}
$('#prio').addEventListener('click', () => { priorite = !priorite; majPrio(); });

// --- Relance proposée automatiquement ---------------------------------------------------------
function proposerRelance() {
  if (relanceTouchee || !champ('date_envoi').value) return;
  champ('date_relance').value = champ('statut').value === 'envoyee' ? ajouterJours(champ('date_envoi').value, delai) : '';
}
champ('date_envoi').addEventListener('change', proposerRelance);
champ('statut').addEventListener('change', proposerRelance);
champ('date_relance').addEventListener('input', () => { relanceTouchee = true; });

// --- Suggestions de contacts -------------------------------------------------------------------
const boite = $('#sugg-contacts');
let actif = -1;
function fermerSuggestions() {
  boite.hidden = true;
  actif = -1;
  champ('contact').setAttribute('aria-expanded', 'false');
  champ('contact').removeAttribute('aria-activedescendant');
}
function proposerContacts() {
  const saisie = champ('contact').value.trim().toLowerCase();
  const res = saisie ? contacts.filter((x) => x.contact.toLowerCase().includes(saisie) && x.contact.toLowerCase() !== saisie).slice(0, 5) : [];
  if (!res.length) { fermerSuggestions(); return; }
  actif = -1;
  boite.innerHTML = res.map((x, i) => {
    const debut = x.contact.toLowerCase().indexOf(saisie);
    const nom = esc(x.contact.slice(0, debut)) + '<b>' + esc(x.contact.slice(debut, debut + saisie.length)) + '</b>' + esc(x.contact.slice(debut + saisie.length));
    return `<div role="option" id="opt-${i}" aria-selected="false" data-v="${esc(x.contact)}"><span>${nom}</span><small>${esc(x.entreprise)}</small></div>`;
  }).join('') + `<div class="listbox-foot">${t('form.contacts_connus')}</div>`;
  boite.hidden = false;
  champ('contact').setAttribute('aria-expanded', 'true');
}
function choisirContact(v) {
  champ('contact').value = v;
  fermerSuggestions();
}
champ('contact').addEventListener('input', proposerContacts);
champ('contact').addEventListener('keydown', (e) => {
  const opts = $$('[role="option"]', boite);
  if (boite.hidden || !opts.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    actif = (actif + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
    opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === actif)));
    champ('contact').setAttribute('aria-activedescendant', opts[actif].id);
  } else if (e.key === 'Enter' && actif >= 0) {
    e.preventDefault();
    choisirContact(opts[actif].dataset.v);
  } else if (e.key === 'Escape') {
    fermerSuggestions();
  }
});
boite.addEventListener('mousedown', (e) => {
  const o = e.target.closest('[role="option"]');
  if (o) { e.preventDefault(); choisirContact(o.dataset.v); }
});
champ('contact').addEventListener('blur', () => setTimeout(fermerSuggestions, 150));

// --- Préremplissage depuis le lien -----------------------------------------------------------------
const avecHttps = (url) => (url && !/^https?:\/\//i.test(url) ? `https://${url}` : url);
let lectureEnCours = false;

async function preremplir(urlSaisie) {
  const url = avecHttps(urlSaisie.trim());
  const msg = $('#msg-lien');
  if (!url) { message(msg, t('erreur.OFFRE_LIEN_INVALIDE')); return; }
  if (lectureEnCours) return;
  lectureEnCours = true;
  $('#url').value = url;
  message(msg, t('form.lecture'), 'info');
  $('#preremplir').disabled = true;
  try {
    const r = await api('POST', '/extraire', { url });
    $$('.auto').forEach((el) => el.classList.remove('auto'));
    for (const k of CHAMPS_AUTO) {
      if (r[k]) { champ(k).value = r[k]; champ(k).classList.add('auto'); }
    }
    champ('lien').value = r.lien;
    $('#legende-auto').hidden = false;

    const n = r.champs.length;
    const hote = esc(new URL(r.lien).hostname.replace(/^www\./, ''));
    const cle = { page: 'form.rempli_page', lien: 'form.rempli_lien', titre: 'form.rempli_titre' }[r.origine];
    let texte = t(cle, { n, hote, s: n > 1 ? 's' : '' });
    if (r.expiree) texte += ` <strong>${t('form.expiree')}</strong>`;
    message(msg, texte, 'ok');
    (r.entreprise && r.poste ? champ('contact') : champ(r.entreprise ? 'poste' : 'entreprise')).focus();
  } catch (e) {
    champ('lien').value = url;
    message(msg, `${esc(e.message)} ${t('form.lien_garde')}`);
  } finally {
    lectureEnCours = false;
    $('#preremplir').disabled = false;
  }
}

if (!id) {
  $('#form-lien').addEventListener('submit', (e) => {
    e.preventDefault();
    preremplir($('#url').value);
  });
  // Coller dans le cadre du haut lance la lecture tout de suite
  $('#url').addEventListener('paste', () => setTimeout(() => preremplir($('#url').value), 0));
  // Un lien collé plus bas (« Lien de l'offre ») la lance aussi, tant que le formulaire est vide
  champ('lien').addEventListener('change', () => {
    if (champ('entreprise').value.trim() || champ('poste').value.trim() || !champ('lien').value.trim()) return;
    $('#form-lien').scrollIntoView({ block: 'center', behavior: 'smooth' });
    preremplir(champ('lien').value);
  });
}
$$('#form input').forEach((el) => el.addEventListener('input', () => el.classList.remove('auto')));

// --- Enregistrement -------------------------------------------------------------------------------------
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(CHAMPS.map((k) => [k, champ(k).value.trim()]));
  data.priorite = priorite;
  data.lien = avecHttps(data.lien);
  if (!data.entreprise || !data.poste) {
    message($('#msg'), t('form.obligatoires'));
    champ(data.entreprise ? 'poste' : 'entreprise').focus();
    return;
  }
  if (!data.date_envoi) {
    message($('#msg'), t('erreur.DATE_ENVOI_OBLIGATOIRE'));
    champ('date_envoi').focus();
    return;
  }
  try {
    const r = await occupe($('#enregistrer'), () => (id
      ? api('PUT', `/candidatures/${encodeURIComponent(id)}`, data)
      : api('POST', '/candidatures', data)));
    location.href = `/fiche?id=${r.id}`;
  } catch (err) {
    messageErreur($('#msg'), err);
    $('#msg').scrollIntoView({ block: 'center' });
  }
});

// --- Chargement -------------------------------------------------------------------------------------------
(async () => {
  const [sugg, me] = await Promise.all([api('GET', '/suggestions'), api('GET', '/me')]);
  delai = me.delai_relance;
  contacts = sugg.contacts;
  $('#l-entreprises').innerHTML = options(sugg.entreprises);
  $('#l-villes').innerHTML = options(sugg.villes);
  $('#l-sources').innerHTML = options([...new Set([...sugg.sources, ...SOURCES])]);
  $('#l-rythmes').innerHTML = options([...new Set([...sugg.rythmes, ...RYTHMES])]);

  if (id) {
    const c = await api('GET', `/candidatures/${encodeURIComponent(id)}`);
    document.title = `${t('form.titre_modifier')} · ${c.entreprise} · Cap`;
    for (const k of CHAMPS) champ(k).value = c[k] ?? '';
    priorite = c.priorite;
    majPrio();
    $('#hint-relance').textContent = t('form.relance_aide_modif');
    if (location.hash === '#notes') champ('notes').focus();
  } else {
    champ('date_envoi').value = aujourdhui();
    $('#hint-relance').textContent = t('form.relance_aide', { n: delai });
    proposerRelance();
    const url = params.get('url');
    if (url) preremplir(url);
    else champ('entreprise').focus();
  }
  main.removeAttribute('aria-busy');
})().catch((e) => erreurPage(main, e));
