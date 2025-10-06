// boulangerie-backend/userRoutes.js
const express = require('express');
// const bcrypt = require('bcryptjs'); // REMARQUE: bcryptjs n'est PAS utilisé dans cette version
const db = require('./db'); // Importe la connexion à la base de données
const { authenticateToken, authorizeAdmin } = require('./auth'); // Importe les middlewares

const router = express.Router();

// Middleware pour gérer les mots de passe avant l'insertion/mise à jour
// ATTENTION: Dans cette version, le mot de passe n'est PAS haché.
// Ceci est une grave faille de sécurité et n'est pas recommandé pour la production.
const handlePasswordForStorage = (req, res, next) => {
  // Si un mot de passe est fourni, il sera utilisé tel quel.
  // En production, vous hacheriez le mot de passe ici: req.body.mot_de_passe = bcrypt.hashSync(req.body.mot_de_passe, 10);
  next();
};


// GET tous les utilisateurs (Admin seulement)
router.get('/', authenticateToken, authorizeAdmin, (req, res) => {
  // Ne renvoie PAS le mot de passe
  const sql = 'SELECT id, nom, email, adresse, telephone, role, date_inscription FROM utilisateurs';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des utilisateurs:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
    res.json(results);
  });
});

// GET un utilisateur par ID (Admin seulement, ou l'utilisateur lui-même via la route auth/profile)
router.get('/:id', authenticateToken, authorizeAdmin, (req, res) => {
  const { id } = req.params;
  // Ne renvoie PAS le mot de passe
  const sql = 'SELECT id, nom, email, adresse, telephone, role, date_inscription FROM utilisateurs WHERE id = ?';
  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération de l\'utilisateur:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }
    res.json(results[0]);
  });
});

// POST un nouvel utilisateur (Admin seulement)
router.post('/', authenticateToken, authorizeAdmin, handlePasswordForStorage, (req, res) => {
  const { nom, email, mot_de_passe, adresse, telephone, role } = req.body;

  if (!nom || !email || !mot_de_passe || !role) {
    return res.status(400).json({ message: 'Veuillez fournir un nom, un email, un mot de passe et un rôle.' });
  }

  // ATTENTION: Le mot de passe est inséré en clair dans la base de données.
  // NE PAS FAIRE EN PRODUCTION !
  const sql = 'INSERT INTO utilisateurs (nom, email, mot_de_passe, adresse, telephone, role) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(sql, [nom, email, mot_de_passe, adresse, telephone, role], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Cet email est déjà enregistré.' });
      }
      console.error('Erreur lors de l\'ajout de l\'utilisateur:', err);
      return res.status(500).json({ message: 'Erreur lors de l\'ajout de l\'utilisateur.' });
    }
    res.status(201).json({ message: 'Utilisateur ajouté avec succès.', userId: result.insertId });
  });
});

// PUT mettre à jour un utilisateur (Admin seulement)
router.put('/:id', authenticateToken, authorizeAdmin, handlePasswordForStorage, (req, res) => {
  const { id } = req.params;
  const { nom, email, mot_de_passe, adresse, telephone, role } = req.body;

  if (!nom || !email || !role) {
    return res.status(400).json({ message: 'Veuillez fournir un nom, un email et un rôle.' });
  }

  let sql = 'UPDATE utilisateurs SET nom = ?, email = ?, adresse = ?, telephone = ?, role = ?';
  const queryParams = [nom, email, adresse, telephone, role];

  // Si un nouveau mot de passe est fourni, l'inclure dans la mise à jour (en clair).
  // NE PAS FAIRE EN PRODUCTION !
  if (mot_de_passe) {
    sql += ', mot_de_passe = ?';
    queryParams.push(mot_de_passe);
  }

  sql += ' WHERE id = ?';
  queryParams.push(id);

  db.query(sql, queryParams, (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Cet email est déjà utilisé par un autre utilisateur.' });
      }
      console.error('Erreur lors de la mise à jour de l\'utilisateur:', err);
      return res.status(500).json({ message: 'Erreur lors de la mise à jour de l\'utilisateur.' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }
    res.json({ message: 'Utilisateur mis à jour avec succès.' });
  });
});

// DELETE un utilisateur (Admin seulement)
router.delete('/:id', authenticateToken, authorizeAdmin, (req, res) => {
  const { id } = req.params;

  // Empêcher la suppression du compte admin actuel
  if (parseInt(id) === req.user.id) {
    return res.status(403).json({ message: 'Vous ne pouvez pas supprimer votre propre compte depuis cette interface.' });
  }

  const sql = 'DELETE FROM utilisateurs WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', err);
      return res.status(500).json({ message: 'Erreur lors de la suppression de l\'utilisateur.' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }
    res.json({ message: 'Utilisateur supprimé avec succès.' });
  });
});

module.exports = router;
