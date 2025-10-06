// src/components/ProductCard/index.jsx
import React from 'react';
import './ProductCard.css'; 


function ProductCard({ product, handleAddToCart}) {
  return (
    <div className="product-card">
      <div className="product-image-wrapper">
        <img
          src={product.imageURL}
          alt={product.nom}
          className="product-image"
        />
      </div>
      <div className="product-card-content">
        <h3 className="product-card-title">{product.nom}</h3>
        <p className="product-card-price">{product.prix}Ar</p>
        <button
          onClick={()=>handleAddToCart(product)}
          className="product-card-button"
        >
          Ajouter au panier
        </button>
      </div>
    </div>
  );
}

export default ProductCard;
