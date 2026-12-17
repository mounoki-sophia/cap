// Connexion : messages clairs et comptes conservés après un redémarrage du serveur
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DOSSIER = fs.mkdtempSync(path.join(os.tmpdir(), 'cap-test-'));
process.env.PGLITE_DIR = DOSSIER;
process.env.JWT_SECRET = 'secret-de-test-suffisamment-long-pour-jwt-0123456789';
process.env.TZ = 'Europe/Paris';
delete process.env.DATABASE_URL;

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../server/db');
const app = require('../server/app');

async function demarrer() {
  await db.connecter();
  const serveur = app.listen(0);
  const base = `http://localhost:${serveur.address().port}`;
  const post = (url, body) => fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(async (r) => ({ status: r.status, data: await r.json() }));
  return { serveur, post };
}

after(() => fs.rmSync(DOSSIER, { recursive: true, force: true }));

test('le compte existe toujours après un redémarrage, et les messages sont précis', async () => {
  let { serveur, post } = await demarrer();
  const ins = await post('/api/auth/register', { nom: 'Léa', email: '  Lea.Martin@Exemple.fr ', mot_de_passe: 'Mon mot de passe é' });
  assert.equal(ins.status, 201);
  assert.equal(ins.data.user.email, 'lea.martin@exemple.fr');

  serveur.close();
  await db.fermer(); // comme un Ctrl+C

  ({ serveur, post } = await demarrer());
  const ok = await post('/api/auth/login', { email: 'LEA.MARTIN@exemple.fr', mot_de_passe: 'Mon mot de passe é' });
  assert.equal(ok.status, 200, 'connexion après redémarrage');

  const mauvais = await post('/api/auth/login', { email: 'lea.martin@exemple.fr', mot_de_passe: 'mon mot de passe é' });
  assert.equal(mauvais.data.code, 'MDP_INCORRECT');
  const inconnu = await post('/api/auth/login', { email: 'personne@exemple.fr', mot_de_passe: 'motdepasse1' });
  assert.equal(inconnu.data.code, 'COMPTE_INTROUVABLE');
  const vide = await post('/api/auth/login', { email: '', mot_de_passe: '' });
  assert.equal(vide.data.code, 'CHAMPS_OBLIGATOIRES');

  serveur.close();
  await db.fermer();
});
