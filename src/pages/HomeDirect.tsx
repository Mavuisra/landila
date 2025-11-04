import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RDCMapSimple from '../components/Charts/RDCMapSimple';
import AnalyticsDashboard from '../components/Dashboard/AnalyticsDashboard';

const HomeDirect: React.FC = () => {
  // États pour les données
  const [provinces, setProvinces] = useState<any[]>([]);
  const [recentActions, setRecentActions] = useState<any[]>([]);
  const [activeCommitments, setActiveCommitments] = useState<any[]>([]);
  const [ministries, setMinistries] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);

  // Fonction pour faire des requêtes directes
  const fetchData = async (url: string) => {
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de ${url}:`, error);
      throw error;
    }
  };

  // Charger les données au montage du composant
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('🔄 Chargement des données...');

        // URLs directes
        const baseUrl = 'http://127.0.0.1:8000/api/v1';
        
        // Charger toutes les données en parallèle
        const [provincesData, commitmentsData, ministriesData] = await Promise.all([
          fetchData(`${baseUrl}/cartography/provinces/`),
          fetchData(`${baseUrl}/commitments/commitments/`),
          fetchData(`${baseUrl}/ministries/ministries/`)
        ]);

        console.log('✅ Données chargées avec succès');

        // Traiter les provinces
        if (provincesData?.results) {
          const processedProvinces = provincesData.results.map((province: any) => ({
            id: province.id,
            name: province.name,
            code: province.code,
            population: province.population,
            area_km2: province.area_km2,
            governor: province.governor,
            geometry: province.geometry
          }));
          setProvinces(processedProvinces);
          console.log(`✅ ${processedProvinces.length} provinces chargées`);
        }

        // Utiliser les engagements comme actions
        if (commitmentsData?.results) {
          setRecentActions(commitmentsData.results.slice(0, 5));
          setActiveCommitments(commitmentsData.results);
          console.log(`✅ ${commitmentsData.results.length} engagements chargés`);
        }

        // Traiter les ministères
        if (ministriesData?.results) {
          setMinistries(ministriesData.results);
          console.log(`✅ ${ministriesData.results.length} ministères chargés`);
        }

      } catch (err: any) {
        console.error('❌ Erreur lors du chargement des données:', err);
        setError(err.message || 'Erreur lors du chargement des données');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Composant de chargement
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#f9fafb',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #e5e7eb',
          borderTop: '4px solid #2563eb',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: '20px'
        }}></div>
        <div style={{ color: '#111827', fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px' }}>
          Chargement des données...
        </div>
        <div style={{ color: '#6b7280', fontSize: '1rem' }}>
          Connexion directe à l'API
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Composant d'erreur
  if (error) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#fef2f2',
        color: '#b91c1c',
        padding: '20px',
        fontFamily: 'Arial, sans-serif'
      }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '16px' }}>Erreur de chargement</h1>
        <p style={{ fontSize: '1.1rem', marginBottom: '24px', textAlign: 'center' }}>
          {error}
        </p>
        <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#fee2e2', borderRadius: '8px' }}>
          <p style={{ fontSize: '0.9rem', margin: '0' }}>
            <strong>Vérifiez que :</strong><br/>
            • Le serveur Django est démarré (python manage.py runserver)<br/>
            • L'API est accessible sur http://127.0.0.1:8000/api/v1/<br/>
            • Les données sont disponibles dans la base
          </p>
        </div>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '10px 20px',
            backgroundColor: '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '1rem'
          }}
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>
      {/* Section Hero */}
      <section style={{
        backgroundImage: 'url(/hero.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
        color: 'white',
        padding: '120px 0',
        textAlign: 'center',
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center'
      }}>
        {/* Overlay sombre pour améliorer la lisibilité */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(135deg, rgba(13, 117, 236, 0.56) 0%, rgba(0, 0, 0, 0.9) 100%)',
          zIndex: 1
        }}></div>
        
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ textAlign: 'center', maxWidth: '900px', margin: '0 auto' }}>
            <h1 style={{ 
              fontSize: '4rem', 
              fontWeight: 'bold', 
              marginBottom: '20px', 
            
              background: 'linear-gradient(45deg, #ffffff, #e0f2fe)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              color: 'blue',
              backgroundClip: 'text'
            }}>
              Landila
            </h1>
            <h2 style={{ 
              fontSize: '1.8rem', 
              fontWeight: '300', 
              marginBottom: '30px', 
              opacity: 0.95,
              textShadow: '2px 2px 4px rgba(3, 3, 3, 0.8)'
            }}>
              Suivre et comprendre l'action du gouvernement congolais
            </h2>
            <p style={{ 
              fontSize: '1.2rem', 
              marginBottom: '40px', 
              opacity: 0.9,
              textShadow: '1px 1px 3px rgba(0,0,0,0.8)',
              lineHeight: '1.6'
            }}>
              Plateforme de transparence et de suivi des engagements gouvernementaux en République Démocratique du Congo
            </p>
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                to="/cartography"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  padding: '16px 32px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '1.1rem',
                  border: '2px solid rgba(255,255,255,0.4)',
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.25)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.4)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)';
                }}
              >
                Explorer la Carte
              </Link>
              <Link
                to="/commitments"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  padding: '16px 32px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '1.1rem',
                  border: '2px solid rgba(255,255,255,0.4)',
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.25)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.4)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)';
                }}
              >
                 Voir les Engagements
              </Link>
              <button
                onClick={() => setShowAnalytics(!showAnalytics)}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  padding: '16px 32px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '1.1rem',
                  border: '2px solid rgba(255,255,255,0.4)',
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                  cursor: 'pointer'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.25)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.4)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)';
                }}
              >
                📊 Tableau de Bord
              </button>
            </div>
          </div>
        </div>
      </section>


      {/* Section Statistiques */}
      <section style={{ padding: '60px 0', backgroundColor: 'white' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '50px', color: '#1c1e21' }}>
            Aperçu des Données
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px', marginBottom: '50px' }}>
            {/* Ministères */}
            <Link to="/ministries" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ 
                textAlign: 'center', 
                padding: '32px', 
                backgroundColor: 'white', 
                borderRadius: '8px', 
                border: '1px solid #dddfe2', 
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
                e.currentTarget.style.borderColor = '#1877f2';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.borderColor = '#dddfe2';
              }}
              >
                <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#1877f2', marginBottom: '16px' }}>
                  {ministries.length}
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1c1e21', marginBottom: '8px' }}>
                  Ministères Actifs
                </div>
                <div style={{ color: '#65676b' }}>
                  Ministères actuellement en activité
                </div>
              </div>
            </Link>

            {/* Actions */}
            <Link to="/cartography" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ 
                textAlign: 'center', 
                padding: '32px', 
                backgroundColor: 'white', 
                borderRadius: '8px', 
                border: '1px solid #dddfe2', 
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
                e.currentTarget.style.borderColor = '#42b883';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.borderColor = '#dddfe2';
              }}
              >
                <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#42b883', marginBottom: '16px' }}>
                  {recentActions.length}
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1c1e21', marginBottom: '8px' }}>
                  Actions des Ministres
                </div>
                <div style={{ color: '#65676b' }}>
                  Événements réalisés par les ministres
                </div>
              </div>
            </Link>

            {/* Engagements */}
            <Link to="/commitments" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ 
                textAlign: 'center', 
                padding: '32px', 
                backgroundColor: 'white', 
                borderRadius: '8px', 
                border: '1px solid #dddfe2', 
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
                e.currentTarget.style.borderColor = '#f59e0b';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.borderColor = '#dddfe2';
              }}
              >
                <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '16px' }}>
                  {activeCommitments.length}
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1c1e21', marginBottom: '8px' }}>
                  Engagements Gouvernementaux
                </div>
                <div style={{ color: '#65676b' }}>
                  Promesses et objectifs du gouvernement
                </div>
              </div>
            </Link>

            {/* Provinces */}
            <Link to="/cartography" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ 
                textAlign: 'center', 
                padding: '32px', 
                backgroundColor: 'white', 
                borderRadius: '8px', 
                border: '1px solid #dddfe2', 
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
                e.currentTarget.style.borderColor = '#8b5cf6';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.borderColor = '#dddfe2';
              }}
              >
                <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#8b5cf6', marginBottom: '16px' }}>
                  {provinces.length}
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1c1e21', marginBottom: '8px' }}>
                  Provinces
                </div>
                <div style={{ color: '#65676b' }}>
                  Provinces de la République Démocratique du Congo
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Section Carte */}
      <section style={{ padding: '60px 0', backgroundColor: '#f0f2f5' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '50px', color: '#1c1e21' }}>
            Carte Interactive
          </h2>
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '8px', 
            padding: '20px', 
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1)',
            minHeight: '500px'
          }}>
            <RDCMapSimple 
              provinces={provinces} 
              onProvinceClick={(province) => {
                console.log('Province sélectionnée depuis la page d\'accueil:', province);
              }} 
            />
          </div>
        </div>
      </section>

      {/* Section Actions Récentes */}
      {recentActions.length > 0 && (
        <section style={{ padding: '60px 0', backgroundColor: 'white' }}>
          <div className="container">
            <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '20px', color: '#1c1e21' }}>
              Actions Récentes des Ministres
            </h2>
            <p style={{ textAlign: 'center', fontSize: '1.1rem', color: '#65676b', marginBottom: '50px', maxWidth: '800px', margin: '0 auto 50px' }}>
              Événements concrets réalisés par les ministres et responsables gouvernementaux
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              {recentActions.slice(0, 6).map((action, index) => (
                <Link
                  key={index}
                  to={`/cartography`}
                  style={{
                    textDecoration: 'none',
                    color: 'inherit'
                  }}
                >
                  <div style={{
                    backgroundColor: 'white',
                    padding: '20px',
                    borderRadius: '8px',
                    border: '1px solid #dddfe2',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
                    e.currentTarget.style.borderColor = '#1877f2';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
                    e.currentTarget.style.borderColor = '#dddfe2';
                  }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: '0',
                      right: '0',
                      width: '0',
                      height: '0',
                      borderLeft: '20px solid transparent',
                      borderTop: '20px solid #1877f2',
                      opacity: 0.1
                    }}></div>
                    
                    <h3 style={{ 
                      fontSize: '1.1rem', 
                      fontWeight: '600', 
                      marginBottom: '8px', 
                      color: '#1c1e21',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>📋</span>
                      {action.title || 'Action gouvernementale'}
                    </h3>
                    {action.executive && (
                      <div style={{
                        fontSize: '0.85rem',
                        color: '#1877f2',
                        backgroundColor: '#e7f3ff',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        marginBottom: '8px',
                        display: 'inline-block',
                        fontWeight: '500'
                      }}>
                        👤 {action.executive.holder || action.executive.title}
                      </div>
                    )}
                    <p style={{ color: '#65676b', fontSize: '0.9rem', marginBottom: '12px' }}>
                      {action.description || 'Description de l\'action'}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ 
                        backgroundColor: '#e7f3ff', 
                        color: '#1877f2', 
                        padding: '4px 8px', 
                        borderRadius: '4px', 
                        fontSize: '0.8rem' 
                      }}>
                        {action.status || 'En cours'}
                      </span>
                      <span style={{ color: '#65676b', fontSize: '0.8rem' }}>
                        {action.created_at ? new Date(action.created_at).toLocaleDateString() : 'Récent'}
                      </span>
                    </div>
                    
                    <div style={{
                      marginTop: '12px',
                      padding: '8px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      color: '#1877f2',
                      textAlign: 'center',
                      fontWeight: '500'
                    }}>
                      Cliquez pour voir les détails →
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section Engagements */}
      {activeCommitments.length > 0 && (
        <section style={{ padding: '60px 0', backgroundColor: '#f0f2f5' }}>
          <div className="container">
            <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '20px', color: '#1c1e21' }}>
              Engagements Gouvernementaux
            </h2>
            <p style={{ textAlign: 'center', fontSize: '1.1rem', color: '#65676b', marginBottom: '50px', maxWidth: '800px', margin: '0 auto 50px' }}>
              Promesses et objectifs que le gouvernement s'engage à réaliser
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              {activeCommitments.slice(0, 6).map((commitment, index) => (
                <Link
                  key={index}
                  to={`/commitments`}
                  style={{
                    textDecoration: 'none',
                    color: 'inherit'
                  }}
                >
                  <div style={{
                    backgroundColor: 'white',
                    padding: '20px',
                    borderRadius: '8px',
                    border: '1px solid #dddfe2',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
                    e.currentTarget.style.borderColor = '#42b883';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
                    e.currentTarget.style.borderColor = '#dddfe2';
                  }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: '0',
                      right: '0',
                      width: '0',
                      height: '0',
                      borderLeft: '20px solid transparent',
                      borderTop: '20px solid #42b883',
                      opacity: 0.1
                    }}></div>
                    
                    <h3 style={{ 
                      fontSize: '1.1rem', 
                      fontWeight: '600', 
                      marginBottom: '8px', 
                      color: '#1c1e21',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>🎯</span>
                      {commitment.title || 'Engagement gouvernemental'}
                    </h3>
                    <p style={{ color: '#65676b', fontSize: '0.9rem', marginBottom: '12px' }}>
                      {commitment.description || 'Description de l\'engagement'}
                    </p>
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '0.8rem', color: '#65676b' }}>Progression</span>
                        <span style={{ fontSize: '0.8rem', color: '#65676b' }}>
                          {commitment.progress_percentage || 0}%
                        </span>
                      </div>
                      <div style={{
                        width: '100%',
                        height: '6px',
                        backgroundColor: '#dddfe2',
                        borderRadius: '3px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${commitment.progress_percentage || 0}%`,
                          height: '100%',
                          backgroundColor: '#42b883',
                          transition: 'width 0.3s ease'
                        }}></div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ 
                        backgroundColor: '#fff3cd', 
                        color: '#856404', 
                        padding: '4px 8px', 
                        borderRadius: '4px', 
                        fontSize: '0.8rem' 
                      }}>
                        {commitment.priority || 'Moyenne'}
                      </span>
                      <span style={{ color: '#65676b', fontSize: '0.8rem' }}>
                        {commitment.target_date ? new Date(commitment.target_date).toLocaleDateString() : 'En cours'}
                      </span>
                    </div>
                    
                    <div style={{
                      marginTop: '12px',
                      padding: '8px',
                      backgroundColor: '#f0f9ff',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      color: '#42b883',
                      textAlign: 'center',
                      fontWeight: '500'
                    }}>
                      Cliquez pour voir les détails →
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Tableau de bord analytique */}
      {showAnalytics && (
        <section style={{ padding: '60px 0', backgroundColor: '#f8fafc' }}>
          <div className="container">
            <AnalyticsDashboard 
              commitments={activeCommitments}
              ministries={ministries}
              provinces={provinces}
            />
          </div>
        </section>
      )}

      {/* Footer */}
      <footer style={{ backgroundColor: '#1c1e21', color: 'white', padding: '40px 0', textAlign: 'center' }}>
        <div className="container">
          <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '20px' }}>
            Landila
          </h3>
          <p style={{ fontSize: '1rem', opacity: 0.8, marginBottom: '30px' }}>
            Transparence et suivi de l'action gouvernementale en RDC
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', flexWrap: 'wrap' }}>
            <Link to="/cartography" style={{ color: 'white', textDecoration: 'none' }}>
              Cartographie
            </Link>
            <Link to="/commitments" style={{ color: 'white', textDecoration: 'none' }}>
              Engagements
            </Link>
            <Link to="/actions" style={{ color: 'white', textDecoration: 'none' }}>
              Actions
            </Link>
            <Link to="/admin" style={{ color: 'white', textDecoration: 'none' }}>
              Administration
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomeDirect;
