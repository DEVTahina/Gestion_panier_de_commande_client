// src/components/Header/index.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Importe Link et useNavigate
import { UtensilsCrossed, ShoppingCart, User } from 'lucide-react'; // Icônes
import './Header.css'; // Importe le CSS spécifique au Header

// Le composant Header reçoit maintenant cartItemCount, user et onLogout en props
function Header({ cartItemCount, user, onLogout }) {
  const navigate = useNavigate();

  // Gère la déconnexion
  const handleLogoutClick = () => {
    onLogout(); // Appelle la fonction de déconnexion passée par App.jsx
    navigate('/login'); // Redirige vers la page de connexion après déconnexion
  };

  return (
    <header className="header-container">
      <div className="header-logo">
        <Link to="/" className="header-logo-link"> {/* Lien vers l'accueil */}
          <UtensilsCrossed size={50} className="text-yellow-200" />
          <h1 className="text-4xl font-extrabold tracking-tight">Mof'Apps</h1>
        </Link>
      </div>
      <nav className="header-nav">
        <Link to="/" className="header-nav-link">Accueil</Link>
        {/* La page "Produits" est la page d'accueil dans cette structure */}
        <Link to="/products" className="header-nav-link">Produits</Link>
        <Link to="/cart" className="header-nav-link">
          Panier
        </Link>
        {user ? ( // Si l'utilisateur est connecté
          <>
            {user.role === 'admin' && ( // Si l'utilisateur est un admin
              <Link to="/admin" className="header-nav-link">
                Tableau de bord Admin
              </Link>
            )}
            <button onClick={handleLogoutClick} className="header-nav-link header-button-link">
              Déconnexion
            </button>
          </>
        ) : ( // Si l'utilisateur n'est pas connecté
          <>
            <Link to="/login" className=" header-button-link">Connexion</Link>
            <Link to="/register" className="header-button-link">Inscription</Link>
          </>
        )}
      </nav>
      <div className="header-actions">
        {/* Icône de l'utilisateur (peut être un lien vers le profil si implémenté) */}
        {user && user.id ? ( // Affiche l'icône utilisateur seulement si connecté
          <Link to="/profile" className="header-icon-button user-profile-icon"> {/* Nouvelle classe pour l'espacement */}
            <User size={30} />
          </Link>
        ) : (
          // Optionnel: ne rien afficher ou une icône générique non cliquable si déconnecté
          <button className="header-icon-button">
            <User size={30} className='user-profile-icon'/>
          </button>
        )}
        {/* Icône du panier avec le nombre d'articles */}
        <Link to="/cart" className="header-icon-button relative">
          <ShoppingCart size={30} />
          {cartItemCount > 0 && (
            <span className="cart-badge">
              {cartItemCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}

export default Header;
