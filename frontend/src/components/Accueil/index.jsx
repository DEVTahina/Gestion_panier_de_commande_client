// src/components/Accueil/index.jsx
// NOMBRE DE NOTIFICATIONS GÉRÉES DANS CE COMPOSANT : 0 (page statique, pas de logique API/utilisateur)

import React, { useEffect, useRef } from 'react'; // IMPORTE useEffect ET useRef POUR LES ANIMATIONS GSAP
import { Link } from 'react-router-dom';
import { gsap } from 'gsap'; // IMPORTE GSAP
import { ScrollTrigger } from 'gsap/ScrollTrigger'; // IMPORTE ScrollTrigger POUR LES ANIMATIONS AU DÉFILEMENT
import './Accueil.css'; // ASSUREZ-VOUS QUE CE FICHIER CSS EST CRÉÉ

gsap.registerPlugin(ScrollTrigger); // ENREGISTRE LE PLUGIN ScrollTrigger

function Accueil({ addToCart }) { // REÇOIT addToCart AU CAS OÙ DES PRODUITS DÉMONSTRATION SONT AFFICHÉS
  // RÉFÉRENCES POUR LES ÉLÉMENTS À ANIMER AVEC GSAP
  const heroContentRef = useRef(null);
  const aboutSectionRef = useRef(null);
  const aboutImageRef = useRef(null);
  const ctaSectionRef = useRef(null);

  useEffect(() => {
    // ANIMATION DE LA SECTION HÉROÏQUE À L'ENTRÉE DE LA PAGE
    gsap.fromTo(
      heroContentRef.current,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", delay: 0.5 }
    );
    gsap.fromTo(
      heroContentRef.current.querySelectorAll('.accueil-hero-buttons a'), // CLASSE MODIFIÉE
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", stagger: 0.2, delay: 1.2 }
    );

    // ANIMATION DE LA SECTION "À PROPOS" LORS DU DÉFILEMENT
    gsap.fromTo(
      aboutSectionRef.current,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: aboutSectionRef.current,
          start: "top 80%", // COMMENCE L'ANIMATION QUAND LE HAUT DE LA SECTION EST À 80% DU HAUT DE LA VUE
          toggleActions: "play none none reverse", // JOUE QUAND ENTRÉE, REVERSE QUAND SORTIE
        },
      }
    );

    // ANIMATION DE L'IMAGE "À PROPOS" LORS DU DÉFILEMENT
    gsap.fromTo(
      aboutImageRef.current,
      { scale: 0.8, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 1.2,
        ease: "back.out(1.7)",
        scrollTrigger: {
          trigger: aboutImageRef.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      }
    );

    // ANIMATION DE LA SECTION "APPEL À L'ACTION" LORS DU DÉFILEMENT
    gsap.fromTo(
      ctaSectionRef.current,
      { opacity: 0, y: 50, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ctaSectionRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      }
    );

  }, []); // LE TABLEAU DE DÉPENDANCES VIDE ASSURE QUE L'EFFET NE S'EXÉCUTE QU'UNE FOIS AU MONTAGE

  return (
    <div className="accueil-container">
      <section className="accueil-hero-section"> {/* CLASSE MODIFIÉE */}
        <div ref={heroContentRef} className="accueil-hero-content"> {/* CLASSE MODIFIÉE */}
          <h1 className="accueil-hero-title">BIENVENUE À LA BOULANGERIE EN LIGNE</h1> {/* CLASSE MODIFIÉE */}
          <p className="accueil-hero-subtitle">Découvrez des saveurs artisanales, préparées avec passion.</p> {/* CLASSE MODIFIÉE */}
          <div className="accueil-hero-buttons"> 
            {/* <Link to="/" className="accueil-btn-primary"> 
              VOIR NOS PRODUITS
            </Link> */}
            <Link to="/products" className="accueil-btn-secondary"> 
              COMMENCER MES ACHATS
            </Link>
          </div>
        </div>
      </section>

      <section ref={aboutSectionRef} className="accueil-about-section"> {/* CLASSE MODIFIÉE */}
        <div className="accueil-about-content"> {/* CLASSE MODIFIÉE */}
          <h2 className="accueil-section-heading">À PROPOS DE NOUS</h2> {/* CLASSE MODIFIÉE */}
          <p className="accueil-section-description"> {/* CLASSE MODIFIÉE */}
            Depuis 2010, La Boulangerie en Ligne est votre destination pour des produits de boulangerie frais et de haute qualité.
            Nous utilisons uniquement les meilleurs ingrédients locaux pour créer des pains, pâtisseries et viennoiseries qui raviront vos papilles.
            Chaque jour, nos artisans boulangers mettent tout leur savoir-faire pour vous offrir une expérience gustative inoubliable.
            De la baguette croustillante au croissant feuilleté, chaque bouchée raconte une histoire de tradition et de passion.
          </p>
          <img
            ref={aboutImageRef} // AJOUT DE LA RÉFÉRENCE POUR L'IMAGE
            src="../../../public/images/product1.jpg"
            alt="Intérieur de la boulangerie"
            className="accueil-about-image" 
            onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/600x400/CCCCCC/333333?text=Image+Non+Dispo'; }}
          />
        </div>
      </section>

      <section ref={ctaSectionRef} className="accueil-call-to-action-section"> {/* CLASSE MODIFIÉE */}
        <h2 className="accueil-section-heading-white">PRÊT À COMMANDER ?</h2> {/* CLASSE MODIFIÉE */}
        <p className="accueil-section-description-white">Explorez notre catalogue et faites-vous livrer la fraîcheur directement chez vous !</p> {/* CLASSE MODIFIÉE */}
        <Link to="/products" className="accueil-btn-secondary-white"> {/* CLASSE MODIFIÉE */}
          COMMENCER MES ACHATS
        </Link>
      </section>
    </div>
  );
}

export default Accueil;
