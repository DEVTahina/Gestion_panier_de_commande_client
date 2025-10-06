// src/components/PaymentSimulation/index.jsx
import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './PaymentSimulation.css';
import { NotificationContext } from '../../App'; 

function PaymentSimulation() {
  const [paymentStatus, setPaymentStatus] = useState(null); // null, 'success', 'failed'
  const navigate = useNavigate();
  const addNotification = useContext(NotificationContext); 

  const handleSimulatePayment = (success) => {
    setPaymentStatus(null); // Réinitialise le statut
    setTimeout(() => {
      if (success) {
        setPaymentStatus(null);
        addNotification('success', 'Paiement réussi !');
      } else {
        setPaymentStatus(null);
        addNotification('danger', 'Paiement échoué. Veuillez réessayer.');
      }
    }, 1500); 
  };

  const handleBackHome = () => {
    navigate('/');
  };

  return (
    <div className="payment-container">
      <div className="payment-card">
        <h2 className="payment-title">Simulation de Paiement</h2>
        <p className="payment-amount">Total: 45.75€</p> {/* Montant à rendre dynamique */}

        <div className="payment-options">
          <button
            className="payment-button"
            onClick={() => handleSimulatePayment(true)}
            disabled={paymentStatus !== null}
          >
            Simuler Paiement Réussi
          </button>
          <button
            className="payment-button"
            style={{ backgroundColor: '#ef4444' }} // red-500
            onClick={() => handleSimulatePayment(false)}
            disabled={paymentStatus !== null}
          >
            Simuler Paiement Échoué
          </button>
        </div>

        {paymentStatus === 'success' && (
          <p className="payment-message payment-success">Paiement réussi !</p>
        )}
        {paymentStatus === 'failed' && (
          <p className="payment-message payment-error">Paiement échoué. Veuillez réessayer.</p>
        )}

        <button className="back-home-button" onClick={handleBackHome}>
          Retour à l'accueil
        </button>
      </div>
    </div>
  );
}

export default PaymentSimulation;
