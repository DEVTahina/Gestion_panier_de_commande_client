// src/components/AllProductsPage/index.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../ProductCard';
import LoadingSpinner from '../LoadingSpinner';
import './AllProductsPage.css'; // Importe le CSS pour cette page

function AllProductsPage({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalProductsCount, setTotalProductsCount] = useState(0);

  // Filtres et tri
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(''); // Pour le debounce
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [priceRange, setPriceRange] = useState([0, 50000]); // Initialiser avec une plage large
  const [sortOption, setSortOption] = useState('Tri par défaut');
  const [showSortOptions, setShowSortOptions] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

  // Données pour la barre latérale (catégories, produits populaires, tags)
  const [dynamicCategories, setDynamicCategories] = useState([]);
  const [popularProducts, setPopularProducts] = useState([]);

  const tags = [
    'Bagel', 'Bâton de pain', 'Croissant', 'Pain français',
    'Biologique', 'Lait', 'Pain de blé', 'Petit pain'
  ];

  const PRODUCTS_API_URL = 'http://localhost:5000/api/products';
  const CATEGORIES_COUNTS_API_URL = 'http://localhost:5000/api/categories/public-counts';
  const POPULAR_PRODUCTS_API_URL = 'http://localhost:5000/api/products/popular';

  // Effet pour débouncer la recherche
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);
    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  // Effet pour charger les produits en fonction des filtres, tri et pagination
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (debouncedSearchQuery) {
          params.append('search', debouncedSearchQuery);
        }
        if (selectedCategory && selectedCategory !== 'Tous') {
          params.append('category', selectedCategory);
        }
        params.append('minPrice', priceRange[0].toString());
        params.append('maxPrice', priceRange[1].toString());

        if (sortOption === 'Prix: croissant') {
          params.append('sortBy', 'prix');
          params.append('sortOrder', 'asc');
        } else if (sortOption === 'Prix: décroissant') {
          params.append('sortBy', 'prix');
          params.append('sortOrder', 'desc');
        }

        params.append('limit', productsPerPage.toString());
        params.append('offset', ((currentPage - 1) * productsPerPage).toString());

        const response = await axios.get(`${PRODUCTS_API_URL}?${params.toString()}`);

        const fetchedProducts = response.data.products || [];
        const fetchedTotalCount = typeof response.data.totalCount === 'number' ? response.data.totalCount : 0;

        const productsFormatted = fetchedProducts.map(p => ({
          ...p,
          image: p.image_url || 'https://placehold.co/400x300/CCCCCC/333333?text=No+Img',
          name: p.nom,
          price: p.prix
        }));

        setProducts(productsFormatted);
        setTotalProductsCount(fetchedTotalCount);
      } catch (err) {
        console.error('Erreur de chargement des produits:', err);
        setError('Impossible de charger les produits. Veuillez vérifier le backend. Affichage des données de démonstration.');
        setProducts([
          { id: 1, nom: 'Produit Démo 1', description: 'Description démo.', prix: 5.00, image: 'https://placehold.co/400x300/F0E68C/000000?text=Demo1', image_url: 'https://placehold.co/400x300/F0E68C/000000?text=Demo1', categorie_nom: 'Démo' },
          { id: 2, nom: 'Produit Démo 2', description: 'Description démo.', prix: 10.00, image: 'https://placehold.co/400x300/F0E68C/000000?text=Demo2', image_url: 'https://placehold.co/400x300/F0E68C/000000?text=Demo2', categorie_nom: 'Démo' },
        ]);
        setTotalProductsCount(2);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [debouncedSearchQuery, selectedCategory, priceRange, sortOption, currentPage]);

  // Effet pour charger les comptes de catégories (pour la sidebar)
  useEffect(() => {
    const fetchCategoryCounts = async () => {
      try {
        const response = await axios.get(CATEGORIES_COUNTS_API_URL);
        let updatedCategories = response.data.map(cat => ({
          name: cat.name || cat.nom_cat,
          count: cat.count
        }));
        const allProductsCount = updatedCategories.reduce((sum, cat) => sum + cat.count, 0);
        setDynamicCategories([{ name: 'Tous', count: allProductsCount }, ...updatedCategories.filter(cat => cat.name !== 'Tous')]);
      } catch (err) {
        console.error('Erreur lors du chargement des comptes de catégories:', err);
        setDynamicCategories([{ name: 'Tous', count: 0 }]);
      }
    };
    fetchCategoryCounts();
  }, []);

  // Effet pour charger les produits populaires (pour la sidebar)
  useEffect(() => {
    const fetchPopularProducts = async () => {
      try {
        const response = await axios.get(POPULAR_PRODUCTS_API_URL);
        const productsFormatted = response.data.map(p => ({
          ...p,
          image: p.image_url || 'https://placehold.co/60x60/CCCCCC/333333?text=No+Img',
          name: p.nom,
          price: p.prix
        }));
        setPopularProducts(productsFormatted);
      } catch (err) {
        console.error('Erreur lors du chargement des produits populaires:', err);
        setPopularProducts([
          { id: 1, name: 'Gâteau aux carottes (Démo)', price: 18.00, image: 'https://placehold.co/60x60/F0E68C/000000?text=Demo1' },
        ]);
      }
    };
    fetchPopularProducts();
  }, []);

  // Handlers pour les filtres et la pagination
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (categoryName) => {
    setSelectedCategory(categoryName);
    setCurrentPage(1);
  };

  const handlePriceRangeChange = (e) => {
    setPriceRange([0, parseInt(e.target.value)]);
    setCurrentPage(1);
  };

  const handleSortChange = (option) => {
    setSortOption(option);
    setShowSortOptions(false);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const totalPages = Math.ceil(totalProductsCount / productsPerPage);

  const resultsText = `Affichage ${Math.min(totalProductsCount, (currentPage - 1) * productsPerPage + 1)}-${Math.min(currentPage * productsPerPage, totalProductsCount)} sur ${totalProductsCount} résultats`;

  // Fonction pour rendre les boutons de pagination
  const renderPaginationButtons = () => {
    const pages = [];
    if (totalPages <= 1) return null;

    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (currentPage > 1) {
      pages.push(
        <button key="prev" className="pagination-button default" onClick={() => handlePageChange(currentPage - 1)}>
          &laquo;
        </button>
      );
    }

    if (startPage > 1) {
      pages.push(<button key={1} className={`pagination-button ${currentPage === 1 ? 'inactive' : 'default'}`} onClick={() => handlePageChange(1)}>1</button>);
      if (startPage > 2) {
        pages.push(<span key="dots-start" className="pagination-dots">...</span>);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          className={`pagination-button ${currentPage === i ? 'inactive' : 'default'}`}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </button>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(<span key="dots-end" className="pagination-dots">...</span>);
      }
      pages.push(<button key={totalPages} className={`pagination-button ${currentPage === totalPages ? 'inactive' : 'default'}`} onClick={() => handlePageChange(totalPages)}>{totalPages}</button>);
    }

    if (currentPage < totalPages) {
      pages.push(
        <button key="next" className="pagination-button default" onClick={() => handlePageChange(currentPage + 1)}>
          &raquo;
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="all-products-page-container">
      <h1 className="page-title">Tous nos produits</h1>
      <p className="page-subtitle">Découvrez l'intégralité de notre gamme de pains, viennoiseries et pâtisseries artisanales.</p>

      <div className="products-layout">
        {/* Sidebar pour les filtres */}
        <div className="sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">Recherche</h3>
            <form onSubmit={(e) => { e.preventDefault(); }}>
              <div className="search-input-wrapper">
                <input
                  type="text"
                  placeholder="Rechercher un produit..."
                  className="search-input"
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
                <button type="button" className="search-button">
                  <i className="fas fa-search"></i>
                </button>
              </div>
            </form>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Catégories</h3>
            <ul>
              {dynamicCategories.map((category, index) => (
                <li key={index} className="category-list-item">
                  <button
                    className={`category-button ${selectedCategory === category.name ? 'active' : ''}`}
                    onClick={() => handleCategoryChange(category.name)}
                  >
                    {category.name}
                  </button>
                  <span className="category-count">{category.count}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Filtrer par prix</h3>
            <div className="price-filter-controls">
              <div className="price-filter-display">
                Prix: {priceRange[0]}Ar - {priceRange[1]}Ar
              </div>
            </div>
            <div className="price-range-slider-wrapper">
              <input
                type="range"
                min="0"
                max="50000"
                step="1"
                value={priceRange[1]}
                onChange={handlePriceRangeChange}
                className="price-range-slider"
              />
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Produits Populaires</h3>
            <ul>
              {popularProducts.map((product) => (
                <li key={product.id} className="top-product-item">
                  <img src={product.image} alt={product.name} className="top-product-image" />
                  <div>
                    <h4 className="top-product-name">{product.name}</h4>
                    <p className="top-product-price">{product.price.toFixed(2)}Ar</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Tags Populaires</h3>
            <div className="tags-container">
              {tags.map((tag, index) => (
                <button key={index} className="tag-button">
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grille des produits */}
        <div className="products-grid-main">
          <div className="products-grid-header">
            <p className="results-text">{resultsText}</p>
            <div className="sort-dropdown-wrapper">
              <button
                className="sort-dropdown-button"
                onClick={() => setShowSortOptions(!showSortOptions)}
              >
                <span>{sortOption}</span>
                <i className={`fas sort-dropdown-icon ${showSortOptions ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
              </button>
              {showSortOptions && (
                <div className="sort-dropdown-menu">
                  <ul className="sort-dropdown-list">
                    {['Tri par défaut', 'Prix: croissant', 'Prix: décroissant', 'Popularité', 'Nouveautés'].map((option) => (
                      <li key={option}>
                        <button
                          className="sort-dropdown-item-button"
                          onClick={() => handleSortChange(option)}
                        >
                          {option}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {error && (
            <p className="error-message">{error}</p>
          )}

          <div className="products-grid">
            {products.length > 0 ? (
              products.map((product) => (
                <ProductCard key={product.id} product={product} handleAddToCart={() => addToCart(product)} />
              ))
            ) : (
              !loading && !error && <p className="no-products-message">Aucun produit trouvé correspondant à vos critères.</p>
            )}
          </div>

          <div className="pagination-container">
            <div className="pagination-buttons">
              {renderPaginationButtons()}
            </div>
          </div>

          {loading && (
            <div className="products-grid-overlay">
              <LoadingSpinner />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AllProductsPage;
