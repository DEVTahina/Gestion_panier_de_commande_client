// src/components/Footer/index.jsx
import React, { useEffect, useState } from 'react';
import './Footer.css'; // Importe le CSS spécifique au Footer
import axios from 'axios';

function Footer() {
  const [recentPost, setRecentPosts] = useState([]);
  const instagramPhotos = [
    'https://readdy.ai/api/search-image?query=Artisanal%20bakery%20products%20beautifully%20arranged%20for%20social%20media%2C%20freshly%20baked%20bread%20and%20pastries%20with%20professional%20food%20styling%20and%20soft%20natural%20lighting&width=100&height=100&seq=20&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Close-up%20of%20hands%20kneading%20bread%20dough%20in%20rustic%20bakery%20setting%2C%20flour%20dusted%20workspace%20with%20soft%20natural%20lighting%20for%20Instagram%20aesthetic&width=100&height=100&seq=21&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Freshly%20baked%20croissants%20and%20pastries%20arranged%20on%20wooden%20surface%20with%20coffee%2C%20styled%20food%20photography%20with%20soft%20natural%20lighting%20for%20social%20media&width=100&height=100&seq=22&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Artisanal%20sourdough%20bread%20with%20perfect%20scoring%20pattern%2C%20freshly%20baked%20with%20steam%20rising%2C%20professional%20food%20photography%20with%20soft%20natural%20lighting&width=100&height=100&seq=23&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Rustic%20bakery%20display%20with%20variety%20of%20fresh%20breads%20and%20pastries%2C%20styled%20food%20photography%20with%20warm%20lighting%20for%20Instagram%20aesthetic&width=100&height=100&seq=24&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Close-up%20of%20perfectly%20laminated%20croissant%20layers%2C%20buttery%20pastry%20texture%20detail%2C%20professional%20food%20photography%20with%20soft%20natural%20lighting&width=100&height=100&seq=25&orientation=squarish'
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
    },

    {
      id: 3,
      title: 'Recette de carrot cake épicé: Goûtez-le au petit-déjeuner',
      date: '15 Juin 2024',
      image: 'https://readdy.ai/api/search-image?query=Delicious%20spiced%20carrot%20cake%20with%20cream%20cheese%20frosting%20being%20served%20for%20breakfast%20with%20coffee%2C%20styled%20food%20photography%20with%20soft%20natural%20lighting&width=80&height=80&seq=18&orientation=squarish'
    },
    {
      id: 4,
      title: 'Recette économique: Goûtez-le au petit-déjeuner',
      date: '10 Juin 2024',
      image: 'https://readdy.ai/api/search-image?query=Budget-friendly%20breakfast%20spread%20with%20freshly%20baked%20bread%20and%20pastries%2C%20styled%20food%20photography%20with%20coffee%20and%20fruits%2C%20soft%20natural%20lighting&width=80&height=80&seq=19&orientation=squarish'
    }
  ];
/*
useEffect(()=>{
  axios.get('http://localhost:5000/recent-post')
  .then(res=>{
    setRecentPosts(res.data);
    console.log(res.data);
  })
  .catch(err=>console.log(err));
})
*/
  return (
    <footer className="app-footer">
      <div className="footer-content-wrapper">
        <div className="footer-grid">
          {/* About */}
          <div>
            <h3 className="footer-section-title">Mof'Apps</h3>
            <p className="footer-about-text">
              Artisans boulangers passionnés depuis 2010, nous créons des pains et des pâtisseries artisanaux avec des ingrédients frais et locaux chaque jour.
            </p>
            <div className="footer-social-links">
              <a href="#" className="social-icon">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" className="social-icon">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="social-icon">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" className="social-icon">
                <i className="fab fa-pinterest"></i>
              </a>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="footer-section-title">Contact</h3>
            <ul className="footer-contact-list">
              <li className="footer-contact-item">
                <i className="fas fa-map-marker-alt footer-contact-icon"></i>
                <span>456 Rue Raseta, Fianarantsoa 301, Madagascar</span>
              </li>
              <li className="footer-contact-item">
                <i className="fas fa-phone footer-contact-icon"></i>
                <span>+33 1 23 45 67 89</span>
              </li>
              <li className="footer-contact-item">
                <i className="fas fa-envelope footer-contact-icon"></i>
                <span>bonjour@mofopps.com</span>
              </li>
            </ul>
          </div>

          {/* Instagram Feed */}
          <div>
            <h3 className="footer-section-title">Photos Instagram</h3>
            <div className="footer-instagram-grid">
              {instagramPhotos.map((photo, index) => (
                <a key={index} href="#" className="instagram-photo-link">
                  <img
                    src={photo}
                    alt="Instagram"
                    className="instagram-photo"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Posts */}
        <div className="recent-posts-section">
          <h3 className="footer-section-title">Articles récents</h3>
          <div className="recent-posts-grid">
            {recentPosts.map((post) => (
              <div key={post.id} className="recent-post-item">
                <img src={post.image} alt={post.title} className="recent-post-image" />
                <div>
                  <h4 className="recent-post-title">
                    <a href="#" className="recent-post-link">{post.title}</a>
                  </h4>
                  <p className="recent-post-date">{post.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter */}
        <div className="newsletter-section">
          <div className="newsletter-content">
            <div className="newsletter-text-content">
              <h3 className="newsletter-heading">Recette du jour</h3>
              <p className="newsletter-description">Inscrivez-vous pour recevoir nos meilleures recettes</p>
            </div>
            <div className="newsletter-form-wrapper">
              <div className="newsletter-form">
                <input
                  type="email"
                  placeholder="Votre email"
                  className="newsletter-input"
                />
                <button className="newsletter-button">
                  S'inscrire
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="copyright-section">
          <p> Site réalliser par © DEV Tahina | Merci,de Consulter Mon Site</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
