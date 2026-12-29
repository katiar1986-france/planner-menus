// ══════════════════════════════════════════════════════════════════════════
// DONNÉES PARTAGÉES par l'appli (navigateur) et par les pages publiques des
// recettes (serveur, site/pages.js). Aucun accès au DOM ici.
// ══════════════════════════════════════════════════════════════════════════

const SB  = 'https://okrkucmfyycaevezmuzo.supabase.co';
const KEY = 'sb_publishable_F6CVp39DGvvXpLDekarKQw_8AtDqDvB';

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
  gris:   C('#A1A1AC','#F1F1F4','#5F5F6B'),
};

// ═══════════════════════════════════════════════════════════════════════
// DONNÉES DE SENS : type, régime, saison, avis, origine, ingrédients
// SEUL endroit où se décident leur emoji, leur libellé et leur couleur.
// Tous les écrans passent par ces tables et par les trois rendus
// tagPill (pastille), tagDot (rond) et tagChip (choix cliquable).
// c = aplat vif, soft = pastel, ink = texte sur pastel, on = texte sur vif.
// ═══════════════════════════════════════════════════════════════════════
const tag = (emoji, label, teinte) =>
  ({emoji, label, ...PAL[teinte], on: teinte==='jaune' ? PAL.ink : '#FFFFFF'});

// Ordre = priorité quand une recette a plusieurs types.
const TYPES = [
  [['Quiche','Tarte','Cake'], tag('🥧','Quiche','jaune')],
  [['Soupe'],                 tag('🍲','Soupe','brique')],
  [['Salade'],                tag('🥗','Salade','vert')],
  [['Entrée','Entree'],       tag('🥒','Entrée','teal')],
  [['Dessert'],               tag('🍧','Dessert','rose')],
  [['Tartine'],               tag('🥪','Tartines','jaune')],
  [['Goûter','Gouter'],       tag('🥞','Goûter','jaune')],
  [['Mercredi'],              tag('🥩','Midi des enfants','rouge')],
  [['Dimanche'],              tag('🥘','Grande tablée','violet')],
];
// "Plat", "Plat complet", "Plat complet végé/vegan" et tout le reste.
const TYPE_PLAT = tag('🍽️','Plat','orange');
function typeTag(types){
  const ty = (types||[]).join(' ');
  const hit = TYPES.find(([mots]) => mots.some(m => ty.includes(m)));
  return hit ? hit[1] : TYPE_PLAT;
}

const REGIMES = {
  Végé:    tag('🥬','Végé','vert'),
  Vegan:   tag('🌱','Vegan','teal'),
  Poisson: tag('🐟','Poisson','bleu'),
  Viande:  tag('🍖','Viande','rouge'),
  Flexi:   tag('🥙','Flexi','violet'),
};
function regimeTag(r){ return r ? (REGIMES[r] || tag('🏷️', r, 'gris')) : null; }

const SAISONS = {
  Hiver:     tag('❄️','Hiver','bleu'),
  Printemps: tag('🌸','Printemps','vert'),
  Été:       tag('☀️','Été','jaune'),
  Automne:   tag('🍁','Automne','brique'),
};
const TOUTES_SAISONS = tag('📅','Toutes saisons','gris');
// Les recettes historiques ont des variantes ("Eté", "ete") : on compare
// sans accent ni casse.
const sansAccent = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function saisonTag(s){
  const n = sansAccent(s);
  const k = Object.keys(SAISONS).find(x => sansAccent(x) === n);
  return k ? SAISONS[k] : null;
}
// Saisons d'une recette, dans l'ordre de l'année et sans doublon.
// Aucune saison ou les quatre : même sens, donc même pastille.
function saisonTags(list){
  const found = (list||[]).map(saisonTag);
  const tags = Object.values(SAISONS).filter(t => found.includes(t));
  return tags.length && tags.length < 4 ? tags : [TOUTES_SAISONS];
}

// Clé = valeur historique en base (emoji compris).
const AVIS = {
  '❤️ Coup de coeur':     tag('❤️','Coup de cœur','rouge'),
  '✅ Testé et approuvé':  tag('👍','Testé','bleu'),
  '🤔 Ca passe toujours': tag('🤔','Mitigé','jaune'),
  '🤢 A remplacer':       tag('🤢','À remplacer','gris'),
};
const PAS_TESTE = tag('🆕','Pas testé','gris');
const MA_RECETTE = tag('📱','Ma recette','orange');   // ajoutée par l'utilisateur, sur son téléphone
function avisTag(a){ return AVIS[a] || null; }

// Origine d'un plat (colonne « cuisine » en base).
// [valeurs reconnues en base, pastille]. La première valeur est celle qu'on
// écrit pour une nouvelle recette ; les autres sont des écritures historiques.
const ORIGINES = [
  [['Français','Tradition'],         tag('🥖','Français','bleu')],
  [['Italien'],                      tag('🍝','Italien','vert')],
  [['Méditerranéen','Méditéranéen'], tag('🫒','Méditerranéen','teal')],
  [['Oriental'],                     tag('🫖','Oriental','violet')],
  [['Asiatique'],                    tag('🥢','Asiatique','rouge')],
  [['Indien'],                       tag('🍛','Indien','jaune')],
  [['Latino'],                       tag('🌮','Latino','brique')],
  [['Créole'],                       tag('🌴','Créole','rose')],
  [['Américain','USA','Barbeucue'],  tag('🍔','Américain','orange')],
  [['Nordique'],                     tag('🦌','Nordique','bleu')],
];
// Une origine hors liste garde son nom, avec une pastille neutre.
function origineTag(c){
  if (!c) return null;
  const n = sansAccent(c);
  const hit = ORIGINES.find(([vals]) => vals.some(v => sansAccent(v) === n));
  return hit ? hit[1] : tag('🌍', c, 'gris');
}
// Les trois rendus. Un tag absent (null) ne rend rien.
function tagPill(t){
  return t ? `<span class="tag-pill" style="background:${t.soft};color:${t.ink}"><i class="emo" aria-hidden="true">${t.emoji}</i>${escHtml(t.label)}</span>` : '';
}
function tagDot(t, cls){
  return t ? `<span class="tag-dot ${cls||''}" style="background:${t.soft}" role="img" aria-label="${escAttr(t.label)}" title="${escAttr(t.label)}">${t.emoji}</span>` : '';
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
  const s = ((r && r.titre) || '').toLowerCase() + ' ' + ((r && r.type_plat) || []).join(' ').toLowerCase();
  for (const c of RECIPE_CATEGORIES) {
    if (c.keys.some(k => s.includes(k))) return c;
  }
  return null;
}
function recipeEmoji(r){
  // Le titre d'abord (« Lasagnes »), sinon l'emoji du type de la recette.
  const m = recipeMatch({ titre: r && r.titre });
  return m ? m.emoji : typeTag(r && r.type_plat).emoji;
}
// Catégories du catalogue (bulles) : clé = libellé de typeTag
const CAT_ORDER = ['Plat','Soupe','Quiche','Salade','Entrée','Grande tablée','Midi des enfants','Dessert','Tartines','Goûter'];
const CAT_PLURAL = {Plat:'Plats',Soupe:'Soupes',Quiche:'Quiches',Salade:'Salades',Entrée:'Entrées',Dessert:'Desserts'};
// Photo perso uniquement (pas de pack Unsplash) : sinon on affiche l'emoji.
function ownPhoto(r){
  if (r && Array.isArray(r.photos) && r.photos.length && r.photos[0]) return r.photos[0];
  if (r && typeof r.photo_url === 'string' && r.photo_url.trim()) return r.photo_url.trim();
  return '';
}
function escAttr(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
function escHtml(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// ── Lecture d'une recette ─────────────────────────────────────────────────
const lignes = t => String(t || '').split('\n').map(l => l.trim()).filter(Boolean);
const NUMERO = /^\d+\s*[.)]\s*/;
const TIRET = /^[-•*]\s+/;
const ingredientsDe = r => lignes(r.ingredients).map(l => l.replace(TIRET, ''));
// Étapes numérotées. Une ligne sans numéro prolonge l'étape d'avant ; dans un
// texte sans aucun numéro, chaque ligne est une étape.
function etapesDe(r){
  const l = lignes(r.recette_ecrite), numerote = l.some(x => NUMERO.test(x)), etapes = [];
  for (const x of l) {
    if (numerote && !NUMERO.test(x) && etapes.length) etapes[etapes.length - 1] += '\n' + x;
    else etapes.push(x.replace(NUMERO, '').replace(TIRET, ''));
  }
  return etapes.filter(Boolean);
}

// ── Pages publiques ───────────────────────────────────────────────────────
// Adresse officielle du site : LE réglage à changer le jour d'un nom de domaine
// (avec l'image de partage, og:image, dans index.html).
const SITE = 'https://planner-menus.vercel.app';

// Bouton « Soutenir » : sur le menu de la semaine et les pages publiques. Il
// ouvre la page d'une cagnotte, et disparaît tout seul après le dernier jour.
// Rien ne s'affiche tant que actif est à false, ou sans lien ni date de fin.
// Pour activer :
//   1. Vérifier que l'hébergement permet de demander des dons : l'offre gratuite
//      de Vercel est réservée à un usage non commercial.
//   2. Coller le lien de la cagnotte, son dernier jour (AAAA-MM-JJ, inclus, à
//      l'heure de Paris), puis passer actif à true.
// À retirer d'une version App Store : Apple a ses propres règles sur les dons.
const SOUTIEN = { actif: false, montant: '3 €', lien: '', fin: '' };
const LIEN_SOUTIEN = /^https:\/\/(?:www\.)?(?:memorable\.me|leetchi\.com)\/./;
const jourParis = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
const soutienFini = fin => !/^\d{4}-\d\d-\d\d$/.test(fin) || jourParis() > fin;
function soutienHTML(){
  const { actif, montant, lien, fin } = SOUTIEN;
  if (!actif || !LIEN_SOUTIEN.test(lien) || soutienFini(fin)) return '';
  const jour = new Date(fin + 'T12:00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' }).replace(/^1 /, '1er ');
  return `<aside class="soutien" data-fin="${escAttr(fin)}"><span class="soutien-emo" aria-hidden="true">🧡</span><p><b>L'appli te plaît ?</b> Avec ${escHtml(montant)}, tu l'aides à grandir. Jusqu'au ${jour}.</p><a href="${escAttr(lien)}" target="_blank" rel="noopener">Soutenir</a></aside>`;
}

// Ce que voit le public : pas de plat « À remplacer », pas d'avis tiède.
const AVIS_PUBLICS = ['❤️ Coup de coeur', '✅ Testé et approuvé'];
const estPublique = r => r.avis !== '🤢 A remplacer';

// Adresse d'une recette. Le début de l'identifiant la retrouve toujours : les
// liens déjà partagés restent valables quand le titre change.
function cheminRecette(r){
  const mots = sansAccent(r.titre).replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, '-').slice(0, 70).replace(/^-+|-+$/g, '');
  return `/recettes/${mots || 'recette'}-${String(r.id).slice(0, 8)}`;
}

if (typeof module !== 'undefined') module.exports = {
  SB, KEY, SITE, PAL, SAISONS, CAT_ORDER, CAT_PLURAL, AVIS_PUBLICS, estPublique, sansAccent, typeTag, regimeTag,
  saisonTags, origineTag, avisTag, tagPill, recipeEmoji, ownPhoto, escAttr, escHtml, cheminRecette, ingredientsDe, etapesDe, soutienHTML,
};
