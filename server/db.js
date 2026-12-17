// Connexion à la base de données.
//
// - En ligne (variable DATABASE_URL définie) : un vrai serveur PostgreSQL, via le module « pg ».
// - En local (pas de DATABASE_URL) : PGlite, un PostgreSQL complet qui tourne dans Node.
//   Rien à installer, les données sont gardées dans le dossier data/.
//
// Les deux parlent exactement le même SQL : le reste du code ne voit pas la différence.

const fs = require('node:fs');
const path = require('node:path');

const SCHEMA = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

// Types PostgreSQL renvoyés en texte pour éviter les décalages de fuseau :
// 1082 = DATE → '2026-12-17' ; 1114 = TIMESTAMP → '2026-12-19T14:30' (heure d'un entretien)
const DATE = 1082;
const TIMESTAMP = 1114;
const lireTimestamp = (v) => v.slice(0, 16).replace(' ', 'T');

let client; // { query(sql, params) → { rows, count }, exec(sql), close() }

async function connecter() {
  if (client) return client;

  if (process.env.DATABASE_URL) {
    const { Pool, types } = require('pg');
    types.setTypeParser(DATE, (v) => v);
    types.setTypeParser(TIMESTAMP, lireTimestamp);
    const creerPool = (ssl) => new Pool({ connectionString: process.env.DATABASE_URL, ssl, max: 5 });
    let pool = creerPool(process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false });
    try {
      await pool.query('SELECT 1');
    } catch (err) {
      // Certaines bases (réseau privé de l'hébergeur) refusent le chiffrement : on réessaie sans
      if (!/does not support SSL/i.test(err.message)) throw err;
      await pool.end();
      pool = creerPool(false);
    }
    client = {
      async query(sql, params = []) {
        const r = await pool.query(sql, params);
        return { rows: r.rows, count: r.rowCount };
      },
      exec: (sql) => pool.query(sql),
      close: () => pool.end(),
    };
  } else {
    const { PGlite } = await import('@electric-sql/pglite');
    const dossier = process.env.PGLITE_DIR || path.join(__dirname, '..', 'data', 'pglite');
    if (dossier !== 'memory://') fs.mkdirSync(dossier, { recursive: true });
    const db = new PGlite(dossier, {
      parsers: { [DATE]: (v) => v, [TIMESTAMP]: lireTimestamp },
    });
    await db.waitReady;
    client = {
      async query(sql, params = []) {
        const r = await db.query(sql, params);
        return { rows: r.rows, count: r.affectedRows ?? 0 };
      },
      exec: (sql) => db.exec(sql),
      close: () => db.close(),
    };
  }

  await client.exec(SCHEMA);
  return client;
}

// Raccourcis utilisés partout dans les routes
async function query(sql, params) {
  return (await connecter()).query(sql, params);
}
async function one(sql, params) {
  return (await query(sql, params)).rows[0] || null;
}
async function all(sql, params) {
  return (await query(sql, params)).rows;
}

async function fermer() {
  if (client) await client.close();
  client = undefined;
}

module.exports = { connecter, query, one, all, fermer };
