// src/components/OrderManagement/index.jsx
import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './OrderManagement.css';
import LoadingSpinner from '../LoadingSpinner';
import { NotificationContext } from '../../App'; 



// COMPOSANT DE MODALE DE CONFIRMATION
function ConfirmationModal({ show, title, message, onConfirm, onCancel }) {
  // LOGIQUE : RETOURNE NULL SI LA MODALE NE DOIT PAS ÊTRE AFFICHÉE
  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 className="modal-title">{title}</h2>
        <p className="modal-message">{message}</p>
        <div className="modal-buttons">
          {/* LOGIQUE : APPELLE ONCONFIRM LORSQUE LE BOUTON EST CLIQUE */}
          <button className="modal-confirm-button" onClick={onConfirm}>Confirmer</button>
          {/* LOGIQUE : APPELLE ONCANCEL LORSQUE LE BOUTON EST CLIQUE */}
          <button className="modal-cancel-button" onClick={onCancel}>Annuler</button>
        </div>
      </div>
    </div>
  );
}



function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const navigate = useNavigate();
  const addNotification = useContext(NotificationContext);

  // Vérification du rôle admin au chargement
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      navigate('/login'); // Redirige si pas admin ou non connecté
    }
  }, [navigate]);

  // Fonction pour charger les commandes depuis le backend
  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        addNotification('warning', 'Token d\'authentification manquant. Veuillez vous reconnecter.');
        setLoading(false);
        navigate('/login'); // Redirige si le token est manquant
        return;
      }
      // Effectue la requête au backend pour obtenir toutes les commandes
      const response = await axios.get('http://localhost:5000/api/orders', {
        headers: { Authorization: `Bearer ${token}` } // Inclut le token pour l'authentification
      });
      setOrders(response.data); // Met à jour l'état avec les données des commandes
    } catch (err) {
      console.error('Erreur lors du chargement des commandes:', err);
      if (err.response && err.response.status === 403) {
        addNotification('danger', 'Accès non autorisé. Veuillez vous connecter en tant qu\'administrateur.'); 
        navigate('/login');
      } else {
        addNotification('danger', 'Erreur lors du chargement des commandes. (Vérifiez que le backend est démarré)');
      }
      // Fallback pour la démo si l'API n'est pas accessible ou si l'authentification échoue
      setOrders([
        { id: 1, utilisateur_nom: 'Client Démo', date_commande: '2024-06-01T10:00:00Z', statut: 'en_attente', total: 25.50 },
        { id: 2, utilisateur_nom: 'Client Démo 2', date_commande: '2024-05-28T14:30:00Z', statut: 'expediee', total: 15.00 },
      ]);
    } finally {
      setLoading(false); // Désactive l'état de chargement
    }
  };

  // Appelle la fonction de chargement au montage du composant
  useEffect(() => {
    fetchOrders();
  }, [addNotification]); // Le tableau vide assure que l'effet ne s'exécute qu'une fois au montage

  // Gère le changement de statut d'une commande
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('accessToken');
      await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, { statut: newStatus }, {
        headers: { Authorization: `Bearer ${token}` } // Inclut le token pour l'authentification
      });
      addNotification('success', `Statut de la commande #${orderId} mis à jour en "${newStatus.replace('_', ' ')}" !`);
      fetchOrders(); 
    } catch (err) {
      console.error('Erreur lors de la mise à jour du statut:', err);
      addNotification('danger', 'Erreur lors de la mise à jour du statut de la commande.'); 
    }
  };

  // Gère la navigation vers la page de facture
  const handleViewInvoice = (orderId) => {
    navigate(`/invoice/${orderId}`);
  };

  const confirmDelete = (orderId) => {
    setOrderToDelete(orderId); 
    setShowModal(true); 
  };
  const handleDeleteOrder = async () => {
    setShowModal(false); // FERME LA MODALE DE CONFIRMATION
    if (!orderToDelete) return;
  // Affichage du spinner de chargement
  if (loading) {
    return <LoadingSpinner />;
  }
  // Affichage du message d'erreur
  if (error) {
    return (
      <div className="order-management-container">
        <p className="error-message">{error}</p>
        <button onClick={fetchOrders} className="btn-primary">Réessayer</button>
      </div>
    );
  }


try {
      const token = localStorage.getItem('accessToken');
      await axios.delete(`http://localhost:5000/api/orders/${orderToDelete}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      addNotification('success', `Commande #${orderToDelete} supprimée avec succès !`);
      fetchOrders(); 
    } catch (err) {
      console.error('Erreur lors de la suppression de la commande:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        addNotification('danger', `Erreur: ${err.response.data.message}`);
      } else {
        addNotification('danger', 'Erreur lors de la suppression de la commande.');
      }
    } finally {
      setOrderToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setShowModal(false); 
    setOrderToDelete(null); 
  };


    if (loading) {
    return <LoadingSpinner />;
  }



  return (
    <div className="order-management-container">
      <h1 className="order-management-title">Gestion des Commandes</h1>
      <table className="order-table">
        <thead>
          <tr>
            <th>ID Commande</th>
            <th>Client</th>
            <th>Date</th>
            <th>Total</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {/* Mappe sur les commandes pour les afficher dans le tableau */}
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td>{order.utilisateur_nom}</td>
              <td>{new Date(order.date_commande).toLocaleDateString()}</td>
              <td>{order.total.toFixed(2)}€</td>
              <td>
                {/* Sélecteur pour changer le statut de la commande */}
                <select
                  className={`order-status-select ${order.statut}`} // Ajoute une classe basée sur le statut pour le style
                  value={order.statut}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                >
                  <option value="en_attente">En attente</option>
                  <option value="en_preparation">En préparation</option>
                  <option value="expediee">Expédiée</option>
                  <option value="livree">Livrée</option>
                  <option value="annulee">Annulée</option>
                </select>
              </td>
              <td>
                {/* BOUTON POUR VOIR LA FACTURE */}
                  <button
                    className="view-invoice-button"
                    onClick={() => handleViewInvoice(order.id)}
                  >
                    Voir Facture
                  </button>
                  {/* NOUVEAU : BOUTON DE SUPPRESSION DE COMMANDE */}
                  <button
                    className="delete-order-button"
                    onClick={() => confirmDelete(order.id)} // APPELLE LA FONCTION DE CONFIRMATION
                  >
                    Supprimer
                  </button>
                </td>
            </tr>
          ))}
        </tbody>
      </table>

       {/* NOUVEAU : INCLUSION DE LA MODALE DE CONFIRMATION */}
      <ConfirmationModal
        show={showModal} 
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer la commande #${orderToDelete} ? Cette action est irréversible.`}
        onConfirm={handleDeleteOrder} 
        onCancel={handleCancelDelete} 
      />
    </div>
  );
}

export default OrderManagement;
