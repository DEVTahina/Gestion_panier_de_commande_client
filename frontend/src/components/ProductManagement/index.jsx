// src/components/ProductManagement/index.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './ProductManagement.css';
import LoadingSpinner from '../LoadingSpinner'; // Assurez-vous que le chemin est correct

function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null); // Pour l'édition
  const navigate = useNavigate();


  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    // Si l'utilisateur n'est pas connecté ou n'a pas le rôle 'admin', redirige vers la page de connexion
    if (!user || user.role !== 'admin') {
      navigate('/login');
    }
  }, [navigate]); // navigate est une dépendance pour useEffect

  // Fonction pour charger les produits et les catégories depuis le backend
  const fetchProductsAndCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      // RÉACTIVÉ: Récupération du token
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setError('Token d\'authentification manquant. Veuillez vous reconnecter.');
        setLoading(false);
        navigate('/login'); // Redirige si le token est manquant
        return;
      }

      // Requêtes AVEC en-tête d'autorisation
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      const categoriesResponse = await axios.get('http://localhost:5000/api/categories', config);
      const productsResponse = await axios.get('http://localhost:5000/api/products', config);

      setProducts(Array.isArray(productsResponse.data.products) ? productsResponse.data.products : []); // Assurez-vous d'accéder à .products si votre API l'encapsule
      setCategories(Array.isArray(categoriesResponse.data) ? categoriesResponse.data : []);

    } catch (err) {
      console.error('Erreur lors du chargement des données:', err);
      if (err.response && err.response.status === 403) {
        setError('Accès non autorisé. Veuillez vous connecter en tant qu\'administrateur.');
        navigate('/login'); 
      } else {
        setError('Erreur lors du chargement des produits ou catégories. (Vérifiez que le backend est démarré)');
      }
      // Fallback si l'API n'est pas accessible ou si l'authentification échoue
      setProducts([
        { id: 1, nom: 'Baguette (Démo)', description: 'Description démo', prix: 1.20, image_url: 'https://placehold.co/60x60', stock: 50, categorie_nom: 'Pains' },
        { id: 2, nom: 'Croissant (Démo)', description: 'Description démo', prix: 0.95, image_url: 'https://placehold.co/60x60', stock: 70, categorie_nom: 'Viennoiseries' },
      ]);
      setCategories([
        { id: 1, nom: 'Pains' },
        { id: 2, nom: 'Viennoiseries' },
        { id: 3, nom: 'Pâtisseries' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Appelle la fonction de chargement au montage du composant
  useEffect(() => {
    fetchProductsAndCategories();
  }, []); // Le tableau vide assure que l'effet ne s'exécute qu'une fois au montage

  const handleAddProduct = () => {
    setCurrentProduct(null); // Réinitialise pour un nouvel ajout
    setShowModal(true);
  };

  const handleEditProduct = (product) => {
    setCurrentProduct(product);
    setShowModal(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      try {
        const token = localStorage.getItem('accessToken'); // Récupère le token
        await axios.delete(`http://localhost:5000/api/products/${productId}`, {
          headers: { Authorization: `Bearer ${token}` } // Ajoute l'en-tête d'autorisation
        });
        fetchProductsAndCategories(); // Recharger la liste après suppression
      } catch (err) {
        console.error('Erreur lors de la suppression:', err);
        setError('Erreur lors de la suppression du produit.');
      }
    }
  };

  const handleSaveProduct = async (productData) => {
    try {
      const token = localStorage.getItem('accessToken'); // Récupère le token
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      if (productData.id) {
        // Mise à jour
        await axios.put(`http://localhost:5000/api/products/${productData.id}`, productData, config);
      } else {
        // Ajout
        await axios.post('http://localhost:5000/api/products', productData, config);
      }
      setShowModal(false);
      fetchProductsAndCategories(); // Recharger la liste après sauvegarde
    } catch (err) {
      console.error('Erreur lors de la sauvegarde:', err);
      setError('Erreur lors de la sauvegarde du produit.');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="product-management-container">
        <p className="error-message">{error}</p>
        <button onClick={fetchProductsAndCategories} className="btn-primary">Réessayer</button>
      </div>
    );
  }

  return (
    <div className="product-management-container">
      <h1 className="product-management-title">Gestion des Produits</h1>
      <button onClick={handleAddProduct} className="add-product-button">Ajouter un nouveau produit</button>

      <table className="product-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Image</th>
            <th>Nom</th>
            <th>Prix</th>
            <th>Stock</th>
            <th>Catégorie</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(products) && products.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td><img src={product.imageURL || 'https://placehold.co/60x60/CCCCCC/333333?text=No+Img'} alt={product.nom} /></td>
              <td>{product.nom}</td>
              <td>{product.prix.toFixed(2)}Ar</td>
              <td>{product.stock}</td>
              <td>{product.categorie_nom  || 'N/A'}</td>
              <td>
                <div className="action-buttons">
                  <button onClick={() => handleEditProduct(product)} className="edit-button">Modifier</button>
                  <button onClick={() => handleDeleteProduct(product.id)} className="delete-button">Supprimer</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {showModal && (
        <ProductModal
          product={currentProduct}
          categories={categories}
          onSave={handleSaveProduct}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

export default ProductManagement;

// Composant Modal pour ajouter/modifier un produit
function ProductModal({ product, categories, onSave, onClose }) {
  const [nom, setNom] = useState(product ? product.nom : '');
  const [description, setDescription] = useState(product ? product.description : '');
  const [prix, setPrix] = useState(product ? product.prix : '');
  const [imageUrl, setImageUrl] = useState(product ? product.imageURL : '');
  const [stock, setStock] = useState(product ? product.stock : 0);
  const [categorieId, setCategorieId] = useState(product ? product.id_cat : '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      id: product ? product.id : null,
      nom ,
      description,
      prix: parseFloat(prix),
      imageURL: imageUrl,
      stock: parseInt(stock),
      id_cat: categorieId || null, // S'assurer que c'est null si non sélectionné
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button onClick={onClose} className="modal-close-button">&times;</button>
        <h2 className="modal-title">{product ? 'Modifier le Produit' : 'Ajouter un Produit'}</h2>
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
            <label htmlFor="description" className="modal-form-label">Description</label>
            <textarea
              id="description"
              className="modal-form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>
          <div className="modal-form-group">
            <label htmlFor="prix" className="modal-form-label">Prix (Ar)</label>
            <input
              type="number"
              id="prix"
              className="modal-form-input"
              value={prix}
              onChange={(e) => setPrix(e.target.value)}
              step="0.01"
              required
            />
          </div>
          <div className="modal-form-group">
            <label htmlFor="imageUrl" className="modal-form-label">URL Image</label>
            <input
              type="text"
              id="imageUrl"
              className="modal-form-input"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>
          <div className="modal-form-group">
            <label htmlFor="stock" className="modal-form-label">Stock</label>
            <input
              type="number"
              id="stock"
              className="modal-form-input"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </div>
          <div className="modal-form-group">
            <label htmlFor="categorie" className="modal-form-label">Catégorie</label>
            <select
              id="categorie"
              className="modal-form-select"
              value={categorieId}
              onChange={(e) => setCategorieId(e.target.value)}
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.nom_cat}</option>
              ))}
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
