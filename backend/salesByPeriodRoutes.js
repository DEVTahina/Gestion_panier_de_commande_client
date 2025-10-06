const express = require('express');
const db = require('./db'); // Assurez-vous que le chemin vers votre fichier de connexion à la base de données est correct
const { authenticateToken, authorizeAdmin } = require('./auth'); // Assurez-vous que le chemin vers votre fichier d'authentification est correct

const router = express.Router();

router.get('/', authenticateToken, authorizeAdmin, (req, res) => {
  const sql = `
    SELECT
        YEAR(c.date_commande) AS year,
        MONTH(c.date_commande) AS month,
        SUM(lc.quantite * lc.prix_unitaire) AS total_sales
    FROM
        commandes c
    JOIN
        lignes_de_commande lc ON c.id = lc.commande_id
    GROUP BY
        YEAR(c.date_commande), MONTH(c.date_commande)
    ORDER BY
        year DESC, month DESC;
  `;

  db.query(sql, (err, results) => {
    if (err) {
      // En cas d'erreur lors de l'exécution de la requête SQL
      console.error('Erreur lors de la récupération des ventes par période:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des données de ventes.' });
    }
    // Envoie les résultats sous forme de JSON
    res.json(results);
  });
});

module.exports = router;
