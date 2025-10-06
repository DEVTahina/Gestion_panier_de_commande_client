// src/components/UserManagement/index.jsx
import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../LoadingSpinner'; 
import './UserManagement.css';
import { NotificationContext } from '../../App';

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null); // Utilisateur à modifier ou null pour un nouvel utilisateur
  const navigate = useNavigate();
  const addNotification = useContext(NotificationContext);

  // Vérification du rôle admin au chargement
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      navigate('/login'); 
    }
  }, [navigate]);

  // Fonction pour charger les utilisateurs depuis le backend
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setError('Token d\'authentification manquant. Veuillez vous reconnecter.');
        addNotification('warning', 'Token d\'authentification manquant. Veuillez vous reconnecter.');
        setLoading(false);
        navigate('/login');
        return;
      }

      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const response = await axios.get('http://localhost:5000/api/users', config);
      setUsers(response.data);
    } catch (err) {
      console.error('Erreur lors du chargement des utilisateurs:', err);
      if (err.response && err.response.status === 403) {
        addNotification('danger', 'Accès non autorisé. Seuls les administrateurs peuvent gérer les utilisateurs.'); // NOTIFICATION D'ERREUR
        navigate('/login');
      } else {
        addNotification('danger', 'Erreur lors du chargement des utilisateurs. (Vérifiez que le backend est démarré)'); // NOTIFICATION D'ERREUR
      }
      // Fallback pour la démo
      setUsers([
        { id: 1, nom: 'Admin Démo', email: 'admin@demo.com', role: 'admin', adresse: '123 Rue Admin', telephone: '0102030405', date_inscription: '2023-01-01T10:00:00Z' },
        { id: 2, nom: 'Client Démo', email: 'client@demo.com', role: 'client', adresse: '456 Av Client', telephone: '0607080910', date_inscription: '2023-02-15T14:30:00Z' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Appelle la fonction de chargement au montage du composant
  useEffect(() => {
    fetchUsers();
  }, [addNotification]);

  const handleAddUser = () => {
    setCurrentUser(null); // Réinitialise pour un nouvel ajout
    setShowModal(true);
  };

  const handleEditUser = (user) => {
    setCurrentUser(user);
    setShowModal(true);
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      try {
        const token = localStorage.getItem('accessToken');
        await axios.delete(`http://localhost:5000/api/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        addNotification('success', 'Utilisateur supprimé avec succès !');
        fetchUsers(); // Recharger la liste après suppression
      } catch (err) {
        console.error('Erreur lors de la suppression:', err);
          if (err.response && err.response.data && err.response.data.message) {
          addNotification('danger', err.response.data.message); // AFFICHE L'ERREUR SPÉCIFIQUE DU BACKEND
        } else {
          addNotification('danger', 'Erreur lors de la suppression de l\'utilisateur.'); // NOTIFICATION D'ERREUR
        }
      }
    }
  };

  const handleSaveUser = async (userData) => {
    try {
      const token = localStorage.getItem('accessToken');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      if (userData.id) {
        // Mise à jour
        await axios.put(`http://localhost:5000/api/users/${userData.id}`, userData, config);
        addNotification('success', 'Utilisateur mis à jour avec succès !');
      } else {
        // Ajout
        await axios.post('http://localhost:5000/api/users', userData, config);
        addNotification('success', 'Utilisateur ajouté avec succès !');
      }
      setShowModal(false);
      fetchUsers(); // Recharger la liste après sauvegarde
    } catch (err) {
      console.error('Erreur lors de la sauvegarde:', err);
       if (err.response && err.response.data && err.response.data.message) {
        addNotification('danger', err.response.data.message); 
      } else {
        addNotification('danger', 'Erreur lors de la sauvegarde de l\'utilisateur.'); 
      }
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="user-management-container">
        <p className="error-message">{error}</p>
        <button onClick={fetchUsers} className="btn-primary">Réessayer</button>
      </div>
    );
  }

  return (
    <div className="user-management-container">
      <h1 className="user-management-title">Gestion des Utilisateurs</h1>
      <button onClick={handleAddUser} className="add-user-button">Ajouter un nouvel utilisateur</button>

      <table className="user-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Adresse</th>
            <th>Téléphone</th>
            <th>Date Inscription</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.nom}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.adresse || 'N/A'}</td>
              <td>{user.telephone || 'N/A'}</td>
              <td>{new Date(user.date_inscription).toLocaleDateString()}</td>
              <td>
                <div className="action-buttons">
                  <button onClick={() => handleEditUser(user)} className="edit-button">Modifier</button>
                  {/* Empêcher la suppression de l'admin principal ou de soi-même */}
                  {user.role !== 'admin' && ( // Condition pour ne pas supprimer l'admin
                    <button onClick={() => handleDeleteUser(user.id)} className="delete-button">Supprimer</button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <UserModal
          user={currentUser}
          onSave={handleSaveUser}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

export default UserManagement;

// Composant Modal pour ajouter/modifier un utilisateur
function UserModal({ user, onSave, onClose }) {
  const [nom, setNom] = useState(user ? user.nom : '');
  const [email, setEmail] = useState(user ? user.email : '');
  const [motDePasse, setMotDePasse] = useState(''); // Le mot de passe n'est jamais pré-rempli pour la sécurité
  const [adresse, setAdresse] = useState(user ? user.adresse : '');
  const [telephone, setTelephone] = useState(user ? user.telephone : '');
  const [role, setRole] = useState(user ? user.role : 'client');

  const handleSubmit = (e) => {
    e.preventDefault();
    const userData = {
      id: user ? user.id : null,
      nom,
      email,
      adresse,
      telephone,
      role,
    };
    if (motDePasse) { // N'ajoute le mot de passe que s'il est fourni (pour la création ou la modification)
      userData.mot_de_passe = motDePasse;
    }
    onSave(userData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button onClick={onClose} className="modal-close-button">&times;</button>
        <h2 className="modal-title">{user ? 'Modifier l\'Utilisateur' : 'Ajouter un Utilisateur'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="modal-form-group">
            <label htmlFor="nom" className="modal-form-label">Nom</label>
            <input
              type="text"
              id="nom"
              className="modal-form-input"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>
          <div className="modal-form-group">
            <label htmlFor="email" className="modal-form-label">Email</label>
            <input
              type="email"
              id="email"
              className="modal-form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="modal-form-group">
            <label htmlFor="motDePasse" className="modal-form-label">{user ? 'Nouveau Mot de Passe (laissez vide si inchangé)' : 'Mot de Passe'}</label>
            <input
              type="password"
              id="motDePasse"
              className="modal-form-input"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              {...(user ? {} : { required: true })} // Le mot de passe est requis uniquement pour l'ajout
            />
          </div>
          <div className="modal-form-group">
            <label htmlFor="adresse" className="modal-form-label">Adresse</label>
            <textarea
              id="adresse"
              className="modal-form-textarea"
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
            ></textarea>
          </div>
          <div className="modal-form-group">
            <label htmlFor="telephone" className="modal-form-label">Téléphone</label>
            <input
              type="text"
              id="telephone"
              className="modal-form-input"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
            />
          </div>
          <div className="modal-form-group">
            <label htmlFor="role" className="modal-form-label">Rôle</label>
            <select
              id="role"
              className="modal-form-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="client">Client</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="modal-buttons">
            <button type="button" onClick={onClose} className="modal-cancel-button">Annuler</button>
            <button type="submit" className="modal-submit-button">Sauvegarder</button>
          </div>
        </form>
      </div>
    </div>
  );
}
