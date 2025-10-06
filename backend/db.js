// boulangerie-backend/db.js
const mysql = require('mysql');

// Configuration de la connexion à la base de données MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || '',
  password: process.env.DB_PASSWORD || '', // REMPLACEZ PAR VOTRE MOT DE PASSE MYSQL
  database: process.env.DB_NAME || 'boulangerie_db'
});

// Connexion à la base de données
db.connect(err => {
  if (err) {
    console.error('Erreur de connexion à la base de données MySQL:', err.stack);
    // Il est crucial que l'application ne démarre pas si la DB n'est pas connectée
    process.exit(1); // Quitte le processus Node.js
  }
  console.log('Connecté à la base de données MySQL avec l\'ID de connexion ' + db.threadId);
  console.log('Assurez-vous que les tables sont créées et les données initiales insérées via le script SQL.');
});

module.exports = db;