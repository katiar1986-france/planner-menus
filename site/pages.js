// ══════════════════════════════════════════════════════════════════════════
// PAGES PUBLIQUES : ce que Google et un lien partagé ouvrent
//
//   /recettes                    toutes les recettes, par type
//   /recettes/<titre>-<id>       une recette
//   /menus                       les 52 semaines, par saison
//   /menus/semaine-<n>           le menu d'une semaine
//   /agenda.ics                  des repas pour l'agenda (agenda.js)
//   /a-propos                    l'histoire du site
//   /robots.txt, /sitemap.xml   pour les moteurs
//
// Rendues sur le serveur, à partir de la base : une recette modifiée dans
// l'appli est à jour ici en une heure au plus, sans rien publier. Rien
// de propre à Vercel dans ce fichier : api/site.js fait le lien.
// ══════════════════════════════════════════════════════════════════════════
const D = require('../donnees.js');
const { agenda } = require('./agenda.js');
const { SITE, escAttr, escHtml, cheminRecette, ingredientsDe, etapesDe, ownPhoto, typeTag, regimeTag, tagPill } = D;

const NOM = 'OnMangeQuoiMaman?';
const HTML = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400' };

// ── Recettes, gardées cinq minutes en mémoire ─────────────────────────────
const COLONNES = 'id,titre,type_plat,regime,saison,semaines,avis,cuisine,ingredients,recette_ecrite,photo_url,photos,created_at,updated_at';
let memoire = null, lueA = 0;
async function lireRecettes(){
  if (memoire && Date.now() - lueA < 5 * 60e3) return memoire;
  const res = await fetch(`${D.SB}/rest/v1/recettes?select=${COLONNES}&limit=1000`, { headers: { apikey: D.KEY, Authorization: `Bearer ${D.KEY}` } });
  if (!res.ok) throw new Error(`DB ${res.status}`);
  memoire = (await res.json()).filter(r => r.titre && D.estPublique(r))
    .sort((a, b) => a.titre.trim().localeCompare(b.titre.trim(), 'fr', { sensitivity: 'base' }));
  lueA = Date.now();
  return memoire;
}

// Une page trop maigre reste lisible, mais n'est pas proposée à Google : des
// pages vides feraient baisser la note de tout le site.
const complete = r => ingredientsDe(r).length >= 3 && String(r.recette_ecrite || '').trim().length >= 120;
const semainesDe = r => (r.semaines || []).map(s => +(String(s).match(/\d+/) || [0])[0]).filter(Boolean);

// Même adresse que dans l'appli (photoSrc) : la photo n'est fabriquée qu'une fois.
const photo = (url, w) => url.startsWith(D.SB) ? `/_vercel/image?url=${encodeURIComponent(url)}&w=${w}&q=75` : url;
const absolu = u => u.startsWith('/') ? SITE + u : u;

function resume(r){
  const t = typeTag(r.type_plat).label, reg = regimeTag(r.regime), saisons = D.saisonTags(r.saison).map(s => s.label.toLowerCase());
  const n = ingredientsDe(r).length, e = etapesDe(r).length;
  const quoi = [t, reg && reg.label.toLowerCase(), saisons.join(', ')].filter(Boolean).join(' · ');
  const combien = n && e ? ` ${n} ingrédient${n > 1 ? 's' : ''}, ${e} étape${e > 1 ? 's' : ''}.` : '';
  return `${r.titre.trim()} : la recette pas à pas (${quoi}).${combien} À glisser dans ton menu de la semaine.`;
}

// Données structurées : ce que Google lit pour afficher photo et recette.
// Uniquement ce qu'on sait : ni durée, ni portions, ni note inventées.
function jsonLd(r){
  const photos = (Array.isArray(r.photos) && r.photos.length ? r.photos : [ownPhoto(r)]).filter(Boolean);
  const origine = D.origineTag(r.cuisine), reg = regimeTag(r.regime);
  const regime = { Végé: 'VegetarianDiet', Vegan: 'VeganDiet' }[r.regime];
  const organisation = { '@type': 'Organization', name: NOM, url: SITE };
  const recette = {
    '@type': 'Recipe',
    name: r.titre.trim(),
    description: resume(r),
    image: photos.slice(0, 3).map(u => absolu(photo(u, 1080))),
    author: organisation,
    datePublished: (r.created_at || '').slice(0, 10) || undefined,
    dateModified: (r.updated_at || '').slice(0, 10) || undefined,
    recipeCategory: typeTag(r.type_plat).label,
    recipeCuisine: origine ? origine.label : undefined,
    suitableForDiet: regime && `https://schema.org/${regime}`,
    keywords: [reg && reg.label, ...D.saisonTags(r.saison).map(s => s.label)].filter(Boolean).join(', '),
    recipeIngredient: ingredientsDe(r).filter(l => !/:$/.test(l)),
    recipeInstructions: etapesDe(r).map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text, url: `${SITE}${cheminRecette(r)}#etape-${i + 1}` })),
  };
  const fil = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Recettes', item: `${SITE}/recettes` },
      { '@type': 'ListItem', position: 2, name: r.titre.trim() },
    ],
  };
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [recette, fil] }).replace(/</g, '\\u003c');
}

// ── Gabarit ───────────────────────────────────────────────────────────────
function page({ titre, description, chemin, image, contenu, donnees, indexer = true }){
  const url = SITE + chemin;
  return `<!DOCTYPE html>
<html lang="fr" class="site">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escHtml(titre)}</title>
<meta name="description" content="${escAttr(description)}">
${indexer ? `<link rel="canonical" href="${escAttr(url)}">
<meta name="robots" content="max-image-preview:large">` : '<meta name="robots" content="noindex">'}
<meta property="og:site_name" content="${NOM}">
<meta property="og:locale" content="fr_FR">
<meta property="og:type" content="article">
<meta property="og:title" content="${escAttr(titre)}">
<meta property="og:description" content="${escAttr(description)}">
<meta property="og:url" content="${escAttr(url)}">
<meta property="og:image" content="${escAttr(absolu(image || '/icon-1024.png'))}">
<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">
<meta name="theme-color" content="#F87C00">
<meta name="apple-mobile-web-app-title" content="OnMangeQuoi?">
<link rel="manifest" href="/manifest.json">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400..900&family=Fraunces:opsz,wght,SOFT,WONK@9..144,500..800,0..100,0..1&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/site/site.css">
${donnees ? `<script type="application/ld+json">${donnees}</script>` : ''}
</head>
<body>
<header class="s-barre"><div class="s-large">
  <a href="/" aria-label="${NOM}, ouvrir l'appli"><img class="app-brand-logo" src="/logo-mark.svg" alt="${NOM}" width="60" height="52"></a>
  <nav><a class="s-lien s-ordi" href="/">Cette semaine</a><a class="s-lien" href="/menus">Menus</a><a class="s-lien" href="/recettes">Recettes</a><a class="brand-add s-tel" href="/"><i class="s-long">Ouvrir l'appli</i><i class="s-court">Appli</i></a></nav>
</div></header>
<main class="s-large">
${contenu}
</main>
<footer class="s-pied"><div class="s-large">
  <p><b>${NOM}</b> prépare tes menus de la semaine et ta liste de courses. Gratuit, sans compte.</p>
  <nav><a href="/">Le menu de cette semaine</a><a href="/menus">Les menus de l'année</a><a href="/recettes">Toutes les recettes</a><a href="/a-propos">Pourquoi ce site</a></nav>
  ${D.soutienHTML()}
</div></footer>
<script src="/motion.js"></script>
<script src="/visiteurs.js"></script>
</body>
</html>`;
}

function carte(r){
  const u = ownPhoto(r), t = typeTag(r.type_plat);
  return `<a class="rcard" href="${cheminRecette(r)}">
    <div class="rcard-img" style="--thumb:${t.soft}">${u ? `<img src="${escAttr(photo(u, 384))}" loading="lazy" decoding="async" alt="" data-ready>` : `<span class="rrow-emo">${D.recipeEmoji(r)}</span>`}</div>
    <div class="rcard-title">${escHtml(r.titre.trim())}</div>
    <div class="rrow-pills">${tagPill(t)}${tagPill(regimeTag(r.regime))}</div>
  </a>`;
}
const grille = (titre, recettes, lien = '') => recettes.length ? `<section class="s-section"><div class="s-titre"><h2>${titre}</h2>${lien}</div><div class="s-grille">${recettes.map(carte).join('')}</div></section>` : '';

const appel = (href = '/', bouton = 'Voir le menu de la semaine') => `<aside class="s-appel">
  <div><h2>Et demain, on mange quoi ?</h2><p>L'appli te propose un menu pour chaque semaine de l'année et range ta liste de courses par rayon.</p></div>
  <a class="s-btn blanc" href="${href}">${bouton}</a>
</aside>`;

// ── Une recette ───────────────────────────────────────────────────────────
function pageRecette(r, toutes){
  const u = ownPhoto(r), t = typeTag(r.type_plat), chemin = cheminRecette(r), titre = r.titre.trim();
  const semaines = semainesDe(r), autres = toutes.filter(x => x !== r);
  const memeSemaine = autres.filter(x => semainesDe(x).includes(semaines[0])).slice(0, 5);
  const saisons = D.saisonTags(r.saison);
  const proches = autres.filter(x => typeTag(x.type_plat) === t && !memeSemaine.includes(x))
    .map(x => ({ x, n: (x.regime === r.regime ? 2 : 0) + (D.saisonTags(x.saison).some(s => saisons.includes(s)) ? 1 : 0) + (ownPhoto(x) ? 1 : 0) }))
    .sort((a, b) => b.n - a.n).slice(0, 5).map(p => p.x);
  const ingredients = ingredientsDe(r), etapes = etapesDe(r);
  const contenu = `
<nav class="s-fil" aria-label="Fil d'Ariane"><a href="/recettes">Recettes</a><span aria-hidden="true">›</span><a href="/recettes#${ancre(t.label)}">${D.CAT_PLURAL[t.label] || t.label}</a></nav>
<article class="s-recette">
  <div class="s-photo" style="background:${t.soft}">${u
    ? `<img src="${escAttr(photo(u, 1080))}" fetchpriority="high" alt="${escAttr(titre)}">`
    : `<span aria-hidden="true">${D.recipeEmoji(r)}</span>`}</div>
  <div class="s-tete">
    <h1>${escHtml(titre)}</h1>
    <div class="sheet-pill-row">${tagPill(t)}${tagPill(regimeTag(r.regime))}${saisons.map(tagPill).join('')}${tagPill(D.origineTag(r.cuisine))}</div>
    <div class="s-actions">
      <a class="s-btn s-tel" href="/#recette=${encodeURIComponent(r.id)}">Ouvrir dans l'appli</a>
      <a class="s-btn s-ordi" href="/">Voir le menu de la semaine</a>
      <button class="s-btn clair" type="button" data-titre="${escAttr(titre)}" onclick="partagerLien(this.dataset.titre, location.pathname)">Partager</button>
    </div>
  </div>
  ${ingredients.length ? `<section class="s-ingredients"><h2>Ingrédients</h2><ul>${ingredients.map(l => /:$/.test(l) ? `<li class="s-groupe">${escHtml(l)}</li>` : `<li>${escHtml(l)}</li>`).join('')}</ul></section>` : ''}
  ${etapes.length ? `<section class="s-etapes"><h2>Préparation</h2><ol>${etapes.map((e, i) => `<li id="etape-${i + 1}">${escHtml(e)}</li>`).join('')}</ol></section>` : ''}
</article>
${appel()}
${grille('Au menu la même semaine', memeSemaine, `<a href="/menus/semaine-${semaines[0]}">Voir la semaine ${semaines[0]}</a>`)}
${grille('Dans le même esprit', proches)}`;
  return page({ titre: `${titre} : la recette | ${NOM}`, description: resume(r), chemin, image: u && photo(u, 1080), contenu, donnees: jsonLd(r), indexer: complete(r) });
}

// ── Les menus de l'année ──────────────────────────────────────────────────
// Menu 1 = semaine du 1er janvier (voir README) : le mois est celui du dimanche,
// à quelques jours près le même tous les ans.
const moisDe = n => new Date(Date.UTC(2027, 0, 7 * n - 4)).toLocaleDateString('fr-FR', { month: 'long', timeZone: 'UTC' });
const SAISON_DE = n => Object.values(D.SAISONS)[Math.floor((n - 1) / 13)];
const menuDe = (n, toutes) => toutes.filter(r => semainesDe(r).includes(n));
const listeLd = (nom, recettes) => JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', name: nom,
  itemListElement: recettes.map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + cheminRecette(r) })) }).replace(/</g, '\\u003c');

function pageSemaine(n, toutes){
  const recettes = menuDe(n, toutes), s = SAISON_DE(n), mois = moisDe(n), nb = recettes.length;
  const voisine = (v, sens) => `<a href="/menus/semaine-${v}">${sens < 0 ? '← ' : ''}Semaine ${v}${sens > 0 ? ' →' : ''}</a>`;
  const titre = `Menu de la semaine ${n}, en ${mois}`;
  return page({
    titre: `${titre} : ${nb} idée${nb > 1 ? 's' : ''} de repas | ${NOM}`,
    description: `Que manger en ${mois} ? ${recettes.slice(0, 4).map(r => r.titre.trim()).join(', ')}. Le menu complet et la liste de courses.`,
    chemin: `/menus/semaine-${n}`, image: (u => u && photo(u, 1080))(ownPhoto(recettes.find(ownPhoto))),
    donnees: listeLd(titre, recettes), indexer: nb >= 3,
    contenu: `
<nav class="s-fil" aria-label="Fil d'Ariane"><a href="/menus">Menus</a><span aria-hidden="true">›</span><a href="/menus#${ancre(s.label)}">${s.label}</a></nav>
<div class="s-intro s-intro-court"><h1>${titre}</h1><div class="sheet-pill-row">${tagPill(s)}</div>
<p>${nb ? `${nb} repas de saison à répartir comme tu veux. La liste de courses est déjà rangée par rayon.` : 'Le menu de cette semaine se prépare.'}</p>
<div class="s-actions"><a class="s-btn" href="/#semaine=${n}">Préparer cette semaine</a><button class="s-btn clair" type="button" data-titre="${titre}" onclick="partagerLien(this.dataset.titre, location.pathname)">Partager</button></div></div>
<div class="s-grille s-grille-menu">${recettes.map(carte).join('')}</div>
<nav class="s-voisines" aria-label="Autres semaines">${voisine(n === 1 ? 52 : n - 1, -1)}${voisine(n === 52 ? 1 : n + 1, 1)}</nav>
${appel(`/#semaine=${n}`, 'Préparer mes courses')}`,
  });
}

function pageMenus(toutes){
  return page({
    titre: `Menus de la semaine : 52 idées pour l'année | ${NOM}`,
    description: 'Un menu de saison pour chaque semaine de l\'année : des idées de repas du soir et du week-end, avec les recettes et la liste de courses.',
    chemin: '/menus',
    contenu: `
<div class="s-intro"><h1>52 semaines, 52 menus</h1><p>Un menu de saison pour chaque semaine de l'année, avec ses recettes.</p></div>
${Object.values(D.SAISONS).map((s, i) => `<section class="s-section" id="${ancre(s.label)}"><h2>${s.emoji} ${s.label}</h2><div class="s-semaines">${
  Array.from({ length: 13 }, (_, k) => i * 13 + k + 1).map(n => ({ n, l: menuDe(n, toutes) })).filter(x => x.l.length).map(({ n, l }) =>
    `<a href="/menus/semaine-${n}" style="background:${s.soft}"><b>Semaine ${n}</b><small>${moisDe(n)}</small><span>${l.map(r => escHtml(r.titre.trim())).join(', ')}</span></a>`).join('')}</div></section>`).join('')}`,
  });
}

// ── Toutes les recettes ───────────────────────────────────────────────────
const ancre = label => D.sansAccent(label).replace(/[^a-z]+/g, '-');
function pageListe(toutes){
  const groupes = D.CAT_ORDER.map(k => ({ k, nom: D.CAT_PLURAL[k] || k, l: toutes.filter(r => typeTag(r.type_plat).label === k) })).filter(g => g.l.length);
  const contenu = `
<div class="s-intro"><h1>${toutes.length} recettes pour toute l'année</h1>
<p>Des plats de tous les jours, classés par type. Dans l'appli, ils sont déjà répartis semaine par semaine, selon la saison.</p></div>
<nav class="s-types" aria-label="Types de plat">${groupes.map(g => `<a href="#${ancre(g.k)}">${tagPill({ ...typeTag(g.l[0].type_plat), label: `${g.nom} ${g.l.length}` })}</a>`).join('')}</nav>
${groupes.map(g => `<section class="s-section" id="${ancre(g.k)}"><h2>${g.nom}</h2><div class="s-grille">${g.l.map(carte).join('')}</div></section>`).join('')}`;
  return page({
    titre: `${toutes.length} recettes faciles à planifier | ${NOM}`,
    description: 'Plats, soupes, quiches, salades : toutes les recettes de saison à glisser dans ton menu de la semaine, avec la liste de courses.',
    chemin: '/recettes', contenu, donnees: listeLd('Recettes', toutes.filter(complete)),
  });
}

// ── L'histoire du site ────────────────────────────────────────────────────
// Texte validé par son autrice : ne rien y ajouter sans elle.
// Portrait (une illustration) : déposer le fichier dans site/ et mettre son adresse ici.
const PORTRAIT = '';
function pageHistoire(toutes){
  const plats = menuDe(1, toutes).slice(0, 5);
  return page({
    titre: `Pourquoi « On mange quoi Maman ? » | ${NOM}`,
    description: 'Tout a commencé par une note sur un téléphone, pour ne plus chercher chaque soir quoi faire à manger. L\'histoire de Katia et de ses 52 menus.',
    chemin: '/a-propos',
    contenu: `
<article class="s-histoire">
  <div class="s-texte">
    <h1>«&nbsp;On mange quoi Maman&nbsp;?&nbsp;»</h1>
    <p>Cette question, je l'entendais tous les soirs en rentrant d'une grosse journée de travail. Et tous les soirs, c'était à moi de trouver la réponse. Un jour, j'en ai eu marre de porter le menu dans ma tête.</p>
    <p>J'ai créé une note sur mon téléphone et je lui ai donné cette phrase pour titre. J'y écrivais mes menus, semaine par semaine, en suivant les saisons. Tout a commencé comme ça.</p>
    <h2>À la base, je n'aime pas cuisiner</h2>
    <p>Mais je suis gourmande, et je ne veux pas prendre dix kilos en ne mangeant que des pâtes&nbsp;! Tu ne trouveras donc pas de grande cuisine ici. Pour entrer dans mes menus, un plat doit être équilibré, bon, facile et rapide à faire.</p>
    <h2>Pourquoi 52 semaines</h2>
    <p>Avec un menu pour chaque semaine de l'année, on ne mange pas la même chose deux fois de suite. C'est varié, pas trop gras, adapté à toute la famille, et nos enfants goûtent de tout. Pour moi, c'est surtout la fin de cette charge mentale.</p>
    <h2>À ton tour</h2>
    <p>Ma note est devenue une appli gratuite. Choisis tes plats de la semaine, change ceux qui ne te disent rien, et la liste de courses suit. Ce soir, quand on te posera la question, tu auras la réponse.</p>
    <div class="s-signature">${PORTRAIT ? `<img src="${PORTRAIT}" alt="Portrait illustré de Katia" width="88" height="88">` : ''}<b>Katia</b></div>
    <div class="s-actions"><a class="s-btn" href="/">Voir le menu de la semaine</a></div>
  </div>
  <div class="s-note" aria-hidden="true">
    <small>Notes</small><b>On mange quoi Maman&nbsp;?</b><i>Semaine 1</i>
    <ul>${plats.map(r => `<li>${escHtml(r.titre.trim())}</li>`).join('')}</ul>
  </div>
</article>`,
  });
}

function pageAbsente(toutes){
  return page({
    titre: `Page introuvable | ${NOM}`, description: 'Cette page n\'existe plus.', chemin: '/recettes', indexer: false,
    contenu: `<div class="s-intro"><h1>Cette page n'est plus au menu</h1><p>Elle a été retirée, ou le lien est incomplet. <a href="/recettes">Voir toutes les recettes</a></p></div>${grille('À la place', toutes.filter(ownPhoto).slice(0, 5))}`,
  });
}

function sitemap(toutes){
  const url = (chemin, date) => `<url><loc>${SITE}${chemin}</loc>${date ? `<lastmod>${date.slice(0, 10)}</lastmod>` : ''}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    [url('/'), url('/menus'), url('/recettes'), url('/a-propos'), ...Array.from({ length: 52 }, (_, i) => i + 1).filter(n => menuDe(n, toutes).length >= 3).map(n => url(`/menus/semaine-${n}`)), ...toutes.filter(complete).map(r => url(cheminRecette(r), r.updated_at || r.created_at))].join('\n')}\n</urlset>`;
}

// ── Aiguillage : chemin → { status, headers, body } ───────────────────────
async function rendre(chemin, query = {}){
  if (chemin === 'robots.txt') return { status: 200, headers: { ...HTML, 'Content-Type': 'text/plain; charset=utf-8' }, body: `User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n` };
  let toutes;
  try { toutes = await lireRecettes(); }
  catch (e) {
    console.error('Recettes illisibles :', e);
    // 503 : Google repassera, sans oublier la page.
    return { status: 503, headers: { ...HTML, 'Cache-Control': 'no-store', 'Retry-After': '600' }, body: page({
      titre: NOM, description: '', chemin: '/recettes', indexer: false,
      contenu: '<div class="s-intro"><h1>Les recettes n\'arrivent pas</h1><p>Réessaie dans quelques minutes.</p></div>' }) };
  }
  if (chemin === 'sitemap.xml') return { status: 200, headers: { ...HTML, 'Content-Type': 'application/xml; charset=utf-8' }, body: sitemap(toutes) };
  if (chemin === 'agenda.ics') {
    const ics = agenda(query, toutes);
    // « inline » : l'iPhone propose tout de suite d'ajouter les repas.
    if (ics) return { status: 200, headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="mes-repas.ics"', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }, body: ics };
  }
  if (chemin === 'recettes') return { status: 200, headers: HTML, body: pageListe(toutes) };
  if (chemin === 'a-propos') return { status: 200, headers: HTML, body: pageHistoire(toutes) };
  if (chemin === 'menus') return { status: 200, headers: HTML, body: pageMenus(toutes) };
  const s = chemin.match(/^menus\/semaine-([1-9]|[1-4]\d|5[0-2])$/);
  if (s) return { status: 200, headers: HTML, body: pageSemaine(+s[1], toutes) };
  const m = chemin.match(/^recettes\/(?:.*-)?([^-/]{8})$/);
  const r = m && toutes.find(x => String(x.id).startsWith(m[1]));
  if (!r) return { status: 404, headers: { ...HTML, 'Cache-Control': 'public, max-age=0, s-maxage=300' }, body: pageAbsente(toutes) };
  if (`/${chemin}` !== cheminRecette(r)) return { status: 301, headers: { Location: cheminRecette(r), 'Cache-Control': 'public, max-age=0, s-maxage=3600' }, body: '' };
  return { status: 200, headers: HTML, body: pageRecette(r, toutes) };
}

module.exports = { rendre };
