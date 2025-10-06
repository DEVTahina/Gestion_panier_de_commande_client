// PanierContext.js
import React, { createContext, useState, useContext } from 'react';

// Création du contexte
const PanierContext = createContext();
export const PanierProvider = ({ children }) => {
  const [panier, setPanier] = useState([]);

  // Fonction pour ajouter un produit
  const ajouterAuPanier = (produit) => {
    setPanier((panierActuel) => {
      const existant = panierActuel.find(item => item.id === produit.id);
      if (existant) {
        // Incrémenter la quantité
        return panierActuel.map(item =>
          item.id === produit.id ? { ...item, quantite: item.quantite + 1 } : item
        );
      } else {
        // Ajouter nouveau produit
        return [...panierActuel, { ...produit, quantite: 1 }];
      }
    });
  };

  // Fonction pour supprimer un produit du panier
  const supprimerDuPanier = (idProduit) => {
    setPanier(panier.filter(item => item.id !== idProduit));
  };

  // Fonction pour vider le panier
  const viderPanier = () => {
    setPanier([]);
  };

  return (
    <PanierContext.Provider value={{ panier, ajouterAuPanier, supprimerDuPanier, viderPanier }}>
      {children}
    </PanierContext.Provider>
  );
};

// Custom hook pour accéder au panier facilement
export const usePanier = () => useContext(PanierContext);
