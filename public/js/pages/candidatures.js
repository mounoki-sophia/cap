// Mes candidatures : vue liste (filtres, recherche) et vue Kanban (glisser-déposer)
exigerConnexion();
barre('candidatures');
const main = $('#main');

const params = new URLSearchParams(location.search);
const vue = params.get('vue') === 'kanban' ? 'kanban' : 'liste';
const statutInitial = params.get('statut');
const filtres = { statut: CLES_STATUTS.includes(statutInitial) ? statutInitial : '', q: '', source: '', priorite: false };
let lignes = [];

main.innerHTML = `
  <div class="page-head">
    <div><h1>${t('liste.titre')}</h1><p id="sous-titre">&nbsp;</p></div>
    <div class="inline" style="flex:none">
      <button type="button" class="btn" id="import">${ICONES.importer}${t('liste.importer')}</button>
      <nav class="segmented" aria-label="${t('liste.affichage')}">
        <a href="/candidatures" ${vue === 'liste' ? 'aria-current="page"' : ''}>${t('liste.vue_liste')}</a>
        <a href="/candidatures?vue=kanban" ${vue === 'kanban' ? 'aria-current="page"' : ''}>${t('liste.vue_kanban')}</a>
      </nav>
    </div>
  </div>
  <section class="${vue === 'liste' ? 'card' : ''}">
    <div class="toolbar">
      <label class="sr-only" for="recherche">${t('liste.rechercher')}</label>
      <input type="search" id="recherche" placeholder="${t('liste.recherche_ph')}">
      <label class="sr-only" for="source">${t('champ.source')}</label>
      <select id="source"><option value="">${t('liste.toutes_sources')}</option></select>
      <label class="check"><input type="checkbox" id="prioritaires"> ${t('liste.prioritaires')}</label>
    </div>
    ${vue === 'liste' ? `<div class="filters" id="filtres" role="group" aria-label="${t('liste.filtrer_statut')}"></div>` : ''}
    <div id="contenu" aria-live="polite"></div>
  </section>`;

$('#import').addEventListener('click', () => choisirCsv(() => rafraichir()));

// --- Filtres -----------------------------------------------------------------------
let minuteur;
$('#recherche').addEventListener('input', (e) => {
  clearTimeout(minuteur);
  minuteur = setTimeout(() => { filtres.q = e.target.value.trim(); afficher().catch((err) => toast(err.message)); }, 250);
});
$('#source').addEventListener('change', (e) => { filtres.source = e.target.value; afficher().catch((err) => toast(err.message)); });
$('#prioritaires').addEventListener('change', (e) => { filtres.priorite = e.target.checked; afficher().catch((err) => toast(err.message)); });

async function afficherFiltres() {
  const [stats, sugg] = await Promise.all([api('GET', '/stats'), api('GET', '/suggestions')]);
  const sel = $('#source');
  const actuelle = sel.value;
  sel.innerHTML = `<option value="">${t('liste.toutes_sources')}</option>`
    + sugg.sources.map((s) => `<option value="${esc(s)}" ${s === actuelle ? 'selected' : ''}>${esc(s)}</option>`).join('');

  $('#sous-titre').textContent = stats.total
    ? `${t(stats.total > 1 ? 'liste.nb_pl' : 'liste.nb', { n: stats.total })} · ${t(vue === 'liste' ? 'liste.aide_liste' : 'liste.aide_kanban')}`
    : t('liste.aucune');

  if (vue !== 'liste') return;
  const boutons = [['', t('liste.toutes'), stats.total], ...CLES_STATUTS.map((k) => [k, t(`statuts.${k}`), stats.par_statut[k]])];
  $('#filtres').innerHTML = boutons.map(([k, label, n]) =>
    `<button type="button" class="filter" data-statut="${k}" aria-pressed="${k === filtres.statut}">${label}<span>${n}</span></button>`).join('');
}

if (vue === 'liste') {
  $('#filtres').addEventListener('click', (e) => {
    const b = e.target.closest('[data-statut]');
    if (!b) return;
    filtres.statut = b.dataset.statut;
    $$('#filtres .filter').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    history.replaceState(null, '', filtres.statut ? `?statut=${filtres.statut}` : location.pathname);
    afficher().catch((err) => toast(err.message));
  });
}

function charger() {
  const q = new URLSearchParams();
  if (filtres.statut && vue === 'liste') q.set('statut', filtres.statut);
  if (filtres.q) q.set('q', filtres.q);
  if (filtres.source) q.set('source', filtres.source);
  if (filtres.priorite) q.set('priorite', '1');
  return api('GET', `/candidatures?${q}`);
}

// --- Éléments communs ------------------------------------------------------------------
function etoile(c) {
  const label = t(c.priorite ? 'action.retirer_prio' : 'action.marquer_prio');
  return `<button type="button" class="star-btn" data-prio="${c.id}" aria-pressed="${c.priorite}" aria-label="${label} : ${esc(c.entreprise)}">${ICONES.etoile(c.priorite)}</button>`;
}
const boutonMenu = (c, style = '') => `<button type="button" class="icon-btn icon-btn-sm" ${style} data-menu="${c.id}" aria-haspopup="menu" aria-expanded="false" aria-label="${t('action.actions_pour', { entreprise: esc(c.entreprise) })}">${ICONES.menu}</button>`;

// --- Vue liste -----------------------------------------------------------------------------
function liste(rows) {
  const today = aujourdhui();
  return `<div class="table-wrap"><table style="min-width:980px">
    <thead><tr><th><span class="sr-only">${t('champ.priorite')}</span></th><th>${t('champ.entreprise')}</th><th>${t('champ.poste')}</th><th>${t('champ.ville')}</th><th>${t('champ.source')}</th><th>${t('champ.rythme')}</th><th>${t('champ.envoyee_le')}</th><th>${t('champ.relance')}</th><th>${t('champ.statut')}</th><th><span class="sr-only">${t('action.actions')}</span></th></tr></thead>
    <tbody>${rows.map((c) => {
      const enRetard = c.statut === 'envoyee' && c.date_relance && c.date_relance <= today;
      const relance = c.statut !== 'envoyee' || !c.date_relance ? tiret
        : `<span class="${enRetard ? 'late' : ''}">${dateCourte(c.date_relance)}</span>`;
      return `<tr>
        <td style="width:40px">${etoile(c)}</td>
        <td><a class="strong" href="/fiche?id=${c.id}">${esc(c.entreprise)}</a></td>
        <td>${esc(c.poste)}</td>
        <td>${esc(c.ville) || tiret}</td>
        <td>${chip(c.source) || tiret}</td>
        <td class="nowrap muted">${esc(c.rythme) || '—'}</td>
        <td class="nowrap">${dateCourte(c.date_envoi)}</td>
        <td class="nowrap">${relance}</td>
        <td>${badge(c.statut)}</td>
        <td style="text-align:right">${boutonMenu(c)}</td>
      </tr>`;
    }).join('')}</tbody></table></div>`;
}

// --- Vue Kanban ------------------------------------------------------------------------------
function kanban(rows) {
  const today = aujourdhui();
  return `<div class="kanban-wrap"><div class="kanban">${CLES_STATUTS.map((s) => {
    const cartes = rows.filter((c) => c.statut === s);
    return `<section class="col" data-col="${s}" style="border-top-color:var(--${s}-dot)" aria-label="${t(`statuts.${s}`)}">
      <div class="col-head">${statutPluriel(s, cartes.length)}<span class="col-count">${cartes.length}</span></div>
      ${cartes.map((c) => {
        const retard = c.statut === 'envoyee' && c.date_relance && c.date_relance <= today
          ? `<div class="late" style="font-size:13px;margin-top:8px">${retardRelance(c.date_relance)}</div>` : '';
        const infos = [c.ville, c.rythme].filter(Boolean).map(esc);
        infos.push(t('tableau.envoyee_le', { date: dateCourte(c.date_envoi) }));
        return `<article class="kcard" draggable="true" data-id="${c.id}">
          <div class="kcard-top">${chip(c.source) || '<span></span>'}<span style="display:flex;gap:2px">${etoile(c)}${boutonMenu(c, 'style="border:none;width:32px;height:32px"')}</span></div>
          <a class="kcard-title" href="/fiche?id=${c.id}">${esc(c.entreprise)}</a>
          <div class="list-meta">${esc(c.poste)}</div>
          <div class="kcard-meta">${infos.join(' · ')}</div>
          ${retard}
        </article>`;
      }).join('')}
      <div class="drop-hint" hidden>${t('liste.deposer')}</div>
    </section>`;
  }).join('')}</div></div>`;
}

async function afficher() {
  lignes = await charger();
  const contenu = $('#contenu');
  main.removeAttribute('aria-busy');
  if (!lignes.length) {
    const filtre = filtres.q || filtres.source || filtres.priorite || filtres.statut;
    contenu.innerHTML = filtre
      ? `<p class="empty">${t('liste.aucun_resultat')}</p>`
      : `<div class="empty"><p>${t('liste.aucune')}</p><a class="btn btn-primary" style="margin-top:16px" href="/formulaire">${t('liste.ajouter_premiere')}</a></div>`;
    return;
  }
  contenu.innerHTML = vue === 'liste' ? liste(lignes) : kanban(lignes);
}

function rafraichir() {
  return Promise.all([afficherFiltres(), afficher()]).catch((e) => erreurPage(main, e));
}

// --- Actions (étoile, menu) --------------------------------------------------------------------
$('#contenu').addEventListener('click', async (e) => {
  const prio = e.target.closest('[data-prio]');
  if (prio) {
    e.preventDefault();
    const on = prio.getAttribute('aria-pressed') !== 'true';
    try {
      await api('PUT', `/candidatures/${prio.dataset.prio}`, { priorite: on });
      const c = lignes.find((x) => x.id === Number(prio.dataset.prio));
      if (c) c.priorite = on;
      prio.setAttribute('aria-pressed', String(on));
      prio.setAttribute('aria-label', `${t(on ? 'action.retirer_prio' : 'action.marquer_prio')} : ${c?.entreprise ?? ''}`);
      prio.innerHTML = ICONES.etoile(on);
      if (filtres.priorite && !on) await afficher();
    } catch (err) { toast(err.message); }
    return;
  }
  const bouton = e.target.closest('[data-menu]');
  if (bouton) {
    e.preventDefault();
    e.stopPropagation();
    const c = lignes.find((x) => x.id === Number(bouton.dataset.menu));
    if (c) menuCandidature(bouton, c, rafraichir);
  }
});

// --- Glisser-déposer (Kanban) ---------------------------------------------------------------------
if (vue === 'kanban') {
  let glissee = null;
  const contenu = $('#contenu');
  contenu.addEventListener('dragstart', (e) => {
    const carte = e.target.closest('.kcard');
    if (!carte) return;
    glissee = carte;
    carte.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', carte.dataset.id);
    $$('.col').forEach((col) => { if (col !== carte.closest('.col')) $('.drop-hint', col).hidden = false; });
  });
  contenu.addEventListener('dragend', () => {
    glissee?.classList.remove('dragging');
    glissee = null;
    $$('.col').forEach((col) => { col.classList.remove('over'); $('.drop-hint', col).hidden = true; });
  });
  contenu.addEventListener('dragover', (e) => {
    const col = e.target.closest('.col');
    if (!col || !glissee) return;
    e.preventDefault();
    $$('.col').forEach((c) => c.classList.toggle('over', c === col));
  });
  contenu.addEventListener('drop', async (e) => {
    const col = e.target.closest('.col');
    if (!col || !glissee) return;
    e.preventDefault();
    if (glissee.closest('.col') === col) return;
    const c = lignes.find((x) => x.id === Number(glissee.dataset.id));
    const nouveau = col.dataset.col;
    try {
      await api('PUT', `/candidatures/${c.id}`, { statut: nouveau });
      toast(`${c.entreprise} : ${statut(nouveau)}`);
      await rafraichir();
    } catch (err) { toast(err.message); }
  });
}

rafraichir();
