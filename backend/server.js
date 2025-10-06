// boulangerie-backend/server.js
require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');


const db = require('./db');
const { router: authRoutes } = require('./auth'); 
const  productRoutes = require('./productRoutes'); 
const orderRoutes = require('./orderRoutes');  
const categoryRoutes = require('./categoryRoutes');
const userRoutes = require('./userRoutes'); 
const statsRoutes = require('./statsRoutes'); 
const salesByPeriodRoutes = require('./salesByPeriodRoutes');

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 5000;

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);  
app.use('/api/categories', categoryRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stats', statsRoutes); // Ajout de la route pour les ventes par période
app.use('/api/stats/sales-by-period', salesByPeriodRoutes);


// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur backend démarré sur le port ${PORT}`);
  console.log(`Accédez à l'API d'authentification via http://localhost:${PORT}/api/auth`);
  console.log(`Accédez à l'API des produits via http://localhost:${PORT}/api/products`);
  console.log(`Accédez à l'API des commandes via http://localhost:${PORT}/api/orders`);
  console.log(`Accédez à l'API des catégories via http://localhost:${PORT}/api/categories`);
   console.log(`Accédez à l'API des statistiques via http://localhost:${PORT}/api/stats`);

});
