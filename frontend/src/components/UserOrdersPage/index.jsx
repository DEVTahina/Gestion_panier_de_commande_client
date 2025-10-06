// src/components/UserOrdersPage/index.jsx
import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../LoadingSpinner';
import './UserOrdersPage.css'; 
import { NotificationContext } from '../../App';

function UserOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const addNotification = useContext(NotificationContext);

  useEffect(() => {
    const fetchUserOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('accessToken');
        const user = JSON.parse(localStorage.getItem('user'));

        if (!token || !user || !user.id) {
          addNotification('warning', 'Veuillez vous connecter pour voir vos commandes.');
          navigate('/login');
          return;
        }

        const config = {
          headers: { Authorization: `Bearer ${token}` }
        };

        // Appel à la nouvelle route backend pour les commandes de l'utilisateur
        const response = await axios.get(`http://localhost:5000/api/orders`, config);
        setOrders(response.data);
      } catch (err) {
        console.error('Erreur lors du chargement des commandes de l\'utilisateur:', err);
        const errorMessage = err.response && err.response.status === 403
          ? 'Accès non autorisé. Veuillez vous reconnecter.'
          : 'Impossible de charger vos commandes. Veuillez réessayer plus tard.';
        addNotification('danger', errorMessage);
        setError(errorMessage);
        // Fallback pour la démo
        setOrders([
          { id: 998, date_commande: '2024-05-15T10:00:00Z', statut: 'livree', total: 35.50,
            lignes_de_commande: [
              { nom: 'Baguette', quantite: 2, prix_unitaire: 1.20 },
              { nom: 'Croissant', quantite: 3, prix_unitaire: 0.95 }
            ]
          },
          { id: 102, date_commande: '2024-06-01T14:30:00Z', statut: 'en_attente', total: 12.00,
            lignes_de_commande: [
              { nom: 'Pain au Chocolat', quantite: 4, prix_unitaire: 1.10 }
            ]
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchUserOrders();
  }, [navigate]);

  const handleViewInvoice = (orderId) => {
    navigate(`/invoice/${orderId}`); // Redirige vers la facture spécifique
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="user-orders-container">
        <p className="error-message">{error}</p>
        <button onClick={() => navigate('/')} className="btn-primary">Retour à l'accueil</button>
      </div>
    );
  }

  return (
    <div className="user-orders-container">
      <h1 className="user-orders-title">Mes Commandes</h1>
      {orders.length === 0 ? (
        <p className="no-orders-message">Vous n'avez pas encore passé de commandes.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-card-header">
                <h3>Commande #{order.id}</h3>
                <span className={`order-status ${order.statut}`}>{order.statut.replace('_', ' ')}</span>
              </div>
              <div className="order-card-body">
                <p><strong>Date:</strong> {new Date(order.date_commande).toLocaleDateString()}</p>
                <p><strong>Total:</strong> {order.total.toFixed(2)}€</p>
                {order.lignes_de_commande && order.lignes_de_commande.length > 0 && (
                  <div className="order-items-summary">
                    <h4>Articles:</h4>
                    <ul>
                      {order.lignes_de_commande.map((item, idx) => (
                        <li key={idx}>
                          {item.nom} x {item.quantite} ({item.prix_unitaire.toFixed(2)}€/unité)
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div className="order-card-actions">
                <button onClick={() => handleViewInvoice(order.id)} className="view-invoice-button">
                  Voir Facture
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UserOrdersPage;
