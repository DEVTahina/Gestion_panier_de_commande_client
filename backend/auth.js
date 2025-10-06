// boulangerie-backend/auth.js
const express = require('express');
// const bcrypt = require('bcrypt'); // bcrypt n'est plus utilisé comme demandé
const jwt = require('jsonwebtoken');
const db = require('./db'); // Importe la connexion à la base de données

const router = express.Router();

// Middleware d'authentification JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) return res.status(401).json({ message: 'Token manquant.' });

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Token invalide ou expiré.' });
    req.user = user; 
    next();
  });
};

// Middleware pour vérifier le rôle d'administrateur
const authorizeAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Accès non autorisé. Réservé aux administrateurs.' });
  }
};

// Route d'inscription
router.post('/register', async (req, res) => {

  const { nom, email, mot_de_passe, adresse, telephone, role } = req.body;
  
  if (!nom || !email || !mot_de_passe) {
    return res.status(400).json({ message: 'Veuillez fournir un nom, un email et un mot de passe.' });
  }

  try {
    const userRole = role === 'admin' ? 'admin' : 'client';

    const sql = 'INSERT INTO utilisateurs (nom, email, mot_de_passe, adresse, telephone, role) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(sql, [nom, email, mot_de_passe, adresse, telephone, userRole], (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ message: 'Cet email est déjà enregistré.' });
        }
        console.error('Erreur d\'inscription:', err);
        return res.status(500).json({ message: 'Erreur lors de l\'inscription de l\'utilisateur.' });
      }
      res.status(201).json({ message: 'Utilisateur enregistré avec succès.', userId: result.insertId });
    });
  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    res.status(500).json({ message: 'Erreur interne du serveur.' });
  }
});

// Route de connexion
router.post('/login', (req, res) => {
  const { email, mot_de_passe } = req.body;
  if (!email || !mot_de_passe) {
    return res.status(400).json({ message: 'Veuillez fournir un email et un mot de passe.' });
  }

  const sql = 'SELECT * FROM utilisateurs WHERE email = ?';
  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.error('Erreur de connexion:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
    if (results.length === 0) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const user = results[0];
    // AVERTISSEMENT: Comparaison directe du mot de passe. Ceci est une faille de sécurité majeure.
    const isPasswordValid = (mot_de_passe === user.mot_de_passe); // Comparaison en clair

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    // Générer un JWT (JSON Web Token)
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.ACCESS_TOKEN_SECRET || 'your_jwt_secret', // Utilisez une vraie clé secrète en production
      { expiresIn: '2h' }
    );

    // Renvoie le token et les informations de l'utilisateur, y compris l'adresse et le téléphone
    res.json({ message: 'Connexion réussie', accessToken, user: { id: user.id, nom: user.nom, email: user.email, role: user.role, adresse: user.adresse, telephone: user.telephone } });
  });
});

// NOUVELLE ROUTE: Récupérer le profil de l'utilisateur connecté
// Protégée par authenticateToken pour s'assurer que seul l'utilisateur peut voir son propre profil
router.get('/profile', authenticateToken, (req, res) => {
  // L'ID de l'utilisateur est disponible via req.user après le middleware authenticateToken
  const userId = req.user.id;

  const sql = 'SELECT id, nom, email, adresse, telephone, role, date_inscription FROM utilisateurs WHERE id = ?';
  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération du profil:', err);
      return res.status(500).json({ message: 'Erreur interne du serveur lors de la récupération du profil.' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Profil utilisateur non trouvé.' });
    }
    res.json(results[0]); // Retourne le premier (et unique) résultat du profil
  });
});

module.exports = { router, authenticateToken, authorizeAdmin };
