import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RDCMap from '../components/Charts/RDCMap';
import apiServiceSimple from '../services/apiSimple';

const HomeSimple: React.FC = () => {
  // États pour les données
  const [provinces, setProvinces] = useState<any[]>([]);
  const [recentActions, setRecentActions] = useState<any[]>([]);
  const [activeCommitments, setActiveCommitments] = useState<any[]>([]);
  const [ministries, setMinistries] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger les données au montage du composant
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('🔄 Chargement des données...');

        // Charger toutes les données en parallèle
        const [provincesData, actionsData, commitmentsData, ministriesData] = await Promise.all([
          apiServiceSimple.getProvinces(),
          apiServiceSimple.getGovernmentActions({ limit: 5, ordering: '-created_at' }),
          apiServiceSimple.getGovernmentCommitments({ status: 'in_progress', limit: 5 }),
          apiServiceSimple.getMinistries({ is_active: true })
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

        // Traiter les actions
        if (actionsData?.results) {
          setRecentActions(actionsData.results);
          console.log(`✅ ${actionsData.results.length} actions chargées`);
        }

        // Traiter les engagements
        if (commitmentsData?.results) {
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
          Veuillez patienter pendant que nous récupérons les informations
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
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {/* Section Hero */}
      <section style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '80px 0',
        textAlign: 'center'
      }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '900px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '3.5rem', fontWeight: 'bold', marginBottom: '20px', textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
              Landila
            </h1>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '300', marginBottom: '30px', opacity: 0.9 }}>
              Suivre et comprendre l'action du gouvernement congolais
            </h2>
            <p style={{ fontSize: '1.1rem', marginBottom: '40px', opacity: 0.8 }}>
              Plateforme de transparence et de suivi des engagements gouvernementaux en République Démocratique du Congo
            </p>
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                to="/cartography"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  border: '2px solid rgba(255,255,255,0.3)',
                  transition: 'all 0.3s ease'
                }}
              >
                Explorer la Carte
              </Link>
              <Link
                to="/commitments"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  border: '2px solid rgba(255,255,255,0.3)',
                  transition: 'all 0.3s ease'
                }}
              >
                Voir les Engagements
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section Statistiques */}
      <section style={{ padding: '60px 0', backgroundColor: 'white' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '50px', color: '#111827' }}>
            Aperçu des Données
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px', marginBottom: '50px' }}>
            {/* Ministères */}
            <div style={{ textAlign: 'center', padding: '32px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '16px' }}>
                {ministries.length}
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', marginBottom: '8px' }}>
                Ministères Actifs
              </div>
              <div style={{ color: '#6b7280' }}>
                Ministères actuellement en activité
              </div>
            </div>

            {/* Actions */}
            <div style={{ textAlign: 'center', padding: '32px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#22c55e', marginBottom: '16px' }}>
                {recentActions.length}
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', marginBottom: '8px' }}>
                Actions Récentes
              </div>
              <div style={{ color: '#6b7280' }}>
                Dernières actions gouvernementales
              </div>
            </div>

            {/* Engagements */}
            <div style={{ textAlign: 'center', padding: '32px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '16px' }}>
                {activeCommitments.length}
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', marginBottom: '8px' }}>
                Engagements Actifs
              </div>
              <div style={{ color: '#6b7280' }}>
                Promesses en cours de réalisation
              </div>
            </div>

            {/* Provinces */}
            <div style={{ textAlign: 'center', padding: '32px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '4rem', fontWeight: 'bold', color: '#8b5cf6', marginBottom: '16px' }}>
                {provinces.length}
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', marginBottom: '8px' }}>
                Provinces
              </div>
              <div style={{ color: '#6b7280' }}>
                Provinces de la République Démocratique du Congo
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Carte */}
      <section style={{ padding: '60px 0', backgroundColor: '#f9fafb' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '50px', color: '#111827' }}>
            Carte Interactive
          </h2>
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            padding: '20px', 
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            minHeight: '500px'
          }}>
            <RDCMap 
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
            <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '50px', color: '#111827' }}>
              Actions Récentes
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              {recentActions.slice(0, 6).map((action, index) => (
                <div key={index} style={{
                  backgroundColor: '#f8fafc',
                  padding: '20px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0'
                }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '8px', color: '#111827' }}>
                    {action.title || 'Action gouvernementale'}
                  </h3>
                  <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '12px' }}>
                    {action.description || 'Description de l\'action'}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ 
                      backgroundColor: '#dbeafe', 
                      color: '#1e40af', 
                      padding: '4px 8px', 
                      borderRadius: '4px', 
                      fontSize: '0.8rem' 
                    }}>
                      {action.status || 'En cours'}
                    </span>
                    <span style={{ color: '#6b7280', fontSize: '0.8rem' }}>
                      {action.created_at ? new Date(action.created_at).toLocaleDateString() : 'Récent'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section Engagements */}
      {activeCommitments.length > 0 && (
        <section style={{ padding: '60px 0', backgroundColor: '#f9fafb' }}>
          <div className="container">
            <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '50px', color: '#111827' }}>
              Engagements Actifs
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              {activeCommitments.slice(0, 6).map((commitment, index) => (
                <div key={index} style={{
                  backgroundColor: 'white',
                  padding: '20px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '8px', color: '#111827' }}>
                    {commitment.title || 'Engagement gouvernemental'}
                  </h3>
                  <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '12px' }}>
                    {commitment.description || 'Description de l\'engagement'}
                  </p>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>Progression</span>
                      <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                        {commitment.progress_percentage || 0}%
                      </span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '6px',
                      backgroundColor: '#e5e7eb',
                      borderRadius: '3px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${commitment.progress_percentage || 0}%`,
                        height: '100%',
                        backgroundColor: '#22c55e',
                        transition: 'width 0.3s ease'
                      }}></div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ 
                      backgroundColor: '#fef3c7', 
                      color: '#92400e', 
                      padding: '4px 8px', 
                      borderRadius: '4px', 
                      fontSize: '0.8rem' 
                    }}>
                      {commitment.priority || 'Moyenne'}
                    </span>
                    <span style={{ color: '#6b7280', fontSize: '0.8rem' }}>
                      {commitment.target_date ? new Date(commitment.target_date).toLocaleDateString() : 'En cours'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer style={{ backgroundColor: '#111827', color: 'white', padding: '40px 0', textAlign: 'center' }}>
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
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomeSimple;





