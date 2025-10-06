// src/components/InvoiceView/index.jsx
import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './InvoiceView.css'; // Importe le CSS pour la facture
import LoadingSpinner from '../LoadingSpinner'; // Assurez-vous que le chemin est correct
import { NotificationContext } from '../../App'; 

function InvoiceView() {
  const { orderId } = useParams(); // Récupère l'ID de la commande depuis l'URL
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const addNotification = useContext(NotificationContext); 

  useEffect(() => {
    const fetchOrderDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('accessToken');
        // Redirige vers la page de connexion si aucun token n'est trouvé
        if (!token) {
           addNotification('warning', 'Veuillez vous connecter pour voir cette facture.');
          navigate('/login');
          return;
        }
        // Effectue la requête au backend pour obtenir les détails de la commande
        const response = await axios.get(`http://localhost:5000/api/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` } // Inclut le token pour l'authentification
        });
        setOrder(response.data); // Met à jour l'état avec les données de la commande
      } catch (err) {
        console.error('Erreur lors du chargement de la facture:', err);
        const errorMessage = err.response && err.response.status === 403
          ? 'Accès non autorisé à cette facture. Veuillez vous reconnecter.'
          : 'Impossible de charger la facture. Veuillez réessayer plus tard.';
        addNotification('danger', errorMessage); // Utilise addNotification
        setError(errorMessage); // Garde l'état d'erreur local pour l'affichage cond
        // Fallback pour la démo si l'API n'est pas accessible ou si l'authentification échoue
        setOrder({
          id: orderId,
          date_commande: new Date().toISOString(),
          statut: 'livree',
          total: 45.75,
          adresse_livraison: '123 Rue de la Boulangerie, 75001 Paris',
          methode_paiement: 'Carte bancaire',
          utilisateur_nom: 'Client Démo',
          utilisateur_email: 'demo@example.com',
          lignes_de_commande: [
            { produit_nom: 'Baguette Tradition', quantite: 2, prix_unitaire: 1.20 },
            { produit_nom: 'Croissant au Beurre', quantite: 4, prix_unitaire: 0.95 },
            { produit_nom: 'Tarte aux Pommes', quantite: 1, prix_unitaire: 12.50 },
            { produit_nom: 'Pain au Chocolat', quantite: 3, prix_unitaire: 1.10 },
          ]
        });
      } finally {
        setLoading(false); // Désactive l'état de chargement
      }
    };

    fetchOrderDetails();
  }, [orderId, navigate, addNotification]); // orderId et navigate sont des dépendances pour useEffect

  // Fonction pour imprimer la page
  const handlePrint = () => {
    window.print();
  };

  // Affichage du spinner de chargement
  if (loading) {
    return <LoadingSpinner />;
  }

  // Affichage du message d'erreur
  if (error) {
    return (
      <div className="invoice-container">
        <p className="error-message">{error}</p>
        {/* Bouton pour retourner à la liste des commandes (utile pour les admins) */}
        <button onClick={() => navigate('/admin/orders')} className="btn-primary">Retour aux commandes</button>
      </div>
    );
  }

  // Affichage si aucune donnée de commande n'est disponible (après chargement et sans erreur)
  if (!order) {
    return (
      <div className="invoice-container">
        <p className="error-message">Aucune donnée de commande disponible.</p>
      </div>
    );
  }

  return (
    <div className="invoice-container">
      <div className="invoice-header">
        <h1 className="invoice-title">Facture # {order.id}</h1>
        <p className="invoice-subtitle">Date de commande: {new Date(order.date_commande).toLocaleDateString()}</p>
      </div>

      <div className="invoice-details">
        <div>
          <p><strong>De :</strong></p>
          <p>Mof'Apps.</p>
          <p>456 Rue Raseta</p>
          <p>Fianarantsoa 301, Madagascar</p>
          <p>bonjour@mofapps.com</p>
        </div>
        <div>
          <p><strong>À :</strong></p>
          <p>{order.utilisateur_nom}</p>
          <p>{order.adresse_livraison}</p>
          <p>{order.utilisateur_email}</p>
        </div>
      </div>

      <h2 className="invoice-section-title">Détails de la Commande</h2>
      <table className="invoice-table">
        <thead>
          <tr>
            <th>Produit</th>
            <th>Quantité</th>
            <th>Prix Unitaire</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {/* Affiche chaque ligne de commande */}
          {order.lignes_de_commande.map((item, index) => (
            <tr key={index}>
              <td>{item.produit_nom}</td>
              <td>{item.quantite}</td>
              <td>{item.prix_unitaire.toFixed(2)}Ar</td>
              <td>{(item.quantite * item.prix_unitaire).toFixed(2)}Ar</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="invoice-totals">
        <tbody>
          <tr>
            <td>Sous-total:</td>
            <td>{order.total.toFixed(2)}Ar</td> {/* Le total est déjà calculé par le backend */}
          </tr>
          <tr>
            <td>Frais de livraison:</td>
            <td>0.00AR</td> {/* À implémenter si nécessaire */}
          </tr>
          <tr>
            <td>**Total à payer:**</td>
            <td>**{order.total.toFixed(2)}Ar**</td>
          </tr>
        </tbody>
      </table>

      <button onClick={handlePrint} className="print-button">Imprimer la Facture</button>

      <div className="invoice-footer">
        <p>Merci pour votre commande !</p>
        <p>Statut de la commande: {order.statut}</p>
      </div>
    </div>
  );
}

export default InvoiceView;
