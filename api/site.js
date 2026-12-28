// Fonction Vercel : branche les adresses publiques (vercel.json) sur site/pages.js.
const { rendre } = require('../site/pages.js');

module.exports = async (req, res) => {
  const { status, headers, body } = await rendre(String(req.query.chemin || ''), req.query);
  res.statusCode = status;
  for (const [nom, valeur] of Object.entries(headers)) res.setHeader(nom, valeur);
  res.end(body);
};
