// src/components/HomePage/index.jsx
import React, { useState, useEffect, use, useContext } from 'react';
import ProductCard from '../ProductCard';
import LoadingSpinner from '../LoadingSpinner';
import './HomePage.css';
import axios from 'axios';
import { NotificationContext } from '../../App';


function HomePage({ addToCart }) {
  // MODIFIÉ : products contiendra désormais les produits de la page COURANTE (pas tous les produits)
  const [products, setProducts] = useState([]);
  const [dynamicCategories, setDynamicCategories] = useState([]); 
  const [topProducts , setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalProductsCount, setTotalProductsCount] = useState(0);

  // ÉTATS DES FILTRES ET TRI (restent inchangés côté frontend)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [priceRange, setPriceRange] = useState([0, 500000]);
  const [sortOption, setSortOption] = useState('Tri par défaut');
  const [showSortOptions, setShowSortOptions] = useState(false);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  // ÉTATS DE PAGINATION (restent inchangés côté frontend)
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

    const addNotification = useContext(NotificationContext);
  // DONNÉES STATIQUES : CATÉGORIES (pour l'affichage du filtre)
  const categories = [
    { name: 'Tous', count: 0 },
    { name: 'Pains', count: 0 },
    { name: 'Viennoiseries', count: 0 },
    { name: 'Pâtisseries', count: 0 },
  ];

  const tags = [
    'Bagel', 'Bâton de pain', 'Croissant', 'Pain français',
    'Biologique', 'Lait', 'Pain de blé', 'Petit pain'
  ];

  const recentPosts = [
    {
      id: 1,
      title: 'Recette de carrot cake épicé: Goûtez-le au petit-déjeuner',
      date: '15 Juin 2024',
      image: 'https://readdy.ai/api/search-image?query=Delicious%20spiced%20carrot%20cake%20with%20cream%20cheese%20frosting%20being%20served%20for%20breakfast%20with%20coffee%2C%20styled%20food%20photography%20with%20soft%20natural%20lighting&width=80&height=80&seq=18&orientation=squarish'
    },
    {
      id: 2,
      title: 'Recette économique: Goûtez-le au petit-déjeuner',
      date: '10 Juin 2024',
      image: 'https://readdy.ai/api/search-image?query=Budget-friendly%20breakfast%20spread%20with%20freshly%20baked%20bread%20and%20pastries%2C%20styled%20food%20photography%20with%20coffee%20and%20fruits%2C%20soft%20natural%20lighting&width=80&height=80&seq=19&orientation=squarish'
    }
  ];

  const instagramPhotos = [
    'https://readdy.ai/api/search-image?query=Artisanal%20bakery%20products%20beautifully%20arranged%20for%20social%20media%2C%20freshly%20baked%20bread%20and%20pastries%20with%20professional%20food%20styling%20and%20soft%20natural%20lighting&width=100&height=100&seq=20&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Close-up%20of%20hands%20kneading%20bread%20dough%20in%20rustic%20bakery%20setting%2C%20flour%20dusted%20workspace%20with%20soft%20natural%20lighting%20for%20Instagram%20aesthetic&width=100&height=100&seq=21&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Freshly%20baked%20croissants%20and%20pastries%20arranged%20on%20wooden%20surface%20with%20coffee%2C%20styled%20food%20photography%20with%20soft%20natural%20lighting%20for%20social%20media&width=100&height=100&seq=22&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Artisanal%20sourdough%20bread%20with%20perfect%20scoring%20pattern%2C%20freshly%20baked%20with%20steam%20rising%2C%20professional%20food%20photography%20with%20soft%20natural%20lighting&width=100&height=100&seq=23&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Rustic%20bakery%20display%20with%20variety%20of%20fresh%20breads%20and%20pastries%2C%20styled%20food%20photography%20with%20warm%20lighting%20for%20Instagram%20aesthetic&width=100&height=100&seq=24&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Close-up%20of%20perfectly%20laminated%20croissant%20layers%2C%20buttery%20pastry%20texture%20detail%2C%20professional%20food%20photography%20with%20soft%20natural%20lighting&width=100&height=100&seq=25&orientation=squarish'
  ];

    // NOUVEAU: Images pour le slider du Hero Section
  const heroImages = [
    '../../../public/images/product1.jpg',
    '../../../public/images/product2.jpg',
    '../../../public/images/product3.jpg',
    '../../../public/images/product8.jpg',
    '../../../public/images/product9.jpg'
  ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
    // Effet pour l'auto-slider des images du Hero Section
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) =>
        (prevIndex + 1) % heroImages.length
      );
    }, 10000); // Change l'image toutes les 5 secondes

    return () => clearInterval(interval); // Nettoyage de l'intervalle lors du démontage du composant
  }, [heroImages.length]); // Dépend de la longueur du tableau pour se réexécuter si les images changent


  const PRODUCTS_API_URL = 'http://localhost:5000/api/products';
  const TOP_PRODUCTTS_API_URL = 'http://localhost:5000/api/categories/popular';
  const CATEGORIES_COUNTS_API_URL = 'http://localhost:5000/api/categories/public-counts'; 

    // NOUVEAU: Effet pour débouncer le champ de recherche
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, ); // Délai de 500ms

    // Nettoyage : annule le timeout si la valeur de recherche change avant le délai
    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]); 


  // EFFET POUR CHARGER LES PRODUITS (avec filtres, tri, pagination)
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

        // Assurez-vous que les produits ont un 'image' et 'name' pour correspondre à ProductCard
        const productsFormatted = fetchedProducts.map(p => ({
          ...p,
          image: p.imageURL || 'https://placehold.co/400x300/CCCCCC/333333?text=No+Img',
          name: p.nom,
          price: p.prix
        }));

        setProducts(productsFormatted);
        setTotalProductsCount(fetchedTotalCount);

        setError(null);
      } catch (err) {
         const errorMessage = 'Impossible de charger les produits depuis le serveur. Assurez-vous que le backend est démarré et accessible à ' + API_URL + '. Affichage des données de démonstration.';
        addNotification('danger', errorMessage); 
        console.error('Erreur de chargement des produits:', err);


        setProducts([
          { id: 1, nom: 'Baguette Tradition (Démo)', description: 'Notre baguette croustillante.', prix: 1.20, image: 'https://placehold.co/400x300/F0E68C/000000?text=Baguette+Demo', image_url: 'https://placehold.co/400x300/F0E68C/000000?text=Baguette+Demo', categorie_nom: 'Pains' },
          { id: 2, nom: 'Croissant au Beurre (Démo)', description: 'Un classique feuilleté.', prix: 0.95, image: 'https://placehold.co/400x300/F0E68C/000000?text=Croissant+Demo', image_url: 'https://placehold.co/400x300/F0E68C/000000?text=Croissant+Demo', categorie_nom: 'Viennoiseries' },
        ]);
        setTotalProductsCount(2);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchQuery, selectedCategory, priceRange, sortOption, currentPage, addNotification]); // L'effet s'exécute lorsque ces états changent

  // NOUVEL EFFET : Pour charger les comptes de catégories une seule fois au montage
  useEffect(() => {
    const fetchCategoryCounts = async () => {
      try {
        const response = await axios.get(CATEGORIES_COUNTS_API_URL);
        setDynamicCategories(response.data);
      } catch (err) {
        console.error('Erreur lors du chargement des comptes de catégories:', err);
        setDynamicCategories([]);
      }
    };

    fetchCategoryCounts();
  }, []); // Ce tableau vide assure que cet effet ne s'exécute qu'une fois au montage

  useEffect(() => {
    const fetchTopProduct = async () => {
      try {
        const response = await axios.get(TOP_PRODUCTTS_API_URL);
        setTopProducts(response.data); 
      } catch (err) {
        console.error('Erreur lors du chargement produit à la base', err);
        setTopProducts([]);
      }
    };

   fetchTopProduct();
  }, []); 



  // GESTIONNAIRES DE FILTRES ET TRI (restent inchangés)
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Réinitialise la page à 1 lors d'une nouvelle recherche
  };

  const handleCategoryChange = (categoryName) => {
    setSelectedCategory(categoryName);
    setCurrentPage(1);
  };

  const handlePriceRangeChange = (e) => {
    setPriceRange([0, parseInt(e.target.value)]);
    setCurrentPage(1); // Réinitialise la page à 1 lors d'un changement de prix
  };

  const handleSortChange = (option) => {
    setSortOption(option);
    setShowSortOptions(false);
    setCurrentPage(1); // Réinitialise la page à 1 lors d'un nouveau tri
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // MODIFIÉ : LOGIQUE DE PAGINATION (utilise totalProductsCount du backend)
  const totalPages = Math.ceil(totalProductsCount / productsPerPage);

  // MODIFIÉ : TEXTE DYNAMIQUE DES RÉSULTATS DE RECHERCHE/FILTRAGE (utilise totalProductsCount)
  const resultsText = `Affichage ${Math.min(totalProductsCount, (currentPage - 1) * productsPerPage + 1)}-${Math.min(currentPage * productsPerPage, totalProductsCount)} sur ${totalProductsCount} résultats`;

  // FONCTION DE RENDU DES BOUTONS DE PAGINATION (utilise totalPages)
  const renderPaginationButtons = () => {
    const pages = [];
    if (totalPages <= 1) return null;

    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (currentPage <= 3) {
      endPage = Math.min(totalPages, 5);
    } else if (currentPage >= totalPages - 2) {
      startPage = Math.max(1, totalPages - 4);
    }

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
    <>
      {/* Hero Section */}
      <section style={{ 
          backgroundImage: `url('${heroImages[currentImageIndex]}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          objectFit: 'cover',
          transition: 'background-image 2s ease-in-out' 
        }}
        className="hero-section"
      >
        <div className="hero-content-wrapper">
          <div className="hero-text-box">
            <h1 className="hero-title">Produits</h1>
            <p className="hero-description">Découvrez notre sélection de pains et pâtisseries artisanaux, préparés chaque jour avec des ingrédients frais et de qualité.</p>
            <div className="hero-buttons">
              <button className="btn-primary">
                Voir tous les produits
              </button>
              <button className="btn-secondary">
                En savoir plus
              </button>
            </div>
          </div>
        </div>
        <div className="hero-pagination">
          {heroImages.map((_, index) => (
            <button
              key={index}
              className={`hero-pagination-dot ${currentImageIndex === index ? 'active' : ''}`}
              onClick={() => setCurrentImageIndex(index)} // Permet de changer manuellement d'image
            ></button>
          ))}
        </div>
      </section>

      {/* Products Section */}
      <section className="products-section">
        <div className="products-layout">
          {/* Sidebar */}
          <div className="sidebar">
            {/* Search */}
            <div className="sidebar-section">
              {/* Utilise un formulaire pour la barre de recherche */}
              <form onSubmit={(e) => { e.preventDefault(); /* Empêche l'actualisation de la page */ }}>
                <div className="search-input-wrapper">
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    className="search-input"
                    value={searchQuery}
                    onChange={handleSearchChange}
                  />
                  {/* Assurez-vous que le bouton est de type "button" pour éviter la soumission de formulaire */}
                  <button type="button" className="search-button">
                    <i className="fas fa-search"></i>
                  </button>
                </div>
              </form>
            </div>

            {/* Categories */}
            <div className="sidebar-section">
              <h3 className="sidebar-title">Catégories</h3>
              <ul>
                {dynamicCategories.map((category, index) => (
                  <li key={index} className="category-list-item">
                    <button
                      className={`category-button ${selectedCategory === category.nom ? 'active' : ''}`}
                      onClick={() => handleCategoryChange(category.nom)}
                    >
                      {category.nom}
                    </button>
                    {/* REMARQUE : `category.count` est statique ici. Pour être dynamique, il faudrait
                       soit une API dédiée pour les catégories avec leurs counts, soit un calcul complexe côté client. */}
                    <span className="category-count">{category.count}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price Filter */}
            <div className="sidebar-section">
              <h3 className="sidebar-title">Filtrer par prix</h3>
              <div className="price-filter-controls">
                <button className="btn-primary">
                  Filtrer
                </button>
                <div className="price-filter-display">
                  Prix: 0Ar - {priceRange[1]}Ar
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

            {/* Top Products */}
            <div className="sidebar-section">
              <h3 className="sidebar-title">Produits populaires</h3>
              <ul>
                {/* NOUVEAU : Utilise le tableau 'topProducts' STATIC pour l'affichage */}
                {topProducts.map((product, id) => (
                  <li key={id} className="top-product-item">
                    <img src={product.imageURL} alt={product.nom} className="top-product-image" />
                    <div>
                      <h4 className="top-product-name">{product.nom}</h4>
                      <p className="top-product-price">{product.prix}Ar</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tags (pas de logique de filtrage implémentée ici pour l'instant) */}
            <div>
              <h3 className="sidebar-title">Tags</h3>
              <div className="tags-container">
                {tags.map((tag, index) => (
                  <button
                    key={index}
                    className="tag-button"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Products Grid Main Area */}
          <div className="products-grid-main">
            {/* Sorting and Results Display */}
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
                      {['Tri par défaut', 'Prix: croissant', 'Prix: décroissant'].map((option) => (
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
            {/* Products Grid */}
            <div className="products-grid">
              {products.length > 0 ? (
                // MODIFIÉ : Affiche directement les produits de l'état 'products' (qui sont déjà paginés par le backend)
                products.map((product) => (
                  <ProductCard key={product.id} product={product} handleAddToCart={addToCart} />
                ))
              ) : (
                <p className="no-products-message">Aucun produit trouvé correspondant à vos critères.</p>
              )}
                
            </div>

            {/* Pagination */}
            <div className="pagination-container">
              <div className="pagination-buttons">
                {renderPaginationButtons()}
              </div>
            </div>
            {/* NOUVEAU: Overlay de chargement */}
            {loading && (
              <div className="products-grid-overlay">
                <LoadingSpinner />
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default HomePage;
