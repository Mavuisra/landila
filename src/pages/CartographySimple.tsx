import React, { useState, useEffect } from 'react';
import RDCMapSimple from '../components/Charts/RDCMapSimple';
import ProvinceCommitmentsModal from '../components/ProvinceCommitmentsModal';

interface Province {
  id: number;
  name: string;
  code: string;
  population: number;
  area_km2: number;
  governor: string;
  geometry?: string;
}

interface GovernmentAction {
  id: number;
  title: string;
  description: string;
  status: string;
  created_at: string;
  province?: string;
}

interface Ministry {
  id: number;
  name: string;
  acronym: string;
  description: string;
  mission: string;
  is_active: boolean;
}

const CartographySimple: React.FC = () => {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [actions, setActions] = useState<GovernmentAction[]>([]);
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // États pour le modal des engagements
  const [isCommitmentsModalOpen, setIsCommitmentsModalOpen] = useState(false);
  const [selectedProvinceForCommitments, setSelectedProvinceForCommitments] = useState<{name: string, code: string} | null>(null);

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

        console.log('🔄 Chargement des données de cartographie...');

        // URLs directes
        const baseUrl = 'http://127.0.0.1:8000/api/v1';
        
        // Charger toutes les données en parallèle
        const [provincesData, actionsData, ministriesData] = await Promise.all([
          fetchData(`${baseUrl}/cartography/provinces/`),
          fetchData(`${baseUrl}/commitments/commitments/`), // Utiliser les engagements comme actions
          fetchData(`${baseUrl}/ministries/ministries/`)
        ]);

        console.log('✅ Données de cartographie chargées avec succès');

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

        // Traiter les actions (engagements)
        if (actionsData?.results) {
          const processedActions = actionsData.results.map((action: any) => ({
            id: action.id,
            title: action.title,
            description: action.description,
            status: action.status,
            created_at: action.created_at,
            province: action.province
          }));
          setActions(processedActions);
          console.log(`✅ ${processedActions.length} actions chargées`);
        }

        // Traiter les ministères
        if (ministriesData?.results) {
          const processedMinistries = ministriesData.results.map((ministry: any) => ({
            id: ministry.id,
            name: ministry.name,
            acronym: ministry.acronym,
            description: ministry.description,
            mission: ministry.mission,
            is_active: ministry.is_active
          }));
          setMinistries(processedMinistries);
          console.log(`✅ ${processedMinistries.length} ministères chargés`);
        }

      } catch (err: any) {
        console.error('❌ Erreur lors du chargement des données de cartographie:', err);
        setError(err.message || 'Erreur lors du chargement des données');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []); // Dépendances vides pour éviter les boucles infinies

  // Filtrer les actions par province et terme de recherche
  const filteredActions = actions.filter(action => {
    const matchesProvince = !selectedProvince || action.province === selectedProvince;
    const matchesSearch = !searchTerm || 
      action.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      action.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesProvince && matchesSearch;
  });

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
          Chargement de la cartographie...
        </div>
        <div style={{ color: '#6b7280', fontSize: '1rem' }}>
          Récupération des données géographiques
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
      {/* Header */}
      <div style={{
        backgroundColor: 'white',
        padding: '20px 0',
        borderBottom: '1px solid #e2e8f0',
        marginBottom: '30px'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '20px' }}>
            Cartographie Interactive
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#6b7280', marginBottom: '30px' }}>
            Explorez les provinces de la RDC et leurs actions gouvernementales
          </p>
          
          {/* Filtres */}
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>
                Province
              </label>
              <select
                value={selectedProvince}
                onChange={(e) => setSelectedProvince(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  minWidth: '200px'
                }}
              >
                <option value="">Toutes les provinces</option>
                {provinces.map(province => (
                  <option key={province.id} value={province.name}>
                    {province.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>
                Recherche
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher une action..."
                style={{
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  minWidth: '250px'
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Statistiques */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '8px' }}>
              {provinces.length}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>Provinces</div>
          </div>
          
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#22c55e', marginBottom: '8px' }}>
              {actions.length}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>Actions</div>
          </div>
          
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '8px' }}>
              {ministries.length}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>Ministères</div>
          </div>
          
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#8b5cf6', marginBottom: '8px' }}>
              {filteredActions.length}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>Résultats</div>
          </div>
        </div>

        {/* Carte */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '20px' }}>
            Carte Interactive
          </h2>
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            padding: '20px', 
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            minHeight: '500px'
          }}>
            <RDCMapSimple 
              provinces={provinces} 
              onProvinceClick={(province) => {
                console.log('Province sélectionnée:', province);
                setSelectedProvince(province.name);
                setSelectedProvinceForCommitments({
                  name: province.name,
                  code: province.code
                });
                setIsCommitmentsModalOpen(true);
              }} 
            />
          </div>
        </div>

        {/* Actions filtrées */}
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '20px' }}>
            Actions Gouvernementales
            {selectedProvince && (
              <span style={{ fontSize: '1rem', fontWeight: 'normal', color: '#6b7280', marginLeft: '10px' }}>
                dans {selectedProvince}
              </span>
            )}
          </h2>
          
          {filteredActions.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              {filteredActions.map((action) => (
                <div key={action.id} style={{
                  backgroundColor: 'white',
                  padding: '20px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '8px', color: '#111827' }}>
                    {action.title}
                  </h3>
                  <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '12px' }}>
                    {action.description}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ 
                      backgroundColor: '#dbeafe', 
                      color: '#1e40af', 
                      padding: '4px 8px', 
                      borderRadius: '4px', 
                      fontSize: '0.8rem' 
                    }}>
                      {action.status}
                    </span>
                    {action.province && (
                      <span style={{ color: '#6b7280', fontSize: '0.8rem' }}>
                        {action.province}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              backgroundColor: 'white',
              borderRadius: '8px',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ fontSize: '1.1rem', color: '#6b7280', marginBottom: '8px' }}>
                Aucune action trouvée
              </div>
              <div style={{ fontSize: '0.9rem', color: '#9ca3af' }}>
                {selectedProvince || searchTerm ? 'Essayez de modifier vos filtres' : 'Aucune donnée disponible'}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal des engagements par province */}
      {selectedProvinceForCommitments && (
        <ProvinceCommitmentsModal
          isOpen={isCommitmentsModalOpen}
          onClose={() => {
            setIsCommitmentsModalOpen(false);
            setSelectedProvinceForCommitments(null);
          }}
          provinceName={selectedProvinceForCommitments.name}
          provinceCode={selectedProvinceForCommitments.code}
        />
      )}
    </div>
  );
};

export default CartographySimple;
