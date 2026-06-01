#!/usr/bin/env node
/**
 * dedupe-photos.js
 *
 * Pour chaque recette en DB, récupère photos[] et dédoublonne via
 * la content-length de chaque URL (les uploads du même fichier source
 * ont exactement la même taille en octets). Pour chaque groupe de
 * taille identique, on garde la PREMIÈRE URL (= la plus ancienne, ce
 * qui préserve l'ordre historique).
 *
 * Usage :
 *   node dedupe-photos.js              # dry-run
 *   node dedupe-photos.js --apply      # vrai patch DB
 */

'use strict';

const SB = 'https://okrkucmfyycaevezmuzo.supabase.co';
const KEY = process.env.SB_KEY || 'sb_publishable_F6CVp39DGvvXpLDekarKQw_8AtDqDvB';

async function fetchAllRecettes(key) {
  const res = await fetch(`${SB}/rest/v1/recettes?select=id,titre,photo_url,photos&limit=1000`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`Supabase fetch ${res.status}`);
  return res.json();
}

async function patchRecette(key, id, photos) {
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
  } catch {
    return 0;
  }
}

async function main() {
  const apply = process.argv.includes('--apply');
  console.log(`\n🧹  ${apply ? 'DEDUP APPLY' : 'DEDUP DRY-RUN'}\n`);
  const recettes = await fetchAllRecettes(KEY);

  let totalRemoved = 0, recettesPatched = 0;

  for (const r of recettes) {
    const urls = (r.photos || []).filter(Boolean);
    if (urls.length < 2) continue;
    // Récupère la content-length de chaque URL (en parallèle).
    const sizes = await Promise.all(urls.map(getContentLength));
    const seen = new Set();
    const kept = [];
    let removedHere = 0;
    for (let i = 0; i < urls.length; i++) {
      const size = sizes[i];
      if (size === 0) {
        // Si HEAD a échoué, on garde par sécurité.
        kept.push(urls[i]);
        continue;
      }
      if (seen.has(size)) { removedHere++; continue; }
      seen.add(size);
      kept.push(urls[i]);
    }
    if (removedHere === 0) continue;
    console.log(`  • ${r.titre}: ${urls.length} → ${kept.length}  (−${removedHere})`);
    totalRemoved += removedHere;
    if (apply) {
      await patchRecette(KEY, r.id, kept);
      recettesPatched++;
    }
  }

  console.log(`\n✨  ${totalRemoved} doublons ${apply ? 'retirés' : 'détectés'} sur ${recettesPatched || '?'} recettes\n`);
  if (!apply) console.log('   Relance avec --apply pour exécuter.\n');
}

main().catch(e => { console.error('\n💥', e.message); process.exit(1); });
