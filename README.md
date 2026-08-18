# 🍳 OnMangeQuoiMaman?

Planificateur de menus hebdomadaires familial — PWA installable (iOS / Android).

**Prod** : https://planner-menus.vercel.app (deploy auto sur push `main`, ~30 s)

## Architecture

```
index.html      Structure des 5 écrans + éléments partagés (sheet, overlay, nav)
styles.css      Tout le style (design system + composants)
app.js          Toute la logique (Supabase, rendu, parseur, suggestions)
manifest.json   PWA (icônes, theme_color, standalone)
vercel.json     Headers de sécurité (CSP, nosniff, frame-deny…)
```

Pas de framework, pas de build : HTML/CSS/JS vanilla servis statiques.
Le rendu des écrans est fait en JS par templates literals injectés dans
des conteneurs (`#semaines-content`, `#planning-content`, …).

### Écrans (bottom nav)

📅 Semaine · 📋 Planning (Année / Suggestions / Stats) · ➕ FAB création · 🛒 Courses · 📖 Recettes

## Données — Supabase

- Table `public.recettes` (~240 lignes) :
  `id uuid, titre, type_plat text[], regime, saison text[], semaines text[],
  avis, cuisine, notes, ingredients, recette_ecrite, photo_url (legacy),
  photos text[], created_at, updated_at`
- Storage : bucket public `recettes-photos` (une photo = `{recetteId}/{uniq}.{ext}`)
- La clé `sb_publishable_…` dans `app.js` est la clé **anon publique** Supabase
  (conçue pour être exposée côté client).

⚠️ **Sécurité — état actuel** : les RLS autorisent l'anon en
SELECT/INSERT/UPDATE/DELETE. Toute personne qui a l'URL peut donc modifier
les données. Acceptable pour un usage familial avec URL non diffusée, mais
**avant d'ouvrir l'app à d'autres foyers ou d'ajouter un espace admin, il
faudra passer sur Supabase Auth** (magic link) et restreindre les RLS.

## Conventions

- **Saisons** : 13 semaines pile chacune — Hiver 1-13, Printemps 14-26,
  Été 27-39, Automne 40-52 (`saison(w)` dans app.js)
- **Labels de semaines en DB** : format historique avec emoji
  (`"☀️ Semaine 22"`). `weekLabel(w)` retourne la version propre pour
  l'affichage ; `WL[w]` reste la valeur à écrire en DB.
- **Palette saisons** : Hiver bleu `#2E7BB8`, Printemps vert `#6FAE3D`,
  Été jaune-orange `#F2BC1A`, Automne terracotta `#C26447` (objet `SM`)
- **Avis** : ❤️ rouge, 👍 Testé bleu, 🤔 Mitigé moutarde, 🤢 À remplacer gris
  (source unique `avisInfo()` dans app.js)
- **Orange chrome système** : `#f07b01` (orange du logo — theme-color +
  header), distinct de l'orange action `#FF6B2E`
- **Icônes** : SVG line-art inline (table `ICONS` + helper `icon()`),
  pas d'emoji système dans l'UI
- **Règles du planning** (cachées, appliquées par `renderSuggestions`) :
  min 5 recettes/sem, 1 quiche/tarte, 1 soupe/salade, 1 dimanche, 1 végé,
  pas de « À remplacer », pas de répétition à ±3 semaines, bonne saison
- **Commits** : un par fonctionnalité, message en français

## Scripts utilitaires (Node ≥ 18)

```
migrate-photos-from-folder.js   photos-recettes/ → Storage (match par slug, dry-run par défaut, --apply)
migrate-content-from-export.js  CSV export Notion → ingredients/recette_ecrite (fuzzy match)
migrate-photos-from-export.js   export Notion → Storage (multi-photos)
dedupe-photos.js                déduplique photos[] par content-length (dry-run, --apply)
```

## Tests

Pas de suite automatisée. Après chaque push, test manuel sur
**iPhone (PWA iOS)** et **Pixel 10 Pro XL (PWA Android)**.
En local : `python3 -m http.server` puis ouvrir `localhost:8000`.

## Roadmap

- [ ] Blog + fonctionnalités d'admin (⇒ nécessitera Supabase Auth)
- [ ] Mode multi-foyers (partage de planif)
- [ ] Vue mensuelle calendrier
- [ ] Liste de courses triée par rayon supermarché
- [ ] Import de recette depuis une URL de site de cuisine
