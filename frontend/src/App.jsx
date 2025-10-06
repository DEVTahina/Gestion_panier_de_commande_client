// src/App.jsx
import React, { useState, useEffect, createContext } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import AdminDashboard from './components/AdminDashboard';
import ProductManagement from './components/ProductManagement';
import OrderManagement from './components/OrderManagement';
import InvoiceView from './components/InvoiceView';
import PaymentSimulation from './components/PaymentSimulation';
import CartPage from './components/CartPage'; 
import UserProfile from './components/UserProfile'; 
import UserOrdersPage from './components/UserOrdersPage'; 
import UserManagement from './components/UserManagement';
import './App.css';
import AllProductsPage from './components/AllProductsPage';
import Notification from './components/Notification';
import Accueil from './components/Accueil';

export const NotificationContext = createContext(null);

// Styles globaux pour le conteneur de l'application
const appGlobalStyles = `
  .app-container {
    min-height: 100vh;
    background-color: var(--color-secondary); /* white */
  }
`;

function App() {
  
  const [cartItems, setCartItems] = useState(() => {
    // Initialise le panier depuis le localStorage au chargement de l'application
    const savedCart = localStorage.getItem('cartItems');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [user, setUser] = useState(() => {
    // Initialise l'utilisateur depuis le localStorage
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // État pour gérer les notifications
  const [notifications, setNotifications] = useState([]);
  let nextNotificationId = 0; // Simple ID counter for notifications

  // Function to add a new notification
  const addNotification = (type, text) => {
    const newNotification = {
      id: nextNotificationId++, // Increment ID for uniqueness
      type, // 'success', 'error', 'info', 'warning'
      text,
    };
    setNotifications((prevNotifications) => [...prevNotifications, newNotification]);
  };

  // Function to remove a notification by ID
  const removeNotification = (id) => {
    setNotifications((prevNotifications) =>
      prevNotifications.filter((notification) => notification.id !== id)
    );
  };


  // Met à jour le localStorage chaque fois que cartItems change
  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }, [cartItems]);

  // Met à jour l'état de l'utilisateur lorsque le localStorage change (par exemple, après login/logout)
  useEffect(() => {
    const handleStorageChange = () => {
      const updatedUser = localStorage.getItem('user');
      setUser(updatedUser ? JSON.parse(updatedUser) : null);
    };

    window.addEventListener('storage', handleStorageChange); // Écoute les changements du localStorage
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Fonction pour ajouter un produit au panier
  const addToCart = (product) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);
      if (existingItem) {
        // Si le produit existe déjà, augmente la quantité
        return prevItems.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        // Sinon, ajoute le nouveau produit avec une quantité de 1
        return [...prevItems, { ...product, quantity: 1 }];
      }
    });
    addNotification('success', `"${product.name}" ajouté au panier !`);
  };

  // Fonction pour mettre à jour la quantité d'un article dans le panier
  const updateCartItemQuantity = (productId, newQuantity) => {
    setCartItems((prevItems) => {
      if (newQuantity <= 0) {
        // Si la quantité est 0 ou moins, supprime l'article
        return prevItems.filter((item) => item.id !== productId);
      } else {
        // Sinon, met à jour la quantité
        return prevItems.map((item) =>
          item.id === productId ? { ...item, quantity: newQuantity } : item
        );
      }
    });
  };

  // Fonction pour supprimer un article du panier
  const removeCartItem = (productId) => {
    setCartItems((prevItems) =>{
    const removedItem = cartItems.find((item) => item.id === productId);
    if (removedItem) {
      addNotification('info', `"${removedItem.name}" retiré du panier.`);
    }
    return  prevItems.filter((item) => item.id !== productId);
  });
  };

  // Fonction pour vider complètement le panier
  const clearCart = () => {
    setCartItems([]);
    addNotification('info', 'Le panier a été vidé.');
  };

  // Fonction de déconnexion
  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    localStorage.removeItem('cartItems'); // Vider aussi le panier local
    setUser(null);
    setCartItems([]);
    addNotification('success', 'Vous avez été déconnecté avec succès.');
  };

  return (
    <Router>
      <div className="app-container">
        <style>{appGlobalStyles}</style>
        {/* Passe les props nécessaires au Header */}
        <Header
            cartItemCount={cartItems.reduce((count, item) => count + item.quantity, 0)}
            user={user}
            onLogout={handleLogout}
        />
        <div className="notification-container">
          {notifications.map((notification) => (
            <Notification
              key={notification.id}
              message={notification}
              onClose={removeNotification}
            />
          ))}
        </div>
        <NotificationContext.Provider value={addNotification}>
          <Routes>
            <Route path="/" element={<Accueil/>} />
            <Route path="/acceuil" element={<Accueil/>} />
            <Route path="/products" element={<HomePage addToCart={addToCart} />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/products" element={<ProductManagement />} />
            <Route path="/admin/orders" element={<OrderManagement />} />
            <Route path="/admin/users" element={<UserManagement />} />
            {/* <Route path="/products-all" element={<AllProductsPage addToCart={addToCart} />} />  */}
            <Route path="/invoice/:orderId" element={<InvoiceView />} />
            <Route path="/payment" element={<PaymentSimulation />} />
            <Route
              path="/cart"
              element={
                <CartPage
                  cartItems={cartItems}
                  updateCartItemQuantity={updateCartItemQuantity}
                  removeCartItem={removeCartItem}
                  clearCart={clearCart}
                />
              }
            />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/my-orders" element={<UserOrdersPage />} />
          </Routes>
        </NotificationContext.Provider>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
