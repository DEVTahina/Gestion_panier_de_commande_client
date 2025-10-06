// boulangerie-backend/categoryRoutes.js
const express = require('express');
const db = require('./db'); // Importe la connexion à la base de données
//const { authenticateToken, authorizeAdmin } = require('./auth'); 
const router = express.Router();

router.get('/',(req, res) => {
  const sql = 'SELECT * FROM categorie';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des catégories:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des catégories.' });
    }
    res.json(results);
  });
});

// Compte le nombre de categorie dans le produit
router.get('/public-counts', (req, res) => {
  const sql = "SELECT c.nom_cat AS nom , COUNT(p.id) AS count FROM categorie c LEFT JOIN produits p ON c.id = p.id_cat GROUP BY c.id, c.nom_cat HAVING COUNT(p.id) > 0";
  db.query(sql, (err, data)=>{
    if(err){
         console.error('Erreur lors de la récupération des catégories:', err);
        return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des catégories.' });
    } 
    res.json(data);
  })
});


router.get('/popular',(req, res) => {
  const sql ="SELECT p.id, p.nom, p.description, p.prix, p.imageURL, SUM(lc.quantite) AS total_sold_quantity FROM produits p JOIN lignes_de_commande lc ON p.id = lc.produit_id GROUP BY p.id, p.nom, p.description, p.prix, p.imageURL ORDER BY total_sold_quantity DESC LIMIT 5"; 
  db.query(sql, (err, data)=>{
    if(err){
         console.error('Erreur lors de la récupération top product :', err);
        return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des top product.' });
    } 
    res.json(data);
  })
});

module.exports = router;