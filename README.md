# 🍳 OnMangeQuoiMaman?

Planificateur de menus hebdomadaires familial — PWA installable (iOS / Android).

**Prod** : https://planner-menus.vercel.app (deploy auto sur push `main`, ~30 s)

## Architecture

```
index.html      Structure des 5 écrans + éléments partagés (sheet, overlay, nav)
styles.css      Tout le style (design system + composants)
grand-ecran.css Mise en page tablette et ordinateur, à partir de 760 px
donnees.js      Tables et rendus partagés par l'appli et les pages publiques
banniere.js     Bannière d'accueil : à quoi sert l'appli (textes dans index.html)
repas.js        Ma semaine : les plats de chaque repas, pour l'agenda et le frigo
frigo.css       Page A4 du menu à imprimer (chargée pour l'impression seulement)
qrcode.js       QR code (qrcode-generator 2.0.4, licence MIT, copie telle quelle)
visiteurs.js    Partage d'une recette, proposition d'installer l'appli
sw.js           Copie locale de l'appli : ouverture sans réseau, installation
site/, api/     Pages publiques rendues par le serveur (voir plus bas)
motion.js       Mouvement et retours : animations, messages (toast), dialogues (ask), attente
acces.js        Version publique / admin : session, écritures, données locales
ustensiles.js   Liens affiliés vers les ustensiles (désactivés par défaut)
app.js          Toute la logique (Supabase, rendu, parseur, suggestions)
manifest.json   PWA (icônes, theme_color, standalone)
vercel.json     Headers de sécurité (CSP, nosniff, frame-deny…)
```

Pas de framework, pas de build : HTML/CSS/JS vanilla servis statiques, plus une
fonction serveur pour les pages publiques.
Le rendu des écrans est fait en JS par templates literals injectés dans
des conteneurs (`#semaines-content`, `#planning-content`, …).

### Écrans (bottom nav)

📅 Semaine · 📋 Planning (Année / Suggestions / Stats) · ➕ FAB création · 🛒 Courses · 📖 Recettes

### Pages publiques (Google, liens partagés)

`/recettes`, `/recettes/<titre>-<id>`, `/menus`, `/menus/semaine-<n>`,
`/agenda.ics`, `/sitemap.xml` et `/robots.txt` sont rendus par `site/pages.js` à partir de la
base (cache d'une heure). `vercel.json` y envoie ces adresses via `api/site.js`,
seul fichier lié à Vercel.

- Référencement EN PAUSE : l'en-tête `X-Robots-Tag: noindex` de `vercel.json` masque tout le
  site aux moteurs. À retirer le jour où l'adresse définitive est en place.
- L'adresse du site est `SITE` dans `donnees.js` (plus `og:image` dans
  `index.html`). Le jour d'un nom de domaine : la changer et rediriger l'ancienne
- L'identifiant en fin d'adresse retrouve la recette : un titre peut changer
  sans casser les liens déjà partagés
- Une recette sans étapes ni ingrédients suffisants est en `noindex`, hors sitemap
- Les données structurées ne contiennent que ce qui est en base : ne jamais
  inventer une durée, un nombre de portions ou une note
- `sw.js` : un nouveau fichier de l'appli doit être ajouté à sa liste
- Une donnée partagée va dans `donnees.js`, avec son nom dans `module.exports`

## Données — Supabase

- Table `public.recettes` (~240 lignes) :
  `id uuid, titre, type_plat text[], regime, saison text[], semaines text[],
  avis, cuisine, notes, ingredients, recette_ecrite, photo_url (legacy),
  photos text[], created_at, updated_at`
- Storage : bucket public `recettes-photos` (une photo = `{recetteId}/{uniq}.{ext}`)
- Affichage : toujours via `photoAttrs(url, largeur)`, qui passe par Vercel Image
  Optimization (largeurs autorisées dans `vercel.json`), jamais l'original.
  En local, les originaux sont servis tels quels. `warmPhotos()` demande les
  vignettes en arrière-plan, semaines proches d'abord
- Recettes gardées dans `localStorage` : affichage immédiat, puis mise à jour.
  Toute écriture en base incrémente `writes`
- La clé `sb_publishable_…` dans `donnees.js` est la clé **anon publique** Supabase
  (conçue pour être exposée côté client).

### Ma semaine : agenda et menu du frigo

Un menu n'a pas de jours. `repas.js` propose une répartition (un plat par soir,
« Midi des enfants » le mercredi midi, « Grande tablée » le dimanche midi), que
l'utilisateur change : il touche un jour, puis « Midi » ou « Soir » sur chaque
recette, trois plats au plus par repas. Un plat n'est placé qu'une fois. Son
choix reste sur son appareil (`repas-<date du lundi>` en `localStorage`).

- Agenda : `/agenda.ics`, rendu par `site/agenda.js` à partir de l'adresse seule,
  car un iPhone refuse un calendrier fabriqué dans la page. Le titre d'une
  recette ajoutée par l'utilisateur passe dans cette adresse, sans être gardé
- Frigo : `#frigo` + `frigo.css`. Le QR code mène à `SITE/menus/semaine-<n>` : au
  changement d'adresse, garder une redirection, des feuilles sont déjà imprimées
- Soutien : `SOUTIEN` dans `donnees.js`, désactivé. Conditions d'activation dans
  le commentaire

### Version publique et version admin

Une seule appli, une seule adresse. Tout se décide dans `acces.js` :

- **Public** (par défaut) : recettes de la base en lecture seule, sans stats, sans
  les plats « À remplacer » ni les avis tièdes. Les recettes et changements de
  semaine de l'utilisateur restent sur son téléphone (IndexedDB
  `planner-menus-perso`). `PERSO_ACTIF = false` retire cette possibilité.
- **Admin** : appui long sur le logo, puis e-mail et mot de passe (Supabase
  Auth). Les modifications partent en base et valent pour tout le monde.

Toute écriture passe par `ecrireRecette()` ou `setSemaines()`, qui choisissent
entre la base et le téléphone. Un élément réservé porte la classe `si-admin` ou
`si-ajout`.

La protection est dans la base, pas dans l'écran : `supabase/securite.sql`
n'autorise l'écriture (recettes et photos) qu'aux comptes de `prive.admins`.
À exécuter une fois dans Supabase, avec l'e-mail du compte admin.
Les scripts utilitaires qui écrivent en base ont besoin d'un jeton admin.

## Conventions

- **Saisons** : 13 semaines pile chacune — Hiver 1-13, Printemps 14-26,
  Été 27-39, Automne 40-52 (`saison(w)` dans app.js)
- **Ustensiles** : la fiche peut proposer les ustensiles cités dans les étapes,
  en liens affiliés Amazon. Tout est dans `ustensiles.js`, désactivé
  (`USTENSILES_ACTIF = false`) ; la marche à suivre pour activer est en tête
  du fichier. La mention « Publicité · liens affiliés » reste visible
- **Calendrier des menus** : 52 menus calés sur les fêtes (`menuWeek(d)`).
  Menu 52 = semaine du 25 décembre, menu 1 = semaine du 1er janvier, tous
  les ans. Le numéro peut donc avoir une semaine d'avance sur le calendrier
  officiel (toute l'année 2027) : les dates sont affichées à côté. S'il y a
  une semaine de trop avant Noël (2028, 2034), le menu 52 sert deux fois : il
  contient donc plus de plats que les autres
- **Coches** (plats faits, courses) : dans `localStorage`, rangées par date du
  lundi (`weekKey(w)`), donc remises à zéro d'une année sur l'autre
- **Liste de courses** : on choisit les plats de la semaine à y mettre
  (`loadPicked(w)`, en `localStorage`, rien au départ). La vue « Par
  ingrédients » et le texte partagé sont rangés par rayon, dans l'ordre de la
  table `RAYONS` de app.js. Le picto et le rayon de chaque ingrédient viennent
  de la table `INGREDIENTS` ; un ingrédient inconnu va dans « Autres »
- **Ingrédients** : un par ligne, « quantité unité de nom (précision) », par
  exemple `200 g de jambon blanc (en dés)`. Les parenthèses ne comptent pas
  dans le regroupement. Poids en g ou kg, volumes en cl ou l. Un doublon dans
  la liste de courses se règle dans la table `SYNONYMES` de app.js
- **Labels de semaines en DB** : format historique avec emoji
  (`"☀️ Semaine 22"`). `weekLabel(w)` retourne la version propre pour
  l'affichage ; `WL[w]` reste la valeur à écrire en DB.
- **Type, régime, saison, avis, origine** : une donnée = un emoji, un
  libellé et une couleur, les mêmes sur tous les écrans. Tout se décide
  dans le bloc « DONNÉES DE SENS » de `donnees.js` (`TYPES`, `REGIMES`,
  `SAISONS`, `AVIS`, `ORIGINES`). L'origine est la colonne `cuisine` en base ;
  ses écritures historiques (« Tradition », « USA ») sont reconnues sans
  toucher aux données. Ne jamais écrire un emoji ou une couleur de donnée
  dans un écran : passer par `tagPill()` (pastille), `tagDot()` (rond) ou
  `tagVars()` (chip : pastel au repos, aplat vif une fois choisi)
- **Orange chrome système** : `#f07b01` (orange du logo — theme-color +
  header), distinct de l'orange action `#FF6B2E`
- **Icônes** : SVG line-art inline (table `ICONS` + helper `icon()`) pour
  les actions et la navigation ; emojis pour les données
- **Règles du planning** (cachées, appliquées par `renderSuggestions`) :
  min 5 recettes/sem, 1 quiche/tarte, 1 soupe/salade, 1 dimanche, 1 végé,
  pas de « À remplacer », pas de répétition à ±3 semaines, bonne saison
- **Mouvement** : les courbes dans `:root` (`--spring` pour ce que le doigt
  déplace, `--glide` pour les pastilles d'onglets, `--ease-out` pour ce qui apparaît, `--ease-drawer` pour la sheet).
  Passer par les helpers de `motion.js`, qui respectent « réduire les
  animations ». Jamais d'animation pendant la frappe
- **Retours utilisateur** : `toast()` et `ask()`, jamais `alert()`,
  `confirm()` ou `prompt()`. Proposer « Annuler » quand l'action est réversible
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

### Prochaines fonctionnalités
- [ ] Mode multi-foyers (partage de planif avec son conjoint·e)
- [ ] Vue mensuelle calendrier
- [ ] Import de recette depuis une URL de site de cuisine
- [ ] Modification des portions par nombre de convives
      (défaut : 4 personnes — recalcul des quantités d'ingrédients)

### Plus tard (nécessitent Supabase Auth + mode admin)
- [ ] Blog avec articles
- [ ] Commentaires sur les recettes (⇒ modération = backoffice admin)
- [ ] Valeurs nutritionnelles par portion
- [ ] Partage sur les réseaux sociaux (Open Graph + boutons)

### Prérequis technique transverse
- [ ] Comptes utilisateurs (Supabase Auth) : indispensable avant
      commentaires et multi-foyers. Le mode admin, lui, existe déjà.
