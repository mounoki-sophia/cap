// =====================================================================
// Cap : fonctions partagées par toutes les pages
// (les textes viennent de i18n.js, chargé avant ce fichier)
// =====================================================================

const CLES_STATUTS = ['envoyee', 'entretien', 'refus', 'acceptee'];
const CLES_EVENEMENTS = ['entretien', 'appel', 'test_technique'];
const statut = (k) => t(`statut.${k}`);
const statutPluriel = (k, n) => t(n > 1 ? `statuts.${k}` : `statut.${k}`);
const typeEvenement = (k) => t(`evenement.${k}`);

// Valeurs proposées dans le formulaire (données saisies : en français, comme les annonces)
const SOURCES = ['LinkedIn', 'Indeed', 'Welcome to the Jungle', 'HelloWork', 'JobTeaser', 'France Travail',
  'Site carrière', 'Candidature spontanée', 'Salon étudiant', 'Réseau / recommandation', 'Autre'];
const RYTHMES = ['3 semaines / 1 semaine', '2 semaines / 2 semaines', '1 semaine / 1 semaine', '2 jours / 3 jours', '3 jours / 2 jours', '1 mois / 1 mois'];
const DUREES = ['6 mois', '1 an', '2 ans', '3 ans'];

// --- Icônes (SVG en ligne) -------------------------------------------------------
const ICONES = {
  logo: (taille = 34, fond = '#FFFFFF', c1 = '#0B1E4A') =>
    `<svg width="${taille}" height="${taille}" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="${fond}"/><path d="M46 18 L18 29.5 L31 33 Z" fill="${c1}"/><path d="M46 18 L31 33 L34.5 46 Z" fill="#3B6EF5"/></svg>`,
  plus: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  etoile: (on) => `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="${on ? '#F2A900' : 'none'}" stroke="${on ? '#F2A900' : '#A3ACBF'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  menu: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg>',
  lien: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  crayon: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  importer: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>',
  exporter: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>',
  ok: (t = 20) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink:0"><circle cx="12" cy="12" r="11" fill="#1F9D62"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  alerte: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink:0"><circle cx="12" cy="12" r="11" fill="#D1432F"/><path d="M12 7v6M12 16.5v.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  oeil: (barre) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>${barre ? '<path d="M3 3l18 18"/>' : ''}</svg>`,
};

// --- Session -----------------------------------------------------------------------
const session = {
  get token() { return localStorage.getItem('cap-token'); },
  get user() { try { return JSON.parse(localStorage.getItem('cap-user')); } catch { return null; } },
  enregistrer({ token, user }) {
    if (token) localStorage.setItem('cap-token', token);
    if (user) {
      localStorage.setItem('cap-user', JSON.stringify(user));
      appliquerTheme(user.theme);
    }
  },
  quitter(vers = '/connexion') {
    localStorage.removeItem('cap-token');
    localStorage.removeItem('cap-user');
    location.href = vers;
  },
};

function exigerConnexion() {
  if (!session.token) location.replace('/connexion');
}

function appliquerTheme(theme) {
  localStorage.setItem('cap-theme', theme);
  if (theme === 'sombre') document.documentElement.dataset.theme = 'sombre';
  else delete document.documentElement.dataset.theme;
}

// --- Appels à l'API --------------------------------------------------------------------
// Les erreurs du serveur ont un code : on affiche sa traduction s'il y en a une.
class ErreurCap extends Error {
  constructor(code, message) {
    super(code && aTraduction(`erreur.${code}`) ? t(`erreur.${code}`) : message || t('erreur.ERREUR_SERVEUR'));
    this.code = code;
  }
}

async function api(method, url, body, options = {}) {
  const init = { method, headers: {} };
  if (session.token) init.headers.Authorization = `Bearer ${session.token}`;
  if (options.texte !== undefined) {
    init.headers['Content-Type'] = 'text/csv';
    init.body = options.texte;
  } else if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  let rep;
  try {
    rep = await fetch('/api' + url, init);
  } catch {
    throw new ErreurCap('HORS_LIGNE');
  }
  // Jeton expiré ou compte supprimé : retour à la connexion
  if (rep.status === 401 && session.token && !url.startsWith('/auth')) {
    session.quitter();
    throw new ErreurCap('SESSION_EXPIREE');
  }
  if (rep.status === 204) return null;
  if (options.brut && rep.ok) return rep;
  const data = await rep.json().catch(() => ({}));
  if (!rep.ok) throw new ErreurCap(data.code, data.erreur);
  return data;
}

// --- Affichage ---------------------------------------------------------------------------
function esc(v) {
  return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const badge = (s) => `<span class="badge badge-${s}">${statut(s)}</span>`;
const dot = (s) => `<span class="dot dot-${s}" aria-hidden="true"></span>`;
const chip = (txt) => (txt ? `<span class="chip">${esc(txt)}</span>` : '');
const tiret = '<span class="muted">—</span>';
const initiales = (nom) => (nom || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((m) => m[0].toUpperCase()).join('');

const pad = (n) => String(n).padStart(2, '0');
function aujourdhui(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function ajouterJours(iso, n) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return aujourdhui(d);
}
const enDate = (iso) => new Date(String(iso).length === 10 ? iso + 'T12:00:00' : iso);

// '2026-12-17' → '17 déc.' / '17 Dec' (avec l'année si demandé)
function dateCourte(iso, annee = false) {
  if (!iso) return '—';
  return enDate(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', ...(annee ? { year: 'numeric' } : {}) });
}
// '2026-12-19T14:30' → 'sam. 19 déc. à 14:30' / 'Sat 19 Dec at 14:30'
function dateHeure(iso) {
  const d = enDate(iso);
  return t('date.a', {
    jour: d.toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' }),
    heure: d.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' }),
  });
}
function joursDepuis(iso) {
  return Math.round((enDate(aujourdhui()) - enDate(iso)) / 86400000);
}
function retardRelance(iso) {
  const n = joursDepuis(iso);
  return n <= 0 ? t('relance.aujourdhui') : t(n > 1 ? 'relance.retard_pl' : 'relance.retard', { n });
}
function dateChip(iso, principal) {
  const d = enDate(iso);
  return `<div class="date-chip ${principal ? 'next' : ''}" aria-hidden="true"><b>${d.getDate()}</b><span>${d.toLocaleDateString(LOCALE, { month: 'short' })}</span></div>`;
}

// Texte d'une ligne d'historique, dans la langue choisie
function ligneHistorique(h) {
  const d = h.donnees;
  if (!d) return { titre: h.titre, detail: h.detail }; // anciennes lignes
  switch (h.type) {
    case 'creation': return { titre: t('histo.creation'), detail: d.source ? t('histo.via', { source: d.source }) : null };
    case 'statut': return { titre: t('histo.statut'), detail: `${statut(d.de)} → ${statut(d.vers)}` };
    case 'relance': return { titre: t('histo.relance'), detail: d.contact ? t('histo.a', { contact: d.contact }) : null };
    case 'evenement': return {
      titre: t(`histo.evenement.${d.type}`),
      detail: dateHeure(d.date_heure) + (d.lieu ? ` · ${d.lieu}` : ''),
    };
    default: return { titre: h.titre, detail: h.detail };
  }
}

// Petite notification en bas de l'écran
let minuteurToast;
function toast(texte) {
  let el = $('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.textContent = texte;
  el.hidden = false;
  clearTimeout(minuteurToast);
  minuteurToast = setTimeout(() => { el.hidden = true; }, 3500);
}

// Message dans un encadré. « html » : texte déjà échappé (ou constant).
function message(el, html, type = 'erreur') {
  if (!html) { el.hidden = true; el.innerHTML = ''; return; }
  el.className = `message message-${type}`;
  el.innerHTML = `${type === 'ok' ? ICONES.ok() : type === 'erreur' ? ICONES.alerte : ''}<span>${html}</span>`;
  el.hidden = false;
}
const messageErreur = (el, err) => message(el, esc(err.message));

// Bouton occupé pendant une action (évite les doubles clics)
async function occupe(bouton, action) {
  if (bouton) bouton.disabled = true;
  try { return await action(); } finally { if (bouton) bouton.disabled = false; }
}

// Erreur affichée à la place du contenu d'une page
function erreurPage(main, err) {
  main.removeAttribute('aria-busy');
  main.innerHTML = `<p class="message message-erreur">${ICONES.alerte}<span>${esc(err.message)}</span></p>`;
}

// --- Barre de navigation de l'application ----------------------------------------------
function barre(active) {
  const user = session.user;
  const liens = [
    ['tableau-de-bord', '/tableau-de-bord', t('nav.tableau')],
    ['candidatures', '/candidatures', t('nav.candidatures')],
    ['statistiques', '/statistiques', t('nav.statistiques')],
  ];
  const header = document.createElement('header');
  header.className = 'topbar';
  header.innerHTML = `
    <div class="topbar-in">
      <a class="brand" href="/tableau-de-bord" aria-label="${t('nav.accueil_app')}">${ICONES.logo()}<span class="brand-name">cap</span></a>
      <nav class="nav" aria-label="${t('nav.principale')}">
        ${liens.map(([id, href, label]) => `<a href="${href}" ${id === active ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
      </nav>
      <div class="topbar-actions">
        ${boutonLangue('lang-sombre')}
        <a class="btn btn-primary" href="/formulaire" aria-label="${t('nav.nouvelle')}">${ICONES.plus}<span class="btn-label">${t('nav.nouvelle')}</span></a>
        <a class="avatar" href="/profil" aria-label="${t('nav.profil')}" ${active === 'profil' ? 'aria-current="page"' : ''}>${esc(initiales(user?.nom))}</a>
      </div>
    </div>`;
  document.body.prepend(header);
}

// --- Menu contextuel (bouton « ⋯ ») ---------------------------------------------------------
function ouvrirMenu(bouton, items) {
  fermerMenu();
  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.setAttribute('role', 'menu');
  menu.innerHTML = items.map((it, i) => {
    if (it === '-') return '<hr>';
    if (it.label) return `<div class="menu-label">${esc(it.label)}</div>`;
    return `<button type="button" role="menuitem" data-i="${i}" class="${it.danger ? 'danger' : ''}">${esc(it.texte)}</button>`;
  }).join('');
  document.body.append(menu);
  bouton.setAttribute('aria-expanded', 'true');

  const r = bouton.getBoundingClientRect();
  const largeur = menu.offsetWidth;
  const hauteur = menu.offsetHeight;
  const enBas = r.bottom + hauteur + 8 < innerHeight;
  menu.style.top = `${window.scrollY + (enBas ? r.bottom + 6 : r.top - hauteur - 6)}px`;
  menu.style.left = `${Math.max(8, Math.min(window.scrollX + r.right - largeur, window.scrollX + innerWidth - largeur - 8))}px`;
  menu.dataset.pour = bouton.dataset.menu || '';

  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    fermerMenu();
    Promise.resolve(items[b.dataset.i].action()).catch((err) => toast(err.message));
  });
  menu.addEventListener('keydown', (e) => {
    const boutons = $$('button', menu);
    const i = boutons.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); boutons[(i + 1) % boutons.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); boutons[(i - 1 + boutons.length) % boutons.length].focus(); }
    if (e.key === 'Escape' || e.key === 'Tab') { fermerMenu(); bouton.focus(); }
  });
  menu.querySelector('button')?.focus();
  setTimeout(() => document.addEventListener('click', fermerMenuDehors), 0);
}
function fermerMenuDehors(e) {
  if (!e.target.closest('.menu')) fermerMenu();
}
function fermerMenu() {
  $$('[aria-expanded="true"][data-menu]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  $('.menu')?.remove();
  document.removeEventListener('click', fermerMenuDehors);
}

// Actions communes sur une candidature (liste, Kanban)
function menuCandidature(bouton, c, apres) {
  ouvrirMenu(bouton, [
    { texte: t('menu.ouvrir'), action: () => { location.href = `/fiche?id=${c.id}`; } },
    { texte: t('menu.modifier'), action: () => { location.href = `/formulaire?id=${c.id}`; } },
    '-',
    { label: t('menu.changer_statut') },
    ...CLES_STATUTS.filter((k) => k !== c.statut).map((k) => ({
      texte: statut(k),
      action: async () => {
        await api('PUT', `/candidatures/${c.id}`, { statut: k });
        toast(`${c.entreprise} : ${statut(k)}`);
        apres();
      },
    })),
    '-',
    {
      texte: t('menu.supprimer'), danger: true,
      action: async () => {
        if (!confirm(t('confirmer.supprimer', { entreprise: c.entreprise }))) return;
        await api('DELETE', `/candidatures/${c.id}`);
        toast(t('toast.supprimee'));
        apres();
      },
    },
  ]);
}

// Import d'un fichier CSV choisi par l'utilisateur
function choisirCsv(apres) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.csv,text/csv';
  input.addEventListener('change', async () => {
    const fichier = input.files[0];
    if (!fichier) return;
    try {
      const r = await api('POST', '/import', undefined, { texte: await fichier.text() });
      let txt = t(r.importees > 1 ? 'import.ok_pl' : 'import.ok', { n: r.importees });
      if (r.ignorees) txt += t(r.ignorees > 1 ? 'import.ignorees_pl' : 'import.ignorees', { n: r.ignorees });
      toast(txt);
      apres(r);
    } catch (e) {
      alert(t('import.impossible', { message: e.message }));
    }
  });
  input.click();
}

// Téléchargement du fichier CSV (protégé : on passe par l'API avec le jeton)
async function exporterCsv() {
  const rep = await api('GET', `/export.csv?lang=${LANG}`, undefined, { brut: true });
  const url = URL.createObjectURL(await rep.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: `${t('export.fichier')}-${aujourdhui()}.csv` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// --- Application installable (PWA) -----------------------------------------------------------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
let invitationInstallation = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  invitationInstallation = e;
  document.dispatchEvent(new Event('cap:installable'));
});
const estInstallee = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
