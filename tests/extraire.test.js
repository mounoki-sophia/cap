// Tests du préremplissage depuis le lien d'une offre (sans réseau : pages modèles)
process.env.TZ = 'Europe/Paris';
process.env.AUTORISER_URL_LOCALES = '1';
process.env.EXTRAIRE_DELAI_MS = '1500';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { analyser, depuisLien, lireDuree, lireRythme, extraire, ipPrivee } = require('../server/lib/extraire');

const WTTJ = new URL('https://www.welcometothejungle.com/fr/companies/airbus/jobs/developpeur-python-alternance_toulouse');
const page = (jsonld, tete = '') => `<html><head>${tete}<script type="application/ld+json">${typeof jsonld === 'string' ? jsonld : JSON.stringify(jsonld)}</script></head><body></body></html>`;

test('JobPosting complet : entreprise, poste, ville, salaire, durée, rythme', () => {
  const r = analyser(page({
    '@context': 'https://schema.org', '@type': 'JobPosting',
    title: 'Développeur Python en alternance (H/F)',
    hiringOrganization: { '@type': 'Organization', name: 'Airbus' },
    jobLocation: [{ '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Blagnac' } }],
    baseSalary: { '@type': 'MonetaryAmount', currency: 'EUR', value: { '@type': 'QuantitativeValue', minValue: 1500, maxValue: 2000, unitText: 'MONTH' } },
    description: '<p>Contrat d&#39;apprentissage de 24 mois.</p><p>Rythme : 3 semaines en entreprise / 1 semaine à l&#39;école.</p>',
    validThrough: '2099-01-01',
  }), WTTJ);
  assert.equal(r.entreprise, 'Airbus');
  assert.equal(r.poste, 'Développeur Python en alternance (H/F)');
  assert.equal(r.ville, 'Blagnac');
  assert.equal(r.salaire, '1 500 – 2 000 € / mois');
  assert.equal(r.duree, '2 ans');
  assert.equal(r.rythme, '3 semaines / 1 semaine');
  assert.equal(r.origine, 'page');
  assert.equal(r.expiree, false);
  assert.equal(r.source, 'Welcome to the Jungle');
});

test('JobPosting dans un @graph, @type en tableau, organisation en texte', () => {
  const r = analyser(page({ '@graph': [{ '@type': 'WebPage' }, { '@type': ['JobPosting'], title: 'Alternance dev', hiringOrganization: 'Thales', jobLocation: { address: 'Paris' } }] }), new URL('https://exemple.fr/offre'));
  assert.equal(r.entreprise, 'Thales');
  assert.equal(r.ville, 'Paris');
  assert.equal(r.source, 'Site carrière');
});

test('JSON avec retours à la ligne bruts et entités HTML', () => {
  const brut = '{"@type":"JobPosting","title":"Ing&eacute;nieur &amp; d\u00e9veloppeur","hiringOrganization":{"name":"Soci\u00e9t\u00e9\nG\u00e9n\u00e9rale"},"description":"ligne 1\nligne 2"}';
  const r = analyser(page(brut), new URL('https://exemple.fr/offre'));
  assert.equal(r.poste, 'Ingénieur & développeur');
  assert.equal(r.entreprise, 'Société Générale');
});

test('offre expirée détectée', () => {
  const r = analyser(page({ '@type': 'JobPosting', title: 'Dev', hiringOrganization: { name: 'X' }, validThrough: '2020-01-01T00:00' }), WTTJ);
  assert.equal(r.expiree, true);
});

test('page sans offre (slogan) : le lien Welcome to the Jungle est utilisé', () => {
  const html = '<html><head><meta property="og:title" content="Choisissez l&#39;entreprise faite pour vous"></head></html>';
  const r = analyser(html, new URL('https://welcometothejungle.com/fr/companies/fitle/jobs/developpeur-integrateur-junior-alternance_paris'));
  assert.equal(r.entreprise, 'Fitle');
  assert.equal(r.poste, 'Développeur intégrateur junior alternance');
  assert.equal(r.ville, 'Paris');
  assert.equal(r.origine, 'lien');
});

test('page sans offre ni lien connu : titre de la page nettoyé', () => {
  const html = '<html><head><title>Développeur web en alternance (H/F) - Indeed</title></head><body>Alternance de 12 mois, 2 jours en entreprise et 3 jours en formation.</body></html>';
  const r = analyser(html, new URL('https://fr.indeed.com/viewjob?jk=1'));
  assert.equal(r.poste, 'Développeur web en alternance (H/F)');
  assert.equal(r.entreprise, null);
  assert.equal(r.duree, '1 an');
  assert.equal(r.rythme, '2 jours / 3 jours');
  assert.equal(r.origine, 'titre');
});

test('liens Welcome to the Jungle et LinkedIn', () => {
  assert.deepEqual(depuisLien(new URL('https://www.welcometothejungle.com/fr/companies/credit-agricole-cib/jobs/alternance-developpeur-full-stack-f-h_montrouge?q=x')),
    { entreprise: 'Crédit Agricole CIB', poste: 'Alternance développeur full stack (H/F)', ville: 'Montrouge' });
  assert.deepEqual(depuisLien(new URL('https://www.linkedin.com/jobs/view/developpeur-web-en-alternance-at-capgemini-4012345678/')),
    { entreprise: 'Capgemini', poste: 'Développeur web en alternance', ville: null });
  assert.deepEqual(depuisLien(new URL('https://www.indeed.com/viewjob?jk=123')), { entreprise: null, poste: null, ville: null });
});

test('durée et rythme : formulations variées', () => {
  assert.equal(lireDuree('Alternance(6 à 24 mois) Paris'), '6 à 24 mois');
  assert.equal(lireDuree('Durée du contrat : 2 ans'), '2 ans');
  assert.equal(lireDuree('Durée : 18 mois'), '18 mois');
  assert.equal(lireDuree('Rien à voir'), null);
  assert.equal(lireRythme("1 semaine à l'école / 3 semaines en entreprise"), '3 semaines / 1 semaine');
  assert.equal(lireRythme('Rythme : 3 sem / 1 sem'), '3 semaines / 1 semaine');
  assert.equal(lireRythme('3 jours en entreprise et 2 jours en formation'), '3 jours / 2 jours');
});

test('adresses internes refusées', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.1.1', '172.20.0.1', '169.254.1.1', '::1', '::ffff:127.0.0.1', 'fd00::1']) assert.equal(ipPrivee(ip), true, ip);
  for (const ip of ['8.8.8.8', '151.101.1.1', '2606:4700::1111']) assert.equal(ipPrivee(ip), false, ip);
});

// --- Avec un vrai serveur web local --------------------------------------------------
let srv, base;
before(async () => {
  srv = http.createServer((req, res) => {
    if (req.url === '/latin1') {
      res.setHeader('Content-Type', 'text/html; charset=ISO-8859-1');
      return res.end(Buffer.from(page({ '@type': 'JobPosting', title: 'Développeur', hiringOrganization: { name: 'Société' } }), 'latin1'));
    }
    if (req.url === '/redirection') { res.writeHead(302, { Location: '/latin1' }); return res.end(); }
    if (req.url === '/boucle') { res.writeHead(302, { Location: '/boucle' }); return res.end(); }
    if (req.url === '/pdf') { res.setHeader('Content-Type', 'application/pdf'); return res.end('%PDF'); }
    if (req.url === '/lent') return setTimeout(() => res.end('<html></html>'), 3000);
    res.writeHead(404); res.end('introuvable');
  }).listen(0);
  base = `http://127.0.0.1:${srv.address().port}`;
});
after(() => { srv.closeAllConnections(); srv.close(); });

test('encodage ISO-8859-1 et redirection', async () => {
  const r = await extraire(`${base}/redirection`);
  assert.equal(r.poste, 'Développeur');
  assert.equal(r.entreprise, 'Société');
});

test('erreurs réseau : 404, boucle, PDF, trop lent, lien invalide', async () => {
  const code = (p) => extraire(p).then(() => 'OK', (e) => e.code);
  assert.equal(await code(`${base}/absent`), 'OFFRE_REFUSEE');
  assert.equal(await code(`${base}/boucle`), 'OFFRE_TROP_DE_REDIRECTIONS');
  assert.equal(await code(`${base}/pdf`), 'OFFRE_PAS_HTML');
  assert.equal(await code(`${base}/lent`), 'OFFRE_INACCESSIBLE');
  assert.equal(await code('pas un lien'), 'OFFRE_LIEN_INVALIDE');
  assert.equal(await code('ftp://exemple.fr/offre'), 'OFFRE_LIEN_INVALIDE');
});
