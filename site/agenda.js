// ══════════════════════════════════════════════════════════════════════════
// AGENDA : /agenda.ics?midi=12:30&soir=19:00&j=<date>-<moment>~<id>&j=…
// Les repas choisis dans l'appli (repas.js), au format des agendas (iCalendar,
// RFC 5545). Rien n'est gardé : tout est dans l'adresse.
// Un j par plat, trois au plus par repas :
//   j = 2027-01-04-soir~1a2b3c4d      une recette de la base
//   j = 2027-01-06-midi~~Mon gratin   une recette de l'utilisateur, par son titre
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
  const heure = (v, defaut) => (String(v || '').match(/^([01]\d|2[0-3]):([0-5]\d)$/) || [, ...defaut]).slice(1);
  const heures = { midi: heure(query.midi, ['12', '30']), soir: heure(query.soir, ['19', '00']) };
  // Un événement par repas, avec tous ses plats.
  const repas = new Map();
  for (const j of [].concat(query.j || []).slice(0, 42)) {
    const [, date, moment, id, libre] = String(j).match(/^(\d{4}-\d\d-\d\d)-(midi|soir)~(?:([^~]{8})|~(.+))$/s) || [];
    if (!date || new Date(`${date}T12:00:00Z`).toJSON()?.slice(0, 10) !== date) continue;
    const r = id && toutes.find(x => String(x.id).startsWith(id));
    const titre = r ? r.titre.trim() : titreLibre(libre || '');
    const cle = `${moment}-${date}`, plats = repas.get(cle) || [];
    if (!titre || plats.length >= 3) continue;
    repas.set(cle, [...plats, { titre, url: r && D.SITE + D.cheminRecette(r) }]);
  }
  const evenements = [], stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  for (const [cle, plats] of repas) {
    const moment = cle.slice(0, 4), jour = cle.slice(5).replace(/-/g, ''), [h, m] = heures[moment];
    // Heure sans fuseau : 19 h reste 19 h partout. Fin à 23 h 59 au plus tard.
    const fin = h === '23' ? '2359' : `${String(+h + 1).padStart(2, '0')}${m}`;
    const liens = plats.filter(p => p.url);
    evenements.push('BEGIN:VEVENT',
      `UID:${cle}@onmangequoimaman`,   // le même repas ajouté deux fois est mis à jour
      `DTSTAMP:${stamp}`, `DTSTART:${jour}T${h}${m}00`, `DTEND:${jour}T${fin}00`,
      `SUMMARY:${texteIcs(`🍽️ ${plats.map(p => p.titre).join(' + ')}`)}`,
      ...(liens.length ? [`DESCRIPTION:${texteIcs(liens.map(p => `${p.titre} : ${p.url}`).join('\n'))}`] : []),
      ...(liens.length === 1 ? [`URL:${liens[0].url}`] : []),
      'TRANSP:TRANSPARENT',   // ne bloque pas le créneau
      'END:VEVENT');
  }
  if (!evenements.length) return null;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OnMangeQuoiMaman//Repas//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...evenements, 'END:VCALENDAR']
    .map(plier).join('\r\n') + '\r\n';
}

module.exports = { agenda };
