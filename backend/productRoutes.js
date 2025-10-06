// boulangerie-backend/productRoutes.js
const express = require('express');
const db = require('./db'); // Importe la connexion à la base de données
const { authenticateToken, authorizeAdmin } = require('./auth'); // Importe les middlewares d'authentification et d'autorisation

const router = express.Router();



router.get('/', (req, res) => {
  const { search, category, minPrice, maxPrice, sortBy, sortOrder, limit, offset } = req.query;

  let whereClauses = [];
  let queryParams = [];

  if (search) {
    whereClauses.push('(p.nom LIKE ? OR p.description LIKE ?)');
    queryParams.push(`%${search}%`, `%${search}%`);
  }

  if (category && category !== 'Tous') {
    whereClauses.push('c.nom_cat = ?');
    queryParams.push(category);
  }

  if (minPrice && !isNaN(minPrice)) {
    whereClauses.push('p.prix >= ?');
    queryParams.push(parseFloat(minPrice));
  }
  if (maxPrice && !isNaN(maxPrice)) {
    whereClauses.push('p.prix <= ?');
    queryParams.push(parseFloat(maxPrice));
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  let orderBySql = '';
  if (sortBy === 'prix' && (sortOrder === 'asc' || sortOrder === 'desc')) {
    orderBySql = `ORDER BY p.prix ${sortOrder.toUpperCase()}`;
  } else {
    orderBySql = 'ORDER BY p.nom ASC';
  }

  const limitSql = (limit && !isNaN(limit)) ? `LIMIT ${parseInt(limit)}` : '';
  const offsetSql = (offset && !isNaN(offset)) ? `OFFSET ${parseInt(offset)}` : '';

  // MODIFIÉ : Assurez-vous que la jointure est correcte avec 'categories' et 'categorie_id'
  const countSql = `SELECT COUNT(DISTINCT p.id) AS total_count FROM produits p LEFT JOIN categorie c ON p.id_cat = c.id ${whereSql}`;

  db.query(countSql, queryParams, (err, countResults) => {
    if (err) {
      console.error('Erreur lors du comptage des produits:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur lors du comptage des produits.' });
    }

    // CODE MODIFIÉ : GÈRE LE CAS OÙ countResults[0] EST INDÉFINI (aucun résultat, table vide, etc.)
    // Assure que totalCount est toujours un nombre (0 si pas de résultats)
    const totalCount = (countResults && countResults.length > 0 && countResults[0].total_count !== undefined) ? countResults[0].total_count : 0;

    // MODIFIÉ : Assurez-vous que la jointure est correcte avec 'categories' et 'categorie_id'
    const productsSql = `
      SELECT p.*, c.nom_cat AS categorie_nom
      FROM produits p
      LEFT JOIN categorie c ON p.id_cat = c.id
  
      ${whereSql}
      ${orderBySql}
      ${limitSql}
      ${offsetSql}
      
    `;

    db.query(productsSql, queryParams, (err, productsResults) => {
      if (err) {
        console.error('Erreur lors de la récupération des produits:', err);
        return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des produits.' });
      }
      res.json({
        products: productsResults,
        totalCount: totalCount
      });
    });
  });
});




// Récupérer un produit par son ID (Protégé: Admin seulement, ou l'utilisateur lui-même via la route auth/profile)
router.get('/:id', authenticateToken, authorizeAdmin, (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT p.*, c.nom_cat AS categorie_nom FROM produits p LEFT JOIN categorie c ON p.id_cat = c.id WHERE p.id = ? '; 
  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération du produit:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Produit non trouvé.' });
    }
    res.json(results[0]);
  });
});



// Ajouter un nouveau produit (Protégé: Admin seulement)
router.post('/', authenticateToken, authorizeAdmin, (req, res) => {
  const { nom, description, prix, imageURL, stock, id_cat } = req.body; // MODIFIÉ: S'assurer que les noms de colonnes correspondent à la DB
  if (!nom || !prix) {
    return res.status(400).json({ message: 'Le nom et le prix du produit sont requis.' });
  }
  const sql = 'INSERT INTO produits (nom, description, prix, imageURL, stock, id_cat) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(sql, [nom, description, prix, imageURL, stock, id_cat], (err, result) => {
    if (err) {
      console.error('Erreur lors de l\'ajout du produit:', err);
      return res.status(500).json({ message: 'Erreur lors de l\'ajout du produit.' });
    }
    res.status(201).json({ message: 'Produit ajouté avec succès.', productId: result.insertId });
  });
});

// Mettre à jour un produit (Protégé: Admin seulement)
router.put('/:id', authenticateToken, authorizeAdmin, (req, res) => {
  const { id } = req.params;
  const { nom, description, prix, imageURL, stock, id_cat } = req.body; // MODIFIÉ: S'assurer que les noms de colonnes correspondent à la DB
  if (!nom || !prix) {
    return res.status(400).json({ message: 'Le nom et le prix du produit sont requis.' });
  }
  const sql = 'UPDATE produits SET nom = ?, description = ?, prix = ?, imageURL = ?, stock = ?, id_cat = ? WHERE id = ?';
  db.query(sql, [nom, description, prix, imageURL, stock, id_cat, id], (err, result) => {
    if (err) {
      console.error('Erreur lors de la mise à jour du produit:', err);
      return res.status(500).json({ message: 'Erreur lors de la mise à jour du produit.' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Produit non trouvé.' });
    }
    res.json({ message: 'Produit mis à jour avec succès.' });
  });
});

// Supprimer un produit (Protégé: Admin seulement)
router.delete('/:id', authenticateToken, authorizeAdmin, (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM produits WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('Erreur lors de la suppression du produit:', err);
      return res.status(500).json({ message: 'Erreur lors de la suppression du produit.' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Produit non trouvé.' });
    }
    res.json({ message: 'Produit supprimé avec succès.' });
  });
});

module.exports = router;
