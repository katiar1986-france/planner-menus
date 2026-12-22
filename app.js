const SB  = 'https://okrkucmfyycaevezmuzo.supabase.co';
const KEY = 'sb_publishable_F6CVp39DGvvXpLDekarKQw_8AtDqDvB';

const WM = {'☃️ Semaine 01':1,'⛸️ Semaine 02':2,'❄️ Semaine 03':3,'🧣Semaine 04':4,'🗻 Semaine 05':5,'🌨️ Semaine 06':6,'💨Semaine 07':7,'🐻‍❄️ Semaine 08':8,'🧊Semaine 09':9,'⛷️Semaine 10':10,'🛷Semaine 11':11,'🌤️ Semaine 12':12,'Semaine 13':13,'Semaine 14':14,'Semaine 15':15,'Semaine 16':16,'Semaine 17':17,'Semaine 18':18,'Semaine 19':19,'Semaine 20':20,'Semaine 21':21,'☀️ Semaine 22':22,'🌞 Semaine 23':23,'🏖️ Semaine 24':24,'🌴 Semaine 25':25,'🌊 Semaine 26':26,'🍉 Semaine 27':27,'🌺 Semaine 28':28,'🌻 Semaine 29':29,'🦋 Semaine 30':30,'🐝 Semaine 31':31,'🌸 Semaine 32':32,'🎆 Semaine 33':33,'🌅 Semaine 34':34,'🍓 Semaine 35':35,'🌞 Semaine 36':36,'🌤️ Semaine 37':37,'⛅ Semaine 38':38,'🌥️ Semaine 39':39,'🌧️ Semaine 40':40,'🍂 Semaine 41':41,'🍁 Semaine 42':42,'🍂 Semaine 43':43,'🍁 Semaine 44':44,'🐿️ Semaine 45':45,'🌬️ Semaine 46':46,'🏮 Semaine 47':47,'🍄‍🟫 Semaine 48':48,'🦌 Semaine 49':49,'🧣 Semaine 50':50,'🌲 Semaine 51':51,'🎅 Semaine 52':52};
const WL = Object.fromEntries(Object.entries(WM).map(([k,v])=>[v,k]));

// Label affichable d'une semaine, SANS l'emoji éventuel du label DB.
// "☃️ Semaine 01" → "Semaine 01"  ·  Si pas dans WL → "Semaine NN".
// (WL[w] reste utilisé tel quel pour les écritures DB — on garde la
//  fidélité aux valeurs historiques côté serveur.)
function weekLabel(w){
  const raw = WL[w];
  if (raw) {
    const m = raw.match(/Semaine\s*\d+/i);
    if (m) return m[0];
  }
  return 'Semaine ' + String(w).padStart(2, '0');
}

function isoWeek(d) {
  const dt = new Date(d); dt.setHours(0,0,0,0);
  dt.setDate(dt.getDate() + 3 - (dt.getDay()+6)%7);
  const w1 = new Date(dt.getFullYear(),0,4);
  return 1 + Math.round(((dt-w1)/86400000 - 3 + (w1.getDay()+6)%7)/7);
}
function ww(w){return w<1?52+w:w>52?w-52:w;}
function saison(w){
  // 4 saisons de 13 semaines chacune, en continu (Hiver pas coupé en 2)
  if(w>=1 && w<=13)  return 'Hiver';
  if(w>=14 && w<=26) return 'Printemps';
  if(w>=27 && w<=39) return 'Été';
  if(w>=40 && w<=52) return 'Automne';
  return 'Hiver';
}
// Palette V2 : miroir JS des tokens de styles.css (:root).
// Chaque couleur de sens a 3 tons : vif (aplat), soft (fond pastel),
// ink (texte sur le pastel). Valeurs en hex : hexToRgbTriplet() en dépend.
const C = (c, soft, ink) => ({c, soft, ink});
const PAL={
  brand:'#F87C00', onBrand:'#FFFFFF', brandSoft:'#FFF1E4', brandInk:'#F06A00',
  ink:'#16161D', ink3:'#A1A1AC', neutre:'#F1F1F4',
  bleu:   C('#2F7BEA','#EAF2FE','#1D5BB8'),
  vert:   C('#22A55A','#E6F6EC','#17793F'),
  jaune:  C('#F5B70A','#FFF4CC','#C98F00'),
  brique: C('#F2552C','#FEEBE5','#D9401A'),
  rose:   C('#EC4C8B','#FDE9F1','#B8306A'),
  violet: C('#8B5CF6','#F1ECFE','#6D3FD9'),
  teal:   C('#14A89B','#E3F6F4','#0E7C72'),
  rouge:  C('#E5484D','#FDEBEC','#B8282E'),
  orange: C('#F87C00','#FFF1E4','#F06A00'),
};
// Saisons : couleurs de sens conservées, rajeunies.
// color = texte sur pastel, bg = pastel, bgSolid = aplat vif.
const season = (iconName, k, solidText='#FFFFFF') =>
  ({iconName, color:PAL[k].ink, bg:PAL[k].soft, bgSolid:PAL[k].c, solidText});
const SM={
  Hiver:    season('snowflake','bleu'),
  Printemps:season('flower','vert'),
  Été:      season('sun','jaune', PAL.ink),
  Automne:  season('mapleLeaf','brique'),
};

// ═══════════════════════════════════════════════════════════════════════
// ICÔNES — SVG line-art inline (style Heroicons v2 outline)
// Une seule source pour toute l'app : remplace tous les emojis natifs.
// Paths copiés depuis heroicons.com (MIT License) ou custom mêmes specs.
// Spec : viewBox 24×24, stroke="currentColor", fill="none", stroke-width 1.7.
// ═══════════════════════════════════════════════════════════════════════
const ICONS = {
  // Navigation
  calendar: '<path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"/>',
  clipboard: '<path d="M9 12h6m-6 3h6m-6 3h6m3 .75H18A2.25 2.25 0 0 0 20.25 16.5V6.108c0-1.135-.845-2.098-1.976-2.192a48.42 48.42 0 0 0-1.123-.08m-5.801 0a2.25 2.25 0 0 0-.1.664c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75c0-.23-.034-.452-.1-.664m-5.8 0A2.25 2.25 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25M6.75 6h0a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 6.75 21h7.5"/>',
  shoppingBag: '<path d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"/>',
  bookOpen: '<path d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"/>',
  // Planning tabs
  sparkles: '<path d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z"/>',
  chartBar: '<path d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75c0 .621-.504 1.125-1.125 1.125h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z"/>',
  // Saisons (custom — pictos signature, lisibles à toutes les tailles)
  // Flocon : 3 axes principaux + petites branches en V sur chaque axe
  snowflake: '<path d="M12 2v20M3.34 7l17.32 10M3.34 17l17.32-10"/><path d="M12 5l-2 1.5M12 5l2 1.5M12 19l-2-1.5M12 19l2-1.5M5.6 8.3l.4 2.4M5.6 8.3l-2 .7M18.4 15.7l.4-2.4M18.4 15.7l2-.7M5.6 15.7l-.4-2.4M5.6 15.7l-2-.7M18.4 8.3l-.4 2.4M18.4 8.3l2 .7"/>',
  // Fleur : 4 pétales ronds remplis + cœur central, lecture claire
  flower: '<circle cx="12" cy="5" r="2.6" fill="currentColor"/><circle cx="12" cy="19" r="2.6" fill="currentColor"/><circle cx="5" cy="12" r="2.6" fill="currentColor"/><circle cx="19" cy="12" r="2.6" fill="currentColor"/><circle cx="12" cy="12" r="2.6" fill="white" stroke="currentColor" stroke-width="1.5"/>',
  // Soleil : disque + 8 rayons
  sun: '<path d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"/>',
  // Feuille d érable : 9 lobes pointus en étoile + tige basse.
  // Lecture immédiate "Canada/automne".
  mapleLeaf: '<path d="M12 3 L13.4 6.8 L16.6 5.4 L15.6 9 L19.8 9.6 L17.2 12 L19.4 15.4 L15.4 14.8 L14.6 19 L12 17.2 L9.4 19 L8.6 14.8 L4.6 15.4 L6.8 12 L4.2 9.6 L8.4 9 L7.4 5.4 L10.6 6.8 Z M12 17.2 V21" fill="currentColor" stroke-width="1"/>',
  // Actions / état
  plus: '<path d="M12 4.5v15m7.5-7.5h-15"/>',
  xMark: '<path d="M6 18 18 6M6 6l12 12"/>',
  check: '<path d="m4.5 12.75 6 6 9-13.5"/>',
  pencil: '<path d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13L2.25 21.75l.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125"/>',
  camera: '<path d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"/><path d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"/>',
  share: '<path d="M9 8.25H7.5a2.25 2.25 0 0 0-2.25 2.25v9a2.25 2.25 0 0 0 2.25 2.25h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25H15M9 12l3-3m0 0 3 3m-3-3v12"/>',
  trash: '<path d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/>',
  // Sémantique
  heart: '<path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"/>',
  star: '<path d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"/>',
  thumbUp: '<path d="M6.633 10.25c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 0 1 2.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.5 4.5 0 0 0 .322-1.672V2.75a.75.75 0 0 1 .75-.75 2.25 2.25 0 0 1 2.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282m0 0h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 0 1-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 0 0-1.423-.23H5.904m10.598-9.75H14.25M5.904 18.5c.083.205.173.405.27.602.197.4-.078.898-.523.898h-.908c-.889 0-1.713-.518-1.972-1.368a12 12 0 0 1-.521-3.507c0-1.553.295-3.036.831-4.398C3.387 9.953 4.167 9.5 5 9.5h1.053c.472 0 .745.556.5.96a8.958 8.958 0 0 0-1.302 4.665c0 1.194.232 2.333.654 3.375Z"/>',
  questionCircle: '<path d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z"/>',
  // Tiret nu (Heroicons "minus") : le badge avis est déjà un rond
  // coloré, un glyphe simple lit mieux qu'un cercle-dans-le-cercle.
  minus: '<path d="M5 12h14"/>',
  // Question-mark-circle version SOLID (Heroicons 20) : bien plus
  // lisible en petit que la version outline. Utilisé pour l'avis Mitigé.
  questionSolid: {
    viewBox: '0 0 20 20',
    solid: true,
    body: '<path fill-rule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM8.94 6.94a.75.75 0 1 1-1.061-1.061 3 3 0 1 1 2.871 5.026v.345a.75.75 0 0 1-1.5 0v-.5c0-.72.57-1.172 1.081-1.287A1.5 1.5 0 1 0 8.94 6.94ZM10 15a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clip-rule="evenodd"/>',
  },
  faceFrown: '<path d="M15.182 16.318A4.486 4.486 0 0 0 12.016 15a4.486 4.486 0 0 0-3.198 1.318M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.008h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.008h-.008V9.75Z"/>',
  utensils: '<path d="M6 3v18m0-18c0 2 2 2 2 4v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7c0-2 2-2 2-4M18 3l-2 10h4l-2-10v18"/>',
  // Misc
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>',
  search: '<path d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"/>',
  arrowUpRight: '<path d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25"/>',
  arrowLeft: '<path d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"/>',
  arrowRight: '<path d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"/>',
  // Cycle / swap : 2 flèches arrondies qui se renvoient l'une à l'autre,
  // bien plus parlant qu'un simple "← →" pour exprimer "intervertir".
  arrowsSwap: '<path d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/>',
  link: '<path d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"/>',
  exclamation: '<path d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"/>',
};

// Helper : retourne un <svg> inline prêt à coller.
// opts: { size=20, stroke=1.7, color=null (currentColor par défaut), cls='' }
function icon(name, opts) {
  const o = opts || {};
  const size = o.size || 20;
  const sw = o.stroke || 1.7;
  const cls = o.cls ? ` class="${o.cls}"` : '';
  const color = o.color ? ` style="color:${o.color}"` : '';
  const entry = ICONS[name] || ICONS.exclamation;
  // Deux formats d'entrée dans ICONS :
  //  - string : paths line-art 24×24 (stroke currentColor, fill none)
  //  - objet { body, viewBox, solid } : icône pleine (Heroicons solid),
  //    remplie en currentColor, sans stroke.
  if (typeof entry === 'object') {
    return `<svg${cls} width="${size}" height="${size}" viewBox="${entry.viewBox || '0 0 24 24'}" fill="currentColor"${color} aria-hidden="true">${entry.body}</svg>`;
  }
  return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${color} aria-hidden="true">${entry}</svg>`;
}
// Mapping saison → icône (utilisé partout)
function seasonIcon(s, opts) {
  return icon((SM[s] && SM[s].iconName) || 'sun', opts);
}

// Retourne l'URL de photo "principale" pour une recette.
// Priorité : photos[0] (multi-photos futur) > photo_url (legacy) > pack Unsplash.
// Le pack est piochés de façon déterministe (hash du titre) donc une
// recette donnée a toujours la même photo.
function getPhoto(r){
  if (r && Array.isArray(r.photos) && r.photos.length && r.photos[0]) return r.photos[0];
  if (r && r.photo_url && typeof r.photo_url === 'string' && r.photo_url.trim()) return r.photo_url;
  return getPackPhoto(r);
}
// Vrai si la photo vient des données (perso), faux si elle vient du pack
function hasOwnPhoto(r){
  if (r && Array.isArray(r.photos) && r.photos.length && r.photos[0]) return true;
  if (r && r.photo_url && typeof r.photo_url === 'string' && r.photo_url.trim()) return true;
  return false;
}

// Mapping unifié titre/type → catégorie de plat (utilisé pour l'emoji
// placeholder ET pour piocher une photo dans le pack Unsplash)
const RECIPE_CATEGORIES = [
  { keys: ['soupe','velouté','bouillon'], emoji: '🍲', cat: 'soupe' },
  { keys: ['lasagne'], emoji: '🥘', cat: 'lasagne' },
  { keys: ['gratin'], emoji: '🧀', cat: 'gratin' },
  { keys: ['risotto'], emoji: '🍚', cat: 'risotto' },
  { keys: ['salade','caesar'], emoji: '🥗', cat: 'salade' },
  { keys: ['quiche','tarte','clafoutis','feuilleté'], emoji: '🥧', cat: 'quiche' },
  { keys: ['cake'], emoji: '🎂', cat: 'dessert' },
  { keys: ['pâtes','spaghetti','penne','farfalle','gnocchi','ravioles','crozets','tagliatelle','nouilles'], emoji: '🍝', cat: 'pates' },
  { keys: ['poulet','dinde'], emoji: '🍗', cat: 'poulet' },
  { keys: ['boeuf','agneau','porc','veau','paupiette','blanquette','bourguignon','osso','rôti','jambon','filet'], emoji: '🥩', cat: 'viande' },
  { keys: ['saumon','truite','cabillaud','colin','poisson'], emoji: '🐟', cat: 'poisson' },
  { keys: ['crevette','fruits de mer'], emoji: '🦐', cat: 'crevette' },
  { keys: ['curry'], emoji: '🍛', cat: 'curry' },
  { keys: ['ramen','pho','bibimbap'], emoji: '🍜', cat: 'ramen' },
  { keys: ['riz','wok'], emoji: '🍚', cat: 'riz' },
  { keys: ['couscous','tajine'], emoji: '🥘', cat: 'couscous' },
  { keys: ['tacos'], emoji: '🌮', cat: 'tacos' },
  { keys: ['burger'], emoji: '🍔', cat: 'burger' },
  { keys: ['dessert','gâteau','crêpe','pancake'], emoji: '🍰', cat: 'dessert' },
  { keys: ['brochette','bbq'], emoji: '🍢', cat: 'brochette' },
  { keys: ['poke','bowl'], emoji: '🥣', cat: 'poke' },
  { keys: ['oeuf','œuf','omelette'], emoji: '🍳', cat: 'oeuf' },
  { keys: ['fromage','feta','mozzarella','chèvre','parmesan','reblochon','boursin'], emoji: '🧀', cat: 'gratin' },
  { keys: ['légume','crudité','végé','vegan','epinard','épinard','chou','brocoli'], emoji: '🥬', cat: 'legume' },
];

function recipeMatch(r){
  const t = ((r && r.titre) || '').toLowerCase();
  const ty = ((r && r.type_plat) || []).join(' ').toLowerCase();
  const s = t + ' ' + ty;
  for (const c of RECIPE_CATEGORIES) {
    if (c.keys.some(k => s.includes(k))) return c;
  }
  return null;
}
function recipeEmoji(r){
  const m = recipeMatch(r);
  return m ? m.emoji : '🥘';
}
function recipeCategory(r){
  const m = recipeMatch(r);
  return m ? m.cat : 'default';
}

// ═══════════════════════════════════════════════════════════════════════
// PACK PHOTOS UNSPLASH (URLs stables, pas d'API key requise)
// Curé via WebFetch sur unsplash.com/s/photos/<categorie>
// ═══════════════════════════════════════════════════════════════════════
const PHOTO_PACK = {
  soupe: ['1476718406336-bb5a9690ee2a','1613844237701-8f3664fc2eff','1616501268826-ee9731c915d4','1652088079703-38f4a8d6b981','1701109876066-7fc0c08da447','1616501268209-edfff098fdd2','1681378128359-a5c2492a3535','1621608953630-00d9eb860392','1652288282543-0fc019cfc457','1625535608282-8f181a38f9e7','1712502587856-f7bb3d783b15','1666819632298-fe15dc7d4c34','1629978444632-9f63ba0eff47','1620256114757-322387444c16','1629978448078-c94a0ab6500f'],
  lasagne: ['1709429790175-b02bb1b19207','1730900737654-ac6d843139da','1574894709920-11b28e7367e3','1629115916087-7e8c114a24ed','1625555897305-136548cc968c','1619895092538-128341789043','1597289124948-688c1a35cb48','1619894991209-9f9694be045a','1586197132548-e2e19edf9f89','1621510456681-2330135e5871','1560035285-64808ba47bda','1510693206972-df098062cb71','1633436374784-7f9502eb348a','1614961909013-1e2212a2ca87','1634870487473-15874d3a0f35'],
  gratin: ['1609183228792-9ae095426310','1592931919197-9a0e7ed89b80','1609183200197-5a98fb5cb752','1626200725138-453dac7e46ab','1710024893536-1b47d97cad43','1645453014403-4ad5170a386c','1710024893503-2c91534d284a','1710024893533-3e3fc8bb6971','1710024894301-e4b0b15ad587','1612949060117-eb84d49a03f4'],
  risotto: ['1637361874063-e5e415d7bcf7','1476124369491-e7addf5db371','1682428617976-f25633ed8469','1712407881629-a8ca82a3c64f','1609770424775-39ec362f2d94','1633964913295-ceb43826e7c9','1621341258668-b2bf005a9f97','1637361875628-c8617fdda8db','1581073746562-e7fd2422f0eb','1637361973734-5faf9b1e923e','1461009683693-342af2f2d6ce','1595908129746-57ca1a63dd4d','1655633593521-d529c5e7e037','1613758235256-43a7bdc21d82','1680404840959-3211731fbb52'],
  salade: ['1512621776951-a57141f2eefd','1546069901-ba9599a7e63c','1600335895229-6e75511892c8','1623428187969-5da2dcea5ebf','1547496502-affa22d38842','1572449043416-55f4685c9bb7','1631311695255-8dde6bf96cb5','1604497198754-a2183225cdc4','1546069901-d5bfd2cbfb1f','1646487793655-bbf280273d2f','1623489254660-db5b367881d9','1606757819934-d61a9f7279d5','1679744034792-705da160c109','1623428188495-89c064ee061a','1604497181015-76590d828b75'],
  quiche: ['1591985666643-1ecc67616216','1650844010413-3f24dc1c182b','1565181782289-457ee028de39','1608855238293-a8853e7f7c98','1608855725042-e95ffd4ca487','1679116136154-1b621f97b31e','1612477491914-a2f46ef8586e','1565593427994-7d6d81690905','1551807501-9263ed1942d8','1618946440416-ef676a06a913','1511896936-104afaf25887','1602015999555-66df95cd9098','1490556278693-b666672547a1','1456014673271-90b7fddf2eea','1721460195314-b18fa6e64a10'],
  pates: ['1621996346565-e3dbc646d9a9','1611270629569-8b357cb88da9','1556761223-4c4282c73f77','1516100882582-96c3a05fe590','1598720290281-9f26ae6d6f81','1627042633145-b780d842ba45','1612966893103-790e549a2ab1','1587682725980-b9ac16626266','1606091484089-089fa86fad4f','1662197480393-2a82030b7b83','1516685018646-549198525c1b','1589227365423-d87e646beaac','1481931098730-318b6f776db0','1616299915952-04c803388e5f'],
  poulet: ['1606728035253-49e8a23146de','1587593810167-a84920ea0781','1638439430466-b2bb7fdc1d67','1615557960916-5f4791effe9d','1598103442097-8b74394b95c6','1594221708779-94832f4320d1','1574672280600-4accfa5b6f98','1630564510761-a560db92a09b','1672787153720-e85fe802fd9f','1501200291289-c5a76c232e5f','1650855543755-f300cd0dff3c','1630564510791-1b8a156ec387','1652545296821-09a023a9fd08','1672787153655-0c19308dcc60','1712579733874-c3a79f0f9d12'],
  viande: ['1588168333986-5078d3ae3976','1723893905879-0e309c2a8e06','1529692236671-f1f6cf9683ba','1690983325551-b922137727be','1603048297172-c92544798d5a','1546964124-0cce460f38ef','1690983323238-0b91789e1b5a','1558030006-450675393462','1613454320437-0c228c8b1723','1690983330536-3b0089d07cf9','1588347818036-558601350947','1551028150-64b9f398f678','1683315446874-e6a629087ef8','1602470520998-f4a52199a3d6'],
  poisson: ['1519708227418-c8fd9a32b7a2','1580476262798-bddd9f4b7369','1559058789-672da06263d8','1560717845-968823efbee1','1601314002592-b8734bca6604','1611599537845-1c7aca0091c0','1467003909585-2f8a72700288','1509402308-817902776267','1611657366409-55549160be82','1676300185165-3f543c1fcb72','1515036918611-4b7f32b8406c','1601316585772-ba1e6dae9cfc','1629723448738-03475a1e536d','1656389863341-1dfd38ee6edc','1712334562767-5d366d0c40d9'],
  crevette: ['1628919350249-eb45d8829629','1559737558-2f5a35f4523b','1548587468-971ebe4c8c3b','1722192147966-14444c832f53','1504309250229-4f08315f3b5c','1550951791-cbf1ff280109','1559742811-822873691df8','1538960792157-b2e2b62d1f3c','1565680018434-b513d5e5fd47','1657856282105-952b3c683d15','1578069744397-2f3942a02a7b','1674962296996-b17a771d44b3','1674066621842-8c830e392618','1657856198189-fbfaa6f798bb','1602160187512-f87b7203f21b'],
  curry: ['1585937421612-70a008356fbe','1584278859516-41e5af3920ee','1716535232842-d10da4eb33d5','1612700722193-f0410adb8949','1585417791023-a5a6164b2646','1577186912275-4f74c57458ef','1543352634-a1c51d9f1fa7','1554054204-b2f70b09d031','1617093727343-374698b1b08d','1679279726937-122c49626802','1679279726946-a158b8bcaa23','1751967247928-803e50d1d777','1710091691771-96b2e6d17dac'],
  ramen: ['1612929633738-8fe44f7ec841','1612927601601-6638404737ce','1569718212165-3a8278d5f624','1623341214825-9f4f963727da','1638866281450-3933540af86a','1627900440398-5db32dba8db1','1684707878393-02606f779d7f','1628919311414-1ee37e9ed8ff','1591814468924-caf88d1232e1','1614563637806-1d0e645e0940','1588001291548-948f55922bfd','1600326145359-3a44909d1a39','1609672655400-c509bdbcf7e2','1597394412452-60ed971d3917','1731460202531-bf8389d565f7'],
  riz: ['1536304993881-ff6e9eefa2a6','1516684732162-798a0062be99','1610663711502-35f870cfaea2','1644131447497-8723db691320','1556040220-4096d522378d','1540100716001-4b432820e37f','1705147289789-6df2593f1b1e','1682566509568-ded8649b26bb','1630257527668-c27eb6a427a4','1625980319455-985e5442c5ae','1520066391310-428f06ebd602','1615865417491-9941019fbc00'],
  couscous: ['1661083098412-054431ab7112','1682370207954-c8a9cccaabb4','1519624014191-508652cbd7b5','1643019237176-8ae0859f1123','1673283547641-16ddb83eb787','1567596045677-50ea5cdf2ea7','1706793986649-5c6516491489','1706794831005-e0cbae755fae','1739217744880-472f59559cc5','1541518763669-27fef04b14ea','1729442045755-1f663f313684','1737210235283-7675f83efc59','1682285843664-ea9b067c5831','1703100552908-c7f8415f1a40','1749993086443-93a5a88eb4c2'],
  tacos: ['1565299585323-38d6b0865b47','1599974579688-8dbdd335c77f','1551504734-5ee1c4a1479b','1552332386-f8dd00dc2f85','1613514785940-daed07799d9b','1615870216519-2f9fa575fa5c','1629793980446-192d630f0dbe','1648437595587-e6a8b0cdf1f9','1627564803215-ad55bad5c5ea','1683062332605-4e1209d75346','1700625916627-16ad4fb0553c','1599488400918-5f5f96b3f463','1564767655658-4e6b365884ff','1574782091246-c65ed4510300','1582234372722-50d7ccc30ebd'],
  burger: ['1568901346375-23c9450c58cd','1586190848861-99aa4a171e90','1572802419224-296b0aeee0d9','1550547660-d9450f859349','1610440042657-612c34d95e9f','1603064752734-4c48eff53d05','1571091718767-18b5b1457add','1607013251379-e6eecfffe234','1530554764233-e79e16c91d08','1625813506062-0aeb1d7a094b','1549611016-3a70d82b5040','1551782450-a2132b4ba21d','1713330801172-03f8d1c0dde7','1633424234673-c8cd0f4df77b','1594212699903-ec8a3eca50f5'],
  dessert: ['1588195538326-c5b1e9f80a1b','1568827999250-3f6afff96e66','1605807646983-377bc5a76493','1530648672449-81f6c723e2f1','1516054575922-f0b8eeadec1a','1576618148423-df549bcb6972','1525203135335-74d272fc8d9c','1555050338-0abc773f7978','1624000961428-eeece184988b','1660383534593-6b5221ab80d2','1469533778471-92a68acc3633','1575919361890-69028a013637','1615735486329-c61cd40bfcc6','1608830597604-619220679440','1615796701805-2094ac54bbf9'],
  brochette: ['1632158929962-a929c9e87570','1626323109252-0adb3b46692b','1722282470007-893a5607eeb3','1561626423-a51b45aef0a1','1593708659671-595be1c95128','1687365762572-b418d588c225','1626323107927-008ae2828ab6','1626323107982-177d43e5f634','1737140790080-2476f8600131','1594741110899-100869ebd967','1737140790470-d1c4e388a1b2'],
  poke: ['1597958792579-bd3517df6399','1602881917445-0b1ba001addf','1602881916963-5daf2d97c06e','1604259597308-5321e8e4789c','1556040220-4096d522378d','1600335895229-6e75511892c8','1604259596863-57153177d40b','1670816978291-a5cf23d87968','1623428187969-5da2dcea5ebf','1625248442085-10a1a2563dd6','1602881917760-7379db593981','1633862472152-e3873eb1b3ff','1561954468-039c5f32644d','1661257711676-79a0fc533569'],
  oeuf: ['1668283653825-37b80f055b05','1687630433865-f86f07be989a','1665206231479-6bff0bdcd51d','1494597706938-de2cd7341979','1709754521379-00166805eea4','1677137261161-0095c10418ef','1583552336796-531290f1fe2a','1654472353886-ce1802ff2470','1639669794539-952631b44515','1717261592764-d09e0c1ba6c4','1615086041895-7ee4caecf7cf','1591114320268-fb3aac361d8e','1648846034788-bc98716fa4cc','1654921715411-a49607858faf','1759216277712-c6d276710734'],
  legume: ['1606791422814-b32c705e3e2f','1518133299975-8e1b628e1cfd','1523813301608-f54a198f6b5f','1536329711767-2ad681b7bf9b','1586195833898-170cabf110c5','1644704402990-7e7f929bce17','1591267789076-2ea305ab92ec','1572928896925-36df69c2567c','1572928897635-43255c43bdde','1712607613395-3f0612ad16eb','1622768505337-ed0f06f22b54','1636635857083-c345c94519ad','1579156143946-7b84ebb069ba'],
  Hiver: ['1608500219063-e5164085cd6f','1613746192032-bee1894c743e','1476718406336-bb5a9690ee2a','1666819632298-fe15dc7d4c34','1709429790175-b02bb1b19207','1612949060117-eb84d49a03f4','1574894709920-11b28e7367e3','1629115916087-7e8c114a24ed','1592931919197-9a0e7ed89b80','1609183228792-9ae095426310'],
  Printemps: ['1579113800032-c38bd7635818','1597362925123-77861d3fbac7','1590779033100-9f60a05a013d','1518843875459-f738682238a6','1489450278009-822e9be04dff','1575218823251-f9d243b6f720','1591586116988-62fe65164f8d','1609126986933-e3c84f19d49c','1611693424421-3db00de93a89','1648090229186-6188eaefcc6a','1553787434-45e1d245bfbb','1572357243457-fc153742e7a5','1490072978022-b167e41f8e6f'],
  Été: ['1471745518196-ed32997e769c','1625367601763-03c05b49937e','1529566652340-2c41a1eb6d93','1621659911279-b08ce9ff421f','1625860652397-b08fed179d0b','1629265824943-b0a19b32c7a0','1657364180968-e0d46138cd7d','1661162630118-e2d47788108d','1627925760000-ab58b9d84432','1596563976827-dedbcd2bc57c','1659292482339-4fe111483d1b','1658215271105-30d14de1f727'],
  Automne: ['1509622905150-fa66d3906e09','1506900039127-b1cb41deb557','1507546602-311207b97bfa','1569511850437-6dfab062c00b','1633674432402-2f0c8ba69d72','1506918565526-a15fdf909f8e','1602457471441-e7099c989338','1601280398327-586180e5a652','1633955810370-0bbcbdba3e5f','1475349048762-d286a3e98370','1477496525165-e50baba43ed1','1603528283899-d15c8832de80','1476149815180-184327a39be4','1539096567589-dbfe6d0beee2','1603947214027-2c4c36cc4dfd'],
  default: ['1482049016688-2d3e1b311543','1568901346375-23c9450c58cd','1478145046317-39f10e56b5e9','1532980400857-e8d9d275d858','1556761223-4c4282c73f77','1550547660-d9450f859349','1552611052-33e04de081de','1563379926898-05f4575a45d8','1625813506062-0aeb1d7a094b','1488900128323-21503983a07e','1554520735-0a6b8b6ce8b7','1546549032-9571cd6b27df','1476718406336-bb5a9690ee2a','1506368249639-73a05d6f6488','1496412705862-e0088f16f791'],
};

function packUrl(id, w=800){
  return `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;
}

function pickFromPack(list, seed){
  if (!list || !list.length) return null;
  const hash = String(seed||'').split('').reduce((a,c)=>a+c.charCodeAt(0),0);
  return list[Math.abs(hash) % list.length];
}

function getPackPhoto(r){
  const cat = recipeCategory(r);
  const list = PHOTO_PACK[cat] || PHOTO_PACK.default;
  const id = pickFromPack(list, (r && r.titre) || '');
  return id ? packUrl(id) : null;
}

function getSeasonPackPhoto(season, weekNum){
  const list = PHOTO_PACK[season] || PHOTO_PACK.default;
  const id = pickFromPack(list, season + ':' + (weekNum||0));
  return id ? packUrl(id) : null;
}

// ── Photos redimensionnées ─────────────────────────────────────────────
// Les originaux dans Storage pèsent 2 à 10 Mo : on ne les affiche jamais tels
// quels. Vercel Image Optimization les sert en WebP à la bonne largeur, avec
// cache CDN. Les largeurs et la qualité doivent exister dans vercel.json
// (images.sizes / images.qualities), sinon l'API répond 400.
const PHOTO_THUMB = 384;   // vignettes (jusqu'à ~128 px CSS en 3x)
const PHOTO_LARGE = 1080;  // photo pleine largeur
const PHOTO_BUCKET = `${SB}/storage/v1/object/public/recettes-photos/`;
const PHOTO_RESIZE = !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);

function photoSrc(url, w){
  if (PHOTO_RESIZE && url.startsWith(PHOTO_BUCKET)) {
    return `/_vercel/image?url=${encodeURIComponent(url)}&w=${w}&q=75`;
  }
  if (url.startsWith('https://images.unsplash.com/')) return url.replace(/([?&]w=)\d+/, `$1${w}`);
  return url;
}
// Attributs src + original de secours, à utiliser avec onerror="photoRetry(this)||…"
// Photo déjà en mémoire : décodage immédiat, sinon elle clignote à chaque
// re-rendu. `eager` : photo visible dès l'ouverture, à ne pas différer.
function photoAttrs(url, w, eager){
  const src = photoSrc(url, w);
  const seen = seenPhotos.has(new URL(src, location.href).href);
  return `src="${escAttr(src)}" data-full="${escAttr(url)}" loading="${seen || eager ? 'eager' : 'lazy'}" decoding="${seen ? 'sync' : 'async'}"${seen ? ' data-ready' : ''}`;
}

// Prépare les photos en arrière-plan. Une vignette jamais demandée est
// fabriquée à la volée par Vercel (0,3 à 1,5 s) : on les demande donc avant
// que l'utilisateur n'arrive dessus, les semaines proches d'abord.
let warmRun = 0;
async function warmPhotos(){
  const net = navigator.connection || {};
  if (!PHOTO_RESIZE || net.saveData || /2g/.test(net.effectiveType || '')) return;
  const run = ++warmRun;
  const cur = isoWeek(new Date());
  const dist = r => Math.min(99, ...(r.semaines || []).map(l => WM[l]).filter(Boolean).map(w => (w - cur + 53) % 52));  // semaine passée = 0
  const list = all.filter(ownPhoto).map(r => ({ url: ownPhoto(r), d: dist(r) })).sort((a, b) => a.d - b.d);
  const queue = [
    ...list.filter(x => x.d <= 3).map(x => photoSrc(x.url, PHOTO_THUMB)),
    ...list.filter(x => x.d === 1).map(x => photoSrc(x.url, PHOTO_LARGE)),   // fiches de la semaine en cours
    ...list.filter(x => x.d > 3).map(x => photoSrc(x.url, PHOTO_THUMB)),
  ].map(u => new URL(u, location.href).href).filter(u => !seenPhotos.has(u));
  const worker = async () => {
    while (queue.length && run === warmRun) {
      if (document.hidden) { await new Promise(r => document.addEventListener('visibilitychange', r, { once: true })); continue; }
      const src = queue.shift();
      const img = new Image();
      img.fetchPriority = 'low';   // passe après ce qui est à l'écran
      await new Promise(done => {
        img.onload = () => { seenPhotos.add(src); done(); };
        img.onerror = done;
        img.src = src;
      });
    }
  };
  for (let i = 0; i < 4; i++) worker();
}
// Si le redimensionnement échoue (quota, format non géré), on retente une fois
// avec l'original. Retourne true si une nouvelle tentative est lancée.
function photoRetry(img){
  const full = img.dataset.full;
  if (!full || img.getAttribute('src') === full) return false;
  img.src = full;
  return true;
}

function imgOrPlaceholder(r, imgClass){
  const url = getPhoto(r);
  const alt = escAttr((r && r.titre) || '');
  if (url) return `<img class="${imgClass}" ${photoAttrs(url, PHOTO_THUMB)} alt="${alt}" onerror="if(photoRetry(this))return;this.parentNode.insertAdjacentHTML('beforeend','<div class=\\'${imgClass} img-placeholder\\'><span class=\\'ph-emoji\\'>${recipeEmoji(r)}</span></div>');this.remove()">`;
  return `<div class="${imgClass} img-placeholder" role="img" aria-label="${alt}"><span class="ph-emoji" aria-hidden="true">${recipeEmoji(r)}</span></div>`;
}

// Type de plat → emoji + pastille pastel dans la couleur du type
// (fond soft, texte ink de la même teinte).
// Mapping demandé par Katia : on remet les emojis sur les types
// (lecture fun et immédiate) tout en gardant les SVG sur les saisons
// (signature visuelle large).
// Fusion : "Plat" et "Plat complet" (avec ou sans végé) → même tag 🍲.
function typeStyle(types){
  const ty = (types||[]).join(' ');
  if (ty.includes('Quiche') || ty.includes('Tarte') || ty.includes('Cake'))
    return { label:'🥧 Quiche', bg:PAL.jaune.soft, color:PAL.jaune.ink, solid:PAL.jaune.c };
  if (ty.includes('Soupe'))
    return { label:'🍲 Soupe', bg:PAL.brique.soft, color:PAL.brique.ink, solid:PAL.brique.c };
  if (ty.includes('Salade'))
    return { label:'🥗 Salade', bg:PAL.vert.soft, color:PAL.vert.ink, solid:PAL.vert.c };
  if (ty.includes('Entrée') || ty.includes('Entree'))
    return { label:'🥒 Entrée', bg:PAL.teal.soft, color:PAL.teal.ink, solid:PAL.teal.c };
  if (ty.includes('Dessert'))
    return { label:'🍧 Dessert', bg:PAL.rose.soft, color:PAL.rose.ink, solid:PAL.rose.c };
  if (ty.includes('Tartine'))
    return { label:'🥪 Tartines', bg:PAL.jaune.soft, color:PAL.jaune.ink, solid:PAL.jaune.c };
  if (ty.includes('Goûter') || ty.includes('Gouter'))
    return { label:'🥞 Goûter', bg:PAL.jaune.soft, color:PAL.jaune.ink, solid:PAL.jaune.c };
  if (ty.includes('Mercredi'))
    return { label:'🥩 Midi des enfants', bg:PAL.rouge.soft, color:PAL.rouge.ink, solid:PAL.rouge.c };
  if (ty.includes('Dimanche'))
    return { label:'🥘 Grande tablée', bg:PAL.violet.soft, color:PAL.violet.ink, solid:PAL.violet.c };
  // "Plat", "Plat complet", "Plat complet végé/vegan" → tous mappés en 🍲 Plat.
  return   { label:'🍲 Plat', bg:PAL.orange.soft, color:PAL.orange.ink, solid:PAL.orange.c };
}
// Régime → même pastille que les types (fond soft, texte ink).
// solid = aplat vif du chip sélectionné (filtres, formulaire).
//   Végé = vert   Vegan = teal   Poisson = bleu   Viande = rouge   Flexi = violet
const REGIME_TEINTE = {Végé:'vert', Vegan:'teal', Poisson:'bleu', Viande:'rouge', Flexi:'violet'};
function regimeStyle(r){
  const t = PAL[REGIME_TEINTE[r]];
  return t ? {bg:t.soft, c:t.ink, solid:t.c} : {bg:PAL.neutre, c:'#5F5F6B', solid:PAL.ink3};
}
// Source unique de vérité pour les 4 avis. Tous les rendus (badge rond,
// pill allongée, chip formulaire) se construisent à partir de avisInfo().
function avisInfo(a){
  if (a === '❤️ Coup de coeur')
    return { iconName:'heart',          label:'Coup de cœur',  bg:PAL.rouge.c, color:'#FFFFFF',       cls:'avis-coeur'   };
  if (a === '✅ Testé et approuvé')
    return { iconName:'thumbUp',        label:'Testé',         bg:PAL.bleu.c, color:'#FFFFFF',         cls:'avis-approuve'};
  if (a === '🤔 Ca passe toujours')
    return { iconName:'questionSolid',  label:'Mitigé',        bg:PAL.jaune.c, color:PAL.ink,          cls:'avis-mitige'  };
  if (a === '🤢 A remplacer')
    return { iconName:'faceFrown',      label:'À remplacer',   bg:PAL.ink3,  color:'#FFFFFF',         cls:'avis-rejet'   };
  return null;
}
// Badge rond 26-28px (vu sur cards de recette).
function avisBadge(a, cls){
  const info = avisInfo(a);
  if (!info) return '';
  const sz = (cls === 'cat-avis') ? 13 : 14;
  const sw = info.iconName === 'thumbUp' ? 1.8 : (info.iconName === 'check' || info.iconName === 'minus') ? 2.6 : 1.5;
  return `<div class="${cls || 'card-avis'} ${info.cls}">${icon(info.iconName, {size: sz, stroke: sw, cls: info.iconCls || ''})}</div>`;
}
// Pill allongée (vu sur sheet recette et stats overview).
function avisPill(a){
  const info = avisInfo(a);
  if (!info) return '';
  return `<span class="sheet-photo-tag tag-solid" style="background:${info.bg};color:${info.color}">${icon(info.iconName,{size:11,stroke: info.iconName==='thumbUp'?1.8:1.5, cls: info.iconCls || ''})}<span>${info.label}</span></span>`;
}
// ── Photos au centre : helpers communs (Semaine, Recettes, fiche) ──
// Ton d'un type de plat : aplat vif (bandeau), pastel (fond), encre (texte).
// Même mapping que typeStyle(), libellé sans emoji.
function typeTone(types){
  const ty = (types||[]).join(' ');
  const pick = (k,l) => ({ key:k, label:l, c:PAL[k].c, soft:PAL[k].soft, ink:PAL[k].ink, on: k==='jaune' ? PAL.ink : '#FFFFFF' });
  if (ty.includes('Quiche') || ty.includes('Tarte') || ty.includes('Cake')) return pick('jaune','Quiche');
  if (ty.includes('Soupe'))   return pick('brique','Soupe');
  if (ty.includes('Salade'))  return pick('vert','Salade');
  if (ty.includes('Entrée') || ty.includes('Entree')) return pick('teal','Entrée');
  if (ty.includes('Dessert')) return pick('rose','Dessert');
  if (ty.includes('Tartine')) return pick('jaune','Tartines');
  if (ty.includes('Goûter') || ty.includes('Gouter')) return pick('jaune','Goûter');
  if (ty.includes('Mercredi')) return pick('rouge','Midi des enfants');
  if (ty.includes('Dimanche')) return pick('violet','Grande tablée');
  return pick('orange','Plat');
}
// Catégories du catalogue (bulles) : clé = libellé de typeTone
const CAT_ORDER = ['Plat','Soupe','Quiche','Salade','Entrée','Grande tablée','Midi des enfants','Dessert','Tartines','Goûter'];
const CAT_PLURAL = {Plat:'Plats',Soupe:'Soupes',Quiche:'Quiches',Salade:'Salades',Entrée:'Entrées',Dessert:'Desserts'};
// Photo perso uniquement (pas de pack Unsplash) : sinon on affiche l'emoji.
function ownPhoto(r){
  if (r && Array.isArray(r.photos) && r.photos.length && r.photos[0]) return r.photos[0];
  if (r && typeof r.photo_url === 'string' && r.photo_url.trim()) return r.photo_url.trim();
  return '';
}
// Assiette ronde : la photo perso si elle existe, sinon l'emoji du plat
// posé sur une assiette pastel de la couleur du type.
function dishHTML(r, cls){
  const u = ownPhoto(r), t = typeTone(r.type_plat);
  const emo = `<span class="dish-emo" style="--dish-bg:${t.soft}"><span>${recipeEmoji(r)}</span></span>`;
  if (!u) return `<div class="dish ${cls||''}">${emo}</div>`;
  return `<div class="dish ${cls||''}"><img ${photoAttrs(u, PHOTO_THUMB, cls==='dish-ban')} alt="" onerror="photoRetry(this)||this.remove()">${emo}</div>`;
}
// Pastille régime : UN seul rendu partout (libellé complet, aplat vif).
function regimePill(regime, cls){
  if (!regime) return '';
  const rs = regimeStyle(regime);
  return `<span class="reg-pill ${cls||''}" style="background:${rs.bg};color:${rs.c}">${escHtml(regime)}</span>`;
}
// Avis en rond blanc, icône de la couleur de l'avis.
function avisDot(a){
  const info = avisInfo(a);
  if (!info) return '';
  const col = info.cls === 'avis-mitige' ? PAL.jaune.ink : info.bg;
  return `<span class="avis-dot" style="color:${col}" title="${info.label}">${icon(info.iconName,{size:15,stroke:info.iconName==='thumbUp'?1.8:1.6, cls:(info.iconName==='heart'?'fill-cur ':'')+(info.iconCls||'')})}</span>`;
}

// Compat : avisIcon() renvoie juste l'icône SVG (pas le wrap).
function avisIcon(a){
  const info = avisInfo(a);
  if (!info) return '';
  return icon(info.iconName, {size: 14, stroke: info.iconName==='thumbUp'?1.8:1.5, cls: info.iconCls || ''});
}

let all=[], activeFilter='', activeSeasonFilter='', selectedWeek=null;

// ── État "recette terminée" (persistance locale, multi-device viendra plus tard)
const DONE_KEY='planner-menus-done-v1';
let doneSet=new Set();
function loadDone(){
  try {
    const raw=localStorage.getItem(DONE_KEY);
    doneSet=new Set(raw?JSON.parse(raw):[]);
  } catch { doneSet=new Set(); }
}
function saveDone(){
  try { localStorage.setItem(DONE_KEY, JSON.stringify([...doneSet])); } catch {}
}
function doneKey(recetteId, week){ return `${recetteId}__${week}`; }
function isDone(recetteId, week){ return doneSet.has(doneKey(recetteId, week)); }
function toggleDone(event, recetteId, week){
  event.stopPropagation();
  const k = doneKey(recetteId, week);
  const wasDone = doneSet.has(k);
  const willBeDone = !wasDone;

  if (wasDone) doneSet.delete(k); else doneSet.add(k);
  saveDone();

  // Feedback immédiat sur le bandeau touché, AVANT de réordonner la liste.
  const btn = event.currentTarget;
  if (btn) {
    btn.classList.toggle('checked', willBeDone);
    btn.classList.toggle('just-checked', willBeDone);
    const ban = btn.closest('.ban');
    if (ban) ban.classList.toggle('done', willBeDone);
  }
  if (willBeDone) {
    buzz();
    // Dernier repas de la semaine coché : petite fête avec les plats du menu.
    const label = WL[week];
    const menu = all.filter(r => (r.semaines || []).includes(label));
    if (menu.length > 1 && menu.every(r => isDone(r.id, week))) {
      burst(btn, [...new Set(menu.map(recipeEmoji))]);
      toast(`Semaine bouclée : ${menu.length} repas sur ${menu.length}`);
    }
  }

  // Quand on coche, on laisse voir la coche se dessiner avant que le
  // bandeau glisse en bas. Les bandeaux glissent vers leur nouvelle place.
  const reRender = () => {
    flipList(document.getElementById('wk-list'), '.ban', () => buildSemaines());
    if (sheetWeek != null) flipList(document.getElementById('sheet-body'), '.ban', refreshWeekSheet);
  };
  setTimeout(reRender, willBeDone ? 420 : 0);
}

// Re-rend la sheet semaine sur place, sans perdre la position de lecture.
function refreshWeekSheet(){
  if (sheetWeek == null) return;
  const sheet = document.getElementById('sheet');
  const top = sheet.scrollTop;
  document.getElementById('sheet-body').innerHTML = buildWeekSheetHTML(sheetWeek);
  sheet.scrollTop = top;
}

// Met à jour tous les écrans après un changement de planification.
function refreshViews(){
  buildSemaines();
  filterCat();
  refreshWeekSheet();
  if (currentPlanningTab === 'annee' && document.getElementById('screen-planning').classList.contains('active')) {
    const sc = document.getElementById('planning-scroll'), top = sc.scrollTop;
    buildPlanning();
    sc.scrollTop = top;
  }
}

// Change les semaines de plusieurs recettes : affichage immédiat, puis
// écriture en base, retour en arrière si elle échoue.
// changes : [{ id, semaines }]. Retourne l'état d'avant (pour « Annuler »).
async function setSemaines(changes){
  const find = id => all.find(r => String(r.id) === String(id));
  const before = changes.map(c => ({ id: c.id, semaines: (find(c.id) || {}).semaines || null }));
  const apply = list => {
    list.forEach(c => { const r = find(c.id); if (r) r.semaines = c.semaines; });
    refreshViews();
  };
  apply(changes);
  writes++;
  try {
    const res = await Promise.all(changes.map(c => fetch(`${SB}/rest/v1/recettes?id=eq.${c.id}`, {
      method: 'PATCH',
      headers: {
        'apikey': KEY,
        'Authorization': `Bearer ${KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ semaines: c.semaines })
    })));
    const ko = res.find(r => !r.ok);
    if (ko) throw new Error(`DB ${ko.status}`);
  } catch (e) {
    apply(before);
    throw e;
  }
  return before;
}
function saveErrorToast(e, what){
  console.error(what, e);
  toast(`${what}. Vérifie ta connexion et réessaie.`, { type: 'error' });
}

// ═══════════════════════════════════════════════════════════════════════
// SWAP RECETTE — Remplacer une recette d'une semaine par une autre.
// Ouvre un sheet listant toutes les recettes : les "compatibles"
// (saison de la semaine + au moins un type de plat commun avec la
// recette à remplacer) en haut, le reste en bas.
// ═══════════════════════════════════════════════════════════════════════
function openSwapSheet(event, recetteId, week){
  event.stopPropagation();
  const source = (all || []).find(r => String(r.id) === String(recetteId));
  if (!source) return;
  // Si on vient du sheet semaine (Année → semaine), on empile la
  // semaine pour pouvoir y revenir à la fermeture du swap.
  if (sheetWeek != null) {
    sheetStack.push({ type: 'week', w: sheetWeek, top: document.getElementById('sheet').scrollTop });
    sheetWeek = null;
  }
  currentSheetId = null;
  showSheet(renderSwapListHTML(source, week));
}

function renderSwapListHTML(source, week){
  const wseason = saison(week);
  const sourceTypes = source.type_plat || [];
  // Critère "compatible" : saison de la semaine présente (ou aucune
  // saison restreinte sur la recette) ET au moins un type de plat
  // commun avec la recette à remplacer (ou aucun type renseigné).
  const isCompat = (r) => {
    if (r.id === source.id) return false;
    const seasonOK = !r.saison || r.saison.length === 0 || r.saison.includes(wseason);
    const typeOK = !sourceTypes.length
      || !r.type_plat || r.type_plat.length === 0
      || r.type_plat.some(t => sourceTypes.includes(t));
    return seasonOK && typeOK;
  };
  const all2 = (all || []).filter(r => r.id !== source.id);
  const compat = all2.filter(isCompat);
  const others = all2.filter(r => !isCompat(r));
  const sortByTitle = (a, b) => (a.titre || '').localeCompare(b.titre || '', 'fr');
  compat.sort(sortByTitle); others.sort(sortByTitle);

  const sm = SM[wseason];

  let html = `
    <button class="sheet-close" onclick="closeSheet()" aria-label="Fermer">${icon('xMark',{size:16,stroke:2.4})}</button>
    <div class="swap-head">
      <div class="swap-eyebrow">Remplacer · ${weekLabel(week)} · <span style="color:${sm.color}">${seasonIcon(wseason,{size:12,stroke:2})} ${wseason}</span></div>
      <div class="swap-title">${escHtml(source.titre)}</div>
      <div class="swap-sub">Choisis la recette qui prendra sa place</div>
    </div>`;

  if (compat.length) {
    html += `<div class="swap-section-head">${icon('sparkles',{size:14,stroke:1.8})}<span>Compatibles (${compat.length})</span></div>`;
    html += `<div class="swap-list">${compat.map(r => swapCardHTML(r, source.id, week)).join('')}</div>`;
  }
  if (others.length) {
    html += `<div class="swap-section-head swap-section-head-mute"><span>Toutes les autres (${others.length})</span></div>`;
    html += `<div class="swap-list">${others.map(r => swapCardHTML(r, source.id, week)).join('')}</div>`;
  }
  return html;
}

function swapCardHTML(r, oldId, week){
  const ts = typeStyle(r.type_plat);
  const rs = r.regime ? regimeStyle(r.regime) : null;
  const imgHtml = imgOrPlaceholder(r, 'sugg-card-img');
  return `<div class="sugg-card" onclick="performSwap(event, '${oldId}', '${r.id}', ${week})">
    <div class="sugg-card-img-wrap">
      ${imgHtml}
      ${avisBadge(r.avis, 'sugg-card-avis')}
    </div>
    <div class="sugg-card-body">
      <div class="sugg-card-title">${escHtml(r.titre)}</div>
      <div class="sugg-card-pills">
        <span class="card-tag" style="background:${ts.bg};color:${ts.color}">${ts.label}</span>
        ${rs ? `<span class="card-tag" style="background:${rs.bg};color:${rs.c}">${r.regime}</span>` : ''}
      </div>
    </div>
  </div>`;
}

async function performSwap(event, oldId, newId, week){
  event.stopPropagation();
  if (oldId === newId) return;
  const oldR = (all || []).find(r => String(r.id) === String(oldId));
  const newR = (all || []).find(r => String(r.id) === String(newId));
  if (!oldR || !newR) return;
  // Label DB de la semaine (avec emoji historique) — fidélité au stockage.
  const weekValue = WL[week] || `Semaine ${week}`;

  const oldSemaines = (oldR.semaines || []).filter(s => s !== weekValue);
  const newSemaines = [...(newR.semaines || [])];
  if (!newSemaines.includes(weekValue)) newSemaines.push(weekValue);

  const changes = [{ id: oldR.id, semaines: oldSemaines }, { id: newR.id, semaines: newSemaines }];
  closeSheet();
  buzz();
  try {
    const saving = setSemaines(changes);   // l'affichage change tout de suite
    document.querySelectorAll(`.ban[data-key="${newR.id}"]`).forEach(pop);
    const before = await saving;
    toast(`« ${newR.titre} » prend la place`, {
      action: 'Annuler',
      onAction: () => setSemaines(before).catch(e => saveErrorToast(e, 'Annulation impossible')),
    });
  } catch (e) {
    saveErrorToast(e, 'Remplacement non enregistré');
  }
}

function isoWeekMonday(year, week){
  // Lundi de la semaine ISO donnée
  const jan4 = new Date(year, 0, 4);
  const jan4Day = (jan4.getDay() + 6) % 7; // 0 = lundi
  const mondayWeek1 = new Date(jan4);
  mondayWeek1.setDate(jan4.getDate() - jan4Day);
  const monday = new Date(mondayWeek1);
  monday.setDate(mondayWeek1.getDate() + (week - 1) * 7);
  return monday;
}
function weekDateRange(year, week){
  const monday = isoWeekMonday(year, week);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { monday, sunday };
}
function fmtDateShort(d){
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }).replace('.', '');
}
function weekEmoji(w, opts){
  // Retourne l'icône SVG de la saison correspondant à la semaine.
  // Par défaut teintée avec la couleur signature de la saison
  // (sapin/moutarde/orange/corail) — donne un dégradé naturel le long
  // de la strip des 52 semaines. opts.plain=true pour la version
  // non teintée (utile quand le conteneur gère lui-même la couleur,
  // par exemple un chip sélectionné en blanc).
  const s = saison(ww(w));
  const sm = SM[s];
  const o = opts || {};
  return seasonIcon(s, {
    size: 18, stroke: 1.9,
    color: o.plain ? null : (sm && sm.color)
  });
}

function goToWeek(w){
  const from = selectedWeek;
  selectedWeek = ww(w);
  const diff = (selectedWeek - from + 52) % 52;
  buildSemaines(diff === 0 ? null : diff <= 26 ? 1 : -1);
  const sc = document.getElementById('semaines-scroll');
  if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
}

// Balayage horizontal sur la liste : semaine suivante / précédente.
// La liste suit le doigt ; `touch-action: pan-y` (CSS) laisse le
// défilement vertical au navigateur.
function bindWeekSwipe(){
  const zone = document.getElementById('semaines-content');
  let x0 = 0, y0 = 0, t0 = 0, list = null, axis = null, dx = 0;
  zone.addEventListener('touchstart', e => {
    list = e.touches.length === 1 && e.target.closest('#wk-list') ? document.getElementById('wk-list') : null;
    if (!list) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); axis = null; dx = 0;
  }, { passive: true });
  zone.addEventListener('touchmove', e => {
    if (!list) return;
    dx = e.touches[0].clientX - x0;
    const dy = e.touches[0].clientY - y0;
    if (!axis && Math.max(Math.abs(dx), Math.abs(dy)) > 10) axis = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'x' : 'y';
    if (axis !== 'x') return;
    list.style.transform = `translateX(${dx * 0.55}px)`;
    list.style.opacity = String(1 - Math.min(0.5, Math.abs(dx) / 500));
  }, { passive: true });
  const end = e => {
    const el = list;
    list = null;
    if (!el || axis !== 'x') return;
    const from = { transform: el.style.transform || 'none', opacity: el.style.opacity || 1 };
    el.style.transform = ''; el.style.opacity = '';
    const flick = Math.abs(dx) / (Date.now() - t0) > 0.35 && Math.abs(dx) > 30;
    if (e.type === 'touchend' && (Math.abs(dx) > 90 || flick)) {
      buzz();
      goToWeek(selectedWeek + (dx < 0 ? 1 : -1));
    } else {
      motion(el, [from, { transform: 'none', opacity: 1 }], { duration: 460, easing: EASE.spring });
    }
  };
  zone.addEventListener('touchend', end, { passive: true });
  zone.addEventListener('touchcancel', end, { passive: true });
}

let loaded = false;   // les recettes sont arrivées : on peut dessiner les écrans

async function init(){
  loadDone();
  bindSheetSwipe();
  bindPhotoDragOnce();
  bindWeekSwipe();
  document.querySelectorAll('[data-pill] .active, [data-pill] .on').forEach(b => movePill(b));
  await loadRecipes();
}

// Mémoire locale : le menu de la dernière visite s'affiche tout de suite,
// puis la version à jour le remplace si elle a changé.
const CACHE_KEY = 'planner-menus-recettes-v1';
let writes = 0;   // nombre d'écritures en base lancées depuis l'ouverture
function readCache(){
  try { const l = JSON.parse(localStorage.getItem(CACHE_KEY)); return Array.isArray(l) && l.length ? l : null; } catch { return null; }
}
function saveCache(){
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(all)); } catch {}   // quota plein : on s'en passe
}
document.addEventListener('visibilitychange', () => { if (document.hidden && loaded) saveCache(); });

async function loadRecipes(){
  document.querySelectorAll('.load-error').forEach(el => el.remove());
  const cached = loaded ? null : readCache();
  if (cached) { all = cached; showRecipes(); }
  else document.querySelectorAll('.skel').forEach(el => { el.style.display = ''; });
  try {
    let fresh, before;
    do {
      // Une modification faite pendant le chargement rendrait la réponse
      // périmée : dans ce cas on redemande.
      if (before != null) await new Promise(r => setTimeout(r, 2000));
      before = writes;
      const res = await fetch(`${SB}/rest/v1/recettes?select=*&limit=300`, { headers: { 'apikey': KEY, 'Authorization': `Bearer ${KEY}` } });
      if (!res.ok) throw new Error(`DB ${res.status}`);
      fresh = await res.json();
    } while (before !== writes);
    const changed = !loaded || JSON.stringify(fresh) !== JSON.stringify(all);
    all = fresh;
    if (!loaded) showRecipes();
    else if (changed) { refreshViews(); renderCatBubbles(); }
    saveCache();
  } catch (e) {
    console.error('Chargement:', e);
    if (loaded) toast('Pas de connexion : voici le menu de ta dernière visite', { type: 'error' });
    else showLoadError();
    return;
  }
  warmPhotos();
}

function showRecipes(){
  loaded = true;
  document.querySelectorAll('.skel').forEach(el => { el.style.display = 'none'; });
  buildSemaines('load');
  buildCatalogue();
  // L'utilisateur a pu changer d'onglet pendant le chargement.
  if (document.getElementById('screen-planning').classList.contains('active')) buildPlanning(0);
  if (document.getElementById('screen-courses').classList.contains('active')) buildCourses(0);
}

function showLoadError(){
  document.querySelectorAll('.skel').forEach(el => {
    el.style.display = 'none';
    el.insertAdjacentHTML('afterend', emptyHTML('🔌', 'Le menu n\'arrive pas', 'Vérifie ta connexion, puis réessaie.', 'Réessayer', 'loadRecipes()', 'load-error'));
  });
}

// État vide ou erreur : un emoji, une phrase, une sortie.
function emptyHTML(emoji, title, text, action, onclick, cls){
  return `<div class="empty ${cls || ''}">
    <div class="empty-emo" aria-hidden="true">${emoji}</div>
    <div class="empty-title">${title}</div>
    ${text ? `<div class="empty-text">${text}</div>` : ''}
    ${action ? `<button class="empty-btn" type="button" onclick="${onclick}">${action}</button>` : ''}
  </div>`;
}

// Bandeau de recette (Semaine + sheet semaine du planning)
function bannerHTML(r, w, j, canTonight){
  const t=typeTone(r.type_plat);
  const done=isDone(r.id,w);
  return `<div class="ban${done?' done':''}" data-key="${r.id}" style="--ban:${t.c};--ban-on:${t.on}" onclick="openSheet('${r.id}')">
    ${dishHTML(r,'dish-ban')}
    <div class="ban-actions">
      <button class="ban-btn" aria-label="Remplacer cette recette" onclick="openSwapSheet(event,'${r.id}',${w})">${icon('arrowsSwap',{size:16,stroke:2})}</button>
      <button class="ban-btn ban-check${done?' checked':''}" aria-label="${done?'Décocher':'Marquer comme fait'}" onclick="toggleDone(event,'${r.id}',${w})">${icon('check',{size:16,stroke:2.6})}</button>
    </div>
    <div class="ban-txt">
      <span class="ban-tag">${t.label}</span>
      <div class="ban-title">${escHtml(r.titre)}</div>
      <div class="ban-meta">${avisDot(r.avis)}${regimePill(r.regime)}</div>
    </div>
  </div>`;
}

// enter : 'load' (premier affichage), 1 / -1 (semaine suivante / précédente),
// rien = mise à jour sur place, sans animation.
function buildSemaines(enter){
  const now=new Date(), cur=isoWeek(now);
  if(selectedWeek==null) selectedWeek=cur;
  const w=selectedWeek;
  const s=saison(w), sm=SM[s];

  // Index recettes par numéro de semaine
  const bw={};
  all.forEach(r=>(r.semaines||[]).forEach(sw=>{
    const n=WM[sw];
    if(n!=null){ if(!bw[n]) bw[n]=[]; bw[n].push(r); }
  }));

  // Tri : non-terminées d'abord, terminées en bas
  const rawItems=bw[w]||[];
  const items=rawItems.slice().sort((a,b)=>{
    const da=isDone(a.id,w)?1:0, db=isDone(b.id,w)?1:0;
    return da-db;
  });
  // Hero : on prend la première recette qui a une vraie photo perso.
  // Sinon on pioche dans le pack Unsplash de la saison correspondante.
  const heroFromRecipe = items.find(r => hasOwnPhoto(r));
  const heroUrl = heroFromRecipe ? getPhoto(heroFromRecipe) : getSeasonPackPhoto(s, w);
  const heroMarkup = heroUrl
    ? `<img class="week-hero-img" ${photoAttrs(heroUrl, PHOTO_LARGE)} alt="" onerror="photoRetry(this)">`
    : `<div class="week-hero-img img-placeholder ph-season" style="background:${sm.bgSolid}">${seasonIcon(s,{size:130,stroke:1.2,color:'rgba(255,255,255,0.78)',cls:'ph-icon'})}</div>`;
  const label=weekLabel(w);

  // Eyebrow + sub (date)
  let eyebrow, sub;
  if(w===cur){
    eyebrow='Cette semaine';
    sub=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  } else {
    const diff=((w-cur+52)%52);
    const signed=diff>26?diff-52:diff;
    if(signed===-1) eyebrow='Semaine passée';
    else if(signed===1) eyebrow='Semaine prochaine';
    else if(signed<0) eyebrow=`Il y a ${-signed} semaines`;
    else eyebrow=`Dans ${signed} semaines`;
    const range=weekDateRange(now.getFullYear(), w);
    sub=`${fmtDateShort(range.monday)} → ${fmtDateShort(range.sunday)}`;
  }

  const prevW=ww(w-1), nextW=ww(w+1);
  const doneCount=items.filter(r=>isDone(r.id,w)).length;
  const countLabel=`${items.length} ${items.length>1?'recettes':'recette'}${doneCount?` · ${doneCount} ✓`:''}`;

  let html='';

  // ── EN-TÊTE v4 : titre + bouton +, sélecteur de semaines ─────
  const seasonLabel = `${weekLabel(w)} · ${s}`;
  const titleHTML = w===cur ? 'Au menu cette <em>semaine</em>'
    : (eyebrow==='Semaine prochaine' ? 'La semaine <em>prochaine</em>'
    : (eyebrow==='Semaine passée' ? 'La semaine <em>passée</em>' : `Au menu, <em>${weekLabel(w).toLowerCase()}</em>`));
  // L'en-tête et la frise des 52 semaines ne sont créés qu'une fois :
  // les recréer couperait le défilement et les transitions de la frise.
  if(!document.getElementById('weeks-strip')){
    let head=`
    <div class="wk-head">
      <div class="wk-head-row">
        <div>
          <div class="wk-eyebrow" id="wk-eyebrow"></div>
          <h1 class="wk-title" id="wk-title"></h1>
        </div>
      </div>
      <div class="wk-chips" id="weeks-strip">`;
    for(let i=1;i<=52;i++) head+=`<button class="wk-chip" data-week="${i}" onclick="goToWeek(${i})"><span></span><b>${i}</b></button>`;
    head+=`</div>
    </div>
    <div class="wk-sec" id="wk-sec"></div>
    <div id="wk-list"></div>`;
    document.getElementById('semaines-content').innerHTML=head;
  }
  document.getElementById('wk-eyebrow').textContent=seasonLabel;
  const titleEl=document.getElementById('wk-title');
  titleEl.innerHTML=titleHTML;
  const strip=document.getElementById('weeks-strip');
  strip.querySelectorAll('.wk-chip').forEach(c=>{
    const i=+c.dataset.week;
    c.classList.toggle('on', i===w);
    c.classList.toggle('cur', i===cur);
    c.firstElementChild.textContent = i===cur?'Auj.':'Sem.';
  });
  document.getElementById('wk-sec').innerHTML=`
      <b>${items.length} repas${doneCount?` <small>· ${doneCount} ${doneCount>1?'faits':'fait'}</small>`:''}</b>
      ${w!==cur?`<button class="wk-link" onclick="goToWeek(${cur})">Cette semaine</button>`:`<button class="wk-link" onclick="goTo('courses')">Courses</button>`}`;

  // ── LISTE recettes ─────────────────────────────────────────
  if(!items.length){
    html+=emptyHTML('🍽️','Rien au menu','Aucune recette planifiée pour cette semaine.','Voir des idées',`openSuggestions(${w})`);
  } else {
    html+=`<div class="recipes-list">`;
    items.forEach((r,j)=>{ html+=bannerHTML(r, w, j, j===0 && w===cur); });
    html+=`</div>`;
  }
  const list=document.getElementById('wk-list');
  list.innerHTML=html;

  // Recentre la semaine choisie dans la frise (glissé si on vient de la choisir)
  if(enter) centerWeekStrip(enter!=='load');

  if(enter){
    const x = enter==='load' ? 0 : enter*36;
    staggerIn(list.querySelectorAll('.ban, .empty'), { x, y: x ? 0 : 16 });
    if(x) motion(titleEl, [{opacity:0, transform:`translateX(${x/3}px)`},{opacity:1, transform:'none'}]);
  }
}

function centerWeekStrip(smooth){
  const strip=document.getElementById('weeks-strip');
  const sel=strip && strip.querySelector('.wk-chip.on');
  if(sel) strip.scrollTo({ left: Math.max(0, sel.offsetLeft-(strip.clientWidth-sel.clientWidth)/2), behavior: smooth && !REDUCED.matches ? 'smooth' : 'auto' });
}

// Depuis une semaine vide : ouvre les suggestions sur cette semaine.
function openSuggestions(w){
  planningWeek = w;
  currentPlanningTab = 'suggest';
  syncPlanningTabs();
  if(document.getElementById('screen-planning').classList.contains('active')) buildPlanning(1);
  else goTo('planning');
}

function buildCatalogue(){
  const g=document.getElementById('cat-grid');
  g.style.display='block';
  renderCatBubbles();
  syncCatViewButtons();
  filterCat();
}

// Affichage du catalogue : liste (défaut) ou cartes, mémorisé sur l'appareil.
let catView = (()=>{ try { return localStorage.getItem('cat-view')==='cards' ? 'cards' : 'list'; } catch(e){ return 'list'; } })();
function setCatView(v){
  catView = v;
  try { localStorage.setItem('cat-view', v); } catch(e){}
  syncCatViewButtons();
  filterCat(true);
}
function syncCatViewButtons(){
  const c=document.getElementById('view-cards'), l=document.getElementById('view-list');
  if(c) c.classList.toggle('on', catView==='cards');
  if(l) l.classList.toggle('on', catView==='list');
  movePill(catView==='cards'?c:l);
}
// Filtres repliés derrière le bouton de la barre de recherche
function toggleCatFilters(){
  const f=document.getElementById('cat-filters'), b=document.getElementById('search-filter');
  const open=!f.classList.contains('open');
  f.classList.toggle('open', open);
  if(b){ b.classList.toggle('on', open); b.setAttribute('aria-expanded', open); }
}
function syncFilterBadge(){
  const b=document.getElementById('search-filter');
  if(b) b.classList.toggle('has-active', !!(activeFilter||activeSeasonFilter));
}
// Bulles de catégories : une photo perso (ou l'emoji) par type de plat.
let activeType='';
function renderCatBubbles(){
  const el=document.getElementById('cat-bubbles');
  if(!el) return;
  const groups={};
  all.forEach(r=>{const k=typeTone(r.type_plat).label;(groups[k]=groups[k]||[]).push(r);});
  const keys=CAT_ORDER.filter(k=>groups[k]);
  el.innerHTML=keys.map(k=>{
    const g=groups[k], rep=g.find(ownPhoto)||g[0], t=typeTone(rep.type_plat);
    return `<button class="cat-bub${activeType===k?' active':''}" data-type="${k}" onclick="setTypeFilter('${k}')">
      <span class="cat-bub-ring" style="--bub:${t.soft}">${dishHTML(rep,'dish-bub')}</span>
      <span class="cat-bub-label">${CAT_PLURAL[k]||k}</span>
      <span class="cat-bub-count">${g.length}</span>
    </button>`;
  }).join('');
}
function setTypeFilter(k){
  activeType = activeType===k ? '' : k;
  document.querySelectorAll('.cat-bub').forEach(b=>b.classList.toggle('active', b.dataset.type===activeType));
  filterCat(true);
}

// animate : cascade d'entrée (changement de filtre). Jamais pendant la
// frappe dans la recherche : le résultat doit être instantané.
function renderCat(items, animate){
  const g=document.getElementById('cat-grid');
  const n=document.getElementById('cat-count');
  if(n) countUp(n, items.length, animate ? (+n.textContent||0) : items.length);
  if(!items.length){
    g.classList.remove('cards');
    g.innerHTML=emptyHTML('🔍','Rien dans le placard','Aucune recette ne correspond à cette recherche.','Tout afficher','resetCatalogue()');
    return;
  }
  g.classList.toggle('cards', catView==='cards');
  if(catView==='cards'){
    g.innerHTML=items.map(r=>{
      const t=typeTone(r.type_plat), u=ownPhoto(r), coeur=r.avis==='❤️ Coup de coeur';
      return `<div class="rcard" onclick="openSheet('${r.id}')">
        <div class="rcard-img" style="--thumb:${t.soft}">${u?`<img ${photoAttrs(u, PHOTO_THUMB)} alt="" onerror="photoRetry(this)||this.remove()">`:''}<span class="rrow-emo">${recipeEmoji(r)}</span>
          <span class="rcard-heart${coeur?' on':''}">${icon('heart',{size:16,stroke:1.8})}</span></div>
        <div class="rcard-title">${escHtml(r.titre)}</div>
        <div class="rrow-pills"><span class="type-pill" style="background:${t.soft};color:${t.ink}">${t.label}</span>${regimePill(r.regime)}</div>
      </div>`;
    }).join('');
    if(animate) staggerIn(g.children, { step: 25 });
    return;
  }
  g.innerHTML=items.map(r=>{
    const t=typeTone(r.type_plat);
    const u=ownPhoto(r);
    const sea=(r.saison||[])[0];
    const av=avisInfo(r.avis);
    const coeur=r.avis==='❤️ Coup de coeur';
    return`<div class="rrow" onclick="openSheet('${r.id}')">
      <div class="rrow-thumb" style="--thumb:${t.soft}">${u?`<img ${photoAttrs(u, PHOTO_THUMB)} alt="" onerror="photoRetry(this)||this.remove()">`:''}<span class="rrow-emo">${recipeEmoji(r)}</span></div>
      <div class="rrow-body">
        <div class="rrow-title">${escHtml(r.titre)}</div>
        <div class="rrow-pills"><span class="type-pill" style="background:${t.soft};color:${t.ink}">${t.label}</span>${regimePill(r.regime)}</div>
        <div class="rrow-meta">
          ${sea&&SM[sea]?`<span>${seasonIcon(sea,{size:14,stroke:1.8})}${escHtml(sea)}</span>`:''}
          ${r.cuisine?`<span>${icon('globe',{size:14,stroke:1.7})}${escHtml(r.cuisine)}</span>`:''}
          ${av&&!coeur?`<span>${icon(av.iconName,{size:14,stroke:1.7,cls:av.iconCls||''})}${av.label}</span>`:''}
        </div>
      </div>
      <span class="rrow-heart${coeur?' on':''}" aria-label="${coeur?'Coup de cœur':''}">${icon('heart',{size:22,stroke:1.7})}</span>
    </div>`;
  }).join('');
  if(animate) staggerIn(g.children, { step: 25 });
}

function filterCat(animate){
  const q=document.getElementById('search').value.toLowerCase();
  let items=all;
  if(activeType) items=items.filter(r=>typeTone(r.type_plat).label===activeType);
  if(activeFilter==='❤️') items=items.filter(r=>r.avis==='❤️ Coup de coeur');
  else if(activeFilter) items=items.filter(r=>r.regime===activeFilter);
  // Saison : 'current' = saison de la semaine en cours, sinon nom direct.
  // Comparaison normalisée (sans accent, casse ignorée) pour matcher
  // "Été" / "Eté" / "été" / "ete" indifféremment — les recettes
  // historiques peuvent avoir des variantes.
  if(activeSeasonFilter){
    let target = activeSeasonFilter;
    if(activeSeasonFilter === 'current'){
      target = saison(isoWeek(new Date()));
    }
    const norm = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const targetN = norm(target);
    items = items.filter(r => Array.isArray(r.saison) && r.saison.some(s => norm(s) === targetN));
  }
  if(q) items=items.filter(r=>r.titre.toLowerCase().includes(q));
  syncFilterBadge();
  renderCat(items, animate===true);
}
// Sortie de l'état vide : on retire recherche et filtres d'un coup.
function resetCatalogue(){
  activeFilter = activeSeasonFilter = activeType = '';
  document.getElementById('search').value = '';
  document.querySelectorAll('.filter-row').forEach(row =>
    row.querySelectorAll('.filter-chip').forEach((b,i)=>b.classList.toggle('active', i===0)));
  document.querySelectorAll('.cat-bub').forEach(b=>b.classList.remove('active'));
  filterCat(true);
}
// Réinitialise le champ de recherche du catalogue et relance le filtre.
// Appelée par la croix à droite du champ.
function clearSearch(){
  const input = document.getElementById('search');
  if (!input) return;
  input.value = '';
  filterCat();
  input.focus();
}

function setFilter(f,btn){
  activeFilter=f;
  // Scope au premier filter-row uniquement (sans la saison)
  const row = btn.closest('.filter-row');
  if(row) row.querySelectorAll('.filter-chip').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  filterCat(true);
}
function setSeasonFilter(value,btn){
  activeSeasonFilter=value;
  const row = btn.closest('.filter-row');
  if(row) row.querySelectorAll('.filter-chip').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  filterCat(true);
}

// Affiche un contenu dans la sheet. Fermée : elle monte. Déjà ouverte :
// le contenu se fond, et la sheet grandit en douceur si besoin.
let sheetResetTimer = null;
function showSheet(html, top){
  const sheet = document.getElementById('sheet'), overlay = document.getElementById('overlay');
  const body = document.getElementById('sheet-body');
  const wasOpen = sheet.classList.contains('open');
  const oldTop = sheet.getBoundingClientRect().top;
  clearTimeout(sheetResetTimer);
  body.innerHTML = html;
  sheet.scrollTop = top || 0;
  sheet.style.transition = '';
  sheet.style.transform = '';
  overlay.style.transition = '';
  overlay.style.opacity = '';
  if (wasOpen) {
    motion(body, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    const grow = oldTop - sheet.getBoundingClientRect().top;
    if (grow > 1) motion(sheet, [{ transform: `translateX(-50%) translateY(${grow}px)` }, { transform: 'translateX(-50%) translateY(0)' }], { duration: 320 });
    return;
  }
  requestAnimationFrame(() => {
    sheet.classList.add('open');
    overlay.classList.add('open');
  });
}

// ── Sheet : on stocke l'id courant pour éviter les conflits
let currentSheetId = null;

function openSheet(id){
  const r=all.find(x=>String(x.id)===String(id));
  if(!r){console.warn('Recette non trouvée:',id);return;}
  // Si la sheet affiche actuellement une semaine, on pousse cet état dans la pile
  // pour pouvoir y revenir à la fermeture de la fiche recette.
  if (sheetWeek != null) {
    sheetStack.push({ type: 'week', w: sheetWeek, top: document.getElementById('sheet').scrollTop });
    sheetWeek = null;
  }
  currentSheetId=id;
  const ts=typeStyle(r.type_plat);
  const rs=r.regime?regimeStyle(r.regime):null;
  const av=avisIcon(r.avis);
  const semLabel=(r.semaines||[]).join(' · ')||'—';

  // Liste des photos à afficher dans le carrousel.
  // photos[] (multi-photos) > photo_url (legacy) > pack Unsplash > placeholder
  let photoList = [];
  if (Array.isArray(r.photos) && r.photos.length) photoList = r.photos.filter(p => p && p.trim());
  else if (r.photo_url && r.photo_url.trim()) photoList = [r.photo_url];
  // Pas de pack Unsplash ici : sans photo perso, on montre l'emoji du plat.
  const tone = typeTone(r.type_plat);

  const slidesHTML = photoList.length
    ? photoList.map((u, i) => `<div class="sheet-photo-slide"><img class="sheet-photo" style="background-image:url('${escAttr(photoSrc(u, PHOTO_THUMB)).replace(/'/g, '%27')}')" ${photoAttrs(u, PHOTO_LARGE, i===0)} onerror="photoRetry(this)" alt="Photo de ${escAttr(r.titre)}"></div>`).join('')
    : `<div class="sheet-photo-slide"><div class="fiche-emo" style="background:${tone.soft}"><span>${recipeEmoji(r)}</span></div></div>`;

  const dotsHTML = photoList.length > 1
    ? `<div class="sheet-photo-dots" id="sheet-photo-dots">${photoList.map((_, i) => `<span class="sheet-photo-dot${i===0?' active':''}"></span>`).join('')}</div>
       <span class="photo-count" id="photo-count">${icon('camera',{size:14,stroke:2})}<span>1 / ${photoList.length}</span></span>
       <button class="photo-nav prev" id="photo-prev" type="button" aria-label="Photo précédente" hidden>${icon('arrowLeft',{size:18,stroke:2.2})}</button>
       <button class="photo-nav next" id="photo-next" type="button" aria-label="Photo suivante">${icon('arrowRight',{size:18,stroke:2.2})}</button>`
    : '';

  showSheet(`
    <div class="sheet-photo-wrap fiche-hero" style="--hero:${tone.c};--hero-on:${tone.on}">
      <div class="sheet-photo-carousel" id="sheet-photo-carousel">
        ${slidesHTML}
      </div>
      ${dotsHTML}
      <button class="sheet-modify-btn" type="button" onclick="openRecipeForm('${r.id}')">
        ${icon('pencil',{size:13,stroke:2})}<span>Modifier</span>
      </button>
      <button class="sheet-photo-change" id="photo-edit-btn" type="button" aria-label="Ajouter une photo">${icon('camera',{size:16,stroke:1.8})}</button>
      <input type="file" id="photo-input" accept="image/*" hidden>
      <button class="sheet-close" onclick="closeSheet()" aria-label="Fermer">${icon('xMark',{size:16,stroke:2.4})}</button>
    </div>
    <div class="fiche-head">
      <div class="fiche-title">${escHtml(r.titre)}</div>
      <div class="fiche-stats">
        <div><span style="color:${tone.ink}">${icon('utensils',{size:20,stroke:1.7})}</span><b>${tone.label}</b>Type</div>
        <div><span style="color:${rs?rs.c:'var(--ink-3)'}">${icon('sparkles',{size:20,stroke:1.7})}</span><b>${escHtml(r.regime||'–')}</b>Régime</div>
        <div><span style="color:var(--brand)">${(r.saison||[])[0]&&SM[(r.saison||[])[0]]?seasonIcon((r.saison||[])[0],{size:20,stroke:1.7}):icon('calendar',{size:20,stroke:1.7})}</span><b>${escHtml((r.saison||[]).length>1?(r.saison||[]).length+' saisons':((r.saison||[])[0]||'Toute l\'année'))}</b>Saison</div>
        ${(()=>{const ai=avisInfo(r.avis);return `<div><span style="color:${ai?(ai.cls==='avis-mitige'?PAL.jaune.ink:ai.bg):'var(--ink-3)'}">${icon(ai?ai.iconName:'questionCircle',{size:20,stroke:1.7,cls:ai&&ai.iconName==='heart'?'fill-cur':''})}</span><b>${ai?ai.label:'Pas testé'}</b>Avis</div>`})()}
      </div>
      <div class="sheet-pill-row">
        <span class="type-pill" style="background:${tone.soft};color:${tone.ink}">${tone.label}</span>
        ${regimePill(r.regime)}
        ${r.cuisine?`<span class="type-pill" style="background:var(--sable);color:var(--ink-2)">${icon('globe',{size:14,stroke:1.7})}${escHtml(r.cuisine)}</span>`:''}
      </div>
    </div>
    ${r.ingredients?`<div class="sheet-section"><div class="sheet-section-label">Ingrédients</div><div class="sheet-section-text">${escHtml(r.ingredients)}</div></div>`:''}
    ${r.recette_ecrite?`<div class="sheet-section"><div class="sheet-section-label">Recette</div><div class="sheet-section-text">${escHtml(r.recette_ecrite)}</div></div>`:''}
    <div class="sheet-section">
      <div class="sheet-section-label">Saisons</div>
      <div class="sheet-pill-row">
        ${(r.saison||[]).length ? (r.saison||[]).map(s => {
          const psm = SM[s]; if (!psm) return '';
          return `<span class="saison-tag" style="background:${psm.bg};color:${psm.color}">${seasonIcon(s,{size:12,stroke:2})}<span>${s}</span></span>`;
        }).join('') : '<span class="sheet-pill-empty">Toutes saisons</span>'}
      </div>
    </div>
    <div class="sheet-section">
      <div class="sheet-section-label">Semaines planifiées</div>
      <div class="sheet-pill-row">
        ${(r.semaines||[]).length ? (r.semaines||[]).map(lbl => {
          const w = WM[lbl] || parseInt((lbl.match(/\d+/) || [0])[0], 10);
          if (!w) return '';
          const ws = saison(w), wsm = SM[ws];
          return `<span class="week-mini" style="background:${wsm.bg};color:${wsm.color}" title="${ws}">S${String(w).padStart(2,'0')}</span>`;
        }).join('') : '<span class="sheet-pill-empty">Aucune semaine planifiée</span>'}
      </div>
    </div>
    <div class="sheet-pb"></div>
  `);

  // Bind photo edit
  const photoBtn=document.getElementById('photo-edit-btn');
  const photoInput=document.getElementById('photo-input');
  if(photoBtn && photoInput){
    photoBtn.addEventListener('click', ()=>photoInput.click());
    photoInput.addEventListener('change', async (e)=>{
      const file=e.target.files && e.target.files[0];
      if(!file) return;
      await handlePhotoUpload(file, id, photoBtn);
    });
  }

  // Bind carousel scroll → mise à jour des dots
  bindCarouselDots();
}

function bindCarouselDots(){
  const carousel = document.getElementById('sheet-photo-carousel');
  const dotsWrap = document.getElementById('sheet-photo-dots');
  if (!carousel || !dotsWrap) return;
  const dots = [...dotsWrap.querySelectorAll('.sheet-photo-dot')];
  if (!dots.length) return;
  const count = document.getElementById('photo-count');
  const prev = document.getElementById('photo-prev'), next = document.getElementById('photo-next');
  const update = () => {
    const idx = Math.round(carousel.scrollLeft / carousel.clientWidth);
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    if (count) count.lastElementChild.textContent = `${idx + 1} / ${dots.length}`;
    if (prev) prev.hidden = idx <= 0;
    if (next) next.hidden = idx >= dots.length - 1;
  };
  const go = d => { const idx = Math.round(carousel.scrollLeft / carousel.clientWidth); carousel.scrollTo({ left: (idx + d) * carousel.clientWidth, behavior: 'smooth' }); };
  if (prev) prev.addEventListener('click', e => { e.stopPropagation(); go(-1); });
  if (next) next.addEventListener('click', e => { e.stopPropagation(); go(1); });
  carousel.addEventListener('scroll', update, { passive: true });
}

async function handlePhotoUpload(file, recetteId, btn){
  const r=all.find(x=>String(x.id)===String(recetteId));
  const currentPhotos = (r && Array.isArray(r.photos)) ? r.photos.slice() : (r && r.photo_url ? [r.photo_url] : []);
  if (currentPhotos.length >= 10) { toast('Maximum 10 photos par recette', { type: 'error' }); return; }
  const done = setBusy(btn);
  try{
    await uploadAndAppendPhoto(file, recetteId, currentPhotos);
    // Re-render la fiche pour afficher le nouveau carrousel, sauf si
    // l'utilisateur est passé à autre chose pendant l'envoi.
    if (btn.isConnected) openSheet(recetteId);
    buildSemaines();
    filterCat();
    toast('Photo ajoutée');
  } catch(err){
    done();
    saveErrorToast(err, 'Photo non envoyée');
  }
}

// Upload un fichier dans Storage avec un chemin unique, APPEND à photos[],
// met à jour photo_url = photos[0] pour compat. Retourne l'URL ajoutée.
// Upload pur : envoie le fichier dans Storage et retourne l'URL publique.
// N'écrit PAS dans la table recettes — c'est l'appelant qui décide quand patcher.
// Compresse une image côté client avant upload (éco-conception :
// une photo d'iPhone fait 2-6 Mo, on la ramène à ~200-400 Ko sans
// perte visible sur mobile). Redimensionne à 1600px max et ré-encode
// en JPEG q0.82. Si le navigateur ne sait pas décoder (HEIC sur
// certains navigateurs) ou si la compression ne fait pas gagner de
// place, on uploade l'original tel quel.
async function compressImage(file, maxDim = 1600, quality = 0.82){
  if (!file.type || !file.type.startsWith('image/')) return file;
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file;  // animation / vecteur
  if (file.size < 400 * 1024) return file;  // déjà léger
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', quality));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], (file.name || 'photo').replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch (e) {
    console.warn('Compression impossible, upload original :', e);
    return file;
  }
}

async function uploadPhotoOnly(file, recetteId){
  file = await compressImage(file);
  const rawExt=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
  const ext=['jpg','jpeg','png','webp','gif','avif'].includes(rawExt)?(rawExt==='jpeg'?'jpg':rawExt):'jpg';
  const uniq = `${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
  const path = `${recetteId}/${uniq}.${ext}`;
  const uploadRes = await fetch(`${SB}/storage/v1/object/recettes-photos/${path}`, {
    method: 'POST',
    headers: {
      'apikey': KEY,
      'Authorization': `Bearer ${KEY}`,
      'Content-Type': file.type || `image/${ext==='jpg'?'jpeg':ext}`,
      'x-upsert': 'true',
      'Cache-Control': 'max-age=31536000'  // chemin unique par photo : jamais modifiée
    },
    body: file
  });
  if(!uploadRes.ok){
    const txt = await uploadRes.text().catch(()=>'');
    throw new Error(`Storage ${uploadRes.status}: ${txt}`);
  }
  return `${SB}/storage/v1/object/public/recettes-photos/${path}`;
}

// Upload + APPEND à photos[] + PATCH la recette. Met aussi à jour
// photo_url = photos[0] pour compat. Utilisé par le bouton 📷 de la sheet.
async function uploadAndAppendPhoto(file, recetteId, currentPhotos){
  const publicUrl = await uploadPhotoOnly(file, recetteId);
  const newPhotos = [...currentPhotos, publicUrl];
  const payload = { photos: newPhotos, photo_url: newPhotos[0] };
  writes++;
  const patchRes = await fetch(`${SB}/rest/v1/recettes?id=eq.${recetteId}`, {
    method: 'PATCH',
    headers: {
      'apikey': KEY,
      'Authorization': `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    },
    body: JSON.stringify(payload)
  });
  if(!patchRes.ok){
    const txt = await patchRes.text().catch(()=>'');
    throw new Error(`DB ${patchRes.status}: ${txt}`);
  }
  const updated = (await patchRes.json())[0];
  const idx = all.findIndex(x => String(x.id) === String(recetteId));
  if (idx >= 0 && updated) all[idx] = updated;
  return publicUrl;
}

// ── Gestion des photos dans le formulaire ──────────────────────────────
function formPhotosHTML(r, isNew){
  if (isNew) {
    return `<div style="padding:14px;color:var(--label3);font-size:var(--fs-micro);text-align:center;background:var(--paper-3);border-radius:var(--radius-sm);border:1px dashed var(--sable-deep)">
      💡 Enregistre la recette d'abord, puis tu pourras ajouter des photos depuis la fiche
    </div>`;
  }
  const photos = (Array.isArray(r.photos) && r.photos.length)
    ? r.photos.filter(p => p && p.trim())
    : (r.photo_url ? [r.photo_url] : []);
  let html = `<div class="form-photos" id="form-photos">`;
  photos.forEach((url, i) => {
    html += `<div class="form-photo-item" data-url="${escAttr(url)}">${formPhotoInner(url, i === 0)}</div>`;
  });
  html += `<button type="button" class="form-photo-add" id="form-photo-add" onclick="formAddPhoto(this)" aria-label="Ajouter depuis la galerie" title="Depuis ma galerie">${icon('plus',{size:24,stroke:2})}</button>`;
  html += `<button type="button" class="form-photo-add form-photo-add-url" id="form-photo-add-url" onclick="formAddPhotoFromURL(this)" aria-label="Ajouter depuis une URL (Unsplash, Dropbox...)" title="Depuis une URL (Unsplash, Dropbox...)">${icon('link',{size:20,stroke:2})}</button>`;
  html += `</div>`;
  if (photos.length > 1) {
    html += `<div class="form-photos-hint">Appui long sur une photo pour la réorganiser</div>`;
  }
  return html;
}

function formPhotoInner(url, isCover){
  const label = isCover ? 'Photo de couverture' : 'Définir comme couverture';
  return `<img class="form-photo-thumb" ${photoAttrs(url, PHOTO_THUMB)} alt="" onerror="photoRetry(this)">
      <button type="button" class="form-photo-star${isCover?' active':''}" aria-label="${label}" title="${label}" onclick="formSetCover(this)">${icon('star',{size:14,stroke:1.6})}</button>
      <button type="button" class="form-photo-del" aria-label="Supprimer" onclick="formRemovePhoto(this)">${icon('xMark',{size:13,stroke:2.4})}</button>
      ${isCover ? `<span class="form-photo-cover">Couverture</span>` : ''}`;
}

// Vignette posée tout de suite dans la grille, avec un voile « envoi en
// cours ». `work` renvoie l'URL finale. preview : aperçu local (facultatif).
async function formInsertPhoto(work, preview){
  const wrap = document.getElementById('form-photos');
  const btnAdd = document.getElementById('form-photo-add');
  if (!wrap || !btnAdd) return;
  const item = document.createElement('div');
  item.className = 'form-photo-item uploading';
  item.innerHTML = `${preview ? `<img class="form-photo-thumb" src="${preview}" alt="">` : ''}<span class="form-photo-wait"><span class="spin" role="img" aria-label="Envoi en cours"></span></span>`;
  wrap.insertBefore(item, btnAdd);
  pop(item);
  try {
    const url = await work();
    item.dataset.url = url;
    item.classList.remove('uploading');
    item.innerHTML = formPhotoInner(url, item === wrap.querySelector('.form-photo-item'));
    refreshPhotoBadges();
  } catch (err) {
    item.remove();
    throw err;
  } finally {
    if (preview) URL.revokeObjectURL(preview);
  }
}

function formPhotosFull(){
  if (document.querySelectorAll('.form-photo-item').length < 10) return false;
  toast('Maximum 10 photos par recette', { type: 'error' });
  return true;
}

function formAddPhoto(){
  const input = document.getElementById('form-photo-input');
  if (!input || !currentSheetId) return;
  const recetteId = currentSheetId;
  input.value = '';
  input.onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || formPhotosFull()) return;
    input.value = '';
    try {
      await formInsertPhoto(() => uploadPhotoOnly(file, recetteId), URL.createObjectURL(file));
    } catch (err) {
      saveErrorToast(err, 'Photo non envoyée');
    }
  };
  input.click();
}

// Importe une photo depuis une URL externe (Unsplash, Dropbox, n'importe
// quelle image publique). On télécharge la ressource côté navigateur puis
// on la re-uploade sur notre bucket Supabase — la photo reste accessible
// même si l'URL source disparaît plus tard.
async function formAddPhotoFromURL(){
  if (!currentSheetId || formPhotosFull()) return;
  const recetteId = currentSheetId;

  let url = await ask({
    title: 'Ajouter une photo par lien',
    text: "Unsplash : clic droit sur la photo, puis « Copier l'adresse de l'image ». Dropbox : colle le lien partagé, on s'occupe du reste.",
    input: 'https://…',
    ok: 'Ajouter',
  });
  if (!url || !url.trim()) return;
  url = url.trim();

  // Dropbox : convertit le lien partagé en téléchargement direct.
  // `?dl=0` (preview HTML) → `?dl=1` (binaire direct). On force aussi
  // si aucun paramètre dl n'est présent.
  if (/dropbox\.com/.test(url)) {
    if (/[?&]dl=0(\b|$)/.test(url)) {
      url = url.replace(/([?&])dl=0\b/, '$1dl=1');
    } else if (!/[?&]dl=1\b/.test(url)) {
      url += (url.includes('?') ? '&' : '?') + 'dl=1';
    }
  }

  // Garde-fou Unsplash : la page HTML ne contient pas l'image
  // directement, il faut l'URL `images.unsplash.com/photo-XXX`.
  if (/^https?:\/\/(www\.)?unsplash\.com\/photos\//.test(url)) {
    toast("C'est la page Unsplash, pas la photo. Il faut l'adresse de l'image, qui commence par images.unsplash.com.", { type: 'error' });
    return;
  }

  try {
    await formInsertPhoto(async () => {
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) throw new Error('Téléchargement échoué (' + res.status + ')');
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.startsWith('image/')) {
        throw new Error("Le lien ne pointe pas sur une image (type : " + (ct || 'inconnu') + ")");
      }
      const blob = await res.blob();
      // Extension à partir du content-type
      let ext = ct.split('/')[1].split(';')[0].split('+')[0].trim() || 'jpg';
      if (ext === 'jpeg') ext = 'jpg';
      return uploadPhotoOnly(new File([blob], `import-url.${ext}`, { type: ct }), recetteId);
    });
  } catch (err) {
    console.error('Form add photo URL:', err);
    toast('Photo non importée. Vérifie que le lien mène directement à une image publique.', { type: 'error' });
  }
}

function formRemovePhoto(btn){
  const item = btn.closest('.form-photo-item');
  if (!item) return;
  const gone = () => { item.remove(); refreshPhotoBadges(); };
  const out = motion(item, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.85)' }], { duration: 150, fill: 'forwards' });
  if (out) out.finished.then(gone, gone); else gone();
}

function formSetCover(btn){
  const item = btn.closest('.form-photo-item');
  if (!item) return;
  const wrap = item.parentNode;
  const firstItem = wrap.querySelector('.form-photo-item');
  if (firstItem && firstItem !== item) {
    wrap.insertBefore(item, firstItem);
    refreshPhotoBadges();
  }
}

// Met à jour le badge "Couverture" et le bouton ★ actif selon l'ordre actuel
function refreshPhotoBadges(){
  const items = [...document.querySelectorAll('.form-photo-item')];
  items.forEach((it, i) => {
    const isCover = i === 0;
    const badge = it.querySelector('.form-photo-cover');
    if (isCover && !badge) {
      it.insertAdjacentHTML('beforeend', `<span class="form-photo-cover">Couverture</span>`);
    } else if (!isCover && badge) {
      badge.remove();
    }
    const star = it.querySelector('.form-photo-star');
    if (star) {
      star.classList.toggle('active', isCover);
      star.setAttribute('aria-label', isCover ? 'Photo de couverture' : 'Définir comme couverture');
      star.title = isCover ? 'Photo de couverture' : 'Définir comme couverture';
    }
  });
}

// ── Drag & drop des photos via touch (appui long) ──────────────────────
let photoDragState = null;
const PHOTO_DRAG_HOLD_MS = 350;
const PHOTO_DRAG_CANCEL_PX = 10;

function bindPhotoDragOnce(){
  if (window._photoDragBound) return;
  window._photoDragBound = true;
  document.addEventListener('touchstart', onPhotoTouchStart, { passive: true });
  document.addEventListener('touchmove', onPhotoTouchMove, { passive: false });
  document.addEventListener('touchend', onPhotoTouchEnd, { passive: true });
  document.addEventListener('touchcancel', onPhotoTouchEnd, { passive: true });
}

function onPhotoTouchStart(e){
  // Ne s'active que si on touche une form-photo-item (et pas un bouton dedans)
  const item = e.target.closest('.form-photo-item');
  if (!item) return;
  if (e.target.closest('button')) return;
  if (!item.parentNode || item.parentNode.id !== 'form-photos') return;
  const touch = e.touches[0];
  photoDragState = {
    item,
    startX: touch.clientX,
    startY: touch.clientY,
    dragging: false,
    holdTimer: setTimeout(() => {
      if (!photoDragState) return;
      startPhotoDrag(touch);
    }, PHOTO_DRAG_HOLD_MS),
  };
}

function startPhotoDrag(touch){
  const item = photoDragState.item;
  const rect = item.getBoundingClientRect();
  photoDragState.offsetX = touch.clientX - rect.left;
  photoDragState.offsetY = touch.clientY - rect.top;
  photoDragState.w = rect.width;
  photoDragState.h = rect.height;
  photoDragState.dragging = true;
  item.classList.add('dragging');
  item.style.position = 'fixed';
  item.style.left = (touch.clientX - photoDragState.offsetX) + 'px';
  item.style.top = (touch.clientY - photoDragState.offsetY) + 'px';
  item.style.width = rect.width + 'px';
  item.style.height = rect.height + 'px';
  item.style.pointerEvents = 'none';
  if (navigator.vibrate) try { navigator.vibrate(15); } catch {}
}

function onPhotoTouchMove(e){
  if (!photoDragState) return;
  const touch = e.touches[0];
  if (!photoDragState.dragging) {
    // Annule l'appui long si le doigt bouge trop avant déclenchement
    const dx = touch.clientX - photoDragState.startX;
    const dy = touch.clientY - photoDragState.startY;
    if (Math.abs(dx) > PHOTO_DRAG_CANCEL_PX || Math.abs(dy) > PHOTO_DRAG_CANCEL_PX) {
      clearTimeout(photoDragState.holdTimer);
      photoDragState = null;
    }
    return;
  }
  // Drag actif : on bloque le scroll
  e.preventDefault();
  e.stopPropagation();
  const item = photoDragState.item;
  item.style.left = (touch.clientX - photoDragState.offsetX) + 'px';
  item.style.top = (touch.clientY - photoDragState.offsetY) + 'px';
  // Trouver la cible sous le doigt
  const under = document.elementFromPoint(touch.clientX, touch.clientY);
  const target = under && under.closest('.form-photo-item');
  if (target && target !== item && target.parentNode === item.parentNode) {
    const tRect = target.getBoundingClientRect();
    const insertBefore = touch.clientX < tRect.left + tRect.width/2;
    if (insertBefore) {
      target.parentNode.insertBefore(item, target);
    } else {
      target.parentNode.insertBefore(item, target.nextSibling);
    }
  }
}

function onPhotoTouchEnd(){
  if (!photoDragState) return;
  clearTimeout(photoDragState.holdTimer);
  if (photoDragState.dragging) {
    const item = photoDragState.item;
    item.classList.remove('dragging');
    item.style.position = '';
    item.style.left = '';
    item.style.top = '';
    item.style.width = '';
    item.style.height = '';
    item.style.pointerEvents = '';
    refreshPhotoBadges();
  }
  photoDragState = null;
}

function closeSheet(){
  const sheet=document.getElementById('sheet');
  const overlay=document.getElementById('overlay');
  // Pile de retour : si on vient d'une vue semaine (Année → semaine → recette),
  // on revient à la semaine au lieu de fermer complètement.
  if (sheetStack.length > 0) {
    const prev = sheetStack.pop();
    if (prev && prev.type === 'week') {
      currentSheetId = null;
      openWeekSheet(prev.w, prev.top);
      return;
    }
  }
  // Fermeture complète
  sheet.style.transition='';
  overlay.style.transition='';
  if(sheet.style.transform){
    sheet.style.transform='translateX(-50%) translateY(102%)';
    clearTimeout(sheetResetTimer);
    sheetResetTimer=setTimeout(()=>{ sheet.style.transform=''; }, 350);
  }
  sheet.classList.remove('open');
  overlay.classList.remove('open');
  overlay.style.opacity='';
  currentSheetId=null;
  sheetWeek=null;
}

// ── Swipe down to dismiss (sheet) ────────────────────────────────────────
function bindSheetSwipe(){
  const sheet=document.getElementById('sheet');
  const overlay=document.getElementById('overlay');
  let startX=0, startY=0, lastY=0, dragging=false, locked=false, dragStart=0;
  const SWIPE_THRESHOLD=120; // px

  sheet.addEventListener('touchstart', (e)=>{
    dragging=false; locked=false;
    // Ne pas démarrer un swipe si l'utilisateur est en train de scroller le contenu
    if(sheet.scrollTop>0 || !sheet.classList.contains('open') || e.touches.length>1) return;
    // Ni pendant une saisie ou le déplacement d'une photo
    if(e.target.closest('textarea, input, .form-photo-item')) return;
    startX=e.touches[0].clientX;
    startY=lastY=e.touches[0].clientY;
    dragStart=Date.now();
    dragging=true;
  }, { passive: true });

  sheet.addEventListener('touchmove', (e)=>{
    if(!dragging) return;
    const dx=e.touches[0].clientX-startX, dy=e.touches[0].clientY-startY;
    if(!locked){
      if(Math.max(Math.abs(dx),Math.abs(dy))<8) return;
      // Le geste part de côté (carrousel photo) ou vers le haut : on laisse faire
      if(Math.abs(dx)>Math.abs(dy) || dy<0){ dragging=false; return; }
      locked=true;
      sheet.style.transition=overlay.style.transition='none';
    }
    lastY=e.touches[0].clientY;
    const diff=Math.max(0, dy);
    // Suit le doigt, et le voile s'éclaircit avec lui
    sheet.style.transform=`translateX(-50%) translateY(${diff}px)`;
    overlay.style.opacity=String(Math.max(0.15, 1 - diff/500));
  }, { passive: true });

  const endHandler=()=>{
    if(!dragging) return;
    dragging=false;
    if(!locked) return;
    const diff=lastY-startY;
    const fastFlick=diff>30 && diff/(Date.now()-dragStart)>0.45;
    sheet.style.transition=overlay.style.transition='';
    if(diff>SWIPE_THRESHOLD || fastFlick){
      closeSheet();
    } else {
      // Retour en place avec un léger rebond
      sheet.style.transition='transform 0.46s var(--spring)';
      sheet.style.transform='';
      overlay.style.opacity='';
      clearTimeout(sheetResetTimer);
      sheetResetTimer=setTimeout(()=>{ sheet.style.transition=''; }, 460);
    }
  };
  sheet.addEventListener('touchend', endHandler, { passive: true });
  sheet.addEventListener('touchcancel', endHandler, { passive: true });
}

const TABS = ['semaines','planning','courses','catalogue'];
let goToRun = 0;
function goTo(name){
  const next=document.getElementById('screen-'+name);
  const btn=document.getElementById('btn-'+name);
  const same=btn.classList.contains('active');
  if(same && loaded){
    // Onglet déjà ouvert : on remonte en haut, comme dans les applis natives
    const sc=next.querySelector('.semaines-scroll, .planning-scroll, .catalogue-scroll');
    if(sc && sc.scrollTop>0){ sc.scrollTo({ top:0, behavior: REDUCED.matches?'auto':'smooth' }); return; }
  }
  const nav=document.querySelector('.bottom-nav');
  const prevBtn=nav.querySelector('.nav-btn.active');
  const dir=TABS.indexOf(name) < TABS.indexOf(prevBtn.id.replace('btn-','')) ? -1 : 1;

  if(!same){
    hideToast();
    // Le menu d'abord, seul. On lit toutes les positions, puis on anime :
    // uniquement des transform, que le navigateur joue hors du fil principal.
    const icons=[...nav.querySelectorAll('.nav-icon')];
    const oldX=icons.map(i=>i.getBoundingClientRect().left);
    const from=pillRect(nav);
    prevBtn.classList.remove('active');
    prevBtn.removeAttribute('aria-current');
    btn.classList.add('active');
    btn.setAttribute('aria-current', 'page');  // lecteurs d'écran : onglet actif
    icons.forEach(i=>i.getAnimations && i.getAnimations().forEach(a=>a.cancel()));
    const delta=icons.map((ic,i)=>oldX[i]-ic.getBoundingClientRect().left);
    movePill(btn, from);
    icons.forEach((ic,i)=>{
      if(Math.abs(delta[i])>1) motion(ic, [{transform:`translateX(${delta[i]}px)`},{transform:'translateX(0)'}], {duration:420, easing:EASE.glide});
    });
    motion(btn.querySelector('.nav-label'), [{opacity:0, transform:'translateX(-8px)'},{opacity:1, transform:'translateX(0)'}], {delay:60, fill:'backwards'});
  }

  // L'écran ensuite, une fois l'animation du menu lancée : le dessiner dans
  // la même image la ferait démarrer en retard, avec une saccade.
  const run=++goToRun;
  const show=()=>{
    if(run!==goToRun) return;
    document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active', s===next));
    if(name==='planning') buildPlanning();
    else if(name==='courses') buildCourses();
    else if(name==='semaines') centerWeekStrip(false);
    if(name==='catalogue') movePill(document.querySelector('.view-toggle .on'));
    if(name==='planning') movePill(document.querySelector('.planning-tab.active'));
    if(!same) motion(next, [{opacity:0, transform:`translateX(${dir*18}px)`},{opacity:1, transform:'translateX(0)'}], {duration:220});
  };
  if(same) show();
  else requestAnimationFrame(()=>setTimeout(show, 0));
}

// dir : -1 / 1 = semaine précédente / suivante, 0 = changement de vue.
function buildCourses(dir){
  if (!loaded) return;
  const now = new Date(), cur = isoWeek(now);
  if (planningWeek == null) planningWeek = cur;
  const content = document.getElementById('courses-content');
  if (!content) return;
  content.innerHTML = renderShoppingList();
  movePill(content.querySelector('.shopping-toggle-btn.active'));
  // Scroll en haut
  const sc = document.getElementById('courses-scroll');
  if (sc) sc.scrollTop = 0;
  if (dir != null) slideIn(content, dir);
}

// Fait entrer le contenu sous le sélecteur de semaine, qui reste fixe.
function slideIn(content, dir){
  const parts = [...content.children].filter(el => !el.matches('.planning-week-picker, .shopping-view-toggle'));
  staggerIn(parts, { x: dir * 36, y: dir ? 0 : 12, step: 30, max: 6, duration: 280 });
  if (dir) motion(content.querySelector('.planning-week-picker-current'),
    [{ opacity: 0, transform: `translateX(${dir * 20}px)` }, { opacity: 1, transform: 'none' }]);
}

// ══════════════════════════════════════════════════════════════════════════
// PLANNING — Courses / Année / Suggestions
// ══════════════════════════════════════════════════════════════════════════

let currentPlanningTab = 'annee';
let planningWeek = null;
let suggestionsCache = {}; // { weekNum: [recetteId, ...] } pour stabiliser le shuffle

function goPlanningTab(name){
  const order = ['annee', 'suggest', 'stats'];
  const dir = Math.sign(order.indexOf(name) - order.indexOf(currentPlanningTab));
  currentPlanningTab = name;
  syncPlanningTabs();
  buildPlanning(dir);
}
function syncPlanningTabs(){
  document.querySelectorAll('.planning-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.ptab === currentPlanningTab);
  });
  movePill(document.querySelector('.planning-tab.active'));
}

function buildPlanning(dir){
  if (!loaded) return;
  const now = new Date(), cur = isoWeek(now);
  if (planningWeek == null) planningWeek = cur;
  const content = document.getElementById('planning-content');
  if (!content) return;
  if (currentPlanningTab === 'annee') content.innerHTML = renderYearCalendar();
  else if (currentPlanningTab === 'suggest') content.innerHTML = renderSuggestions();
  else if (currentPlanningTab === 'stats') content.innerHTML = renderStats();
  // Scroll en haut au changement d'onglet
  const sc = document.getElementById('planning-scroll');
  if (sc) sc.scrollTop = 0;
  if (dir != null) slideIn(content, dir);
  if (currentPlanningTab === 'stats') animateStats(content);
}

// Les chiffres défilent, et chaque barre pousse quand elle arrive à l'écran.
function animateStats(content){
  content.querySelectorAll('.stats-card-value').forEach(el => countUp(el, +el.textContent));
  if (REDUCED.matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      io.unobserve(e.target);
      e.target.style.transitionDelay = `${i * 30}ms`;
      e.target.classList.remove('wait');
    });
  }, { root: document.getElementById('planning-scroll') });
  content.querySelectorAll('.stats-bar-track').forEach(t => { t.classList.add('wait'); io.observe(t); });
}

// Helper : re-render dans l'écran actuellement actif (Planning ou Courses)
function rerenderShopping(dir){
  const cs = document.getElementById('screen-courses');
  if (cs && cs.classList.contains('active')) buildCourses(dir);
  else buildPlanning(dir);
}

function weekPickerHTML(weekVar, options){
  const opts = options || {};
  const w = weekVar;
  const label = weekLabel(w);
  return `<div class="planning-week-picker">
    <button class="planning-week-picker-arrow" onclick="planningWeekShift(-1)" aria-label="Semaine précédente">${icon('arrowLeft',{size:16,stroke:2})}</button>
    <div class="planning-week-picker-current">${label}</div>
    <button class="planning-week-picker-arrow" onclick="planningWeekShift(1)" aria-label="Semaine suivante">${icon('arrowRight',{size:16,stroke:2})}</button>
    ${opts.showShare ? `<button class="planning-week-picker-share" onclick="shareShoppingList()" aria-label="Partager la liste">${icon('share',{size:16,stroke:2})}</button>` : ''}
  </div>`;
}

function planningWeekShift(delta){
  planningWeek = ww(planningWeek + delta);
  rerenderShopping(delta);
}

// ── Tab 1 : Liste de courses ──────────────────────────────────────────
// v2 : on stocke par clé d'agrégation (nom normalisé), pas par ligne brute.
// Comme ça le coché reste cohérent entre vue agg et vue par recette,
// et entre des écritures différentes du même ingrédient.
function shoppingStorageKey(week){ return `shopping-${week}-v2`; }
function loadShoppingChecked(week){
  try { const raw = localStorage.getItem(shoppingStorageKey(week)); return new Set(raw ? JSON.parse(raw) : []); }
  catch { return new Set(); }
}

// Calcule la liste des clés d'agrégation pour une ligne d'ingrédient brute
function aggKeysForLine(line){
  const parsed = parseIngredientLine(line);
  if (!parsed.name) return [];
  const out = [];
  for (const part of splitCompoundName(parsed.name)) {
    const cleaned = stripPrepAdjectives(part.trim());
    if (!cleaned) continue;
    const k = normalizeIngredientName(cleaned);
    if (k) out.push(k);
  }
  return out;
}
function saveShoppingChecked(week, set){
  try { localStorage.setItem(shoppingStorageKey(week), JSON.stringify([...set])); } catch {}
}

function parseIngredients(text){
  if (!text || typeof text !== 'string') return [];
  return text.split(/\r?\n/).map(line => {
    return line.replace(/^[\s•\-\*]+/, '').trim();
  }).filter(line => {
    if (line.length === 0 || line.length >= 200) return false;
    // Filtre les titres de section qui ne sont pas des ingrédients
    if (/^pour\s+(la|le|les|l['']|une|un|mon|ma|mes)\b/i.test(line)) return false;
    if (/^ingr[ée]dients?\s*:?\s*$/i.test(line)) return false;
    if (/^(pr[ée]paration|[ée]tapes?|instructions?|recette|d[ée]roul[ée]|mat[ée]riel)\s*:?\s*$/i.test(line)) return false;
    // Lignes qui se finissent par ":" sont souvent des titres de section
    if (/[a-zà-ÿ]\s*:\s*$/i.test(line) && line.length < 40) return false;
    return true;
  });
}

// Adjectifs de préparation (participes passés) à retirer du nom : râpé,
// haché, émincé, coupé en cubes/dés, fondu, cuit, écrasé, etc.
function stripPrepAdjectives(name){
  if (!name) return name;
  const adj = /\s+(?:r[âa]pp?[ée]e?s?|hach[ée]e?s?|[ée]minc[ée]e?s?|d[ée]?coup[ée]e?s?|fondu[se]?s?|cuit[se]?s?|[ée]cras[ée]e?s?|m[ée]lang[ée]e?s?|marin[ée]e?s?|frit[se]?s?|grill[ée]e?s?|r[ôo]ti[se]?s?|pel[ée]e?s?|tranch[ée]e?s?|effeuill[ée]e?s?|en\s+(?:cubes?|d[ée]s|lamelles?|rondelles?|tranches?|morceaux|julienne|brunoise))\b/gi;
  return name.replace(adj, '').replace(/\s+/g, ' ').trim();
}

// Tente d'extraire (qty, unit, nom) d'une ligne d'ingrédient.
// Exemples : "200g pâtes", "2 oeufs", "1 c.à.s d'huile", "500 g de farine"
function detectUnit(raw){
  if (!raw) return null;
  const lower = raw.toLowerCase();
  const noSp = lower.replace(/[.\s]+/g, '');
  // Abréviations de cuillère
  if (noSp === 'cas' || noSp === 'càs' || noSp === 'cs') return 'c.s';
  if (noSp === 'cac' || noSp === 'càc' || noSp === 'cc') return 'c.c';
  // Unités métriques (avec ou sans pluriel)
  const map = {
    'g':'g','gramme':'g','grammes':'g',
    'kg':'kg','kilo':'kg','kilos':'kg','kilogramme':'kg','kilogrammes':'kg',
    'mg':'mg','milligramme':'mg','milligrammes':'mg',
    'l':'l','litre':'l','litres':'l',
    'ml':'ml','millilitre':'ml','millilitres':'ml',
    'cl':'cl','centilitre':'cl','centilitres':'cl',
    'dl':'dl','decilitre':'dl','decilitres':'dl','décilitre':'dl','décilitres':'dl',
  };
  if (map[lower]) return map[lower];
  // Mots usuels (par préfixe pour gérer pluriels)
  if (/^cuiller/i.test(raw)) return 'c.s';   // défaut, ajusté plus tard si "à café"
  if (/^pinc/i.test(raw))    return 'pincée';
  if (/^gousse/i.test(raw))  return 'gousse';
  if (/^tranche/i.test(raw)) return 'tranche';
  if (/^feuille/i.test(raw)) return 'feuille';
  if (/^brin/i.test(raw))    return 'brin';
  if (/^botte/i.test(raw))   return 'botte';
  if (/^paquet/i.test(raw))  return 'paquet';
  if (/^sachet/i.test(raw))  return 'sachet';
  if (/^bo[îi]te/i.test(raw)) return 'boîte';
  if (/^pot/i.test(raw))     return 'pot';
  if (/^tasse/i.test(raw))   return 'tasse';
  if (/^verre/i.test(raw))   return 'verre';
  if (/^bol/i.test(raw))     return 'bol';
  return null;
}
function parseIngredientLine(line){
  line = (line || '').replace(/^[\s•\-\*]+/, '').trim();
  // Pattern : nombre + optional token unité + optional reste
  const m = line.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+(?:[.,]\d+)?)?)\s*([a-zà-ÿA-ZÀ-Ÿ\.]+)?\s+(.+)$/);
  if (!m) return { qty: null, unit: '', name: stripPrepAdjectives(line), raw: line };
  let q;
  if (m[1].includes('/')) {
    const [a, b] = m[1].split('/').map(s => parseFloat(s.replace(',', '.')));
    q = (b && !isNaN(a)) ? a / b : null;
  } else {
    q = parseFloat(m[1].replace(',', '.'));
  }
  let unit = '', rest = m[3].trim();
  const detected = m[2] ? detectUnit(m[2]) : null;
  if (detected) {
    unit = detected;
    // Si "cuillère" : chercher "à soupe" ou "à café" dans la suite
    if (/^cuiller/i.test(m[2])) {
      const after = rest.match(/^à\s+(soupe|caf[éeè])\b\s*/i);
      if (after) {
        unit = after[1].toLowerCase().startsWith('caf') ? 'c.c' : 'c.s';
        rest = rest.slice(after[0].length).trim();
      }
    }
  } else if (m[2]) {
    // Pas une unité connue : on remet le mot dans le nom
    rest = m[2] + ' ' + rest;
  }
  // Strip leading article ("de", "d'", "des", etc.)
  rest = rest.replace(/^d['']\s*/i, '').replace(/^(de|du|des|la|le|les)\s+/i, '').trim();
  // Nettoie les adjectifs de préparation ("râpées", "hachées", etc.)
  rest = stripPrepAdjectives(rest);
  return { qty: q, unit, name: rest, raw: line };
}
function normalizeIngredientName(name){
  return (name || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\(.+?\)/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/s$/,'')
    .trim();
}

// D\u00e9coupe un nom d'ingr\u00e9dient compos\u00e9 en parties individuelles.
// "Sel et poivre" \u2192 ["sel", "poivre"]
// "Sel, poivre" \u2192 ["sel", "poivre"]
// "Sel-poivre" \u2192 ["sel", "poivre"]
// "Huile d'olive" \u2192 ["huile d'olive"] (pas de connecteur)
function splitCompoundName(name){
  if (!name) return [];
  // Splitters avec espaces : "et", "ou", "&", "/", "+", ","
  let parts = [name];
  const splitters = [
    /\s+et\s+/gi,
    /\s+ou\s+/gi,
    /\s*&\s*/g,
    /\s*\/\s*/g,
    /\s*\+\s*/g,
    /\s*,\s*/g,
  ];
  for (const re of splitters) {
    parts = parts.flatMap(p => p.split(re));
  }
  // Hyphen entre 2 mots (a-b sans espaces) : "sel-poivre" \u2192 ["sel", "poivre"]
  parts = parts.flatMap(p => {
    if (/^[a-z\u00e0-\u00ff]{2,}-[a-z\u00e0-\u00ff]{2,}$/i.test(p.trim())) {
      return p.trim().split('-');
    }
    return [p];
  });
  return parts.map(p => p.trim()).filter(p => p.length > 0);
}
function formatQty(q){
  if (q == null) return '';
  if (Number.isInteger(q)) return String(q);
  return q.toFixed(1).replace('.', ',').replace(/,0$/, '');
}
function formatQtyUnit(q, unit){
  const n = formatQty(q);
  if (!unit) return n;
  if (['g','kg','mg','ml','cl','dl','l'].includes(unit)) return n + ' ' + unit;
  if (unit === 'c.s') return n + ' c. à soupe';
  if (unit === 'c.c') return n + ' c. à café';
  const plurals = {
    'pincée':'pincées','gousse':'gousses','tranche':'tranches','feuille':'feuilles',
    'brin':'brins','botte':'bottes','paquet':'paquets','sachet':'sachets',
    'boîte':'boîtes','pot':'pots','tasse':'tasses','verre':'verres','bol':'bols',
  };
  if (q > 1 && plurals[unit]) return n + ' ' + plurals[unit];
  return n + ' ' + unit;
}
function aggregateIngredients(entries){
  // entries: [{ line, recetteTitre, recetteId }]
  // Pour chaque ligne, on parse + on split le nom en parties.
  // "Sel et poivre" produit 2 entrées dans 2 groupes différents.
  const groups = new Map();
  for (const e of entries) {
    const parsed = parseIngredientLine(e.line);
    if (!parsed.name) continue;
    const nameParts = splitCompoundName(parsed.name);
    const isCompound = nameParts.length > 1;
    for (const part of nameParts) {
      const cleaned = stripPrepAdjectives(part.trim());
      if (!cleaned) continue;
      const key = normalizeIngredientName(cleaned);
      if (!key) continue;
      if (!groups.has(key)) groups.set(key, {
        key,
        displayName: cleaned,
        byUnit: new Map(),
        unparsedCount: 0,
        recettesMap: new Map(),     // id -> titre (dedup)
        originalLines: new Set(),
      });
      const g = groups.get(key);
      g.recettesMap.set(e.recetteId, e.recetteTitre);
      g.originalLines.add(e.line);
      // Quantité : ne s'applique qu'aux non-composés (ambiguïté)
      if (!isCompound && parsed.qty != null) {
        g.byUnit.set(parsed.unit, (g.byUnit.get(parsed.unit) || 0) + parsed.qty);
      } else {
        g.unparsedCount++;
      }
    }
  }
  const out = [];
  for (const g of groups.values()) {
    const parts = [];
    for (const [u, q] of g.byUnit) parts.push(formatQtyUnit(q, u));
    if (g.unparsedCount > 0 && parts.length === 0) {
      parts.push(g.unparsedCount + ' fois');
    } else if (g.unparsedCount > 0) {
      parts.push('+ ' + g.unparsedCount + ' sans qté');
    }
    out.push({
      key: g.key,
      displayName: g.displayName.charAt(0).toUpperCase() + g.displayName.slice(1),
      quantityText: parts.join(' + '),
      recettes: [...g.recettesMap.entries()].map(([id, titre]) => ({ id, titre })),
      originalLines: [...g.originalLines],
      count: g.recettesMap.size,
    });
  }
  out.sort((a, b) => a.displayName.localeCompare(b.displayName, 'fr'));
  return out;
}

let currentShoppingAgg = [];
let shoppingView = (typeof localStorage !== 'undefined' && localStorage.getItem('shopping-view-mode')) || 'agg';

function setShoppingView(mode){
  shoppingView = mode;
  try { localStorage.setItem('shopping-view-mode', mode); } catch {}
  const from = pillRect(document.querySelector('.shopping-view-toggle'));
  rerenderShopping(0);
  movePill(document.querySelector('.shopping-toggle-btn.active'), from);
}

function renderShoppingList(){
  const w = planningWeek;
  const items = (all || []).filter(r => Array.isArray(r.semaines) && r.semaines.some(s => WM[s] === w));
  let html = weekPickerHTML(w);
  html += `<div class="shopping-view-toggle" data-pill>
    <button class="shopping-toggle-btn${shoppingView==='agg'?' active':''}" onclick="setShoppingView('agg')">${icon('clipboard',{size:14,stroke:1.8})}<span>Agrégé</span></button>
    <button class="shopping-toggle-btn${shoppingView==='recipe'?' active':''}" onclick="setShoppingView('recipe')">${icon('bookOpen',{size:14,stroke:1.8})}<span>Par recette</span></button>
  </div>`;
  if (!items.length) {
    return html + emptyHTML('🛒', 'Caddie vide', 'Aucune recette planifiée pour cette semaine.', 'Voir des idées', `openSuggestions(${w})`);
  }
  const entries = [];
  for (const r of items) {
    const lines = parseIngredients(r.ingredients);
    for (const line of lines) entries.push({ line, recetteTitre: r.titre, recetteId: r.id });
  }
  if (!entries.length) {
    return html + `<div class="shopping-empty">Aucun ingrédient renseigné dans les ${items.length} recettes de cette semaine.</div>`;
  }
  const checked = loadShoppingChecked(w);
  const p = shoppingProgress(w, checked);
  html += `<div class="shopping-bar" role="progressbar" aria-label="Avancement des courses" aria-valuemin="0" aria-valuemax="${p.total}" aria-valuenow="${p.done}"><span style="transform:scaleX(${p.total ? p.done / p.total : 0})"></span></div>`;
  html += `<div class="shopping-meta">
    <span class="shopping-meta-stat">${shoppingStatText(p)}</span>
    <div class="shopping-meta-actions">
      <button class="shopping-meta-btn" onclick="shoppingToggleAll(true)">Tout cocher</button>
      <button class="shopping-meta-btn" onclick="shoppingToggleAll(false)">Décocher</button>
    </div>
  </div>`;
  if (shoppingView === 'agg') {
    currentShoppingAgg = aggregateIngredients(entries);
    html += renderShoppingAggView(currentShoppingAgg, checked);
  } else {
    html += renderShoppingRecipeView(entries, checked);
  }
  return html;
}

function renderShoppingRecipeView(entries, checked){
  // L'état coché est par clé d'agrégation. Une ligne est "checked" si TOUTES
  // ses clés (1 simple, 2+ pour un composé) sont dans le Set.
  const byRecipe = new Map();
  for (const e of entries) {
    if (!byRecipe.has(e.recetteId)) byRecipe.set(e.recetteId, { titre: e.recetteTitre, lines: [] });
    byRecipe.get(e.recetteId).lines.push(e.line);
  }
  let html = `<div class="shopping-groups">`;
  for (const [recetteId, group] of byRecipe) {
    html += `<div class="shopping-group">
      <div class="shopping-group-head" onclick="openSheet('${recetteId}')" style="cursor:pointer">${escHtml(group.titre)}</div>
      <div class="shopping-items">`;
    for (const line of group.lines) {
      const keys = aggKeysForLine(line);
      const isChecked = keys.length > 0 && keys.every(k => checked.has(k));
      const keysJson = JSON.stringify(keys).replace(/"/g, '&quot;');
      html += `<div class="shopping-item${isChecked?' checked':''}" data-keys="${keysJson}" onclick="shoppingToggleLine(this)">
        <div class="shopping-check">${icon('check',{size:13,stroke:2.6})}</div>
        <div class="shopping-text"><span class="shopping-item-name">${escHtml(line)}</span></div>
      </div>`;
    }
    html += `</div></div>`;
  }
  html += `</div>`;
  return html;
}

function renderShoppingAggView(aggregated, checked){
  let html = `<div class="shopping-groups"><div class="shopping-items" style="margin-top:6px">`;
  aggregated.forEach((agg, idx) => {
    const isChecked = checked.has(agg.key);
    const recipesHTML = agg.recettes.map(r =>
      `<button class="shopping-recipe-link" onclick="event.stopPropagation(); openSheet('${r.id}')">${escHtml(r.titre)}</button>`
    ).join('');
    html += `<div class="shopping-item${isChecked?' checked':''}" data-keys="${escAttr(JSON.stringify([agg.key]))}" onclick="shoppingToggleAgg(this, ${idx})">
      <div class="shopping-check">${icon('check',{size:13,stroke:2.6})}</div>
      <div class="shopping-text">
        <span class="shopping-item-name">${escHtml(agg.displayName)}</span>
        ${agg.quantityText ? `<span class="shopping-item-qty">${escHtml(agg.quantityText)}</span>` : ''}
        ${recipesHTML ? `<div class="shopping-recipes">${recipesHTML}</div>` : ''}
      </div>
    </div>`;
  });
  html += `</div></div>`;
  return html;
}

function shoppingToggleLine(el){
  const w = planningWeek;
  const checked = loadShoppingChecked(w);
  let keys = [];
  try { keys = JSON.parse(el.dataset.keys || '[]'); } catch {}
  if (!keys.length) return;
  const allChecked = keys.every(k => checked.has(k));
  if (allChecked) {
    keys.forEach(k => checked.delete(k));
    el.classList.remove('checked');
  } else {
    keys.forEach(k => checked.add(k));
    el.classList.add('checked');
  }
  saveShoppingChecked(w, checked);
  buzz();
  updateShoppingMetaStat(el);
}

function shoppingToggleAgg(el, idx){
  const w = planningWeek;
  const checked = loadShoppingChecked(w);
  const agg = currentShoppingAgg[idx];
  if (!agg) return;
  if (checked.has(agg.key)) {
    checked.delete(agg.key);
    el.classList.remove('checked');
  } else {
    checked.add(agg.key);
    el.classList.add('checked');
  }
  saveShoppingChecked(w, checked);
  buzz();
  updateShoppingMetaStat(el);
}

// Avancement : ingrédients distincts (clés d'agrégation), les mêmes dans
// les deux vues, pour que « tout coché » donne bien 100 %.
function shoppingKeys(week){
  const keys = new Set();
  for (const r of (all || [])) {
    if (!(r.semaines || []).some(s => WM[s] === week)) continue;
    for (const line of parseIngredients(r.ingredients)) aggKeysForLine(line).forEach(k => keys.add(k));
  }
  return keys;
}
function shoppingProgress(week, checked){
  const keys = [...shoppingKeys(week)];
  return { total: keys.length, done: keys.filter(k => checked.has(k)).length };
}
function shoppingStatText(p){
  return p.total && p.done === p.total ? 'Tout est dans le caddie' : `${p.done} sur ${p.total} dans le caddie`;
}

function updateShoppingMetaStat(from){
  const p = shoppingProgress(planningWeek, loadShoppingChecked(planningWeek));
  const stat = document.querySelector('.shopping-meta-stat');
  if (stat) stat.textContent = shoppingStatText(p);
  const bar = document.querySelector('.shopping-bar');
  if (bar) {
    bar.setAttribute('aria-valuenow', p.done);
    bar.firstElementChild.style.transform = `scaleX(${p.total ? p.done / p.total : 0})`;
  }
  // Dernier article coché à la main : on fête la fin des courses.
  if (from && p.total && p.done === p.total && from.classList.contains('checked')) {
    burst(from.querySelector('.shopping-check'), ['🥕', '🍅', '🧀', '🥖', '🍋', '🥬']);
    toast('Courses terminées');
  }
}

// Génère le texte plein de la liste de courses pour partage
function buildShoppingExportText(week){
  const items = (all || []).filter(r => Array.isArray(r.semaines) && r.semaines.some(s => WM[s] === week));
  if (!items.length) return '';
  const entries = [];
  for (const r of items) {
    for (const line of parseIngredients(r.ingredients)) {
      entries.push({ line, recetteTitre: r.titre, recetteId: r.id });
    }
  }
  if (!entries.length) return '';
  const aggregated = aggregateIngredients(entries);
  const label = weekLabel(week);
  const s = saison(week);
  const sm = SM[s];
  let txt = `🛒 Liste de courses\n${label}  ·  ${s}\n`;
  try {
    const range = weekDateRange(new Date().getFullYear(), week);
    txt += `${fmtDateShort(range.monday)} → ${fmtDateShort(range.sunday)}\n`;
  } catch {}
  txt += `\n${items.length} recette${items.length>1?'s':''} · ${aggregated.length} ingrédient${aggregated.length>1?'s':''}\n\n`;
  for (const agg of aggregated) {
    const qty = agg.quantityText ? `  —  ${agg.quantityText}` : '';
    txt += `• ${agg.displayName}${qty}\n`;
  }
  txt += `\n— Généré par OnMangeQuoiMaman?`;
  return txt;
}

async function shareShoppingList(){
  const w = planningWeek;
  const txt = buildShoppingExportText(w);
  if (!txt) {
    toast('Aucun ingrédient à partager pour cette semaine', { type: 'error' });
    return;
  }
  const label = weekLabel(w);
  const title = `Liste de courses — ${label}`;
  // Try Web Share API first
  if (navigator.share) {
    try {
      await navigator.share({ title, text: txt });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      console.error('Share:', e);
      // fallthrough to clipboard
    }
  }
  // Fallback clipboard
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(txt);
      toast('Liste copiée, prête à coller');
      return;
    } catch (e) {
      console.error('Clipboard:', e);
    }
  }
  // Last-resort fallback
  const ta = document.createElement('textarea');
  ta.value = txt;
  ta.style.position = 'fixed';
  ta.style.top = '0';
  ta.style.left = '0';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.focus(); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch {}
  ta.remove();
  if (ok) toast('Liste copiée, prête à coller');
  else ask({ title: 'Copie automatique impossible', text: 'Sélectionne le texte pour le copier.', input: '', value: txt, multiline: true, ok: 'Fermer', cancel: '' });
}

function shoppingToggleAll(state){
  const w = planningWeek;
  const before = loadShoppingChecked(w);
  if (!state && !before.size) return;
  applyShoppingChecked(w, state ? shoppingKeys(w) : new Set());
  buzz();
  toast(state ? 'Tout est coché' : 'Liste remise à zéro', {
    action: 'Annuler',
    onAction: () => applyShoppingChecked(w, before),
  });
}

// Applique un état coché à la liste affichée, ligne après ligne, sans la
// recréer (on garde la position et les coches se dessinent en cascade).
function applyShoppingChecked(w, set){
  saveShoppingChecked(w, set);
  if (w !== planningWeek) return;
  let i = 0;
  document.querySelectorAll('#courses-content .shopping-item').forEach(el => {
    let keys = [];
    try { keys = JSON.parse(el.dataset.keys || '[]'); } catch {}
    const on = keys.length > 0 && keys.every(k => set.has(k));
    if (on === el.classList.contains('checked')) return;
    setTimeout(() => el.classList.toggle('checked', on), Math.min(i++, 14) * 22);
  });
  updateShoppingMetaStat();
}

// ── Tab 2 : Calendrier annuel ─────────────────────────────────────────
function renderYearCalendar(){
  const now = new Date(), cur = isoWeek(now);
  // Index des recettes par semaine
  const bw = {};
  (all || []).forEach(r => (r.semaines || []).forEach(sw => {
    const n = WM[sw];
    if (n != null) { if (!bw[n]) bw[n] = []; bw[n].push(r); }
  }));
  // 4 saisons de 13 semaines chacune. On démarre par la saison en cours.
  const allSeasons = [
    { name: 'Hiver',     weeks: [1,2,3,4,5,6,7,8,9,10,11,12,13] },
    { name: 'Printemps', weeks: [14,15,16,17,18,19,20,21,22,23,24,25,26] },
    { name: 'Été',       weeks: [27,28,29,30,31,32,33,34,35,36,37,38,39] },
    { name: 'Automne',   weeks: [40,41,42,43,44,45,46,47,48,49,50,51,52] },
  ];
  const currentName = saison(cur);
  const startIdx = Math.max(0, allSeasons.findIndex(s => s.name === currentName));
  const seasons = [];
  for (let i = 0; i < allSeasons.length; i++) {
    seasons.push(allSeasons[(startIdx + i) % allSeasons.length]);
  }
  let html = '';
  for (const s of seasons) {
    const sm = SM[s.name];
    const isCurrentSeason = s.name === currentName;
    const nbRec = s.weeks.reduce((n, w) => n + (bw[w] || []).length, 0);
    const planned = s.weeks.filter(w => (bw[w] || []).length).length;
    html += `<div class="ys-head">
      <span class="ys-ic" style="background:${sm.bg};color:${sm.color}">${seasonIcon(s.name,{size:20,stroke:1.8})}</span>
      <div class="ys-txt"><div class="ys-name">${s.name}${isCurrentSeason ? ' <span class="ys-now">Maintenant</span>' : ''}</div>
        <div class="ys-sub">${planned}/${s.weeks.length} semaines planifiées · ${nbRec} recette${nbRec>1?'s':''}</div></div>
    </div>`;
    html += `<div class="yw-grid">`;
    for (const w of s.weeks) {
      const items = bw[w] || [];
      const first = items.find(r => ownPhoto(r)) || items[0];
      const u = first ? ownPhoto(first) : '';
      const t = first ? typeTone(first.type_plat) : null;
      const isCur = w === cur;
      const visual = !first
        ? `<span class="yw-empty">${icon('plus',{size:22,stroke:2})}</span>`
        : (u ? `<img ${photoAttrs(u, PHOTO_THUMB)} alt="" onerror="photoRetry(this)">` : `<span class="yw-emo" style="background:${t.soft}"><span>${recipeEmoji(first)}</span></span>`);
      html += `<button class="yw${isCur ? ' cur' : ''}${first ? '' : ' empty'}" onclick="yearCellClick(${w})">
        <span class="yw-img">${visual}${items.length > 1 ? `<span class="yw-count">${items.length}</span>` : ''}${isCur ? '<span class="yw-tag">Cette semaine</span>' : ''}</span>
        <span class="yw-num">Semaine ${w}</span>
        <span class="yw-sub">${items.length ? `${items.length} recette${items.length > 1 ? 's' : ''}` : 'À planifier'}</span>
      </button>`;
    }
    html += `</div>`;
  }
  return html;
}

function yearCellClick(w){
  // Reset l'éventuel état de pile précédent (navigation directe depuis Année)
  sheetStack = [];
  openWeekSheet(w);
}

// ── Sheet "semaine" (ouverte depuis la vue Année) ─────────────────────
let sheetWeek = null;     // numéro de semaine actuellement affiché dans la sheet
let sheetStack = [];      // historique pour le bouton retour (ex: week → recipe → close = back to week)

function openWeekSheet(w, top){
  const from = sheetWeek;
  sheetWeek = w;
  const sheet = document.getElementById('sheet');
  // Déjà sur une semaine : la nouvelle arrive du bon côté.
  if (from != null && from !== w && sheet.classList.contains('open')) {
    document.getElementById('sheet-body').innerHTML = buildWeekSheetHTML(w);
    sheet.scrollTop = 0;
    const dir = (w - from + 52) % 52 <= 26 ? 1 : -1;
    const body = document.getElementById('sheet-body');
    staggerIn(body.querySelectorAll('.week-hero-content, .ban, .empty'), { x: dir * 36, y: 0 });
    return;
  }
  showSheet(buildWeekSheetHTML(w), top);
}

function buildWeekSheetHTML(w){
  const now = new Date(), cur = isoWeek(now);
  const s = saison(w), sm = SM[s];
  const bw = {};
  (all || []).forEach(r => (r.semaines || []).forEach(sw => {
    const n = WM[sw];
    if (n != null) { if (!bw[n]) bw[n] = []; bw[n].push(r); }
  }));
  const rawItems = bw[w] || [];
  const items = rawItems.slice().sort((a, b) => (isDone(a.id, w) ? 1 : 0) - (isDone(b.id, w) ? 1 : 0));
  const heroFromRecipe = items.find(r => hasOwnPhoto(r));
  const heroUrl = heroFromRecipe ? getPhoto(heroFromRecipe) : getSeasonPackPhoto(s, w);
  const heroMarkup = heroUrl
    ? `<img class="week-hero-img" ${photoAttrs(heroUrl, PHOTO_LARGE)} alt="" onerror="photoRetry(this)">`
    : `<div class="week-hero-img img-placeholder ph-season" style="background:${sm.bgSolid}">${seasonIcon(s,{size:130,stroke:1.2,color:'rgba(255,255,255,0.78)',cls:'ph-icon'})}</div>`;
  const label = weekLabel(w);
  let eyebrow, sub;
  if (w === cur) {
    eyebrow = 'Cette semaine';
    sub = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  } else {
    const diff = ((w - cur + 52) % 52);
    const signed = diff > 26 ? diff - 52 : diff;
    if (signed === -1) eyebrow = 'Semaine passée';
    else if (signed === 1) eyebrow = 'Semaine prochaine';
    else if (signed < 0) eyebrow = `Il y a ${-signed} semaines`;
    else eyebrow = `Dans ${signed} semaines`;
    const range = weekDateRange(now.getFullYear(), w);
    sub = `${fmtDateShort(range.monday)} → ${fmtDateShort(range.sunday)}`;
  }
  const prevW = ww(w - 1), nextW = ww(w + 1);
  const doneCount = items.filter(r => isDone(r.id, w)).length;
  const countLabel = `${items.length} ${items.length > 1 ? 'recettes' : 'recette'}${doneCount ? ` · ${doneCount} ✓` : ''}`;

  let html = `
    <button class="sheet-close" onclick="closeSheet()" aria-label="Fermer">${icon('xMark',{size:16,stroke:2.4})}</button>
    <div class="week-hero" style="height:240px;border-radius:0">
      ${heroMarkup}
      <div class="week-hero-overlay"></div>
      ${w !== cur ? `<button class="today-pill" style="top:18px;left:14px;right:auto" onclick="openWeekSheet(${cur})">Aujourd'hui ${icon('arrowUpRight',{size:13,stroke:2.2,cls:'today-pill-ic'})}</button>` : ''}
      <div class="week-hero-content">
        <div class="week-hero-eyebrow">${eyebrow}</div>
        <div class="week-hero-title">${label}</div>
        <div class="week-hero-sub">${sub}</div>
        <div class="week-hero-tags">
          <span class="saison-tag" style="background:${sm.bg};color:${sm.color}">${seasonIcon(s,{size:11,stroke:2.2})}<span>${s}</span></span>
          ${items.length ? `<span class="count-tag">${countLabel}</span>` : ''}
        </div>
      </div>
    </div>
    <div class="week-nav">
      <button class="week-nav-btn prev" onclick="openWeekSheet(${prevW})">
        <span class="week-nav-arrow">${icon('arrowLeft',{size:16,stroke:2})}</span>
        <span class="week-nav-label">
          <span class="week-nav-eyebrow">Précédente</span>
          <span class="week-nav-value">${weekLabel(prevW)}</span>
        </span>
      </button>
      <button class="week-nav-btn next" onclick="openWeekSheet(${nextW})">
        <span class="week-nav-label">
          <span class="week-nav-eyebrow">Prochaine</span>
          <span class="week-nav-value">${weekLabel(nextW)}</span>
        </span>
        <span class="week-nav-arrow">${icon('arrowRight',{size:16,stroke:2})}</span>
      </button>
    </div>`;

  if (!items.length) {
    html += emptyHTML('🍽️', 'Rien au menu', 'Aucune recette planifiée pour cette semaine.', 'Voir des idées', `closeSheet();openSuggestions(${w})`);
  } else {
    html += `<div class="recipes-list">`;
    items.forEach((r, j) => { html += bannerHTML(r, w, j, false); });
    html += `</div>`;
  }
  html += `<div class="sheet-pb"></div>`;
  return html;
}

// ── Tab 3 : Suggestions ───────────────────────────────────────────────
function suggestionsFor(week, seed){
  const s = saison(week);
  // Recettes éligibles : bonne saison, pas "à remplacer"
  const eligible = (all || []).filter(r => {
    if (r.avis === '🤢 A remplacer') return false;
    if (Array.isArray(r.saison) && r.saison.length && !r.saison.includes(s)) return false;
    return true;
  });
  // Exclure recettes déjà dans semaines voisines (-1, current, +1)
  const adjacentWeeks = new Set([ww(week - 1), week, ww(week + 1)]);
  const inAdjacent = new Set();
  for (const r of (all || [])) {
    if (!Array.isArray(r.semaines)) continue;
    for (const sw of r.semaines) {
      const n = WM[sw];
      if (n != null && adjacentWeeks.has(n)) { inAdjacent.add(r.id); break; }
    }
  }
  const candidates = eligible.filter(r => !inAdjacent.has(r.id));
  // Scoring : coup de cœur > approuvé > ca passe > rien
  const score = (r) => {
    let v = 0;
    if (r.avis === '❤️ Coup de coeur') v += 30;
    else if (r.avis === '✅ Testé et approuvé') v += 20;
    else if (r.avis === '🤔 Ca passe toujours') v += 10;
    if (hasOwnPhoto(r)) v += 5; // bonus si photo perso
    return v;
  };
  // Shuffle déterministe avec seed
  const rng = mulberry32(seed);
  const ranked = candidates.map(r => ({ r, k: score(r) + rng() * 5 }));
  ranked.sort((a, b) => b.k - a.k);
  // Idéalement : 1 quiche/cake/tarte, 1 soupe/salade, 1 viande, 1 végé, 1 libre
  const wantedTypes = [
    { match: r => (r.type_plat || []).some(t => /Quiche|Tarte|Cake/i.test(t)) },
    { match: r => (r.type_plat || []).some(t => /Soupe|Salade/i.test(t)) },
    { match: r => (r.type_plat || []).some(t => /Dimanche/i.test(t)) },
    { match: r => r.regime === 'Végé' || r.regime === 'Vegan' },
    { match: r => true },
  ];
  const picked = [];
  const pickedIds = new Set();
  for (const w of wantedTypes) {
    const found = ranked.find(({ r }) => !pickedIds.has(r.id) && w.match(r));
    if (found) {
      picked.push(found.r);
      pickedIds.add(found.r.id);
    }
  }
  // Compléter à 5
  for (const { r } of ranked) {
    if (picked.length >= 5) break;
    if (!pickedIds.has(r.id)) {
      picked.push(r);
      pickedIds.add(r.id);
    }
  }
  return picked.slice(0, 5);
}

function mulberry32(seed){
  let a = seed | 0;
  return function(){
    a = a + 0x6D2B79F5 | 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function getSuggestionSeed(week){
  if (!suggestionsCache[week]) suggestionsCache[week] = Math.floor(Math.random() * 1e9);
  return suggestionsCache[week];
}

function renderSuggestions(){
  const w = planningWeek;
  const s = saison(w);
  const sm = SM[s];
  const seed = getSuggestionSeed(w);
  const recs = suggestionsFor(w, seed);
  let html = weekPickerHTML(w);
  html += `<div class="sugg-intro">
    Pour <strong>${weekLabel(w)}</strong> <span class="sugg-intro-season" style="color:${sm.color}">${seasonIcon(s,{size:14,stroke:2})}<span>${s}</span></span>, voici 5 idées équilibrées (coup de cœur, recettes pas faites récemment, bon régime, etc.).
  </div>`;
  html += `<div class="sugg-actions">
    <button class="sugg-action-btn" onclick="suggestionsShuffle()">${icon('sparkles',{size:14,stroke:1.8})}<span>Mélanger</span></button>
  </div>`;
  if (!recs.length) {
    html += `<div class="shopping-empty">Aucune recette ne correspond aux critères. Essaie une autre semaine.</div>`;
    return html;
  }
  html += `<div class="sugg-list">`;
  for (const r of recs) {
    const ts = typeStyle(r.type_plat);
    const rs = r.regime ? regimeStyle(r.regime) : null;
    const imgHtml = imgOrPlaceholder(r, 'sugg-card-img');
    const isAssigned = (r.semaines || []).some(sw => WM[sw] === w);
    html += `<div class="sugg-card" onclick="openSheet('${r.id}')">
      <div class="sugg-card-img-wrap">
        ${imgHtml}
        ${avisBadge(r.avis, 'sugg-card-avis')}
      </div>
      <div class="sugg-card-body">
        <div class="sugg-card-title">${escHtml(r.titre)}</div>
        <div class="sugg-card-pills">
          <span class="card-tag" style="background:${ts.bg};color:${ts.color}">${ts.label}</span>
          ${rs ? `<span class="card-tag" style="background:${rs.bg};color:${rs.c}">${r.regime}</span>` : ''}
        </div>
        <div class="sugg-card-actions">
          ${isAssigned
            ? `<button class="sugg-card-btn secondary" disabled>${icon('check',{size:12,stroke:2.4})} Déjà ajouté</button>`
            : `<button class="sugg-card-btn" onclick="suggestionAddTo(event, '${r.id}', ${w})">Ajouter à ${WL[w] ? 'cette sem.' : 'sem. ' + w}</button>`}
        </div>
      </div>
    </div>`;
  }
  html += `</div>`;
  return html;
}

function suggestionsShuffle(){
  suggestionsCache[planningWeek] = Math.floor(Math.random() * 1e9);
  buzz();
  buildPlanning();
  // Les cartes se redistribuent, comme un paquet qu'on vient de battre
  staggerIn(document.querySelectorAll('.sugg-card'), { y: 28, rotate: 2.5, step: 55, duration: 420 });
  motion(document.querySelector('.sugg-action-btn svg'), [{ transform: 'rotate(-180deg) scale(0.7)' }, { transform: 'none' }], { duration: 520, easing: EASE.spring });
}

async function suggestionAddTo(event, recetteId, week){
  event.stopPropagation();
  const r = (all || []).find(x => String(x.id) === String(recetteId));
  if (!r) return;
  // /!\ valeur DB d'origine (préfixe emoji conservé pour cohérence
  // avec les semaines stockées historiquement). Ne pas confondre avec
  // weekLabel(w) qui retourne la version SANS emoji pour l'affichage.
  const weekValue = WL[week] || `Semaine ${week}`;
  const newSemaines = [...(r.semaines || [])];
  if (!newSemaines.includes(weekValue)) newSemaines.push(weekValue);

  // Le bouton confirme sur place. On ne re-rend pas la liste : la carte
  // ajoutée disparaîtrait et les autres changeraient sous le doigt.
  const btn = event.currentTarget;
  const idle = btn.innerHTML;
  const mark = on => {
    if (!btn.isConnected) return;
    btn.classList.toggle('added', on);
    btn.disabled = on;
    btn.innerHTML = on ? `${icon('check', { size: 14, stroke: 2.8 })} Au menu` : idle;
    pop(btn);
  };
  mark(true);
  buzz();
  try {
    const before = await setSemaines([{ id: r.id, semaines: newSemaines }]);
    toast(`« ${r.titre} » ajoutée`, {
      action: 'Annuler',
      onAction: () => {
        mark(false);
        setSemaines(before).catch(e => { mark(true); saveErrorToast(e, 'Annulation impossible'); });
      },
    });
  } catch (e) {
    mark(false);
    saveErrorToast(e, 'Recette non ajoutée');
  }
}

// ── Tab 4 : Stats ─────────────────────────────────────────────────────
function renderStats(){
  const total = (all || []).length;
  if (!total) return `<div class="stats-empty">Aucune recette à analyser pour le moment.</div>`;

  const totalPlanifiees = all.filter(r => Array.isArray(r.semaines) && r.semaines.length > 0).length;

  // Recettes cuisinées (au moins une coche dans doneSet)
  const recettesCuisinees = new Set();
  for (const k of doneSet) recettesCuisinees.add(k.split('__')[0]);
  const totalCuisinees = recettesCuisinees.size;

  const coupsCoeur = all.filter(r => r.avis === '❤️ Coup de coeur');
  const totalCoupsCoeur = coupsCoeur.length;
  const coupsCoeurPrevus = coupsCoeur.filter(r => Array.isArray(r.semaines) && r.semaines.length > 0).length;

  // Top recettes (par nombre de semaines)
  const ranked = all
    .filter(r => Array.isArray(r.semaines) && r.semaines.length > 0)
    .slice()
    .sort((a, b) => (b.semaines.length || 0) - (a.semaines.length || 0))
    .slice(0, 10);

  // Coups de cœur en attente (jamais planifiés)
  const coupsAttente = coupsCoeur
    .filter(r => !Array.isArray(r.semaines) || r.semaines.length === 0)
    .slice(0, 12);

  // Recettes jamais planifiées (toutes confondues)
  const jamaisPrevues = all
    .filter(r => (!Array.isArray(r.semaines) || r.semaines.length === 0) && r.avis !== '🤢 A remplacer')
    .slice(0, 15);

  // Comptages pour graphiques
  const byType = {}, byRegime = {}, bySaison = {}, byCuisine = {}, byAvis = {};
  for (const r of all) {
    (r.type_plat || []).forEach(t => { if (t) byType[t] = (byType[t] || 0) + 1; });
    if (r.regime) byRegime[r.regime] = (byRegime[r.regime] || 0) + 1;
    (r.saison || []).forEach(s => { if (s) bySaison[s] = (bySaison[s] || 0) + 1; });
    if (r.cuisine) byCuisine[r.cuisine] = (byCuisine[r.cuisine] || 0) + 1;
    if (r.avis) byAvis[r.avis] = (byAvis[r.avis] || 0) + 1;
  }

  function pct(n, total){ return total ? Math.round(n / total * 100) : 0; }

  let html = `<div class="stats-overview">
    <div class="stats-card stats-card-orange">
      <div class="stats-card-value">${total}</div>
      <div class="stats-card-label">Recettes</div>
      <div class="stats-card-sub">dans le catalogue</div>
    </div>
    <div class="stats-card stats-card-bleu">
      <div class="stats-card-value">${totalPlanifiees}</div>
      <div class="stats-card-label">Planifiées</div>
      <div class="stats-card-sub">${pct(totalPlanifiees, total)}% du catalogue</div>
    </div>
    <div class="stats-card stats-card-vert">
      <div class="stats-card-value">${totalCuisinees}</div>
      <div class="stats-card-label">Cuisinées ${icon('check',{size:12,stroke:2.6})}</div>
      <div class="stats-card-sub">au moins 1 fois</div>
    </div>
    <div class="stats-card stats-card-rouge">
      <div class="stats-card-value">${totalCoupsCoeur}</div>
      <div class="stats-card-label">${icon('heart',{size:12,stroke:1.4})} Coups de cœur</div>
      <div class="stats-card-sub">${coupsCoeurPrevus} prévus, ${totalCoupsCoeur - coupsCoeurPrevus} en attente</div>
    </div>
  </div>`;

  // Top 10
  if (ranked.length) {
    html += `<div class="stats-section">
      <div class="stats-section-head">
        <span>Top recettes prévues</span>
        <span class="stats-section-sub">par nombre de semaines</span>
      </div>
      <div class="stats-top-list">`;
    ranked.forEach((r, i) => {
      const imgHtml = imgOrPlaceholder(r, 'stats-top-img');
      html += `<div class="stats-top-row" onclick="openSheet('${r.id}')">
        <span class="stats-top-rank">#${i + 1}</span>
        ${imgHtml}
        <span class="stats-top-name">${escHtml(r.titre)}</span>
        <span class="stats-top-count">${r.semaines.length}×</span>
      </div>`;
    });
    html += `</div></div>`;
  }

  // Coups de cœur en attente
  if (coupsAttente.length) {
    html += `<div class="stats-section">
      <div class="stats-section-head">
        <span class="stats-section-title-ic">${icon('heart',{size:14,stroke:1.5,color:PAL.rouge.c})}<span>Coups de cœur en attente</span></span>
        <span class="stats-section-sub">${coupsAttente.length}</span>
      </div>
      <div class="stats-mini-cards">`;
    for (const r of coupsAttente) {
      const imgHtml = imgOrPlaceholder(r, 'stats-mini-card-img');
      html += `<button class="stats-mini-card" type="button" onclick="openSheet('${r.id}')">
        ${imgHtml}
        <div class="stats-mini-card-body">
          <div class="stats-mini-card-title">${escHtml(r.titre)}</div>
        </div>
      </button>`;
    }
    html += `</div></div>`;
  }

  // Jamais prévues
  if (jamaisPrevues.length) {
    html += `<div class="stats-section">
      <div class="stats-section-head">
        <span>Jamais prévues</span>
        <span class="stats-section-sub">à découvrir</span>
      </div>
      <div class="stats-mini-cards">`;
    for (const r of jamaisPrevues) {
      const imgHtml = imgOrPlaceholder(r, 'stats-mini-card-img');
      html += `<button class="stats-mini-card" type="button" onclick="openSheet('${r.id}')">
        ${imgHtml}
        <div class="stats-mini-card-body">
          <div class="stats-mini-card-title">${escHtml(r.titre)}</div>
        </div>
      </button>`;
    }
    html += `</div></div>`;
  }

  // Bar charts
  function barChart(title, data, sub){
    const entries = Object.entries(data).filter(([k]) => k).sort((a, b) => b[1] - a[1]);
    if (!entries.length) return '';
    const max = entries[0][1];
    let h = `<div class="stats-section">
      <div class="stats-section-head"><span>${title}</span>${sub ? `<span class="stats-section-sub">${sub}</span>` : ''}</div>
      <div class="stats-bars">`;
    for (const [k, v] of entries) {
      const w = Math.max(2, (v / max * 100).toFixed(0));
      h += `<div class="stats-bar-row">
        <span class="stats-bar-label">${escHtml(k)}</span>
        <div class="stats-bar-track"><div class="stats-bar-fill" style="width:${w}%"></div></div>
        <span class="stats-bar-value">${v}</span>
      </div>`;
    }
    h += `</div></div>`;
    return h;
  }
  html += barChart('Par type de plat', byType);
  html += barChart('Par régime', byRegime);
  html += barChart('Par saison', bySaison);
  html += barChart('Par cuisine', byCuisine);
  html += barChart('Par avis', byAvis);

  html += `<div style="height:20px"></div>`;
  return html;
}

function openAddRecette(){
  openRecipeForm(null);
}

async function deleteRecipe(recetteId){
  const r = (all || []).find(x => String(x.id) === String(recetteId));
  if (!r) return;
  const sure = await ask({
    title: `Supprimer « ${r.titre} » ?`,
    text: 'La recette et toutes ses semaines planifiées seront perdues. Impossible de revenir en arrière.',
    ok: 'Supprimer', cancel: 'Garder', danger: true,
  });
  if (!sure) return;
  const done = setBusy(document.getElementById('form-delete-btn'));
  writes++;
  try {
    const res = await fetch(`${SB}/rest/v1/recettes?id=eq.${recetteId}`, {
      method: 'DELETE',
      headers: { 'apikey': KEY, 'Authorization': `Bearer ${KEY}` }
    });
    if (!res.ok) throw new Error(`${res.status}: ${await res.text().catch(() => '')}`);
    const idx = all.findIndex(x => String(x.id) === String(recetteId));
    if (idx >= 0) all.splice(idx, 1);
    // Fermeture nette : on vide la pile pour éviter de retomber sur une frame
    // qui pointerait vers une recette qui n'existe plus
    sheetStack = [];
    sheetWeek = null;
    currentSheetId = null;
    closeSheet();
    refreshViews();
    toast('Recette supprimée');
  } catch (e) {
    done();
    saveErrorToast(e, 'Recette non supprimée');
  }
}

// ══════════════════════════════════════════════════════════════════════════
// FORMULAIRE RECETTE (ajout / modification)
// ══════════════════════════════════════════════════════════════════════════

// Fusion "Plat" + "Plat complet" → on garde le seul label canonique "Plat complet".
// (Les anciennes recettes en DB avec type_plat=["Plat"] sont quand même reconnues
//  par typeStyle.includes('Plat') côté affichage — pas de perte d'identité visuelle.)
const FORM_TYPES = [
  'Plat complet',
  'Dimanche midi',
  'Mercredi midi',
  'Quiche / Tarte / Cake',
  'Soupe',
  'Salade',
  'Entrée',
  'Dessert',
  'Tartines',
  'Goûter',
];
const FORM_REGIMES = ['Végé', 'Vegan', 'Poisson', 'Viande', 'Flexi'];
// Saisons : value = clé DB (sans emoji), icône et couleur viennent
// du mapping SM via le rendu chipsHTML(kind:'saison').
const FORM_SAISONS = [
  { value: 'Hiver',     label: 'Hiver'     },
  { value: 'Printemps', label: 'Printemps' },
  { value: 'Été',       label: 'Été'       },
  { value: 'Automne',   label: 'Automne'   },
];
// Avis : on garde la valeur historique (avec emoji intégré) car
// c'est ce qui est stocké en DB. Affichage propre via avisInfo().
const FORM_AVIS = [
  '❤️ Coup de coeur',
  '✅ Testé et approuvé',
  '🤔 Ca passe toujours',
  '🤢 A remplacer',
];

function escAttr(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
function escHtml(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function distinctValues(field){
  const set = new Set();
  for (const r of all) {
    const v = r[field];
    if (Array.isArray(v)) v.forEach(x => { if (x) set.add(x); });
    else if (v) set.add(v);
  }
  return [...set];
}

// kind = 'saison' | 'type' | 'regime' | 'avis' | undefined.
// On émet 3 CSS variables sur CHAQUE chip (qu'il soit sélectionné ou
// non au render) : --chip-active-bg / --chip-active-fg / --chip-active-shadow.
// Le CSS .form-chip.selected les consomme. Résultat : toggleChip(),
// qui se contente d'ajouter/retirer la classe .selected, déclenche
// immédiatement le bon rendu coloré — sans avoir à toucher les styles
// inline au runtime.
function chipsHTML(field, options, selected, multi, kind){
  const selArr = Array.isArray(selected) ? selected : (selected ? [selected] : []);
  return `<div class="form-chips" data-field="${field}" data-multi="${multi?1:0}">${
    options.map(opt => {
      const value = typeof opt === 'string' ? opt : opt.value;
      let label   = typeof opt === 'string' ? opt : (opt.label || opt.value);
      const sel = selArr.includes(value) ? ' selected' : '';

      let iconHTML = '';
      // Couleurs cibles selon kind (fallback orange si rien ne matche).
      let bg = PAL.brand, fg = PAL.onBrand, shadow = hexToRgbTriplet(PAL.brand);

      if (kind === 'saison') {
        const sm = SM[value];
        if (sm) {
          iconHTML = seasonIcon(value, { size:13, stroke:2 });
          bg = sm.bgSolid;
          fg = sm.solidText;
          shadow = hexToRgbTriplet(sm.bgSolid);
        }
      } else if (kind === 'type') {
        const ts = typeStyle([value]);
        label = ts.label;  // emoji 🥧/🥗/... intégré
        bg = ts.solid; fg = '#FFFFFF';
        shadow = hexToRgbTriplet(ts.solid);
      } else if (kind === 'regime') {
        const rs = regimeStyle(value);
        bg = rs.solid; fg = '#FFFFFF';
        shadow = hexToRgbTriplet(rs.solid);
      } else if (kind === 'avis') {
        const info = avisInfo(value);
        if (info) {
          const sw = info.iconName === 'thumbUp' ? 1.8 : (info.iconName === 'heart' ? 1.5 : 1.7);
          iconHTML = icon(info.iconName, { size:13, stroke:sw, cls: info.iconCls || '' });
          label = info.label;
          bg = info.bg; fg = info.color;
          shadow = hexToRgbTriplet(info.bg);
        }
      }

      const vars = `--chip-active-bg:${bg};--chip-active-fg:${fg};--chip-active-shadow:rgba(${shadow},0.30)`;
      return `<button type="button" class="form-chip${sel}" data-value="${escAttr(value)}" style="${vars}" onclick="toggleChip(this)">${iconHTML}<span>${label}</span></button>`;
    }).join('')
  }</div>`;
}

// Petit helper : "#F87C00" → "255,107,46" pour bâtir des rgba() à la volée.
function hexToRgbTriplet(hex){
  const h = (hex || '').replace('#','').trim();
  if (h.length === 3) {
    const r = parseInt(h[0]+h[0], 16);
    const g = parseInt(h[1]+h[1], 16);
    const b = parseInt(h[2]+h[2], 16);
    return `${r},${g},${b}`;
  }
  if (h.length === 6) {
    return `${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)}`;
  }
  return '255,107,46';  // fallback orange
}

function weeksFormHTML(selected){
  const selArr = Array.isArray(selected) ? selected : [];
  let html = `<div class="form-chips form-chips-weeks" data-field="semaines" data-multi="1">`;
  for (let i = 1; i <= 52; i++) {
    const label = WL[i] || `Semaine ${i}`;
    const sel = selArr.includes(label) ? ' selected' : '';
    // Pas de teinte sur l'icône : si le chip est sélectionné, l'icône
    // doit hériter du blanc via .selected (cf CSS). Si non sélectionné,
    // on teinte directement le span pour avoir la couleur saison.
    const emoji = weekEmoji(i, { plain: true });
    const sm = SM[saison(i)];
    html += `<button type="button" class="form-chip-week${sel}" data-value="${escAttr(label)}" onclick="toggleChip(this)">
      <span class="form-chip-week-emoji" style="color:${sm.color}">${emoji}</span>
      <span class="form-chip-week-num">S${String(i).padStart(2,'0')}</span>
    </button>`;
  }
  html += `</div>`;
  return html;
}

function toggleChip(btn){
  const wrap = btn.closest('[data-field]');
  if (!wrap) return;
  const multi = wrap.dataset.multi === '1';
  if (multi) {
    btn.classList.toggle('selected');
  } else {
    const wasSelected = btn.classList.contains('selected');
    wrap.querySelectorAll('.form-chip, .form-chip-week').forEach(b => b.classList.remove('selected'));
    if (!wasSelected) btn.classList.add('selected');
  }
}

function buildRecipeFormHTML(r){
  const isNew = !r || !r.id;
  const d = r || {};
  // Union des types connus + ceux déjà utilisés dans les données
  const typesList = [...new Set([...FORM_TYPES, ...distinctValues('type_plat')])];
  const cuisinesList = distinctValues('cuisine');
  const titreId = isNew ? '' : d.id;
  return `
    <div class="form-header">
      <button type="button" class="form-cancel" onclick="cancelForm('${titreId}')">Annuler</button>
      <div class="form-header-title">${isNew ? 'Nouvelle recette' : 'Modifier'}</div>
      <button type="button" class="form-save" id="form-save-btn" onclick="saveRecipe('${titreId}')">Enregistrer</button>
    </div>
    <div class="form-body">
      <div class="form-section">
        <label class="form-label">Photos <span class="form-hint">jusqu'à 10, la première est l'image de couverture</span></label>
        ${formPhotosHTML(d, isNew)}
        <input type="file" id="form-photo-input" accept="image/*" hidden>
      </div>

      <div class="form-section">
        <label class="form-label">Titre</label>
        <input class="form-input" type="text" name="titre" placeholder="Ex. Quiche aux poireaux" value="${escAttr(d.titre)}">
      </div>

      <div class="form-section">
        <label class="form-label">Type de plat <span class="form-hint">plusieurs possibles</span></label>
        ${chipsHTML('type_plat', typesList, d.type_plat, true, 'type')}
      </div>

      <div class="form-section">
        <label class="form-label">Régime</label>
        ${chipsHTML('regime', FORM_REGIMES, d.regime, false, 'regime')}
      </div>

      <div class="form-section">
        <label class="form-label">Saison <span class="form-hint">plusieurs possibles</span></label>
        ${chipsHTML('saison', FORM_SAISONS, d.saison, true, 'saison')}
      </div>

      <div class="form-section">
        <label class="form-label">Cuisine</label>
        <input class="form-input" type="text" name="cuisine" list="form-cuisines-list" placeholder="Ex. Italien, Asiatique…" value="${escAttr(d.cuisine)}">
        <datalist id="form-cuisines-list">
          ${cuisinesList.map(c => `<option value="${escAttr(c)}">`).join('')}
        </datalist>
      </div>

      <div class="form-section">
        <label class="form-label">Avis</label>
        ${chipsHTML('avis', FORM_AVIS, d.avis, false, 'avis')}
      </div>

      <div class="form-section">
        <label class="form-label">Ingrédients</label>
        <textarea class="form-textarea" name="ingredients" rows="6" placeholder="Un par ligne…">${escHtml(d.ingredients)}</textarea>
      </div>

      <div class="form-section">
        <label class="form-label">Recette</label>
        <textarea class="form-textarea" name="recette_ecrite" rows="10" placeholder="Les étapes…">${escHtml(d.recette_ecrite)}</textarea>
      </div>

      <div class="form-section">
        <label class="form-label">Semaines planifiées <span class="form-hint">plusieurs possibles</span></label>
        ${weeksFormHTML(d.semaines)}
      </div>

      ${isNew ? '' : `<div class="form-delete-row">
        <button type="button" class="form-delete-btn" id="form-delete-btn" onclick="deleteRecipe('${titreId}')">
          ${icon('trash',{size:16,stroke:1.8})}<span>Supprimer la recette</span>
        </button>
      </div>`}
    </div>
    <div class="sheet-pb"></div>
  `;
}

function openRecipeForm(recetteId){
  const r = recetteId ? all.find(x => String(x.id) === String(recetteId)) : null;
  currentSheetId = recetteId || null;
  showSheet(buildRecipeFormHTML(r));
}

function cancelForm(recetteId){
  if (recetteId) {
    openSheet(recetteId);
  } else {
    closeSheet();
  }
}

function collectFormData(){
  const get = s => document.querySelector(s);
  const chipsVals = field => [...document.querySelectorAll(`[data-field="${field}"] .selected`)].map(b => b.dataset.value);
  const chipVal = field => {
    const el = document.querySelector(`[data-field="${field}"] .selected`);
    return el ? el.dataset.value : null;
  };
  const text = sel => {
    const el = get(sel);
    if (!el) return '';
    return (el.value || '').trim();
  };
  const photos = [...document.querySelectorAll('.form-photo-item')].map(it => it.dataset.url).filter(Boolean);
  return {
    titre: text('input[name="titre"]'),
    type_plat: chipsVals('type_plat'),
    regime: chipVal('regime'),
    saison: chipsVals('saison'),
    cuisine: text('input[name="cuisine"]') || null,
    avis: chipVal('avis'),
    ingredients: (get('textarea[name="ingredients"]') || {}).value || null,
    recette_ecrite: (get('textarea[name="recette_ecrite"]') || {}).value || null,
    semaines: chipsVals('semaines'),
    photos: photos,
    photo_url: photos[0] || null,
  };
}

async function saveRecipe(recetteId){
  const data = collectFormData();
  if (!data.titre) {
    const input = document.querySelector('input[name="titre"]');
    input.classList.add('invalid');
    input.addEventListener('input', () => input.classList.remove('invalid'), { once: true });
    input.focus({ preventScroll: true });
    input.scrollIntoView({ block: 'center', behavior: REDUCED.matches ? 'auto' : 'smooth' });
    shake(input);
    toast('Il manque le titre de la recette', { type: 'error', duration: 3000 });
    return;
  }
  if (document.querySelector('.form-photo-item.uploading')) {
    toast('Une photo est encore en cours d\'envoi', { type: 'error', duration: 3000 });
    return;
  }
  // Nettoyage : arrays vides → null pour les colonnes nullable
  const payload = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    if (Array.isArray(v) && v.length === 0) payload[k] = null;
    else if (v === '') payload[k] = null;
    else payload[k] = v;
  }

  const btn = document.getElementById('form-save-btn');
  hideToast();
  const done = setBusy(btn);
  writes++;

  try {
    let savedId = recetteId;
    if (recetteId) {
      // PATCH
      const res = await fetch(`${SB}/rest/v1/recettes?id=eq.${recetteId}`, {
        method: 'PATCH',
        headers: {
          'apikey': KEY,
          'Authorization': `Bearer ${KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text().catch(() => '')}`);
      const updated = (await res.json())[0];
      const idx = all.findIndex(x => String(x.id) === String(recetteId));
      if (idx >= 0) all[idx] = updated;
    } else {
      // POST
      const res = await fetch(`${SB}/rest/v1/recettes`, {
        method: 'POST',
        headers: {
          'apikey': KEY,
          'Authorization': `Bearer ${KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text().catch(() => '')}`);
      const created = (await res.json())[0];
      all.push(created);
      savedId = created.id;
    }
    refreshViews();
    openSheet(savedId);
    toast(recetteId ? 'Recette enregistrée' : 'Recette ajoutée au catalogue');
  } catch (e) {
    done();
    saveErrorToast(e, 'Recette non enregistrée');
  }
}

init();
