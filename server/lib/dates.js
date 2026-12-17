// Petites fonctions de dates, en heure locale (variable TZ, ex. Europe/Paris).

const pad = (n) => String(n).padStart(2, '0');

// Date du jour au format AAAA-MM-JJ
function aujourdhui(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// '2026-12-17' + 7 → '2026-12-24'
function ajouterJours(dateIso, jours) {
  const d = new Date(dateIso + 'T12:00:00');
  d.setDate(d.getDate() + jours);
  return aujourdhui(d);
}

// Date et heure locales au format AAAA-MM-JJTHH:MM
function maintenant(d = new Date()) {
  return `${aujourdhui(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Lundi de la semaine d'une date
function lundi(dateIso) {
  const d = new Date(dateIso + 'T12:00:00');
  const jour = (d.getDay() + 6) % 7; // lundi = 0
  d.setDate(d.getDate() - jour);
  return aujourdhui(d);
}

// Vraie date du calendrier (refuse le 31 février, le mois 13…), entre 1900 et 2100
function estDate(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [a, m, j] = v.split('-').map(Number);
  const d = new Date(Date.UTC(a, m - 1, j));
  return a >= 1900 && a <= 2100 && d.getUTCFullYear() === a && d.getUTCMonth() === m - 1 && d.getUTCDate() === j;
}
function estDateHeure(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return false;
  const [h, min] = v.slice(11).split(':').map(Number);
  return estDate(v.slice(0, 10)) && h < 24 && min < 60;
}

// Accepte AAAA-MM-JJ ou JJ/MM/AAAA (fichiers Excel français)
function lireDate(v) {
  if (!v) return null;
  const s = String(v).trim();
  if (estDate(s)) return s;
  const m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (m) {
    const iso = `${m[3]}-${pad(m[2])}-${pad(m[1])}`;
    return estDate(iso) ? iso : null;
  }
  return null;
}

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
// '2026-12-19T14:30' → '19 déc. à 14:30'
function dateHeureCourte(v) {
  const [d, h] = v.split('T');
  const [, m, j] = d.split('-');
  return `${Number(j)} ${MOIS[Number(m) - 1]} à ${h}`;
}

module.exports = { aujourdhui, ajouterJours, maintenant, lundi, estDate, estDateHeure, lireDate, dateHeureCourte };
