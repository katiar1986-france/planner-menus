// ══════════════════════════════════════════════════════════════════════════
// USTENSILES : liens affiliés Amazon dans la fiche recette
//
// La fiche propose les ustensiles cités dans les étapes de la recette, deux au
// plus. Rien ne s'affiche tant que USTENSILES_ACTIF est à false, ni pour un
// ustensile sans lien.
//
// Pour activer :
//   1. L'hébergement doit autoriser l'usage commercial (l'offre gratuite de
//      Vercel l'interdit).
//   2. Pour chaque ustensile, choisir un produit sur amazon.fr et coller ici
//      le lien donné par la barre SiteStripe d'Amazon Partenaires (il contient
//      l'identifiant partenaire). Pas de raccourcisseur d'un autre site :
//      Amazon les interdit.
//   3. Passer USTENSILES_ACTIF à true.
// Ne jamais écrire de prix à la main : Amazon l'interdit aussi.
// ══════════════════════════════════════════════════════════════════════════
const USTENSILES_ACTIF = false;
const USTENSILES_MAX = 2;
const USTENSILES_TITRE = 'Les alliés de cette recette';

// Ordre = priorité quand une recette en cite plusieurs : du plus rentable et du
// moins courant dans une cuisine au plus banal. mots : comparés au texte des
// étapes sans accents, en mots entiers (« râpé » devient « rape » : d'où l'article).
// produit : nom du modèle choisi (facultatif).
// photo : fichier du dépôt, carré, par exemple 'ustensiles/cocotte.webp'. Jamais
// une photo copiée d'Amazon : son contrat interdit de les enregistrer. Sans
// photo, l'emoji la remplace.
const USTENSILES = [
  { emoji: '🫕', nom: 'Cocotte',         mots: 'cocottes?(?![ -]minute)', produit: '', photo: '', lien: '' },
  { emoji: '🌀', nom: 'Mixeur plongeant', mots: 'mixeurs?|mixez|mixer',    produit: '', photo: '', lien: '' },
  { emoji: '🍳', nom: 'Poêle',           mots: 'poeles?(?! a griller)',   produit: '', photo: '', lien: '' },
  { emoji: '🥘', nom: 'Plat à gratin',   mots: 'plats? (?:a gratin|a four|allant au four)', produit: '', photo: '', lien: '' },
  { emoji: '🔪', nom: 'Râpe',            mots: '(?:une|la|votre) rape|rapez|raper',  produit: '', photo: '', lien: '' },
  { emoji: '🥄', nom: 'Fouet',           mots: 'fouets?|fouettez|fouetter', produit: '', photo: '', lien: '' },
].map(u => ({ ...u, re: new RegExp(`(?:^|[^a-z0-9])(?:${u.mots})(?![a-z0-9])`) }));

// Seuls les liens d'Amazon passent : une faute de frappe n'envoie nulle part ailleurs.
const lienAmazon = url => /^https:\/\/(?:(?:www\.)?amazon\.fr|amzn\.to|amzn\.eu)\//.test(url || '');

function ustensilesDe(r){
  const texte = sansAccent(r && r.recette_ecrite);
  return texte ? USTENSILES.filter(u => u.re.test(texte)) : [];
}

function ustensilesHTML(r){
  // Pas de lien commercial dans les recettes que l'utilisateur a écrites.
  if (!USTENSILES_ACTIF || estPerso(r)) return '';
  const liste = ustensilesDe(r).filter(u => lienAmazon(u.lien)).slice(0, USTENSILES_MAX);
  if (!liste.length) return '';
  return `<div class="sheet-section">
      <div class="ust-head"><div class="sheet-section-label">${USTENSILES_TITRE}</div><span class="ust-pub">Publicité · liens affiliés</span></div>
      <div class="ust-list">${liste.map(u => `
        <a class="ust-item" href="${escAttr(u.lien)}" target="_blank" rel="sponsored noopener">
          <span class="ust-photo" aria-hidden="true">${u.photo ? `<img src="${escAttr(u.photo)}" alt="" width="64" height="64" loading="lazy">` : u.emoji}</span>
          <span class="ust-text"><b>${escHtml(u.nom)}</b>${u.produit ? `<small>${escHtml(u.produit)}</small>` : ''}</span>
          <span class="ust-go">Voir sur Amazon${icon('arrowRight',{size:14,stroke:2.2})}</span>
        </a>`).join('')}
      </div>
      <p class="ust-note">En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.${liste.some(u => u.photo) ? ' Photos d\'illustration.' : ''}</p>
    </div>`;
}
