// Tests automatisés de l'API. Lancer avec : npm test
// Ils utilisent une base en mémoire : tes données ne sont jamais touchées.

process.env.PGLITE_DIR = 'memory://';
process.env.JWT_SECRET = 'secret-de-test-suffisamment-long-pour-jwt-0123456789';
process.env.AUTORISER_URL_LOCALES = '1';
process.env.TZ = 'Europe/Paris';
// Pour tester avec un vrai serveur PostgreSQL : TEST_DATABASE_URL=postgres://… npm test
if (process.env.TEST_DATABASE_URL) process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
else delete process.env.DATABASE_URL;

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const db = require('../server/db');
const app = require('../server/app');
const { reinitialiserDemo } = require('../server/demo');
const { aujourdhui, ajouterJours } = require('../server/lib/dates');

let serveur, base, pageOffre;

async function api(method, url, { token, body, texte } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (texte !== undefined) headers['Content-Type'] = 'text/csv';
  const r = await fetch(base + url, { method, headers, body: texte ?? (body !== undefined ? JSON.stringify(body) : undefined) });
  const type = r.headers.get('content-type') || '';
  return { status: r.status, data: type.includes('json') ? await r.json() : await r.text() };
}

async function inscrire(email) {
  const r = await api('POST', '/api/auth/register', { body: { nom: 'Test', email, mot_de_passe: 'motdepasse1' } });
  assert.equal(r.status, 201);
  return r.data.token;
}

before(async () => {
  await db.connecter();
  await reinitialiserDemo();
  serveur = app.listen(0);
  base = `http://localhost:${serveur.address().port}`;

  // Une fausse page d'offre, comme celles de Welcome to the Jungle
  pageOffre = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(`<html><head><title>Offre</title>
      <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage"},
      {"@type":"JobPosting","title":"Développeur Python en alternance &amp; data",
       "hiringOrganization":{"@type":"Organization","name":"Airbus"},
       "jobLocation":[{"@type":"Place","address":{"@type":"PostalAddress","addressLocality":"Toulouse"}}]}]}
      </script></head><body>Offre</body></html>`);
  }).listen(0);
});

after(async () => {
  serveur.close();
  pageOffre.close();
  await db.fermer();
});

test('inscription, connexion et protection des routes', async () => {
  const token = await inscrire('lea@test.fr');
  assert.equal((await api('POST', '/api/auth/register', { body: { nom: 'X', email: 'lea@test.fr', mot_de_passe: 'motdepasse1' } })).status, 409);
  assert.equal((await api('POST', '/api/auth/register', { body: { nom: 'X', email: 'pas-un-email', mot_de_passe: 'motdepasse1' } })).status, 400);
  const mauvais = await api('POST', '/api/auth/login', { body: { email: 'lea@test.fr', mot_de_passe: 'mauvais' } });
  assert.equal(mauvais.status, 401);
  assert.equal(mauvais.data.code, 'MDP_INCORRECT');
  assert.equal((await api('POST', '/api/auth/login', { body: { email: 'inconnu@test.fr', mot_de_passe: 'motdepasse1' } })).data.code, 'COMPTE_INTROUVABLE');
  const login = await api('POST', '/api/auth/login', { body: { email: 'LEA@test.fr', mot_de_passe: 'motdepasse1' } });
  assert.equal(login.status, 200);
  assert.equal((await api('GET', '/api/candidatures')).status, 401);
  assert.equal((await api('GET', '/api/candidatures', { token: 'faux' })).status, 401);
  assert.equal((await api('GET', '/api/me', { token })).data.delai_relance, 7);
});

test('création : relance proposée automatiquement et historique', async () => {
  const token = await inscrire('creation@test.fr');
  const r = await api('POST', '/api/candidatures', {
    token, body: { entreprise: 'Thales', poste: 'Dev C++', source: 'LinkedIn', date_envoi: '2026-12-01', priorite: true },
  });
  assert.equal(r.status, 201);
  assert.equal(r.data.date_relance, '2026-12-08');
  assert.equal(r.data.priorite, true);
  const fiche = await api('GET', `/api/candidatures/${r.data.id}`, { token });
  assert.equal(fiche.data.historique[0].titre, 'Candidature ajoutée');
  assert.equal(fiche.data.historique[0].detail, 'Via LinkedIn');

  assert.equal((await api('POST', '/api/candidatures', { token, body: { poste: 'Sans entreprise' } })).status, 400);
  assert.equal((await api('POST', '/api/candidatures', { token, body: { entreprise: 'A', poste: 'B', lien: 'ftp://x' } })).status, 400);
  const sansHttps = await api('POST', '/api/candidatures', { token, body: { entreprise: 'A', poste: 'B', lien: ' www.airbus.com/fr/carrieres ' } });
  assert.equal(sansHttps.data.lien, 'https://www.airbus.com/fr/carrieres');
  assert.equal((await api('POST', '/api/candidatures', { token, body: { entreprise: 'A', poste: 'B', lien: 'pas un lien' } })).status, 400);
});

test('changement de statut : historique et date de réponse', async () => {
  const token = await inscrire('statut@test.fr');
  const c = (await api('POST', '/api/candidatures', { token, body: { entreprise: 'Airbus', poste: 'Dev' } })).data;
  const maj = await api('PUT', `/api/candidatures/${c.id}`, { token, body: { statut: 'refus' } });
  assert.equal(maj.data.statut, 'refus');
  assert.equal(maj.data.date_reponse, aujourdhui());
  const fiche = (await api('GET', `/api/candidatures/${c.id}`, { token })).data;
  assert.equal(fiche.historique[0].detail, 'Envoyée → Refus');
  assert.deepEqual(fiche.historique[0].donnees, { de: 'envoyee', vers: 'refus' });
  assert.equal((await api('PUT', `/api/candidatures/${c.id}`, { token, body: { statut: 'nimporte' } })).status, 400);
});

test('relances, « relancée » et entretien planifié', async () => {
  const token = await inscrire('relance@test.fr');
  const c = (await api('POST', '/api/candidatures', {
    token, body: { entreprise: 'Sopra', poste: 'Dev', date_envoi: ajouterJours(aujourdhui(), -10) },
  })).data;
  let relances = (await api('GET', '/api/candidatures/relances', { token })).data;
  assert.deepEqual(relances.map((x) => x.id), [c.id]);

  const r = await api('POST', `/api/candidatures/${c.id}/relance`, { token, body: {} });
  assert.equal(r.data.date_relance, ajouterJours(aujourdhui(), 7));
  relances = (await api('GET', '/api/candidatures/relances', { token })).data;
  assert.equal(relances.length, 0);

  const demain = ajouterJours(aujourdhui(), 1) + 'T10:00';
  const ev = await api('POST', `/api/candidatures/${c.id}/evenements`, { token, body: { type: 'entretien', date_heure: demain, lieu: 'Paris' } });
  assert.equal(ev.status, 201);
  assert.equal(ev.data.date_heure, demain);
  const fiche = (await api('GET', `/api/candidatures/${c.id}`, { token })).data;
  assert.equal(fiche.statut, 'entretien');
  assert.equal(fiche.evenements.length, 1);
  assert.ok(fiche.historique.some((h) => h.type === 'relance'));
  const prochains = (await api('GET', '/api/evenements/prochains', { token })).data;
  assert.equal(prochains[0].entreprise, 'Sopra');
});

test('un utilisateur ne voit pas les candidatures des autres', async () => {
  const a = await inscrire('a@test.fr');
  const b = await inscrire('b@test.fr');
  const c = (await api('POST', '/api/candidatures', { token: a, body: { entreprise: 'Secret', poste: 'Dev' } })).data;
  assert.equal((await api('GET', `/api/candidatures/${c.id}`, { token: b })).status, 404);
  assert.equal((await api('PUT', `/api/candidatures/${c.id}`, { token: b, body: { statut: 'refus' } })).status, 404);
  assert.equal((await api('DELETE', `/api/candidatures/${c.id}`, { token: b })).status, 404);
  assert.equal((await api('GET', '/api/candidatures', { token: b })).data.length, 0);
});

test('filtres et recherche', async () => {
  const token = (await api('POST', '/api/auth/demo')).data.token;
  assert.equal((await api('GET', '/api/candidatures', { token })).data.length, 7);
  assert.equal((await api('GET', '/api/candidatures?statut=entretien', { token })).data.length, 2);
  assert.equal((await api('GET', '/api/candidatures?q=lille', { token })).data.length, 2);
  assert.equal((await api('GET', '/api/candidatures?source=LinkedIn', { token })).data.length, 2);
  assert.equal((await api('GET', '/api/candidatures?priorite=1', { token })).data.length, 4);
  assert.equal((await api('GET', '/api/candidatures?q=%25', { token })).data.length, 0, '« % » est cherché tel quel');
  assert.equal((await api('GET', '/api/candidatures?statut=xx', { token })).data.code, 'STATUT_INVALIDE');
});

test('statistiques du compte de démo', async () => {
  const token = (await api('POST', '/api/auth/demo')).data.token;
  const s = (await api('GET', '/api/stats', { token })).data;
  assert.equal(s.total, 7);
  assert.deepEqual(s.par_statut, { envoyee: 3, entretien: 2, refus: 1, acceptee: 1 });
  assert.equal(s.taux_reponse, 57);
  assert.equal(s.a_relancer, 2);
  assert.equal(s.entonnoir.entretiens, 3);
  assert.equal(s.par_semaine.length, 8);
  assert.equal(s.par_source[0].source, 'LinkedIn');
});

test('préremplissage depuis le lien d\'une offre', async () => {
  const token = await inscrire('lien@test.fr');
  const url = `http://localhost:${pageOffre.address().port}/offre`;
  const r = await api('POST', '/api/extraire', { token, body: { url } });
  assert.equal(r.status, 200);
  assert.equal(r.data.entreprise, 'Airbus');
  assert.equal(r.data.poste, 'Développeur Python en alternance & data');
  assert.equal(r.data.ville, 'Toulouse');
  assert.equal((await api('POST', '/api/extraire', { token, body: { url: 'pas un lien' } })).status, 422);
});

test('import et export CSV (format Excel français)', async () => {
  const token = await inscrire('csv@test.fr');
  const fichier = '\uFEFFEntreprise;Intitulé du poste;Ville;Statut;Date;Notes\r\n' +
    'Airbus;Dev Python;Toulouse;Entretien;05/12/2026;"Très bien ; à suivre"\r\n' +
    'Thales;Dev C++;Paris;;2026-12-10;\r\n' +
    ';Sans entreprise;;;;\r\n';
  const r = await api('POST', '/api/import', { token, texte: fichier });
  assert.equal(r.status, 200);
  assert.equal(r.data.importees, 2);
  assert.equal(r.data.ignorees, 1);
  const liste = (await api('GET', '/api/candidatures', { token })).data;
  const airbus = liste.find((c) => c.entreprise === 'Airbus');
  assert.equal(airbus.statut, 'entretien');
  assert.equal(airbus.date_envoi, '2026-12-05');
  assert.equal(airbus.notes, 'Très bien ; à suivre');

  const exp = await api('GET', '/api/export.csv', { token });
  assert.equal(exp.status, 200);
  assert.ok(exp.data.includes('Airbus;Dev Python;Toulouse;Entretien'));
  const expEn = await api('GET', '/api/export.csv?lang=en', { token });
  assert.ok(expEn.data.includes('Company;Position') && expEn.data.includes('Airbus;Dev Python;Toulouse;Interview'));

  // Fichier en anglais, séparé par des virgules, avec un lien sans https et une date invalide
  const en = 'Company,Job title,Status,Date applied,Link\nSafran,Dev,Rejected,31/02/2026,www.safran.com\nNaval,Dev,interview,2026-12-01,\n';
  const r2 = await api('POST', '/api/import', { token, texte: en });
  assert.equal(r2.data.importees, 2);
  assert.equal(r2.data.erreurs[0].code, 'DATE_INVALIDE');
  const safran = (await api('GET', '/api/candidatures?q=Safran', { token })).data[0];
  assert.equal(safran.statut, 'refus');
  assert.equal(safran.lien, 'https://www.safran.com');
});

test('profil : préférences, mot de passe et suppression', async () => {
  const token = await inscrire('profil@test.fr');
  const p = await api('PUT', '/api/me', { token, body: { theme: 'sombre', delai_relance: 10, ecole: 'IUT' } });
  assert.equal(p.data.theme, 'sombre');
  assert.equal(p.data.delai_relance, 10);
  const c = (await api('POST', '/api/candidatures', { token, body: { entreprise: 'A', poste: 'B', date_envoi: '2026-12-01' } })).data;
  assert.equal(c.date_relance, '2026-12-11');

  assert.equal((await api('PUT', '/api/me/mot-de-passe', { token, body: { actuel: 'faux', nouveau: 'nouveaumdp1' } })).status, 400);
  assert.equal((await api('PUT', '/api/me/mot-de-passe', { token, body: { actuel: 'motdepasse1', nouveau: 'nouveaumdp1' } })).status, 200);
  assert.equal((await api('DELETE', '/api/me', { token, body: { mot_de_passe: 'nouveaumdp1' } })).status, 204);
  assert.equal((await api('POST', '/api/auth/login', { body: { email: 'profil@test.fr', mot_de_passe: 'nouveaumdp1' } })).status, 401);
});

test('erreurs : codes stables, id invalide, JSON cassé, route inconnue', async () => {
  const token = await inscrire('erreurs@test.fr');
  assert.equal((await api('GET', '/api/candidatures/abc', { token })).data.code, 'CANDIDATURE_INTROUVABLE');
  assert.equal((await api('GET', '/api/candidatures/-1', { token })).data.code, 'CANDIDATURE_INTROUVABLE');
  assert.equal((await api('PUT', '/api/candidatures/999999', { token, body: { statut: 'refus' } })).status, 404);
  assert.equal((await api('GET', '/api/nimporte', { token })).data.code, 'ROUTE_INCONNUE');
  const r = await fetch(base + '/api/candidatures', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: '{pas du json' });
  assert.equal((await r.json()).code, 'DONNEES_INVALIDES');
  const c = (await api('POST', '/api/candidatures', { token, body: { entreprise: 'A', poste: 'B' } })).data;
  assert.equal((await api('PUT', `/api/candidatures/${c.id}`, { token, body: {} })).data.code, 'AUCUN_CHAMP');
  assert.equal((await api('PUT', `/api/candidatures/${c.id}`, { token, body: { entreprise: '  ' } })).data.code, 'ENTREPRISE_OBLIGATOIRE');
  assert.equal((await api('PUT', `/api/candidatures/${c.id}`, { token, body: { date_envoi: '2026-13-45' } })).data.code, 'DATE_INVALIDE');
  assert.equal((await api('POST', `/api/candidatures/${c.id}/evenements`, { token, body: { type: 'entretien', date_heure: 'demain' } })).data.code, 'DATE_HEURE_INVALIDE');
  assert.equal((await api('POST', `/api/candidatures/${c.id}/evenements`, { token, body: { type: 'entretien', date_heure: '2027-02-30T10:00' } })).data.code, 'DATE_HEURE_INVALIDE');
  assert.equal((await api('POST', `/api/candidatures/${c.id}/evenements`, { token, body: { type: 'entretien', date_heure: '2027-02-10T25:00' } })).data.code, 'DATE_HEURE_INVALIDE');
  assert.equal((await api('PUT', `/api/candidatures/${c.id}`, { token, body: { date_envoi: '2026-02-31' } })).data.code, 'DATE_INVALIDE');
  assert.equal((await api('DELETE', `/api/candidatures/${c.id}/evenements/abc`, { token })).data.code, 'EVENEMENT_INTROUVABLE');
  assert.equal((await api('POST', '/api/extraire', { token, body: {} })).data.code, 'OFFRE_LIEN_INVALIDE');
});

test('historique structuré pour chaque action', async () => {
  const token = await inscrire('histo@test.fr');
  const c = (await api('POST', '/api/candidatures', { token, body: { entreprise: 'A', poste: 'B', source: 'Indeed', contact: 'Paul' } })).data;
  await api('POST', `/api/candidatures/${c.id}/relance`, { token, body: {} });
  await api('POST', `/api/candidatures/${c.id}/evenements`, { token, body: { type: 'appel', date_heure: '2027-01-05T09:30', lieu: 'Visio' } });
  const h = (await api('GET', `/api/candidatures/${c.id}`, { token })).data.historique;
  assert.deepEqual(h.map((x) => x.type), ['evenement', 'relance', 'creation']);
  assert.deepEqual(h[0].donnees, { type: 'appel', date_heure: '2027-01-05T09:30', lieu: 'Visio' });
  assert.deepEqual(h[1].donnees, { contact: 'Paul' });
  assert.deepEqual(h[2].donnees, { source: 'Indeed' });
});

test('le compte de démo est protégé', async () => {
  const token = (await api('POST', '/api/auth/demo')).data.token;
  assert.equal((await api('DELETE', '/api/me', { token, body: { mot_de_passe: 'demo1234' } })).status, 400);
  assert.equal((await api('PUT', '/api/me/mot-de-passe', { token, body: { actuel: 'demo1234', nouveau: 'xxxxxxxxxx' } })).status, 400);
});

test('préremplissage : déduire les infos d\'un lien Welcome to the Jungle', () => {
  const { depuisLien } = require('../server/lib/extraire');
  const r = depuisLien(new URL('https://www.welcometothejungle.com/fr/companies/credit-agricole-cib/jobs/alternance-developpeur-full-stack-f-h_montrouge?q=x'));
  assert.equal(r.entreprise, 'Crédit Agricole CIB');
  assert.equal(r.poste, 'Alternance développeur full stack (H/F)');
  assert.equal(r.ville, 'Montrouge');
  assert.deepEqual(depuisLien(new URL('https://www.indeed.com/viewjob?jk=123')), { entreprise: null, poste: null, ville: null });
});
