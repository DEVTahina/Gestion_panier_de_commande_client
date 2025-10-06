// boulangerie-backend/statsRoutes.js
const express = require('express');
const db = require('./db'); // Importe la connexion à la base de données
const { authenticateToken, authorizeAdmin } = require('./auth'); // Importe les middlewares d'authentification et d'autorisation

const router = express.Router();

// ROUTE POUR RÉCUPÉRER LE NOMBRE TOTAL DE PRODUITS VENDUS ET LE REVENU TOTAL
router.get('/summary-sales', authenticateToken, authorizeAdmin, (req, res) => {
  const sql = `
    SELECT
      COUNT(DISTINCT c.id) AS total_orders,
      SUM(c.total) AS total_revenue,
      SUM(lp.quantite) AS total_products_sold
    FROM commandes c
    JOIN lignes_de_commande lp ON c.id = lp.commande_id;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des ventes sommaires:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des ventes sommaires.' });
    }
    // S'assurer que les valeurs ne sont pas nulles si aucune commande n'existe
    const summary = results[0] || { total_orders: 0, total_revenue: 0, total_products_sold: 0 };
    res.json(summary);
  });
});

// ROUTE POUR RÉCUPÉRER LES VENTES PAR PÉRIODE (JOUR, SEMAINE, MOIS, ANNÉE)
// Exemple: /api/stats/sales-by-period?period=monthly
router.get('/sales-by-period', authenticateToken, authorizeAdmin, (req, res) => {
  const { period } = req.query; // 'daily', 'weekly', 'monthly', 'yearly'

  let dateFormat;
  switch (period) {
    case 'daily':
      dateFormat = '%Y-%m-%d';
      break;
    case 'weekly':
      dateFormat = '%Y-%u'; // %u pour numéro de semaine (0-53), %Y pour l'année
      break;
    case 'monthly':
      dateFormat = '%Y-%m';
      break;
    case 'yearly':
      dateFormat = '%Y';
      break;
    default:
      return res.status(400).json({ message: 'Période invalide. Utilisez daily, weekly, monthly ou yearly.' });
  }

  const sql = `
    SELECT
      DATE_FORMAT(date_commande, ?) as period_label,
      SUM(total) as total_sales
    FROM commandes
    GROUP BY period_label
    ORDER BY period_label ASC;
  `;
  db.query(sql, [dateFormat], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des ventes par période:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des ventes par période.' });
    }
    res.json(results);
  });
});

// ROUTE POUR RÉCUPÉRER LE NOMBRE DE COMMANDES PAR STATUT
router.get('/orders-by-status', authenticateToken, authorizeAdmin, (req, res) => {
  const sql = `
    SELECT
      statut,
      COUNT(id) as count
    FROM commandes
    GROUP BY statut;
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des commandes par statut:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des commandes par statut.' });
    }
    res.json(results);
  });
});

// ROUTE POUR RÉCUPÉRER LES PRODUITS LES PLUS VENDUS
// Exemple: /api/stats/top-selling-products?limit=5
router.get('/top-selling-products', authenticateToken, authorizeAdmin, (req, res) => {
  const limit = parseInt(req.query.limit) || 5; // Limite par défaut à 5
  const sql = `
    SELECT
      p.nom AS product_name,
      SUM(lp.quantite) AS total_quantity_sold
    FROM lignes_de_commande lp
    JOIN produits p ON lp.produit_id = p.id
    GROUP BY p.nom
    ORDER BY total_quantity_sold DESC
    LIMIT ?;
  `;
  db.query(sql, [limit], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des produits les plus vendus:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des produits les plus vendus.' });
    }
    res.json(results);
  });
});

// ROUTE POUR RÉCUPÉRER LE NOMBRE DE NOUVEAUX UTILISATEURS PAR PÉRIODE
// Exemple: /api/stats/new-users-by-period?period=monthly
router.get('/new-users-by-period', authenticateToken, authorizeAdmin, (req, res) => {
  const { period } = req.query; // 'daily', 'weekly', 'monthly', 'yearly'

  let dateFormat;
  switch (period) {
    case 'daily':
      dateFormat = '%Y-%m-%d';
      break;
    case 'weekly':
      dateFormat = '%Y-%u';
      break;
    case 'monthly':
      dateFormat = '%Y-%m';
      break;
    case 'yearly':
      dateFormat = '%Y';
      break;
    default:
      return res.status(400).json({ message: 'Période invalide. Utilisez daily, weekly, monthly ou yearly.' });
  }

  const sql = `
    SELECT
      DATE_FORMAT(date_inscription, ?) as period_label,
      COUNT(id) as new_users_count
    FROM utilisateurs
    WHERE role = 'client'
    GROUP BY period_label
    ORDER BY period_label ASC;
  `;
  db.query(sql, [dateFormat], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des nouveaux utilisateurs par période:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des nouveaux utilisateurs par période.' });
    }
    res.json(results);
  });
});

module.exports = router;
