// src/components/AdminDashboard/index.jsx
import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

import './AdminDashboard.css';

import LoadingSpinner from '../LoadingSpinner';
import { NotificationContext } from '../../App'; 
import { Pie, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  PointElement,
  LineElement
} from 'chart.js';
import { gsap } from 'gsap';

ChartJS.register(
    ArcElement, 
    Tooltip, 
    Legend, 
    CategoryScale, 
    LinearScale, 
    BarElement, 
    Title,
    PointElement,
    LineElement
);


function AdminDashboard() {
  const navigate = useNavigate();
  const addNotification = useContext(NotificationContext);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  const [summaryStats, setSummaryStats] = useState({
    total_orders: 0,
    total_revenue: 0,
    total_products_sold: 0,
    total_users: 0
  });
  const [ordersByStatus, setOrdersByStatus] = useState([]);
  const [salesByPeriod, setSalesByPeriod] = useState([]);
  const [newUsersByPeriod, setNewUsersByPeriod] = useState([]);
  const [topSellingProducts, setTopSellingProducts] = useState([]);
  const [odersByPeriod, setOrdersByPeriod] = useState([]); 

  const [salesInsights, setSalesInsights] = useState('');
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());

  // Références pour les animations GSAP
  const dashboardRef = useRef(null);
  const kpiCardsRef = useRef([]);
  const chartCardsRef = useRef([]);

  // Effet pour vérifier l'authentification et le rôle admin
  useEffect(() => {
    const verifyAdmin = async () => {
      const token = localStorage.getItem('accessToken');
      const storedUser = localStorage.getItem('user');

      if (!token || !storedUser) {
        addNotification('danger', 'Veuillez vous connecter pour accéder au tableau de bord administrateur.');
        navigate('/login');
        return;
      }

      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.role !== 'admin') {
        addNotification('danger', 'Accès non autorisé. Vous n\'avez pas les permissions d\'administrateur.');
        navigate('/');
        return;
      }
      setUser(parsedUser);

      fetchStats(token);
    };

    let isMounted = true;
    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, [navigate, addNotification]);

  // Fonction pour récupérer toutes les statistiques
  const fetchStats = async (token) => {
    setLoading(true);
    setError(null);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // Récupération des statistiques sommaires
      const summaryRes = await axios.get('http://localhost:5000/api/stats/summary-sales', { headers });
      setSummaryStats(summaryRes.data);

      // Récupération des commandes par statut
      const ordersByStatusRes = await axios.get('http://localhost:5000/api/stats/orders-by-status', { headers });
      setOrdersByStatus(ordersByStatusRes.data);

      // Récupération des produits les plus vendus
      const topProductsRes = await axios.get('http://localhost:5000/api/stats/top-selling-products?limit=5', { headers });
      setTopSellingProducts(topProductsRes.data);
      //console.log(topProductsRes.data); // Pour débogage, voir les données brutes
      

      // C'est ici que les données du backend sont stockées pour le graphique des ventes.
      const salesByPeriodRes = await axios.get('http://localhost:5000/api/stats/sales-by-period?period=monthly', { headers });
      setSalesByPeriod(salesByPeriodRes.data);
      //console.log(salesByPeriodRes.data); 
      

      // Récupération des nouveaux utilisateurs par période
      const newUsersRes = await axios.get('http://localhost:5000/api/stats/new-users-by-period?period=monthly', { headers });
      setNewUsersByPeriod(newUsersRes.data);

      // Récupération du nombre total d'utilisateurs
      const usersRes = await axios.get('http://localhost:5000/api/users', { headers });
      setSummaryStats(prev => ({ ...prev, total_users: usersRes.data.length }));


       // TEMPORAIRE: Génération de données mockées pour les commandes par mois si l'API n'existe pas encore
      const monthlyLabels = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUNE', 'JULY', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      const mockOrdersByMonth = monthlyLabels.map((month, index) => {
        const currentMonth = new Date().getMonth(); // Mois actuel (0-indexé)
        const year = new Date().getFullYear();
        const periodLabel = `${year}-${(index + 1).toString().padStart(2, '0')}`;
        let totalOrders = Math.floor(Math.random() * 80) + 20; // Commandes aléatoires entre 20 et 99
        if (index > currentMonth) {
          totalOrders = 0;
        }
        return { period_label: periodLabel, total_orders: totalOrders };
      });
      setOrdersByPeriod(mockOrdersByMonth);
      


    } catch (err) {
      console.error('Erreur lors du chargement des statistiques:', err);
      let errorMessage = 'Impossible de charger les statistiques.';
      if (axios.isAxiosError(err) && err.response) {
        if (err.response.status === 404) {
          errorMessage = `Erreur: La ressource statistique n'a pas été trouvée. Vérifiez les URLs du backend. (Status: ${err.response.status})`;
        } else if (err.response.status === 403) {
          errorMessage = `Erreur: Accès non autorisé aux statistiques. (Status: ${err.response.status})`;
        } else if (err.response.data && err.response.data.message) {
          errorMessage = `Erreur: ${err.response.data.message} (Status: ${err.response.status})`;
        } else {
          errorMessage = `Erreur serveur lors du chargement des statistiques. (Status: ${err.response.status})`;
        }
      } else {
        errorMessage = `Erreur réseau ou inconnue: ${err.message}. Impossible de charger les statistiques.`;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };


  // --- Logique du calendrier dynamique ---
  // Fonction pour générer les jours du mois pour le calendrier
  const generateCalendarDays = useCallback((year, month) => {
    const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0: Dimanche, 1: Lundi, etc.
    const daysInMonth = new Date(year, month + 1, 0).getDate(); // Dernier jour du mois

    const days = [];
    // Ajouter des cellules vides pour le décalage du premier jour (la semaine commence le Lundi en France)
    // Ajuster si le premier jour est Dimanche (0), Lundi (1)...
    const startOffset = (firstDayOfMonth === 0) ? 6 : firstDayOfMonth - 1; // Si Dimanche (0), décaler de 6. Sinon, décaler de (jour - 1)
    for (let i = 0; i < startOffset; i++) {
      days.push(null); // Représente une cellule vide
    }

    // Ajouter les jours du mois
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  }, []);


  // Jours à afficher pour le mois actuel du calendrier
  const calendarDays = generateCalendarDays(
    currentCalendarDate.getFullYear(),
    currentCalendarDate.getMonth()
  );

  // Gérer le changement de mois du calendrier
  const handleMonthChange = (offset) => {
    setCurrentCalendarDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + offset);
      return newDate;
    });
  };

  
  // Obtenir le nom du mois et l'année pour l'affichage
  const calendarMonthYear = currentCalendarDate.toLocaleString('fr-FR', {
    month: 'long',
    year: 'numeric'
  });

  const today = new Date(); // Date d'aujourd'hui pour le surlignage


  // Effet pour récupérer les insights de vente// Fonction pour générer les insights des ventes via l'API Gemini
  const generateSalesInsights = async () => {
    setLoadingInsights(true);
    setSalesInsights(''); // Réinitialise les insights précédents

    try {
      // Formatte les données de ventes pour le LLM
      const salesDataString = salesByPeriod.map(item => {
        const [year, month] = item.period_label.split('-');
        const monthName = new Date(year, parseInt(month) - 1, 1).toLocaleString('fr-FR', { month: 'long', year: 'numeric' });
        return `${monthName}: ${item.total_sales.toLocaleString('fr-MG', { style: 'currency', currency: 'MGA' })}`;
      }).join('\n');

      const prompt = `Analyse les données de ventes mensuelles suivantes pour une boulangerie et fournis un résumé concis des tendances clés, des mois de pic et des mois faibles. Propose une brève observation ou une suggestion d'action basée sur ces tendances. Rédige ta réponse en français courant.
      
      Données de ventes:\n${salesDataString}`;

      let chatHistory = [];
      chatHistory.push({ role: "user", parts: [{ text: prompt }] });

      const payload = { contents: chatHistory };
      const apiKey = ""; // Canvas fournira la clé API au moment de l'exécution
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      
      if (result.candidates && result.candidates.length > 0 &&
          result.candidates[0].content && result.candidates[0].content.parts &&
          result.candidates[0].content.parts.length > 0) {
        const text = result.candidates[0].content.parts[0].text;
        setSalesInsights(text);
      } else {
        setSalesInsights('Impossible de générer des insights. Structure de réponse LLM inattendue.');
        console.error('Erreur: Structure de réponse LLM inattendue', result);
      }
    } catch (err) {
      console.error('Erreur lors de l\'appel à l\'API Gemini:', err);
      setSalesInsights('Erreur lors de la génération des insights: ' + err.message);
    } finally {
      setLoadingInsights(false);
    }
  };

  

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="admin-dashboard-container">
        <h1 className="admin-dashboard-title">Tableau de Bord Administrateur</h1>
        <p className="error-message p-8 text-center text-red-600 border border-red-300 rounded-lg bg-red-50">
          {error}
          <br/>
          Veuillez vous assurer que le serveur backend est en cours d'exécution et que toutes les routes API sont correctement configurées et accessibles.
        </p>
        <Link to="/" className="text-blue-500 hover:underline block text-center mt-4">Retour à l'accueil</Link>
      </div>
    );
  }

  // PRÉPARATION DES DONNÉES POUR LE GRAPHIQUE DES COMMANDES PAR STATUT (PIE CHART - le "45%" du modèle)
  const ordersByStatusData = {
    labels: ordersByStatus.map(s => s.statut.replace('_', ' ').charAt(0).toUpperCase() + s.statut.replace('_', ' ').slice(1)),
    datasets: [
      {
        data: ordersByStatus.map(s => s.count),
        backgroundColor: [
          '#f59e0b', // orange du modèle
          '#0A1D37', // bleu foncé du modèle
          '#8793A8', // gris pour les autres statuts
          '#D0D5DC', // gris clair
          '#A7B3C4'  // gris moyen
        ],
        borderColor: '#fff',
        borderWidth: 2,
        hoverOffset: 10,
      },
    ],
  };

  const ordersByStatusOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Cache la légende par défaut pour le design du modèle
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed !== null) {
              label += context.parsed + ' commandes';
            }
            return label;
          },
          afterLabel: function(context) {
            // Afficher le pourcentage
            const total = context.dataset.data.reduce((sum, val) => sum + val, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1) + '%';
            return `(${percentage})`;
          }
        }
      }
    }
  };

  const monthlyLabels = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUNE', 'JULY', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  // Agrège les ventes par année et par mois dans un objet temporaire
  const salesAggregatedByYearMonth = {};
  salesByPeriod.forEach(item => {
    // S'assure que l'année existe dans l'objet d'agrégation
    const year = item.period_label.substring(0, 4); // Extrait l'année de '2025-01'
    const month = parseInt(item.period_label.substring(5, 7)); // Extrait le mois de '2025-01'

    if (!salesAggregatedByYearMonth[year]) {
      // Initialise les ventes pour chaque mois de l'année à 0
      salesAggregatedByYearMonth[year] = Array(12).fill(0);
    }
    // Rempli la valeur de vente pour le mois correct (mois est 1-indexé, tableau est 0-indexé)
    if (month >= 1 && month <= 12) {
      salesAggregatedByYearMonth[year][month - 1] = item.total_sales;
    }
  });

  // Récupère les années disponibles et les trie par ordre décroissant (plus récent en premier)
  const sortedYears = Object.keys(salesAggregatedByYearMonth).sort((a, b) => b - a);

  const salesChartDatasets = [];

  // Prépare les datasets pour les deux années les plus récentes (ou moins s'il y a moins de données)
  if (sortedYears.length > 0) {
    // L'année la plus récente (par exemple, 2024 ou 2025)
    const currentYear = sortedYears[0];
    salesChartDatasets.push({
      label: currentYear.toString(),
      data: salesAggregatedByYearMonth[currentYear],
      backgroundColor: '#0A1D37', // Couleur bleu foncé pour l'année la plus récente
      borderRadius: 5,
      categoryPercentage: 0.6,
      barPercentage: 0.7
    });

    // L'année précédente (par exemple, 2023), si disponible
    if (sortedYears.length > 1) {
      const previousYear = sortedYears[1];
      salesChartDatasets.push({
        label: previousYear.toString(),
        data: salesAggregatedByYearMonth[previousYear],
        backgroundColor: '#f59e0b', // Couleur orange pour l'année précédente
        borderRadius: 5,
        categoryPercentage: 0.6,
        barPercentage: 0.7
      });
    }
  }

  // La structure finale des données pour le graphique
  const salesChartData = {
    labels: monthlyLabels,
    datasets: salesChartDatasets,
  };


  const salesChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right', // Légende à droite comme le modèle
        labels: {
          usePointStyle: true, // Petits carrés pour la légende
          color: '#1f2937',
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.7)',
        bodyColor: '#fff',
        titleColor: '#fff',
        borderColor: '#f59e0b',
        borderWidth: 1,
        cornerRadius: 5,
        callbacks: {
          // Formatage de l'infobulle pour les ventes (valeur et devise)
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += context.parsed.y.toLocaleString('fr-MG', { style: 'currency', currency: 'MGA' }); // Formatage monétaire Ar
            }
            return label;
          }
        }
      },
      title: {
        display: false, // Pas de titre Chart.js, le titre est dans le HTML
      }
    },
    scales: {
      x: {
        grid: {
          display: false, // Pas de lignes de grille verticales
        },
        ticks: {
          color: '#6b7280' // Couleur des labels d'axe
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#e5e7eb', // Lignes de grille horizontales claires
        },
        ticks: {
          color: '#6b7280',
          // Callback pour formater les valeurs de l'axe Y pour une meilleure lisibilité
          callback: function(value) {
            if (value >= 1000000) {
              return (value / 1000000).toFixed(1) + 'M Ar'; // Millions
            } else if (value >= 1000) {
              return (value / 1000).toFixed(0) + 'K Ar'; // Milliers
            }
            return value + ' Ar'; // Valeurs brutes
          }
        }
      }
    }
  };



  /////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  

    // --- PRÉPARATION DES DONNÉES POUR LE GRAPHIQUE DES COMMANDES MENSUELLES (BAR CHART) ---
  // Agrège les commandes par année et par mois
  const ordersAggregatedByYearMonth = {};
  odersByPeriod.forEach(item => {
    const year = item.period_label.substring(0, 4);
    const month = parseInt(item.period_label.substring(5, 7));

    if (!ordersAggregatedByYearMonth[year]) {
      ordersAggregatedByYearMonth[year] = Array(12).fill(0);
    }
    if (month >= 1 && month <= 12) {
      ordersAggregatedByYearMonth[year][month - 1] = item.total_orders;
    }
  });

  const sortedYearsForOrders = Object.keys(ordersAggregatedByYearMonth).sort((a, b) => b - a);

  const ordersChartDatasets = [];
  if (sortedYearsForOrders.length > 0) {
    const currentYear = sortedYearsForOrders[0];
    ordersChartDatasets.push({
      label: currentYear.toString(),
      data: ordersAggregatedByYearMonth[currentYear],
      backgroundColor: '#0A1D37', // Couleur principale
      borderRadius: 5,
      categoryPercentage: 0.6,
      barPercentage: 0.7
    });

    if (sortedYearsForOrders.length > 1) {
      const previousYear = sortedYearsForOrders[1];
      ordersChartDatasets.push({
        label: previousYear.toString(),
        data: ordersAggregatedByYearMonth[previousYear],
        backgroundColor: '#f59e0b', // Couleur secondaire
        borderRadius: 5,
        categoryPercentage: 0.6,
        barPercentage: 0.7
      });
    }
  }

  const ordersChartData = {
    labels: monthlyLabels,
    datasets: ordersChartDatasets,
  };

  const ordersChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          usePointStyle: true,
          color: '#1f2937',
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.7)',
        bodyColor: '#fff',
        titleColor: '#fff',
        borderColor: '#f59e0b',
        borderWidth: 1,
        cornerRadius: 5,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += context.parsed.y + ' commandes';
            }
            return label;
          }
        }
      },
      title: {
        display: false,
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#6b7280'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#e5e7eb',
        },
        ticks: {
          color: '#6b7280',
          // Pour les commandes, l'axe Y peut afficher des nombres entiers directement
          callback: function(value) {
            if (Number.isInteger(value)) {
                return value;
            }
            return null; // N'affiche que les entiers
          }
        }
      }
    }
  };
  
  ///////////////////////////////////////////////////////////////////////////////////////////////


    // LOGIQUE POUR LE GRAPHIQUE DE TENDANCES (ventes et nouveaux utilisateurs)
  // Fonction utilitaire pour agréger les données par mois pour une année spécifique
  const aggregateDataByMonth = (data, valueKey, yearToFilter = new Date().getFullYear()) => {
    const aggregated = Array(12).fill(0);
    // Filtrer les données pour l'année en cours et agréger par mois
    data.filter(item => item.period_label && item.period_label.startsWith(yearToFilter.toString())).forEach(item => {
      const month = parseInt(item.period_label.substring(5, 7)) - 1; // 0-indexed month
      if (month >= 0 && month < 12) {
        aggregated[month] = item[valueKey];
      }
    });
    return aggregated;
  };

  // Données pour les ventes et les nouveaux utilisateurs pour l'année en cours
  const currentYear = new Date().getFullYear();
  const salesDataForTrend = aggregateDataByMonth(salesByPeriod, 'total_sales', currentYear);
  const newUsersDataForTrend = aggregateDataByMonth(newUsersByPeriod, 'count', currentYear); // REMARQUE: J'ai changé 'total_users' en 'count' ici, car l'API 'new-users-by-period' renvoie généralement un 'count'. Veuillez vérifier votre API.


  const trendChartData = {
    labels: monthlyLabels, 
    datasets: [
      {
        label: 'Ventes',
        data: salesDataForTrend,
        borderColor: 'rgb(245, 158, 11)', // Orange
        backgroundColor: 'rgba(245, 158, 11, 0.2)', // Orange transparent pour l'aire
        fill: true, 
        tension: 0.4, 
        pointRadius: 3,
        pointBackgroundColor: 'rgb(245, 158, 11)',
        pointBorderColor: '#fff',
        pointHoverRadius: 5,
        borderWidth: 2,
      },
      {
        label: 'Nouveaux Utilisateurs',
        data: newUsersDataForTrend,
        borderColor: 'rgb(10, 29, 55)', // Bleu foncé
        backgroundColor: 'rgba(10, 29, 55, 0.2)', // Bleu foncé transparent pour l'aire
        fill: true, 
        tension: 0.4, 
        pointRadius: 3,
        pointBackgroundColor: 'rgb(10, 29, 55)',
        pointBorderColor: '#fff',
        pointHoverRadius: 5,
        borderWidth: 2,
      },
    ],
  };

  const trendChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top', 
        labels: {
          usePointStyle: true,
          color: '#1f2937',
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.7)',
        bodyColor: '#fff',
        titleColor: '#fff',
        borderColor: '#f59e0b',
        borderWidth: 1,
        cornerRadius: 5,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              // Formatte différemment selon la métrique
              if (context.dataset.label === 'Ventes') {
                label += context.parsed.y.toLocaleString('fr-MG', { style: 'currency', currency: 'MGA' });
              } else {
                label += context.parsed.y + ' personnes';
              }
            }
            return label;
          }
        }
      },
      title: {
        display: false,
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#6b7280'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#e5e7eb',
        },
        ticks: {
          color: '#6b7280',
          // Adapter le format pour l'axe Y
          callback: function(value) {
            if (Number.isInteger(value)) { // Si c'est un entier (pour les utilisateurs)
                return value;
            }
            if (value >= 1000000) { // Pour les ventes
              return (value / 1000000).toFixed(1) + 'M Ar';
            } else if (value >= 1000) {
              return (value / 1000).toFixed(0) + 'K Ar';
            }
            return value; // Valeurs brutes si petites
          }
        }
      }
    }
  };
  
  //////////////////////////////////////////////////////////////////////////////////////




  return (
    <div className="admin-dashboard-container" ref={dashboardRef}>
      <h1 className="admin-dashboard-title">Tableau de Bord Administrateur</h1>

      {user && (
        <p className="admin-welcome-text">Bienvenue, {user.nom}!</p>
      )}

      {/* Effet pour GSAP : animations d'entrée. Déplacé ici pour s'assurer que les éléments sont rendus. */}
      {/* L'empty dependency array [] fait que l'effet ne s'exécute qu'une seule fois après le montage initial. */}
      <GSAPAnimations
        dashboardRef={dashboardRef}
        kpiCardsRef={kpiCardsRef}
        chartCardsRef={chartCardsRef}
      />

      {/* KPI Cards Grid */}
      <div className="kpi-cards-grid">
        {/* Earnings Card */}
        <div className="kpi-card kpi-card-earning" ref={el => kpiCardsRef.current[0] = el}>
          <div className="kpi-icon-wrapper">
            <i className="fas fa-hand-holding-usd kpi-icon"></i>
          </div>
          <p className="kpi-label">Revenus</p>
          <span className="kpi-value">{summaryStats.total_revenue.toFixed(2)} Ar</span>
        </div>

        {/* Orders/Share Card */}
        <div className="kpi-card" ref={el => kpiCardsRef.current[1] = el}>
          <div className="kpi-icon-wrapper">
            <i className="fas fa-shopping-cart kpi-icon"></i>
          </div>
          <p className="kpi-label">Commandes</p>
          <span className="kpi-value">{summaryStats.total_orders}</span>
        </div>

        {/* Products Sold/Likes Card */}
        <div className="kpi-card" ref={el => kpiCardsRef.current[2] = el}>
          <div className="kpi-icon-wrapper">
            <i className="fas fa-box-open kpi-icon"></i>
          </div>
          <p className="kpi-label">Produits vendus</p>
          <span className="kpi-value">{summaryStats.total_products_sold}</span>
        </div>

        {/* Users/Rating Card */}
        <div className="kpi-card" ref={el => kpiCardsRef.current[3] = el}>
          <div className="kpi-icon-wrapper">
            <i className="fas fa-user kpi-icon"></i>
          </div>
          <p className="kpi-label">Utilisateurs</p>
          <span className="kpi-value">{summaryStats.total_users}</span>
        </div>
      </div>

      {/* Main Dashboard Grid for Charts and Other Widgets */}
      <div className="main-dashboard-grid">
        {/* Result Bar Chart */}
        <div className="chart-card chart-card-large" ref={el => chartCardsRef.current[0] = el}>
          <div className="chart-header">
            <h3 className="chart-title">Ventes Mensuelles</h3>
            {/* Cette valeur "28.79" est un placeholder, vous pouvez la dynamiser avec une métrique pertinente comme la croissance des ventes YoY */}
            <span className="chart-value-display">Comparaison Annuelle</span>
            <button className="chart-action-button">Détails</button>
          </div>
          <div className="chart-content"> {/* Ajoutez des classes pour définir la hauteur ici si nécessaire, ex: h-full ou min-h-[300px] */}
            {salesChartDatasets.length > 0 ? ( // Vérifie si des données pour le graphique existent
              <Bar data={salesChartData} options={salesChartOptions} />
            ) : (
              <p className="no-data-message">Aucune donnée de ventes disponible pour générer le graphique. Veuillez vérifier le backend et la base de données.</p>
            )}
          </div>
        </div>

        {/* Orders by Status Pie Chart (the "45%" chart) */}
        <div className="chart-card chart-card-small" ref={el => chartCardsRef.current[1] = el}>
          <div className="chart-header chart-header-center">
            <h3 className="chart-title">Statut des commandes</h3>
          </div>
          <div className="chart-content pie-chart-content">
            {ordersByStatus.length > 0 ? (
              <>
                <div className="pie-chart-wrapper">
                  <Pie data={ordersByStatusData} options={ordersByStatusOptions} />
                  {/* Afficher le pourcentage au centre du Pie Chart (approximatif, car Chart.js ne le fait pas nativement) */}
                  <div className="pie-chart-center-text">
                    <span className="pie-percentage">{ordersByStatus.length > 0 && summaryStats.total_orders > 0 ? ((ordersByStatus[0].count / summaryStats.total_orders) * 100).toFixed(0) : 0}%</span>

                  </div>
                </div>
                <div className="pie-chart-legend-custom">
                  {ordersByStatus.map((statusItem, index) => (
                    <div key={index} className="legend-item">
                      <span className="legend-color-box" style={{backgroundColor: ordersByStatusData.datasets[0].backgroundColor[index]}}></span>
                      <span className="legend-text">{statusItem.statut.replace('_', ' ').charAt(0).toUpperCase() + statusItem.statut.replace('_', ' ').slice(1)} ({statusItem.count})</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="no-data-message">Aucune donnée de statut de commande.</p>
            )}
          </div>
        </div>

        {/* Area Chart Placeholder (Lorem Ipsum) */}
        <div className="chart-card chart-card-large" ref={el => chartCardsRef.current[2] = el}>
          <div className="chart-header">
            <h3 className="chart-title">Aperçu des tendances</h3>
            <span className="chart-value-display">Ventes et nouveaux utilisateurs</span>
          </div>
          <div className="chart-content">
            {salesByPeriod.length > 0 || newUsersByPeriod.length > 0 ? (
              <Line data={trendChartData} options={trendChartOptions} />
            ) : (
              <p className="no-data-message">Aucune donnée de tendance disponible (ventes ou nouveaux utilisateurs).</p>
            )}
          </div>

        </div>

        {/* Calendar / Quick Links (bottom right) */}
        <div className="chart-card chart-card-small" ref={el => chartCardsRef.current[3] = el}>
          <div className="chart-header chart-header-center">
            <h3 className="chart-title">Ressources rapides</h3>
          </div>


          <div className="chart-content calendar-content"> 
            <div className="calendar-widget"> {/* Nouvelle classe: calendar-widget */}
              <div className="calendar-header-nav"> {/* Nouvelle classe: calendar-header-nav */}
                <button
                  onClick={() => handleMonthChange(-1)}
                  className="calendar-nav-button" // Nouvelle classe: calendar-nav-button
                  aria-label="Mois précédent"
                >
                  <i className="fas fa-chevron-left calendar-nav-icon"></i> {/* Nouvelle classe: calendar-nav-icon */}
                </button>
                <h4 className="calendar-month-year"> {/* Nouvelle classe: calendar-month-year */}
                  {calendarMonthYear}
                </h4>
                <button
                  onClick={() => handleMonthChange(1)}
                  className="calendar-nav-button"
                  aria-label="Mois suivant"
                >
                  <i className="fas fa-chevron-right calendar-nav-icon"></i>
                </button>
              </div>
              <div className="calendar-weekdays"> {/* Nouvelle classe: calendar-weekdays */}
                <span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span>
              </div>
              <div className="calendar-days-grid"> {/* Nouvelle classe: calendar-days-grid */}
                {calendarDays.map((day, index) => (
                  <span
                    key={index}
                    className={`calendar-day-cell ${ // Nouvelle classe de base
                      day
                        ? (today.getDate() === day &&
                           today.getMonth() === currentCalendarDate.getMonth() &&
                           today.getFullYear() === currentCalendarDate.getFullYear()
                              ? 'calendar-day-today' // Nouvelle classe pour le jour actuel
                              : 'calendar-day-active') // Nouvelle classe pour les jours du mois
                        : 'calendar-day-empty' // Nouvelle classe pour les cellules vides
                      }`}
                  >
                    {day || ''}
                  </span>
                ))}
              </div>
            </div>


           <div className="quick-links-section w-full mt-4 flex flex-col items-center">
                <Link to="/admin/products" className="quick-link-button bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 mb-2 w-full text-center">
                  Gérer les produits
                </Link>
                <Link to="/admin/orders" className="quick-link-button bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 w-full text-center">
                  Gérer les commandes
                </Link>
            </div>

          </div>
        </div>
      </div>

      {/* Section de navigation rapide (originale, si toujours utile) */}
      <h2 className="admin-dashboard-section-title">Navigation Rapide</h2>
      <div className="admin-nav-grid">
        <div className="admin-nav-card">
          <Link to="/admin/products" className="admin-nav-link">
            <i className="fas fa-box admin-nav-icon"></i>
            <span className="admin-nav-text">Gérer les Produits</span>
          </Link>
        </div>
        <div className="admin-nav-card">
          <Link to="/admin/orders" className="admin-nav-link">
            <i className="fas fa-clipboard-list admin-nav-icon"></i>
            <span className="admin-nav-text">Gérer les Commandes</span>
          </Link>
        </div>
        <div className="admin-nav-card">
          <Link to="/admin/users" className="admin-nav-link">
            <i className="fas fa-users admin-nav-icon"></i>
            <span className="admin-nav-text">Gérer les Utilisateurs</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

// Nouveau composant pour gérer les animations GSAP
// Cela rend le code plus modulaire et assure que les animations ne se déclenchent
// que lorsque le Dashboard est effectivement monté et visible.
function GSAPAnimations({ dashboardRef, kpiCardsRef, chartCardsRef }) {
  useEffect(() => {
    // Animation du conteneur principal
    if (dashboardRef.current) {
      gsap.fromTo(dashboardRef.current,
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }
      );
    }

    // Animation des cartes KPI
    // Filtre les éléments null au cas où certains ne seraient pas encore rendus
    const kpiElements = kpiCardsRef.current.filter(el => el);
    if (kpiElements.length > 0) {
      gsap.fromTo(kpiElements,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, delay: 0.3, ease: "back.out(1.7)" }
      );
    }

    // Animation des cartes de graphiques
    // Filtre les éléments null au cas où certains ne seraient pas encore rendus
    const chartElements = chartCardsRef.current.filter(el => el);
    if (chartElements.length > 0) {
      gsap.fromTo(chartElements,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.7, stagger: 0.15, delay: 0.6, ease: "power3.out" }
      );
    }
  }, []); // L'empty dependency array [] assure que cet effet ne s'exécute qu'une seule fois après le montage initial

  return null; // Ce composant ne rend rien visuellement
}


export default AdminDashboard;
