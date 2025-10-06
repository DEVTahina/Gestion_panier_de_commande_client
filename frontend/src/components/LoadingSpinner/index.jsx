// src/components/LoadingSpinner/index.jsx
import React from 'react';
import './LoadingSpinner.css'; // Importe le CSS spécifique au LoadingSpinner

function LoadingSpinner() {
  return (
    <div className="loading-spinner-container">
      <div className="spinner"></div>
      <p className="spinner-text">Chargement des produits...</p>
    </div>
  );
}

export default LoadingSpinner;
