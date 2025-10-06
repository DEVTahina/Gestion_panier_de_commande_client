// src/components/CartPage/index.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; // Importe axios pour les requêtes HTTP
import './CartPage.css';

// Le composant CartPage reçoit maintenant clearCart en plus des autres props
function CartPage({ cartItems, updateCartItemQuantity, removeCartItem, clearCart }) {
  const navigate = useNavigate();
  const [checkoutMessage, setCheckoutMessage] = useState(null); // Pour afficher les messages de succès/erreur
  const [isProcessing, setIsProcessing] = useState(false); // Pour gérer l'état de traitement

  // Calcule le total du panier
  const cartTotal = cartItems.reduce((total, item) => total + item.prix * item.quantity, 0);

  const handleCheckout = async () => {
    setCheckoutMessage(null); // Réinitialise les messages
    setIsProcessing(true); // Active l'indicateur de traitement

    // Vérifier si l'utilisateur est connecté
    const token = localStorage.getItem('accessToken');
    const user = JSON.parse(localStorage.getItem('user'));

    if (!token || !user) {
      setCheckoutMessage({ type: 'error', text: 'Veuillez vous connecter pour passer commande.' });
      setIsProcessing(false);
      navigate('/login'); // Redirige vers la page de connexion
      return;
    }

    if (cartItems.length === 0) {
      setCheckoutMessage({ type: 'error', text: 'Votre panier est vide. Ajoutez des articles avant de commander.' });
      setIsProcessing(false);
      return;
    }

    // Préparation des données de la commande à envoyer au backend
    const orderData = {
      cartItems: cartItems.map(item => ({
        id: item.id,
        quantity: item.quantity,
        price: item.prix 
      })),
      total: cartTotal,
      adresse_livraison: user.adresse || 'Adresse de livraison par défaut (à compléter)', // Utiliser l'adresse de l'utilisateur si disponible
      methode_paiement: 'Carte bancaire (simulé)'
    };

    try {
      // Envoi de la commande au backend avec le token d'authentification
      const response = await axios.post('http://localhost:5000/api/orders/create', orderData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.status === 201) {
        setCheckoutMessage({ type: 'success', text: 'Commande passée avec succès !' });
        clearCart(); // Vider le panier après une commande réussie
        // Optionnel: naviguer vers une page de confirmation ou la facture
        setTimeout(() => {
          navigate(`/invoice/${response.data.commandeId}`); // Navigue vers la facture
        }, 2000);
      }
    } catch (err) {
      console.error('Erreur lors du passage de la commande:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setCheckoutMessage({ type: 'error', text: `Erreur: ${err.response.data.message}` });
      } else {
        setCheckoutMessage({ type: 'error', text: 'Une erreur est survenue lors du passage de la commande.' });
      }
    } finally {
      setIsProcessing(false); // Désactive l'indicateur de traitement
    }
  };

  return (
    <div className="cart-container">
      <h1 className="cart-title">Votre Panier</h1>

      {cartItems.length === 0 ? (
        <p className="cart-empty-message">Votre panier est vide. <a href="/products" className="login-link">Commencez vos achats !</a></p>
      ) : (
        <>
          <table className="cart-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Prix</th>
                <th>Quantité</th>
                <th>Sous-total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map(item => (
                <tr key={item.id}>
                  <td>
                    <div className="cart-item-info">
                      <img src={item.imageURL} alt={item.nom} className="cart-item-image" />
                      <span className="cart-item-name">{item.nom}</span>
                    </div>
                  </td>
                  <td>{item.prix}Ar</td>
                  <td>
                    <div className="quantity-controls">
                      <button
                        className="quantity-button"
                        onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                        disabled={isProcessing}
                      >
                        -
                      </button>
                      <span className="quantity-display">{item.quantity}</span>
                      <button
                        className="quantity-button"
                        onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                        disabled={isProcessing}
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td>{(item.prix * item.quantity).toFixed(2)}Ar</td>
                  <td>
                    <button
                      className="remove-item-button"
                      onClick={() => removeCartItem(item.id)}
                      disabled={isProcessing}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="cart-summary">
            <div className="cart-total-row">
              <span>Total du panier:</span>
              <span>{cartTotal.toFixed(2)}Ar</span>
            </div>
            <button
              className="checkout-button"
              onClick={handleCheckout}
              disabled={isProcessing || cartItems.length === 0} // Désactive le bouton pendant le traitement ou si le panier est vide
            >
              {isProcessing ? 'Traitement...' : 'Passer à la caisse'}
            </button>
          </div>

          {checkoutMessage && (
            <p className={`checkout-message ${checkoutMessage.type === 'success' ? 'payment-success' : 'payment-error'}`}>
              {checkoutMessage.text}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default CartPage;
