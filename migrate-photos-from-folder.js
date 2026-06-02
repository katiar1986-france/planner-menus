#!/usr/bin/env node
/**
 * migrate-photos-from-folder.js
 *
 * Lit photos-recettes/, essaie d'apparier chaque fichier nommé avec
 * une recette Supabase via les mots-clés extraits du slug. Upload sur
 * le bucket recettes-photos et patch photos[] (mode append).
 *
 * Usage :
 *   node migrate-photos-from-folder.js            # DRY RUN par défaut
 *   node migrate-photos-from-folder.js --apply    # vrai upload
 *   node migrate-photos-from-folder.js --threshold=3
 */

'use strict';

const fs = require('fs');
const path = require('path');

const SB = 'https://okrkucmfyycaevezmuzo.supabase.co';
const KEY = process.env.SB_KEY || 'sb_publishable_F6CVp39DGvvXpLDekarKQw_8AtDqDvB';
const BUCKET = 'recettes-photos';
const FOLDER = path.resolve(__dirname, 'photos-recettes');

function normalize(s) {
  return (s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// Mots à ignorer dans le matching (mots de liaison + termes parasites
// que Katia ajoute aux noms de fichiers : "recette", "facile", etc.)
const STOPS = new Set([
  'de','du','des','la','le','les','un','une','et','au','aux','a','d','l',
  'recette','preparation','prep','facile','rapide','maison','avec','sans',
  'pour','mon','ma','version','photo','img',
]);

function extractKeywords(slug) {
  return normalize(slug)
    .split(/\s+/)
    .filter(w => w.length >= 3 && !STOPS.has(w) && !/^\d+$/.test(w));
}

// Synonymes connus → on aligne les mots de fichier avec ceux des titres
// (typos courants, anglicismes, variantes orthographiques).
const SYNONYMS = {
  'bouddha':  ['buddha'],
  'buddha':   ['bouddha'],
  'bouddah':  ['bouddha', 'buddha'],   // typo
  'gauffres': ['gaufres'],
  'gaufres':  ['gauffres'],
  'carpacio': ['carpaccio'],
  'carpaccio':['carpacio'],
  'burata':   ['burrata'],
  'burrata':  ['burata'],
  'taboule':  ['taboulé'],
};

function expandKeywords(words) {
  const out = new Set(words);
  for (const w of words) {
    const syns = SYNONYMS[w];
    if (syns) for (const s of syns) out.add(s);
  }
  return [...out];
}

// Score composite : matched + coverage.
//   matched   = nombre de mots du fichier présents dans le titre
//   coverage  = matched / fileKws.length  (∈ [0,1])
// → favorise les fichiers dont TOUS les mots-clés sont dans le titre.
function scoreMatch(fileKws, titleWords) {
  if (!fileKws.length) return { score: 0, matched: 0, coverage: 0 };
  const expanded = expandKeywords(fileKws);
  let matched = 0;
  // Compte distinct : ne double-pas si un mot a 2 synonymes dans le titre.
  const seen = new Set();
  for (const kw of fileKws) {
    const exp = SYNONYMS[kw] ? [kw, ...SYNONYMS[kw]] : [kw];
    if (exp.some(e => titleWords.has(e))) {
      seen.add(kw);
    }
  }
  matched = seen.size;
  const coverage = matched / fileKws.length;
  // Score composite : matched + bonus coverage. Une couverture 100%
  // (tous les mots du file dans le titre) ajoute +1.
  return { score: matched + coverage, matched, coverage };
}

async function fetchAllRecettes(key) {
  const res = await fetch(`${SB}/rest/v1/recettes?select=id,titre,photo_url,photos&limit=1000`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`Supabase fetch ${res.status}: ${await res.text()}`);
  return res.json();
}

async function uploadToStorage(key, storagePath, buffer, contentType) {
  const res = await fetch(`${SB}/storage/v1/object/${BUCKET}/${storagePath}`, {
    method: 'POST',
    headers: {
      apikey: key, Authorization: `Bearer ${key}`,
      'Content-Type': contentType,
      'x-upsert': 'true',
      'Cache-Control': '3600',
    },
    body: buffer,
  });
  if (!res.ok) throw new Error(`Storage ${res.status}: ${await res.text()}`);
  return `${SB}/storage/v1/object/public/${BUCKET}/${storagePath}`;
}

async function updateRecettePhotos(key, id, photos) {
  const res = await fetch(`${SB}/rest/v1/recettes?id=eq.${id}`, {
    method: 'PATCH',
    headers: {
      apikey: key, Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ photos, photo_url: photos[0] || null }),
  });
  if (!res.ok) throw new Error(`Patch ${res.status}: ${await res.text()}`);
}

async function getContentLength(url) {
  try {
    const r = await fetch(url, { method: 'HEAD' });
    return parseInt(r.headers.get('content-length') || '0', 10);
  } catch { return 0; }
}

// Vérifie si une photo de taille `srcSize` est déjà présente dans
// recipe.photos (matching par content-length). Évite de re-uploader
// le même fichier source quand le script tourne 2 fois.
async function alreadyUploaded(recipe, srcSize) {
  const urls = recipe.photos || [];
  for (const url of urls) {
    if (await getContentLength(url) === srcSize) return true;
  }
  return false;
}

function contentTypeFromExt(ext) {
  const map = {
    jpg:'image/jpeg', jpeg:'image/jpeg',
    png:'image/png', webp:'image/webp',
    gif:'image/gif', heic:'image/heic', heif:'image/heif',
  };
  return map[ext.toLowerCase()] || 'application/octet-stream';
}

// Whitelist : fichiers approuvés manuellement après dry-run.
// Le script ne touche QUE les fichiers qui matchent un de ces patterns.
const WHITELIST = [
  /^carpacio-boeuf-/i,
  /^gau(ff?)res-epinards/i,
  /^gratin-ravioles/i,
  /^melon-/i,                   // Melon à l'italienne (toutes les photos melon-*)
  /^Tomates-burrata\.jpg$/i,
  /^tomates-bur/i,              // burrata + variantes (tomates-burr, tomates-burata)
  /^gateau-mi-cuit-chocolat/i,
  /^bouddha-bowl/i,
  /^bouddah-bowl/i,
  /^taboul/i,
  /^tian[0-9]/i,                // Tian de légumes provençal
  /^salade-vietnamienne-facon-bo-bun/i,  // Bo Bun
  /^quiche-chevre-tomate/i,     // Clafouti de tomate cerise au chèvre et basilic
  /^salade-haricots/i,          // Salade liègeoise
  /^salade-sauce-pesto/i,       // Pâtes aux légumes grillés, sauce pesto
];

// Overrides : pour ces fichiers, on FORCE le titre cible (regex sur le
// titre Supabase) au lieu de laisser le matching choisir. Utile quand
// le matching automatique loupe un synonyme (bouddha↔buddha).
const OVERRIDES = [
  { filePat: /^bouddha-bowl|^bouddah-bowl/i,    titlePat: /^Buddha Bowl$/i },
  { filePat: /^taboul/i,                          titlePat: /taboulé/i },
  { filePat: /^melon-a-l-italienne/i,             titlePat: /^Melon à l['']italienne/i },
  { filePat: /^gateau-mi-cuit-chocolat/i,         titlePat: /Gâteau au chocolat de maîtresse Sabine/i },
  // Toutes les photos "gaufres-epinards-*" pointent vers la SEULE recette
  // qui s'appelle "Gaufres épinards…" — pas vers "Ravioles au saumon".
  { filePat: /^gau(ff?)res-epinards/i,            titlePat: /^Gaufres épinards/i },
  // Toutes les photos melon-* vers Melon à l'italienne.
  { filePat: /^melon-/i,                          titlePat: /^Melon à l['']italienne/i },
  // Tomates-burr* → la salade burrata (et pas un autre titre random
  // contenant le mot "tomates").
  { filePat: /^tomates-bur/i,                     titlePat: /^Salade de tomates - burrata/i },
  // Tian → Tian de légumes provençal (et pas la "Tarte comme un tian")
  { filePat: /^tian[0-9]/i,                       titlePat: /^Tian de légumes/i },
  // Salade vietnamienne bo bun → Bo Bun
  { filePat: /^salade-vietnamienne-facon-bo-bun/i, titlePat: /^Bo Bun$/i },
  // Quiche chèvre tomate → Clafouti tomate cerise (décision Katia, pas
  // de recette "Quiche chèvre tomate" en DB).
  { filePat: /^quiche-chevre-tomate/i,            titlePat: /^Clafouti de tomate cerise au chèvre/i },
  // Salade haricots → Salade liègeoise (haricots verts + pdt + lardons)
  { filePat: /^salade-haricots/i,                 titlePat: /^Salade liègeoise/i },
  // Salade sauce pesto → Pâtes aux légumes grillés, sauce pesto
  { filePat: /^salade-sauce-pesto/i,              titlePat: /^Pâtes aux légumes grillés, sauce pesto/i },
];

function findOverride(filename, recettes) {
  for (const o of OVERRIDES) {
    if (o.filePat.test(filename)) {
      const r = recettes.find(rr => o.titlePat.test(rr.titre));
      if (r) return r;
    }
  }
  return null;
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const thresholdArg = args.find(a => a.startsWith('--threshold='));
  const threshold = thresholdArg ? parseFloat(thresholdArg.split('=')[1]) : 2;

  console.log(`\n📸  ${apply ? 'UPLOAD' : 'DRY RUN'} — Photos folder → Supabase`);
  console.log(`    seuil de score = ${threshold}\n`);

  const recettes = await fetchAllRecettes(KEY);
  console.log(`📥  ${recettes.length} recettes Supabase\n`);

  // Pré-calcule les mots de chaque titre
  const recettesPrep = recettes.map(r => ({
    r,
    titleWords: new Set(normalize(r.titre).split(/\s+/).filter(w => w.length >= 3)),
  }));

  if (!fs.existsSync(FOLDER)) {
    console.error(`❌  Dossier introuvable : ${FOLDER}`);
    process.exit(1);
  }

  const files = fs.readdirSync(FOLDER)
    .filter(n => !n.startsWith('.') && /\.(jpg|jpeg|png|webp|heic|heif|gif)$/i.test(n));
  // Seules les photos NOMMÉES (pas les timestamps "2020-XX-XX HH.MM.SS.jpg")
  const namedFiles = files.filter(n => !/^20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]/.test(n));
  const tsFiles = files.length - namedFiles.length;

  console.log(`📂  ${files.length} fichiers (${namedFiles.length} nommés · ${tsFiles} timestamp à reconnaître plus tard)\n`);

  // ── MATCHING ──────────────────────────────────────────────────────────
  const whitelistedFiles = namedFiles.filter(n => WHITELIST.some(p => p.test(n)));
  const skippedFiles     = namedFiles.filter(n => !WHITELIST.some(p => p.test(n)));

  const decisions = [];
  for (const filename of whitelistedFiles) {
    const slug = filename.replace(/\.[^.]+$/, '');
    const kws = extractKeywords(slug);
    // Si OVERRIDES match → on force, sinon score auto.
    const overridden = findOverride(filename, recettes);
    let best = overridden;
    let bestInfo = overridden
      ? { score: 99, matched: 99, coverage: 1.0 }
      : { score: 0,  matched: 0,  coverage: 0   };
    if (!best) {
      for (const { r, titleWords } of recettesPrep) {
        const info = scoreMatch(kws, titleWords);
        if (info.score > bestInfo.score) { bestInfo = info; best = r; }
      }
    }
    decisions.push({ filename, slug, kws, best, ...bestInfo, overridden: !!overridden });
  }

  // Acceptation : si dans la whitelist + on a un match (override OU score auto > 0).
  const passing = decisions.filter(d => d.best);
  const skip    = decisions.filter(d => !d.best);

  console.log(`✅  ${passing.length} dans la whitelist + match trouvé`);
  console.log(`⏭️   ${skippedFiles.length} hors whitelist (skip)\n`);

  console.log('─── À UPLOADER ──────────────────────────────────────');
  for (const d of passing) {
    const tag = d.overridden ? '🎯' : `[m=${d.matched}]`;
    console.log(`  ${tag} ${d.filename}`);
    console.log(`         → ${d.best.titre}`);
  }

  if (skippedFiles.length) {
    console.log('\n─── HORS WHITELIST (non traités cette passe) ─────────');
    for (const f of skippedFiles) console.log(`  ⏭️  ${f}`);
  }

  if (!apply) {
    console.log('\n🧪  DRY RUN — relance avec --apply pour exécuter les uploads.\n');
    return;
  }

  // ── APPLY ─────────────────────────────────────────────────────────────
  console.log('\n📤  Upload des matches…\n');
  const recCache = new Map(recettes.map(r => [r.id, r]));
  let okCount = 0, failCount = 0, skipDup = 0;

  for (const d of passing) {
    const absPath = path.join(FOLDER, d.filename);
    try {
      const buf = fs.readFileSync(absPath);
      const cached = recCache.get(d.best.id);
      // Si une photo de même taille existe déjà sur cette recette → skip.
      if (await alreadyUploaded(cached, buf.length)) {
        console.log(`  ⏭️   ${d.filename} → ${d.best.titre} (déjà présent, skip)`);
        skipDup++;
        continue;
      }
      let ext = path.extname(d.filename).slice(1).toLowerCase();
      if (ext === 'jpeg') ext = 'jpg';
      const uniq = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const storagePath = `${d.best.id}/${uniq}.${ext}`;
      const url = await uploadToStorage(KEY, storagePath, buf, contentTypeFromExt(ext));

      const currentPhotos = Array.isArray(cached.photos) ? cached.photos.filter(Boolean) : [];
      const newPhotos = [...currentPhotos, url];
      await updateRecettePhotos(KEY, d.best.id, newPhotos);
      cached.photos = newPhotos;

      console.log(`  ✅  ${d.filename} → ${d.best.titre}  (total ${newPhotos.length})`);
      okCount++;
    } catch (e) {
      console.log(`  ❌  ${d.filename} → ${e.message}`);
      failCount++;
    }
  }

  console.log(`\n✨  Terminé : ${okCount} nouveaux, ${skipDup} déjà présents, ${failCount} échecs`);
  console.log(`    ${skippedFiles.length} fichiers hors whitelist\n`);
}

main().catch(e => { console.error('\n💥', e.message); process.exit(1); });
