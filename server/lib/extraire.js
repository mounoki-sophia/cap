// Préremplissage d'une candidature depuis le lien d'une offre.
//
// 1. On télécharge la page (avec des protections : pas d'adresse interne, taille et durée limitées).
// 2. On cherche le bloc « JobPosting » (schema.org en JSON-LD) que les sites d'emploi ajoutent
//    pour Google : il donne l'entreprise, le poste, la ville, souvent le salaire et la description.
// 3. À défaut, on lit le lien lui-même (Welcome to the Jungle et LinkedIn y mettent
//    l'entreprise et le poste), puis le titre de la page en dernier recours.

const dns = require('node:dns').promises;
const net = require('node:net');
const { ErreurApi } = require('./erreurs');
const { aujourdhui } = require('./dates');

const TAILLE_MAX = 3 * 1024 * 1024; // 3 Mo
const DELAI_MS = Number(process.env.EXTRAIRE_DELAI_MS) || 8000;
const MAX_REDIRECTIONS = 4;

// ---------------------------------------------------------------------------------
// Source de la candidature, d'après le nom du site

const SOURCES = [
  [/welcometothejungle\./, 'Welcome to the Jungle'],
  [/(^|\.)indeed\./, 'Indeed'],
  [/(^|\.)linkedin\./, 'LinkedIn'],
  [/hellowork\./, 'HelloWork'],
  [/jobteaser\./, 'JobTeaser'],
  [/(^|\.)apec\./, 'Apec'],
  [/francetravail\.|pole-emploi\./, 'France Travail'],
  [/monster\./, 'Monster'],
  [/glassdoor\./, 'Glassdoor'],
  [/1jeune1solution\./, '1jeune1solution'],
  [/labonnealternance\.|alternance\.emploi\.gouv/, 'La bonne alternance'],
  [/(^|\.)studentjob\./, 'StudentJob'],
  [/(^|\.)meteojob\./, 'Meteojob'],
];

function sourceDepuis(hostname) {
  for (const [re, nom] of SOURCES) if (re.test(hostname)) return nom;
  return 'Site carrière';
}

// ---------------------------------------------------------------------------------
// Sécurité : on refuse les adresses du réseau interne (protection « SSRF »)

function ipPrivee(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v6 = ip.toLowerCase();
  if (v6.startsWith('::ffff:')) return ipPrivee(v6.slice(7));
  return v6 === '::1' || v6 === '::' || v6.startsWith('fc') || v6.startsWith('fd') || v6.startsWith('fe80');
}

async function verifierAdresse(url) {
  if (!['http:', 'https:'].includes(url.protocol)) throw new ErreurApi('OFFRE_LIEN_INVALIDE', 422);
  if (process.env.AUTORISER_URL_LOCALES === '1') return; // uniquement pour les tests automatisés
  const hote = url.hostname.replace(/^\[|\]$/g, '');
  const ips = net.isIP(hote) ? [hote] : (await dns.lookup(hote, { all: true }).catch(() => [])).map((r) => r.address);
  if (!ips.length) throw new ErreurApi('OFFRE_SITE_INTROUVABLE', 422);
  if (ips.some(ipPrivee)) throw new ErreurApi('OFFRE_LIEN_INTERDIT', 422);
}

// ---------------------------------------------------------------------------------
// Téléchargement

// Décode le texte selon l'encodage annoncé (beaucoup de vieux sites sont en ISO-8859-1)
function decoderTexte(octets, typeContenu) {
  let charset = /charset=["']?([\w-]+)/i.exec(typeContenu || '')?.[1];
  if (!charset) {
    const debut = octets.subarray(0, 4096).toString('latin1');
    charset = /<meta[^>]+charset=["']?([\w-]+)/i.exec(debut)?.[1];
  }
  try {
    return new TextDecoder(charset || 'utf-8').decode(octets);
  } catch {
    return new TextDecoder('utf-8').decode(octets);
  }
}

async function telecharger(lien) {
  let url = new URL(lien);
  for (let i = 0; i <= MAX_REDIRECTIONS; i++) {
    await verifierAdresse(url);
    let rep;
    try {
      rep = await fetch(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(DELAI_MS),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.5',
        },
      });
    } catch {
      throw new ErreurApi('OFFRE_INACCESSIBLE', 422);
    }

    const location = rep.headers.get('location');
    if (rep.status >= 300 && rep.status < 400 && location) {
      url = new URL(location, url);
      continue;
    }
    if (!rep.ok) throw new ErreurApi('OFFRE_REFUSEE', 422);
    const type = rep.headers.get('content-type') || '';
    if (type && !/html|xml|text\/plain/i.test(type)) throw new ErreurApi('OFFRE_PAS_HTML', 422);

    // Lecture limitée en taille
    const morceaux = [];
    let taille = 0;
    try {
      for await (const m of rep.body) {
        taille += m.length;
        if (taille > TAILLE_MAX) break;
        morceaux.push(m);
      }
    } catch {
      throw new ErreurApi('OFFRE_INACCESSIBLE', 422);
    }
    return { html: decoderTexte(Buffer.concat(morceaux), type), url };
  }
  throw new ErreurApi('OFFRE_TROP_DE_REDIRECTIONS', 422);
}

// ---------------------------------------------------------------------------------
// Nettoyage du texte

const ENTITES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', eacute: 'é', egrave: 'è', ecirc: 'ê',
  agrave: 'à', acirc: 'â', ccedil: 'ç', ocirc: 'ô', ucirc: 'û', ugrave: 'ù', icirc: 'î', iuml: 'ï', euml: 'ë', rsquo: '’', laquo: '«', raquo: '»', ndash: '–', mdash: '—', hellip: '…', euro: '€' };

function texte(v) {
  if (v === null || v === undefined) return null;
  const t = String(v)
    .replace(/<br\s*\/?>|<\/p>|<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITES[n.toLowerCase()] ?? m)
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
  return t || null;
}
const uneLigne = (v) => texte(v)?.replace(/\s+/g, ' ') || null;

// « Développeur web (H/F) - Indeed » → « Développeur web (H/F) »
function nettoyerTitre(t) {
  if (!t) return null;
  return t
    .replace(/\s+[-–|•]\s+(Indeed|LinkedIn|Welcome to the Jungle|HelloWork|JobTeaser|Apec|France Travail|Monster|Glassdoor)(\.[a-z.]+)?\s*$/i, '')
    .replace(/^(Offre d['’]emploi|Emploi|Job)\s*[:-]\s*/i, '')
    .trim() || null;
}

// ---------------------------------------------------------------------------------
// Lecture du bloc JobPosting

function lireJson(contenu) {
  const brut = contenu.trim().replace(/^<!--|-->$/g, '').replace(/^\/\*<!\[CDATA\[\*\/|\/\*\]\]>\*\/$/g, '').trim();
  try {
    return JSON.parse(brut);
  } catch {
    // Certains sites laissent des retours à la ligne bruts dans les textes : on les remplace
    try { return JSON.parse(brut.replace(/[\u0000-\u001f]+/g, ' ')); } catch { return null; }
  }
}

function trouverJobPosting(html) {
  const blocs = html.matchAll(/<script[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi);
  for (const [, contenu] of blocs) {
    const pile = [lireJson(contenu)];
    while (pile.length) {
      const o = pile.pop();
      if (!o || typeof o !== 'object') continue;
      if (Array.isArray(o)) { pile.push(...o); continue; }
      const types = [].concat(o['@type'] || []).map((t) => String(t).toLowerCase());
      if (types.includes('jobposting')) return o;
      if (o['@graph']) pile.push(o['@graph']);
      if (o.mainEntity) pile.push(o.mainEntity);
    }
  }
  return null;
}

const premier = (v) => [].concat(v ?? [])[0];

function lireVille(job) {
  for (const lieu of [].concat(job.jobLocation || [])) {
    const adresse = lieu?.address ?? lieu;
    if (typeof adresse === 'string') return uneLigne(adresse);
    const ville = adresse?.addressLocality || adresse?.addressRegion || lieu?.name;
    if (ville) return uneLigne(ville);
  }
  if (String(job.jobLocationType || '').toUpperCase().includes('TELECOMMUTE')) return 'Télétravail';
  return null;
}

const UNITES = { HOUR: 'heure', DAY: 'jour', WEEK: 'semaine', MONTH: 'mois', YEAR: 'an' };
const euros = (n) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\u202f/g, ' ');

// { currency: 'EUR', value: { minValue: 1500, maxValue: 2000, unitText: 'MONTH' } } → « 1 500 – 2 000 € / mois »
function lireSalaire(job) {
  const s = premier(job.baseSalary);
  if (!s) return null;
  if (typeof s === 'string' || typeof s === 'number') return uneLigne(s);
  const v = typeof s.value === 'object' ? s.value : { value: s.value };
  const min = Number(v.minValue ?? v.value);
  const max = Number(v.maxValue ?? v.value);
  if (!Number.isFinite(min) && !Number.isFinite(max)) return null;
  const devise = (s.currency || v.currency || 'EUR') === 'EUR' ? '€' : (s.currency || v.currency);
  const montant = Number.isFinite(min) && Number.isFinite(max) && min !== max
    ? `${euros(min)} – ${euros(max)}`
    : euros(Number.isFinite(min) ? min : max);
  const unite = UNITES[String(v.unitText || s.unitText || '').toUpperCase()];
  return `${montant} ${devise}${unite ? ` / ${unite}` : ''}`;
}

// --- Durée et rythme, cherchés dans le texte de l'annonce ---

const NB = '(\\d{1,2})';
const UNITE_DUREE = '(mois|ans?|années?)';

function lireDuree(t) {
  if (!t) return null;
  const motifs = [
    new RegExp(`dur[ée]e(?:\\s+du\\s+contrat)?\\s*[:：-]?\\s*${NB}\\s*(?:à\\s*${NB}\\s*)?${UNITE_DUREE}`, 'i'),
    new RegExp(`alternance\\s*\\(?\\s*(?:de|d['’]une\\s+durée\\s+de)?\\s*${NB}\\s*(?:à\\s*${NB}\\s*)?${UNITE_DUREE}`, 'i'),
    new RegExp(`(?:contrat|apprentissage|professionnalisation)\\s+(?:de|d['’])\\s*${NB}\\s*(?:à\\s*${NB}\\s*)?${UNITE_DUREE}`, 'i'),
    new RegExp(`${NB}\\s*(?:à\\s*${NB}\\s*)?${UNITE_DUREE}\\s+(?:en\\s+|d['’])alternance`, 'i'),
  ];
  for (const re of motifs) {
    const m = re.exec(t);
    if (!m) continue;
    const [, a, b, u] = m;
    const n = Number(b || a);
    const unite = /^m/i.test(u) ? 'mois' : n > 1 ? 'ans' : 'an';
    if (unite === 'mois' && !b && n % 12 === 0) return `${n / 12} an${n > 12 ? 's' : ''}`;
    return b ? `${a} à ${b} ${unite}` : `${a} ${unite}`;
  }
  return null;
}

const UNITE_RYTHME = '(jours?|j\\b|semaines?|sem\\.?|mois)';
const PLACE_ENTREPRISE = '(?:en\\s+|à\\s+l[\'’]\\s*)?(?:entreprise|poste)';
const PLACE_ECOLE = '(?:en\\s+|à\\s+l[\'’]\\s*)?(?:école|ecole|formation|cours|centre\\s+de\\s+formation|cfa)';

function unite(n, u) {
  const base = /^j/i.test(u) ? 'jour' : /^s/i.test(u) ? 'semaine' : 'mois';
  return `${n} ${base}${base !== 'mois' && Number(n) > 1 ? 's' : ''}`;
}

// « 3 semaines en entreprise / 1 semaine à l'école » → « 3 semaines / 1 semaine » (entreprise / école)
function lireRythme(t) {
  if (!t) return null;
  const sep = '\\s*(?:\\/|et|-|–|,|puis)\\s*';
  const entrepriseDabord = new RegExp(`${NB}\\s*${UNITE_RYTHME}\\s*${PLACE_ENTREPRISE}${sep}${NB}\\s*${UNITE_RYTHME}\\s*${PLACE_ECOLE}`, 'i');
  const ecoleDabord = new RegExp(`${NB}\\s*${UNITE_RYTHME}\\s*${PLACE_ECOLE}${sep}${NB}\\s*${UNITE_RYTHME}\\s*${PLACE_ENTREPRISE}`, 'i');
  let m = entrepriseDabord.exec(t);
  if (m) return `${unite(m[1], m[2])} / ${unite(m[3], m[4])}`;
  m = ecoleDabord.exec(t);
  if (m) return `${unite(m[3], m[4])} / ${unite(m[1], m[2])}`;
  // « Rythme : 3 sem / 1 sem » sans préciser où
  m = new RegExp(`rythme[^:\\n]{0,30}[:：]\\s*${NB}\\s*${UNITE_RYTHME}${sep}${NB}\\s*${UNITE_RYTHME}`, 'i').exec(t);
  if (m) return `${unite(m[1], m[2])} / ${unite(m[3], m[4])}`;
  return null;
}

// ---------------------------------------------------------------------------------
// Lecture du lien lui-même (quand la page ne donne rien d'exploitable)

// Les liens n'ont pas d'accents : on remet ceux des mots les plus courants
const ACCENTS = {
  developpeur: 'développeur', developpeuse: 'développeuse', developpement: 'développement', integrateur: 'intégrateur',
  integratrice: 'intégratrice', ingenieur: 'ingénieur', ingenieure: 'ingénieure', securite: 'sécurité', reseau: 'réseau',
  reseaux: 'réseaux', systeme: 'système', systemes: 'systèmes', donnees: 'données', credit: 'crédit', societe: 'société',
  generale: 'générale', charge: 'chargé', chargee: 'chargée', comptabilite: 'comptabilité', qualite: 'qualité',
  electronique: 'électronique', electricite: 'électricité', energie: 'énergie', energies: 'énergies', mecanique: 'mécanique',
  etudes: 'études', numerique: 'numérique', strategie: 'stratégie', communaute: 'communauté', creation: 'création',
  telecom: 'télécom', telecoms: 'télécoms', reseautage: 'réseautage', equipe: 'équipe', metier: 'métier', metiers: 'métiers',
  bureautique: 'bureautique', electrique: 'électrique', securise: 'sécurisé', ingenierie: 'ingénierie', specialiste: 'spécialiste',
};
const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const deSlug = (t) => decodeURIComponent(t).replace(/[-_+]+/g, ' ').replace(/\s+/g, ' ').trim();
const accentuer = (t) => t.split(' ').map((m) => ACCENTS[m.toLowerCase()] ?? m).join(' ');
const nomEntreprise = (t) => accentuer(t).split(' ').map((m) => (m.length <= 3 && !/^(de|du|la|le|et|des)$/i.test(m) ? m.toUpperCase() : majuscule(m))).join(' ');
const titreDepuisSlug = (t) => majuscule(accentuer(t).replace(/\s+(f\s+h|h\s+f|h\s+f\s+x|f\s+h\s+x)$/i, ' (H/F)'));

function depuisLien(url) {
  const r = { entreprise: null, poste: null, ville: null };
  const chemin = url.pathname;

  // Welcome to the Jungle : /fr/companies/airbus/jobs/developpeur-python-alternance_toulouse
  let m = chemin.match(/\/companies\/([^/]+)\/jobs\/([^/?#]+)/i);
  if (m && /welcometothejungle\./.test(url.hostname)) {
    r.entreprise = nomEntreprise(deSlug(m[1]));
    const [titre, ...lieu] = m[2].split('_');
    r.poste = titreDepuisSlug(deSlug(titre));
    if (lieu.length) r.ville = deSlug(lieu.join(' ')).split(' ').map(majuscule).join(' ');
    return r;
  }

  // LinkedIn : /jobs/view/developpeur-web-alternance-at-capgemini-4012345678
  m = chemin.match(/\/jobs\/view\/(.+?)-at-(.+?)-\d{6,}\/?$/i);
  if (m && /linkedin\./.test(url.hostname)) {
    r.poste = titreDepuisSlug(deSlug(m[1]));
    r.entreprise = nomEntreprise(deSlug(m[2]));
  }
  return r;
}

// ---------------------------------------------------------------------------------
// Analyse d'une page (fonction pure, testée sans réseau)

function meta(html, nom) {
  const re = new RegExp(`<meta[^>]+(?:property|name)\\s*=\\s*["']${nom}["'][^>]*>`, 'i');
  const balise = html.match(re)?.[0];
  return balise?.match(/content\s*=\s*(?:"([^"]*)"|'([^']*)')/i)?.slice(1).find((x) => x !== undefined) ?? null;
}

function analyser(html, url, urlFinale = url) {
  const r = {
    lien: url.href, source: sourceDepuis(urlFinale.hostname),
    entreprise: null, poste: null, ville: null, salaire: null, duree: null, rythme: null,
    expiree: false, origine: 'page',
  };
  const devine = depuisLien(url);
  const job = trouverJobPosting(html);

  if (job) {
    r.poste = nettoyerTitre(uneLigne(job.title || job.name));
    const org = premier(job.hiringOrganization);
    r.entreprise = uneLigne(typeof org === 'string' ? org : org?.name || org?.legalName);
    r.ville = lireVille(job);
    r.salaire = lireSalaire(job);
    const description = texte(job.description);
    r.duree = lireDuree(description) || lireDuree(uneLigne(job.title));
    r.rythme = lireRythme(description);
    if (job.validThrough && String(job.validThrough).slice(0, 10) < aujourdhui()) r.expiree = true;
    for (const k of ['entreprise', 'ville']) if (!r[k] && devine[k]) r[k] = devine[k];
  } else if (devine.entreprise || devine.poste) {
    // Pas de fiche d'offre sur la page (offre expirée, page générale…) : le lien est plus fiable
    // que le titre de la page, qui peut n'être qu'un slogan.
    Object.assign(r, devine, { origine: 'lien' });
  } else {
    // Dernier recours : le titre de la page
    const titre = meta(html, 'og:title') || meta(html, 'twitter:title') || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
    r.poste = nettoyerTitre(uneLigne(titre));
    if (r.source === 'Site carrière') r.entreprise = uneLigne(meta(html, 'og:site_name'));
    const texteVisible = texte(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' '));
    r.duree = lireDuree(texteVisible);
    r.rythme = lireRythme(texteVisible);
    r.origine = 'titre';
  }

  for (const k of ['poste', 'entreprise', 'ville', 'salaire', 'duree', 'rythme']) if (r[k]) r[k] = r[k].slice(0, 200);
  r.champs = ['entreprise', 'poste', 'ville', 'salaire', 'duree', 'rythme'].filter((k) => r[k]).concat('source');
  return r;
}

// ---------------------------------------------------------------------------------

async function extraire(lien) {
  let url;
  try { url = new URL(String(lien || '').trim()); } catch { throw new ErreurApi('OFFRE_LIEN_INVALIDE', 422); }
  if (!['http:', 'https:'].includes(url.protocol)) throw new ErreurApi('OFFRE_LIEN_INVALIDE', 422);

  try {
    const { html, url: finale } = await telecharger(url.href);
    return analyser(html, url, finale);
  } catch (e) {
    // Le site bloque la lecture automatique : on se contente de ce que dit le lien
    const devine = depuisLien(url);
    if (e instanceof ErreurApi && e.code !== 'OFFRE_LIEN_INTERDIT' && (devine.entreprise || devine.poste)) {
      return {
        lien: url.href, source: sourceDepuis(url.hostname), ...devine, salaire: null, duree: null, rythme: null,
        expiree: false, origine: 'lien', champs: ['entreprise', 'poste', 'ville'].filter((k) => devine[k]).concat('source'),
      };
    }
    throw e;
  }
}

module.exports = { extraire, analyser, depuisLien, sourceDepuis, ipPrivee, lireDuree, lireRythme, lireSalaire };
