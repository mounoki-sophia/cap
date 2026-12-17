// Lecture et écriture de fichiers CSV (compatibles Excel et Google Sheets).

// Devine le séparateur : Excel en français utilise « ; », le reste du monde « , »
function deviner(premiereLigne) {
  const pv = (premiereLigne.match(/;/g) || []).length;
  const v = (premiereLigne.match(/,/g) || []).length;
  const t = (premiereLigne.match(/\t/g) || []).length;
  if (t > pv && t > v) return '\t';
  return pv >= v ? ';' : ',';
}

// Transforme le texte CSV en tableau de lignes (gère les guillemets et retours à la ligne)
function lire(texte) {
  const s = texte.replace(/^\uFEFF/, '');
  const sep = deviner(s.split(/\r?\n/)[0] || '');
  const lignes = [];
  let ligne = [];
  let champ = '';
  let guillemets = false;

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (guillemets) {
      if (c === '"' && s[i + 1] === '"') { champ += '"'; i++; }
      else if (c === '"') guillemets = false;
      else champ += c;
    } else if (c === '"') guillemets = true;
    else if (c === sep) { ligne.push(champ); champ = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      ligne.push(champ); champ = '';
      if (ligne.some((x) => x.trim() !== '')) lignes.push(ligne);
      ligne = [];
    } else champ += c;
  }
  ligne.push(champ);
  if (ligne.some((x) => x.trim() !== '')) lignes.push(ligne);
  return lignes;
}

// Écrit un CSV pour Excel français : séparateur « ; » et BOM pour les accents
function ecrire(entetes, lignes) {
  const echapper = (v) => {
    const t = v === null || v === undefined ? '' : String(v);
    // Évite qu'Excel interprète une cellule comme une formule
    const sur = /^[=+\-@]/.test(t) ? "'" + t : t;
    return /[";\n\r]/.test(sur) ? `"${sur.replace(/"/g, '""')}"` : sur;
  };
  return '\uFEFF' + [entetes, ...lignes].map((l) => l.map(echapper).join(';')).join('\r\n') + '\r\n';
}

module.exports = { lire, ecrire };
