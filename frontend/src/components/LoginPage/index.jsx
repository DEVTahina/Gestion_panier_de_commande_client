// src/components/LoginPage/index.jsx
import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './LoginPage.css';
import LoadingSpinner from '../LoadingSpinner';
import { NotificationContext } from '../../App';



function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
    const addNotification = useContext(NotificationContext);

  const handleLogin = async (e) => {
    e.preventDefault();
    // setError(null); // Réinitialise l'erreur
    setIsLoading(true); // Active le spinner de chargement

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        mot_de_passe: password,
      });

     if (response.data.accessToken && response.data.user) {
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        addNotification('success', 'Connexion réussie !'); // NOTIFICATION DE SUCCÈS LORS DE LA CONNEXION

        if (response.data.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      } else {
        addNotification('danger', 'Réponse de connexion inattendue.');
      }

    } catch (err) {
      console.error('Erreur de connexion:', err);
      if (err.response && err.response.data && err.response.data.message) {
        addNotification('danger', err.response.data.message);
      } else {
         addNotification('danger', 'Échec de la connexion. Veuillez vérifier vos identifiants.'); 
      }
    }finally{
      setIsLoading(false); 
    }
  };

  return (
    <div className="login-container">
      <div className="login-form-card" style={{ display: isLoading ? 'none' : 'block' }}>
        <h2 className="login-title">Connexion</h2>
        <form onSubmit={handleLogin}>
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
          <button type="submit" className="login-button" disabled={loading}>
            {loading ? <LoadingSpinner /> : 'Se connecter'}
          </button>
        </form>
        {/* {error && <p className="login-error">{error}</p>} */}
        <p className="login-link-text">
          Pas encore de compte ? <Link to="/register" className="login-link">S'inscrire</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
