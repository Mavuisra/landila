import React, { useState, useEffect } from 'react';
import { GovernmentAction, Province, Territory, ExecutivePosition, Ministry } from '../types';
import RDCMap from '../components/Charts/RDCMap';
import ProvinceCommitmentsModal from '../components/ProvinceCommitmentsModal';
import { useAuth } from '../contexts/AuthContext';
import { useSequentialApi } from '../hooks/useSequentialApi';
import { useUltraStableApi } from '../hooks/useUltraStableApi';
import apiService from '../services/api';


const Cartography: React.FC = () => {
  const [actions, setActions] = useState<GovernmentAction[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [executives, setExecutives] = useState<ExecutivePosition[]>([]);
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProvince, setSelectedProvince] = useState<string>('');
  const [selectedMinistry, setSelectedMinistry] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [useUltraStable, setUseUltraStable] = useState(false);
  
  // États pour le modal des engagements
  const [isCommitmentsModalOpen, setIsCommitmentsModalOpen] = useState(false);
  const [selectedProvinceForCommitments, setSelectedProvinceForCommitments] = useState<{name: string, code: string, id?: number} | null>(null);
  const [provincesStats, setProvincesStats] = useState<{[key: string]: any}>({});

  // Vérifier l'authentification
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Configuration des appels API séquentiels avec priorités
  const apiCalls = [
    { 
      key: 'provinces', 
      apiCall: () => apiService.getProvinces(), 
      priority: 1 // Priorité la plus haute
    },
    { 
      key: 'ministries', 
      apiCall: () => apiService.getMinistries({ is_active: true }), 
      priority: 2 
    },
    { 
      key: 'actions', 
      apiCall: () => apiService.getGovernmentActions({ 
        province: selectedProvince || undefined,
        search: searchTerm || undefined,
        limit: 50 
      }), 
      priority: 3 
    },
    { 
      key: 'territories', 
      apiCall: () => apiService.getTerritories({ province: selectedProvince || undefined }), 
      priority: 4 
    },
    { 
      key: 'executives', 
      apiCall: () => apiService.getExecutivePositions(), 
      priority: 5 
    }
  ];

  // Hook pour le chargement séquentiel optimisé
  const { 
    data: apiData, 
    loading: apiLoading, 
    error: apiError,
    currentStep,
    totalSteps,
    completedSteps,
    progress,
    refetch: refetchAll
  } = useSequentialApi(apiCalls);

  // Hook ultra-stable en fallback
  const { 
    data: ultraStableData, 
    loading: ultraStableLoading, 
    error: ultraStableError,
    currentStep: ultraStableCurrentStep,
    totalSteps: ultraStableTotalSteps,
    completedSteps: ultraStableCompletedSteps,
    progress: ultraStableProgress,
    refetch: refetchUltraStable
  } = useUltraStableApi(apiCalls);

  // Utiliser les données ultra-stables si le mode normal échoue
  const finalData = useUltraStable ? ultraStableData : apiData;
  const finalLoading = useUltraStable ? ultraStableLoading : apiLoading;
  const finalError = useUltraStable ? ultraStableError : apiError;
  const finalCurrentStep = useUltraStable ? ultraStableCurrentStep : currentStep;
  const finalTotalSteps = useUltraStable ? ultraStableTotalSteps : totalSteps;
  const finalCompletedSteps = useUltraStable ? ultraStableCompletedSteps : completedSteps;
  const finalProgress = useUltraStable ? ultraStableProgress : progress;
  const finalRefetch = useUltraStable ? refetchUltraStable : refetchAll;

  // Mise à jour des données depuis les résultats de l'API séquentielle
  useEffect(() => {
    if (finalData.actions?.results) {
      setActions(finalData.actions.results);
    }
  }, [finalData.actions]);

  useEffect(() => {
    if (finalData.provinces?.results) {
      setProvinces(finalData.provinces.results);
    }
  }, [finalData.provinces]);

  useEffect(() => {
    if (finalData.territories?.results) {
      setTerritories(finalData.territories.results);
    }
  }, [finalData.territories]);

  useEffect(() => {
    if (finalData.executives?.results) {
      setExecutives(finalData.executives.results);
    }
  }, [finalData.executives]);

  useEffect(() => {
    if (finalData.ministries?.results) {
      setMinistries(finalData.ministries.results);
    }
  }, [finalData.ministries]);

  // Charger les statistiques des engagements pour toutes les provinces
  useEffect(() => {
    if (provinces.length > 0) {
      loadProvincesStats();
    }
  }, [provinces]);

  const loadProvincesStats = async () => {
    try {
      const response = await apiService.getAllProvincesCommitmentsStats();
      if (response.provinces_stats) {
        const statsMap: {[key: string]: any} = {};
        response.provinces_stats.forEach((stat: any) => {
          statsMap[stat.province.name] = stat;
        });
        setProvincesStats(statsMap);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques des provinces:', error);
    }
  };

  useEffect(() => {
    setIsLoading(authLoading || finalLoading);
  }, [authLoading, finalLoading]);

  // Refetch data when filters change
  useEffect(() => {
    if (isAuthenticated) {
      finalRefetch();
    }
  }, [selectedProvince, searchTerm, finalRefetch, isAuthenticated]);

  // Détection d'erreurs pour basculer en mode ultra-stable
  useEffect(() => {
    if (finalError && !useUltraStable) {
      console.warn('⚠️ Erreur détectée, basculement en mode ultra-stable...');
      setUseUltraStable(true);
    }
  }, [finalError, useUltraStable]);

  // Si l'utilisateur n'est pas authentifié, afficher un message
  if (!isAuthenticated && !authLoading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{
            width: '80px',
            height: '80px',
            backgroundColor: '#fef3c7',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            fontSize: '2rem',
            color: '#f59e0b'
          }}>
            🔒
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '16px' }}>
            Authentification requise
          </h2>
          <p style={{ color: '#6b7280', marginBottom: '24px', fontSize: '1.1rem' }}>
            Veuillez vous connecter pour accéder à la cartographie.
          </p>
          <a 
            href="/login" 
            style={{
              display: 'inline-block',
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '1rem',
              transition: 'background-color 0.2s'
            }}
          >
            Se connecter
          </a>
        </div>
      </div>
    );
  }

  // Fonction pour assigner des couleurs aux provinces
  const getProvinceColor = (name: string): string => {
    const colors = ['#2563eb', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'];
    const index = name.length % colors.length;
    return colors[index] || '#2563eb';
  };

  // Les données sont maintenant récupérées via les hooks useApi

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh',
        flexDirection: 'column',
        gap: '24px',
        padding: '40px'
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          border: '4px solid #e5e7eb',
          borderTop: '4px solid #2563eb',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#111827', fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px' }}>
            Chargement des données...
          </div>
          <div style={{ color: '#6b7280', fontSize: '1rem', marginBottom: '16px' }}>
            {finalCurrentStep}
          </div>
          
          {/* Barre de progression */}
          <div style={{
            width: '300px',
            height: '8px',
            backgroundColor: '#e5e7eb',
            borderRadius: '4px',
            overflow: 'hidden',
            margin: '0 auto 12px'
          }}>
            <div style={{
              width: `${finalProgress}%`,
              height: '100%',
              backgroundColor: useUltraStable ? '#f59e0b' : '#2563eb',
              transition: 'width 0.3s ease',
              borderRadius: '4px'
            }}></div>
          </div>
          
          <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            {finalCompletedSteps} / {finalTotalSteps} étapes complétées ({finalProgress}%)
          </div>
        </div>
        
        {/* Indicateur de statut détaillé */}
        <div style={{
          backgroundColor: '#f8fafc',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '16px',
          maxWidth: '400px',
          width: '100%'
        }}>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '8px' }}>
            Statut du chargement:
          </div>
          <div style={{ fontSize: '0.75rem', color: '#111827' }}>
            {finalCurrentStep && `🔄 ${finalCurrentStep}`}
            {!finalCurrentStep && '⏳ Préparation du chargement...'}
            {useUltraStable && (
              <div style={{ color: '#f59e0b', marginTop: '4px', fontWeight: '600' }}>
                🛡️ Mode ultra-stable activé
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {/* Header Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #2563eb 100%)', 
        color: 'white',
        padding: '60px 0 40px 0'
      }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ 
              fontSize: '2.5rem', 
              fontWeight: 'bold', 
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px'
            }}>
              <i className="fas fa-map text-lg"></i>
            Cartographie Dynamique
          </h1>
            <p style={{ 
              fontSize: '1.25rem', 
              color: '#dbeafe',
              marginBottom: '32px'
            }}>
              Explorez la géographie des actions gouvernementales en République Démocratique du Congo
            </p>
            
            {/* Search and Filters */}
            <div style={{ 
              display: 'flex', 
              gap: '16px', 
              justifyContent: 'center',
              flexWrap: 'wrap',
              alignItems: 'center'
            }}>
              <div style={{ position: 'relative', minWidth: '300px' }}>
                <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-lg text-gray-400"></i>
                <input
                  type="text"
                  placeholder="Rechercher une action ou un ministère..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px 12px 40px',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    backgroundColor: 'white',
                    color: '#111827'
                  }}
                />
              </div>
              
              <select
                value={selectedProvince}
                onChange={(e) => setSelectedProvince(e.target.value)}
                style={{
                  padding: '12px 16px',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  backgroundColor: 'white',
                  color: '#111827',
                  minWidth: '200px'
                }}
              >
                <option value="">Toutes les provinces</option>
                {provinces.map(province => (
                  <option key={province.code} value={province.name}>{province.name}</option>
                ))}
              </select>
              
              <select
                value={selectedMinistry}
                onChange={(e) => setSelectedMinistry(e.target.value)}
                style={{
                  padding: '12px 16px',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  backgroundColor: 'white',
                  color: '#111827',
                  minWidth: '200px'
                }}
              >
                <option value="">Tous les ministères</option>
                {ministries.map(ministry => (
                  <option key={ministry.name} value={ministry.name}>{ministry.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '40px 0' }}>
        {/* Carte Interactive de la RDC */}
        <div className="card" style={{ marginBottom: '40px' }}>
          <h2 style={{ 
            fontSize: '1.5rem', 
            fontWeight: 'bold', 
            marginBottom: '24px', 
            color: '#111827',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <i className="fas fa-map text-lg text-blue-600"></i>
            Carte Interactive de la RDC
          </h2>
          
          <div style={{
            backgroundColor: '#f8fafc',
            borderRadius: '12px',
            padding: '24px',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
            minHeight: '500px'
          }}>
            {/* Carte Leaflet Interactive de la RDC */}
            <RDCMap 
              provinces={provinces.map(province => {
                const stats = provincesStats[province.name];
                return {
                  name: province.name,
                  code: province.code,
                  id: province.id,
                  color: getProvinceColor(province.name),
                  actions: stats?.actions?.total || 0,
                  ministries: ministries.length,
                  coordinates: [province.geometry?.coordinates?.[1] || 0, province.geometry?.coordinates?.[0] || 0] as [number, number],
                  commitments: stats?.commitments ? {
                    total: stats.commitments.total,
                    completed: stats.commitments.completed,
                    inProgress: stats.commitments.in_progress,
                    averageProgress: stats.commitments.average_progress,
                    highPriority: stats.commitments.high_priority,
                    verified: stats.commitments.verified
                  } : undefined
                };
              })}
              onProvinceClick={(province) => {
                console.log('Province sélectionnée:', province);
                setSelectedProvinceForCommitments({
                  name: province.name,
                  code: province.code,
                  id: province.id
                });
                setIsCommitmentsModalOpen(true);
              }}
            />
            
            <div style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              backgroundColor: 'white',
              padding: '12px',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              minWidth: '160px',
              zIndex: 1000
            }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                Statistiques Globales
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Provinces:</span>
                  <span style={{ fontWeight: 'bold', color: '#111827', fontSize: '0.75rem' }}>26</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Actions:</span>
                  <span style={{ fontWeight: 'bold', color: '#111827', fontSize: '0.75rem' }}>347</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Ministères:</span>
                  <span style={{ fontWeight: 'bold', color: '#111827', fontSize: '0.75rem' }}>26</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Répartition par Provinces */}
        <div className="card" style={{ marginBottom: '40px' }}>
          <h2 style={{ 
            fontSize: '1.5rem', 
            fontWeight: 'bold', 
            marginBottom: '24px', 
            color: '#111827',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <i className="fas fa-chart-bar text-lg text-green-600"></i>
            Répartition par Provinces
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '20px' 
          }}>
            {provinces.slice(0, 8).map((province) => {
              const provinceColor = getProvinceColor(province.name);
              return (
                <div key={province.code} style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '20px',
                  backgroundColor: 'white',
                  transition: 'all 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = provinceColor;
                  e.currentTarget.style.boxShadow = `0 4px 6px -1px ${provinceColor}20`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: '#111827' }}>
                      {province.name}
                    </h3>
                    <div style={{
                      backgroundColor: provinceColor,
                      color: 'white',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold'
                    }}>
                      {province.code}
                    </div>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: provinceColor, marginBottom: '4px' }}>
                        {actions.filter(action => action.province === province.id).length}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Actions</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: provinceColor, marginBottom: '4px' }}>
                        {ministries.length}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Ministères</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions Gouvernementales par Localisation */}
        <div className="card" style={{ marginBottom: '40px' }}>
          <h2 style={{ 
            fontSize: '1.5rem', 
            fontWeight: 'bold', 
            marginBottom: '24px', 
            color: '#111827',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <i className="fas fa-building text-lg text-yellow-600"></i>
            Actions Gouvernementales par Localisation
          </h2>
          
          {actions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              Aucune action gouvernementale trouvée
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {actions.map((action) => (
                <div key={action.id} style={{ 
                  border: '1px solid #e5e7eb', 
                  borderRadius: '12px', 
                  padding: '24px',
                  backgroundColor: 'white',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#2563eb';
                  e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(37, 99, 235, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
                    <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                    {action.title}
                  </h3>
                  <p style={{ color: '#6b7280', marginBottom: '12px' }}>
                    {action.description}
                  </p>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.875rem', color: '#6b7280' }}>
                        <span style={{ 
                          backgroundColor: '#f0f9ff', 
                          color: '#2563eb', 
                          padding: '4px 8px', 
                          borderRadius: '4px',
                          fontWeight: '500'
                        }}>
                          📍 {action.location}
                        </span>
                        <span style={{ 
                          backgroundColor: '#f0fdf4', 
                          color: '#22c55e', 
                          padding: '4px 8px', 
                          borderRadius: '4px',
                          fontWeight: '500'
                        }}>
                          {action.province_name}
                        </span>
                        <span style={{ 
                          backgroundColor: '#fef3c7', 
                          color: '#f59e0b', 
                          padding: '4px 8px', 
                          borderRadius: '4px',
                          fontWeight: '500'
                        }}>
                          📅 {new Date(action.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div style={{ 
                      backgroundColor: action.is_public ? '#22c55e' : '#6b7280', 
                      color: 'white', 
                      padding: '6px 12px', 
                      borderRadius: '20px',
                      fontSize: '0.875rem',
                      fontWeight: '500'
                    }}>
                      {action.is_public ? 'Public' : 'Privé'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Indicateurs Géographiques */}
        <div className="card">
          <h2 style={{ 
            fontSize: '1.5rem', 
            fontWeight: 'bold', 
            marginBottom: '24px', 
            color: '#111827',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <i className="fas fa-filter text-lg text-purple-600"></i>
            Indicateurs Géographiques
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '24px' 
          }}>
            <div style={{ 
              backgroundColor: '#f0f9ff', 
              border: '2px solid #2563eb', 
              borderRadius: '12px', 
              padding: '24px',
              textAlign: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 15px -3px rgba(37, 99, 235, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '6px' }}>
                26
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Provinces Couvertes</div>
              <div style={{ color: '#2563eb', fontSize: '0.75rem', marginTop: '4px' }}>100% du territoire</div>
            </div>
            
            <div style={{ 
              backgroundColor: '#f0fdf4', 
              border: '2px solid #22c55e', 
              borderRadius: '12px', 
              padding: '24px',
              textAlign: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 15px -3px rgba(34, 197, 94, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#22c55e', marginBottom: '6px' }}>
                347
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Actions Enregistrées</div>
              <div style={{ color: '#22c55e', fontSize: '0.75rem', marginTop: '4px' }}>+12% ce mois</div>
            </div>
            
            <div style={{ 
              backgroundColor: '#fef3c7', 
              border: '2px solid #f59e0b', 
              borderRadius: '12px', 
              padding: '24px',
              textAlign: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 15px -3px rgba(245, 158, 11, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '6px' }}>
                89%
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Taux de Réalisation</div>
              <div style={{ color: '#f59e0b', fontSize: '0.75rem', marginTop: '4px' }}>Moyenne nationale</div>
            </div>
            
            <div style={{ 
              backgroundColor: '#fdf2f8', 
              border: '2px solid #ec4899', 
              borderRadius: '12px', 
              padding: '24px',
              textAlign: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 15px -3px rgba(236, 72, 153, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ec4899', marginBottom: '6px' }}>
                156
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Territoires Actifs</div>
              <div style={{ color: '#ec4899', fontSize: '0.75rem', marginTop: '4px' }}>Sur 145 territoires</div>
            </div>
          </div>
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
          provinceId={selectedProvinceForCommitments.id}
        />
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Cartography;