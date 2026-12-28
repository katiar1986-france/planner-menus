// ══════════════════════════════════════════════════════════════════════════
// AGENDA : /agenda.ics?heure=19:00&j=<date>~<id>&j=…
// Les dîners choisis dans l'appli (diners.js), au format des agendas (iCalendar,
// RFC 5545). Rien n'est gardé : tout est dans l'adresse.
//   j = 2027-01-04~1a2b3c4d      une recette de la base
//   j = 2027-01-04~~Mon gratin   une recette de l'utilisateur, par son titre
// ══════════════════════════════════════════════════════════════════════════
const D = require('../donnees.js');

// Le texte vient de l'adresse : ni lien, ni caractère de commande.
const titreLibre = t => t.replace(/[^\p{L}\p{N}\p{M} '’,&()+-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
const texteIcs = t => t.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
// 75 octets au plus par ligne, sans couper un caractère.
function plier(ligne){
  let out = '', n = 0;
  for (const c of ligne) {
    const o = Buffer.byteLength(c);
    if (n + o > 74) { out += '\r\n '; n = 1; }
    out += c; n += o;
  }
  return out;
}

function agenda(query, toutes){
  const [, h, m] = String(query.heure || '').match(/^([01]\d|2[0-3]):([0-5]\d)$/) || [, '19', '00'];
  const vus = new Set(), evenements = [];
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  for (const j of [].concat(query.j || []).slice(0, 14)) {
    const [, date, id, libre] = String(j).match(/^(\d{4}-\d\d-\d\d)~(?:([^~]{8})|~(.+))$/s) || [];
    if (!date || vus.has(date) || new Date(`${date}T12:00:00Z`).toJSON()?.slice(0, 10) !== date) continue;
    const r = id && toutes.find(x => String(x.id).startsWith(id));
    const titre = r ? r.titre.trim() : titreLibre(libre || '');
    if (!titre) continue;
    vus.add(date);
    const url = r && D.SITE + D.cheminRecette(r), jour = date.replace(/-/g, '');
    // Heure sans fuseau : 19 h reste 19 h partout. Fin à 23 h 59 au plus tard.
    const fin = h === '23' ? '2359' : `${String(+h + 1).padStart(2, '0')}${m}`;
    evenements.push('BEGIN:VEVENT',
      `UID:diner-${date}@onmangequoimaman`,   // le même soir ajouté deux fois est mis à jour
      `DTSTAMP:${stamp}`, `DTSTART:${jour}T${h}${m}00`, `DTEND:${jour}T${fin}00`,
      `SUMMARY:${texteIcs(`🍽️ ${titre}`)}`,
      ...(url ? [`DESCRIPTION:${texteIcs(`La recette : ${url}`)}`, `URL:${url}`] : []),
      'TRANSP:TRANSPARENT',   // ne bloque pas le créneau
      'END:VEVENT');
  }
  if (!evenements.length) return null;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OnMangeQuoiMaman//Diners//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...evenements, 'END:VCALENDAR']
    .map(plier).join('\r\n') + '\r\n';
}

module.exports = { agenda };
