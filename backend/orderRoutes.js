// boulangerie-backend/orderRoutes.js
const express = require('express');
const db = require('./db'); // Importe la connexion à la base de données
const { authenticateToken, authorizeAdmin } = require('./auth'); // Importe les middlewares d'authentification et d'autorisation

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  let sql = 'SELECT c.*, u.nom AS utilisateur_nom, u.email AS utilisateur_email FROM commandes c JOIN utilisateurs u ON c.utilisateur_id = u.id';
  const queryParams = [];

  // Si l'utilisateur n'est pas un administrateur, filtre les commandes par son ID
  if (req.user.role !== 'admin') {
    sql += ' WHERE c.utilisateur_id = ?';
    queryParams.push(req.user.id);
  }

  db.query(sql, queryParams, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des commandes:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération des commandes.' });
    }
    res.json(results);
  });
});

router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  let sql = `
    SELECT
      c.id AS commande_id, c.date_commande, c.statut, c.total, c.adresse_livraison, c.methode_paiement,
      u.nom AS utilisateur_nom, u.email AS utilisateur_email,
      lp.quantite, lp.prix_unitaire,
      p.nom AS produit_nom, p.description AS produit_description, p.imageURL AS produit_image_url
    FROM commandes c
    JOIN utilisateurs u ON c.utilisateur_id = u.id
    JOIN lignes_de_commande lp ON c.id = lp.commande_id
    JOIN produits p ON lp.produit_id = p.id
    WHERE c.id = ?`;
  const queryParams = [id];

  // Si l'utilisateur n'est pas un administrateur, assurez-vous qu'il ne peut voir que ses propres commandes
  if (req.user.role !== 'admin') {
    sql += ' AND c.utilisateur_id = ?';
    queryParams.push(req.user.id);
  }

  db.query(sql, queryParams, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération de la commande détaillée:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Commande non trouvée ou accès non autorisé.' });
    }

    // Reconstruire l'objet commande avec les lignes de commande imbriquées
    // Cela regroupe toutes les lignes de commande pour une seule commande
    const order = {
      id: results[0].commande_id,
      date_commande: results[0].date_commande,
      statut: results[0].statut,
      total: results[0].total,
      adresse_livraison: results[0].adresse_livraison,
      methode_paiement: results[0].methode_paiement,
      utilisateur_nom: results[0].utilisateur_nom,
      utilisateur_email: results[0].utilisateur_email,
      lignes_de_commande: results.map(row => ({
        produit_nom: row.produit_nom,
        produit_description: row.produit_description,
        produit_image_url: row.produit_image_url,
        quantite: row.quantite,
        prix_unitaire: row.prix_unitaire
      }))
    };
    res.json(order);
  });
});

// Route pour mettre à jour le statut d'une commande
// Protégée: réservée aux administrateurs.
router.put('/:id/status', authenticateToken, authorizeAdmin, (req, res) => {
  const { id } = req.params;
  const { statut } = req.body;
  const validStatuses = ['en_attente', 'en_preparation', 'expediee', 'livree', 'annulee'];

  if (!statut || !validStatuses.includes(statut)) {
    return res.status(400).json({ message: 'Statut de commande invalide.' });
  }

  const sql = 'UPDATE commandes SET statut = ? WHERE id = ?';
  db.query(sql, [statut, id], (err, result) => {
    if (err) {
      console.error('Erreur lors de la mise à jour du statut de la commande:', err);
      return res.status(500).json({ message: 'Erreur lors de la mise à jour du statut de la commande.' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Commande non trouvée.' });
    }
    res.json({ message: 'Statut de la commande mis à jour avec succès.' });
  });
});

// Route pour simuler la création d'une commande (Protégée: nécessite un token valide)
router.post('/create', authenticateToken, (req, res) => {
  const { cartItems, total, adresse_livraison, methode_paiement } = req.body;
  // Récupère l'ID de l'utilisateur authentifié à partir du token (via req.user)
  const utilisateur_id = req.user.id; 

  if (!cartItems || cartItems.length === 0 || !total || !adresse_livraison) {
    return res.status(400).json({ message: 'Données de commande incomplètes.' });
  }

  // Démarre une transaction pour s'assurer que la commande et ses lignes sont insérées atomiquement
  db.beginTransaction(err => {
    if (err) {
      console.error('Erreur de transaction:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }

    // 1. Insérer la commande principale
    const insertOrderSQL = 'INSERT INTO commandes (utilisateur_id, total, adresse_livraison, methode_paiement) VALUES (?, ?, ?, ?)';
    db.query(insertOrderSQL, [utilisateur_id, total, adresse_livraison, methode_paiement], (err, result) => {
      if (err) {
        // En cas d'erreur, annuler la transaction
        return db.rollback(() => {
          console.error('Erreur lors de la création de la commande:', err);
          res.status(500).json({ message: 'Erreur lors de la création de la commande.' });
        });
      }

      const commandeId = result.insertId; // Récupère l'ID de la commande nouvellement créée
      
      // Prépare les données pour l'insertion des lignes de commande
      // Chaque élément du panier devient une ligne de commande
      const orderLines = cartItems.map(item => [commandeId, item.id, item.quantity, item.price]);

      // 2. Insérer les lignes de commande
      const insertOrderLinesSQL = 'INSERT INTO lignes_de_commande (commande_id, produit_id, quantite, prix_unitaire) VALUES ?';
      db.query(insertOrderLinesSQL, [orderLines], (err) => {
        if (err) {
          // En cas d'erreur, annuler la transaction
          return db.rollback(() => {
            console.error('Erreur lors de l\'insertion des lignes de commande:', err);
            res.status(500).json({ message: 'Erreur lors de l\'insertion des lignes de commande.' });
          });
        }

        // 3. Si tout s'est bien passé, valider la transaction
        db.commit(err => {
          if (err) {
            // En cas d'erreur de commit, annuler la transaction
            return db.rollback(() => {
              console.error('Erreur de commit:', err);
              res.status(500).json({ message: 'Erreur interne du serveur.' });
            });
          }
          // Réponse de succès avec l'ID de la commande
          res.status(201).json({ message: 'Commande créée avec succès.', commandeId });
        });
      });
    });
  });
});


// NOUVEAU : Route pour supprimer une commande (Admin seulement)
router.delete('/:id', authenticateToken, authorizeAdmin, (req, res) => {
  const { id } = req.params;

  // Démarre une transaction pour supprimer la commande et ses lignes associées
  db.beginTransaction(err => {
    if (err) {
      console.error('Erreur de transaction lors de la suppression:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
    const deleteOrderLinesSQL = 'DELETE FROM lignes_de_commande WHERE id = ?';
    db.query(deleteOrderLinesSQL, [id], (err, resultLines) => {
      if (err) {
        return db.rollback(() => {
          console.error('Erreur lors de la suppression des lignes de commande:', err);
          res.status(500).json({ message: 'Erreur lors de la suppression des lignes de commande.' });
        });
      }

      // Ensuite, supprimer la commande elle-même
      const deleteOrderSQL = 'DELETE FROM commandes WHERE id = ?';
      db.query(deleteOrderSQL, [id], (err, resultOrder) => {
        if (err) {
          return db.rollback(() => {
            console.error('Erreur lors de la suppression de la commande:', err);
            res.status(500).json({ message: 'Erreur lors de la suppression de la commande.' });
          });
        }

        if (resultOrder.affectedRows === 0) {
          return db.rollback(() => {
            res.status(404).json({ message: 'Commande non trouvée.' });
          });
        }

        // Si tout s'est bien passé, valider la transaction
        db.commit(err => {
          if (err) {
            return db.rollback(() => {
              console.error('Erreur de commit lors de la suppression:', err);
              res.status(500).json({ message: 'Erreur interne du serveur.' });
            });
          }
          res.json({ message: 'Commande supprimée avec succès.' });
        });
      });
    });
  });
});

module.exports = router;
