// src/components/UserProfile/index.jsx
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from '../LoadingSpinner'; // Assurez-vous que le chemin est correct
import './UserProfile.css'; 
import { NotificationContext } from '../../App';

function UserProfile() {
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const addNotification = useContext(NotificationContext);

  useEffect(() => {
    const fetchUserProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          addNotification('warning', 'Veuillez vous connecter pour voir votre profil.');
          navigate('/login');
          return;
        }

        const config = {
          headers: { Authorization: `Bearer ${token}` }
        };

        // Appel à la route API du backend pour récupérer le profil
        const response = await axios.get('http://localhost:5000/api/auth/profile', config);
        setUserProfile(response.data);
      } catch (err) {
        console.error('Erreur lors du chargement du profil utilisateur:', err);
        if (err.response && err.response.status === 403) {
          addNotification('danger', 'Accès non autorisé. Veuillez vous reconnecter.'); // NOTIFICATION D'ERREUR
          navigate('/login');
        } else {
          addNotification('danger', 'Impossible de charger le profil utilisateur. Veuillez réessayer plus tard.'); // NOTIFICATION D'ERREUR
          // FALLBACK POUR LA DÉMO EN CAS D'ERREUR DE BACKEND
          setUserProfile({
            nom: 'Utilisateur Démo',
            email: 'demo@example.com',
            role: 'client',
            adresse: '123 Rue Fictive, Ville Démo, Pays',
            telephone: '0123456789',
            date_inscription: new Date().toISOString(),
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [navigate, addNotification]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="user-profile-container">
        <p className="error-message">{error}</p>
        <button onClick={() => navigate('/')} className="profile-action-button">Retour à l'accueil</button>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="user-profile-container">
        <p className="message">Aucune donnée de profil trouvée.</p>
        <button onClick={() => navigate('/')} className="profile-action-button">Retour à l'accueil</button>
      </div>
    );
  }

  return (
    <div className="user-profile-container">
      <div className="profile-header-section">
        <h1 className="profile-title">Mon Profil Utilisateur</h1>
        <p className="profile-role">Rôle: {userProfile.role.charAt(0).toUpperCase() + userProfile.role.slice(1)}</p>
      </div>

      <div className="profile-card">
        <div className="profile-section">
          <h2 className="section-title">Informations Personnelles</h2>
          <div className="profile-detail-item">
            <span className="detail-label">Nom:</span>
            <span className="detail-value">{userProfile.nom}</span>
          </div>
          <div className="profile-detail-item">
            <span className="detail-label">Email:</span>
            <span className="detail-value">{userProfile.email}</span>
          </div>
          <div className="profile-detail-item">
            <span className="detail-label">Inscrit depuis:</span>
            <span className="detail-value">{new Date(userProfile.date_inscription).toLocaleDateString()}</span>
          </div>
        </div>

        {(userProfile.adresse || userProfile.telephone) && (
          <div className="profile-section">
            <h2 className="section-title">Coordonnées</h2>
            {userProfile.adresse && (
              <div className="profile-detail-item">
                <span className="detail-label">Adresse:</span>
                <span className="detail-value">{userProfile.adresse}</span>
              </div>
            )}
            {userProfile.telephone && (
              <div className="profile-detail-item">
                <span className="detail-label">Téléphone:</span>
                <span className="detail-value">{userProfile.telephone}</span>
              </div>
            )}
          </div>
        )}

        <div className="profile-actions">
          <button onClick={() =>  addNotification('info', "La fonctionnalité d'édition de profil est encours de travailler... !")} className="profile-action-button">
            Modifier le Profil
          </button>
          {/* Vous pouvez ajouter un bouton pour gérer les commandes de l'utilisateur ici si ce n'est pas un admin */}
          {userProfile.role !== 'admin' && (
            <button onClick={() => navigate('/my-orders')} className="profile-action-button secondary-button">
              Mes Commandes
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserProfile;
