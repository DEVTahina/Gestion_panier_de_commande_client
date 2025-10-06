// src/components/RegisterPage/index.jsx
import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './RegisterPage.css';
import { NotificationContext } from '../../App';

function RegisterPage() {
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adresse, setAdresse] = useState('');
  const [telephone, setTelephone] = useState(''); // Nouveau state pour le numéro de téléphone
  // const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const addNotification = useContext(NotificationContext);
  

  const handleRegister = async (e) => {
    e.preventDefault(); // Empêche le rechargement de la page par défaut
    // setError(null); // Réinitialise tout message d'erreur précédent

    try {
      // Envoie les données d'inscription au backend, y compris l'adresse et le téléphone
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        nom,
        email,
        mot_de_passe: password, // AVERTISSEMENT: Mot de passe envoyé en clair (non recommandé en production)
        adresse,
        telephone, 
        role: 'client',
      });

     if (response.status === 201) {
        addNotification('success', 'Inscription réussie ! Vous pouvez maintenant vous connecter.'); 
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }

    } catch (err) {
      console.error('Erreur d\'inscription:', err);
      // Gère et affiche les messages d'erreur provenant du backend
      if (err.response && err.response.data && err.response.data.message) {
         addNotification('danger', err.response.data.message);
      } else {
        addNotification('danger', 'Échec de l\'inscription. Veuillez réessayer.');
      }
    }
  };

  return (
    <div className="register-container">
      <div className="register-form-card">
        <h2 className="register-title">Inscription</h2>
        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label htmlFor="name" className="form-label">Nom</label>
            <input
              type="text"
              id="name"
              className="form-input"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              type="email"
              id="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password" className="form-label">Mot de passe</label>
            <input
              type="password"
              id="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {/* Nouveau champ pour le numéro de téléphone */}
          <div className="form-group">
            <label htmlFor="telephone" className="form-label">Téléphone</label>
            <input
              type="tel" // Type tel pour les numéros de téléphone
              id="telephone"
              className="form-input"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="adresse" className="form-label">Adresse</label>
            <textarea
              id="adresse"
              className="form-input"
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
              rows="3"
            ></textarea>
          </div>
         <button type="submit" className="register-button" disabled={loading}>
            {loading ? <LoadingSpinner /> : 'S\'inscrire'}
          </button>
        </form>
        {/* {error && <p className="register-error">{error}</p>} */}
        <p className="register-link-text">
          Déjà un compte ? <Link to="/login" className="register-link">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
