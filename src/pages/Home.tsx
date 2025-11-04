import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RDCMap from '../components/Charts/RDCMap';
import { useAuth } from '../contexts/AuthContext';
import { useUltraStableApi } from '../hooks/useUltraStableApi';
import apiService from '../services/api';
import { Province, GovernmentAction, GovernmentCommitment, Ministry } from '../types';

const Home: React.FC = () => {
  // États pour les données réelles
  const [provinces, setProvinces] = useState<any[]>([]);
  const [recentActions, setRecentActions] = useState<GovernmentAction[]>([]);
  const [activeCommitments, setActiveCommitments] = useState<GovernmentCommitment[]>([]);
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [isLoading, setIsLoading] = useState(false); // Commencer avec false pour afficher l'interface
  const [dataLoadingStatus, setDataLoadingStatus] = useState({
    provinces: false,
    actions: false,
    commitments: false,
    ministries: false
  });

  // Vérifier l'authentification
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Hook ultra-stable pour éviter complètement l'erreur ERR_INSUFFICIENT_RESOURCES
  const { 
    data: apiData, 
    loading: apiLoading, 
    error: apiError, 
    currentStep, 
    totalSteps,
    progress
  } = useUltraStableApi([
    {
      key: 'provinces',
      apiCall: () => apiService.getProvinces(),
      priority: 1
    },
    {
      key: 'actions',
      apiCall: () => apiService.getGovernmentActions({ limit: 5, ordering: '-created_at' }),
      priority: 2
    },
    {
      key: 'commitments',
      apiCall: () => apiService.getGovernmentCommitments({ status: 'in_progress', limit: 5 }),
      priority: 3
    },
    {
      key: 'ministries',
      apiCall: () => apiService.getMinistries({ is_active: true, limit: 8 }),
      priority: 4
    }
  ]);

  useEffect(() => {
    // Traitement des données des provinces
    if (apiData.provinces?.results) {
      const processedProvinces = apiData.provinces.results.map((province: Province) => ({
        name: province.name,
        code: province.code,
        color: getProvinceColor(province.name),
        actions: 0, // Sera calculé plus tard
        ministries: 0, // Sera calculé plus tard
        coordinates: [province.geometry?.coordinates?.[1] || 0, province.geometry?.coordinates?.[0] || 0] as [number, number]
      }));
      setProvinces(processedProvinces);
      setDataLoadingStatus(prev => ({ ...prev, provinces: true }));
    }
  }, [apiData.provinces]);

  useEffect(() => {
    if (apiData.actions?.results) {
      setRecentActions(apiData.actions.results);
      setDataLoadingStatus(prev => ({ ...prev, actions: true }));
    }
  }, [apiData.actions]);

  useEffect(() => {
    if (apiData.commitments?.results) {
      setActiveCommitments(apiData.commitments.results);
      setDataLoadingStatus(prev => ({ ...prev, commitments: true }));
    }
  }, [apiData.commitments]);

  useEffect(() => {
    if (apiData.ministries?.results) {
      setMinistries(apiData.ministries.results);
      setDataLoadingStatus(prev => ({ ...prev, ministries: true }));
    }
  }, [apiData.ministries]);

  // Ne plus bloquer l'affichage - laisser l'interface se charger immédiatement
  // useEffect(() => {
  //   setIsLoading(authLoading || apiLoading);
  // }, [authLoading, apiLoading]);

  // Gestion des erreurs API
  useEffect(() => {
    if (apiError) {
      console.error('Erreur API:', apiError);
    }
  }, [apiError]);

  // Vérifier si les données sont chargées
  const hasData = apiData.provinces || apiData.actions || apiData.commitments || apiData.ministries;
  const isDataLoading = apiLoading && !hasData;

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
            Veuillez vous connecter pour accéder aux données du tableau de bord.
          </p>
          <Link 
            to="/login" 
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
          </Link>
        </div>
      </div>
    );
  }

  // Fonction pour assigner des couleurs aux provinces
  const getProvinceColor = (name: string): string => {
    const colors = ['#2563eb', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'];
    const index = name.length % colors.length;
    return colors[index];
  };

  // Composant d'indicateur de chargement pour chaque section
  const LoadingIndicator = ({ isLoaded, children }: { isLoaded: boolean; children: React.ReactNode }) => {
    if (isLoaded) {
      return <>{children}</>;
    }
    
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '20px',
        backgroundColor: '#f8fafc',
        borderRadius: '8px',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{
          width: '20px',
          height: '20px',
          border: '2px solid #e5e7eb',
          borderTop: '2px solid #2563eb',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginRight: '12px'
        }}></div>
        <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
          Chargement des données...
        </span>
      </div>
    );
  };

  // Si les données ne se chargent pas après un certain temps
  if (!isLoading && !hasData && !apiError) {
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
            ⚠️
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '16px' }}>
            Aucune donnée disponible
          </h2>
          <p style={{ color: '#6b7280', marginBottom: '24px', fontSize: '1.1rem' }}>
            Les données ne se chargent pas. Veuillez vérifier votre connexion ou réessayer.
          </p>
          <button 
            onClick={() => window.location.reload()}
            style={{
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
          >
            Actualiser la page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {/* Section Héro */}
      <section style={{ 
        background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #2563eb 100%)', 
        color: 'white',
        padding: '120px 0 80px 0',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '900px', margin: '0 auto' }}>
            <h1 style={{ 
              fontSize: '3.5rem', 
              fontWeight: 'bold', 
              marginBottom: '24px',
              margin: '0 0 24px 0',
              lineHeight: '1.1'
            }}>
              Landila
            </h1>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              marginBottom: '32px',
              color: '#dbeafe'
            }}>
              Suivre et comprendre l'action du gouvernement congolais
            </h2>
            
            {/* Indicateur de chargement global */}
            {apiLoading && (
              <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '32px',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    border: '3px solid rgba(255, 255, 255, 0.3)',
                    borderTop: '3px solid white',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    marginRight: '12px'
                  }}></div>
                  <span style={{ color: 'white', fontSize: '1rem', fontWeight: '600' }}>
                    Chargement des données en arrière-plan...
                  </span>
                </div>
                {currentStep && (
                  <div style={{ color: '#dbeafe', fontSize: '0.9rem', textAlign: 'center' }}>
                    {currentStep}
                  </div>
                )}
              </div>
            )}
            <p style={{ 
              fontSize: '1.25rem', 
              marginBottom: '48px',
              color: '#bfdbfe',
              maxWidth: '768px',
              margin: '0 auto 48px auto',
              lineHeight: '1.6'
            }}>
              Landila est une application web développée par Ebuteli pour documenter, 
              visualiser et évaluer la mise en œuvre des engagements du gouvernement de la RDC. 
              Elle offre une lecture interactive des réformes, des ministères et des politiques publiques.
            </p>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '20px', 
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <div style={{
                display: 'flex',
                gap: '20px',
                flexWrap: 'wrap',
                justifyContent: 'center'
              }}>
                <Link
                  to="/cartography"
                  className="btn btn-secondary"
                  style={{ 
                    backgroundColor: '#22c55e', 
                    color: 'white', 
                    padding: '16px 32px',
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  Explorer la cartographie du gouvernement
                </Link>
                <Link
                  to="/ministries"
                  className="btn btn-primary"
                  style={{ 
                    backgroundColor: 'rgba(255,255,255,0.2)', 
                    color: 'white',
                    padding: '16px 32px',
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    border: '2px solid rgba(255,255,255,0.3)'
                  }}
                >
                  Consulter les fiches ministérielles
                </Link>
              </div>
              <Link
                to="/commitments"
                className="btn"
                style={{ 
                  backgroundColor: 'rgba(255,255,255,0.1)', 
                  color: 'white',
                  padding: '12px 24px',
                  fontSize: '1rem',
                  fontWeight: '500',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  border: '1px solid rgba(255,255,255,0.2)'
                }}
              >
                <i className="fas fa-clipboard-list mr-2"></i>Analyser les engagements exécutifs
              </Link>
            </div>
          </div>
        </div>
        
        {/* Éléments décoratifs */}
        <div style={{
          position: 'absolute',
          top: '20%',
          right: '10%',
          width: '200px',
          height: '200px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '50%',
          zIndex: 1
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '20%',
          left: '10%',
          width: '150px',
          height: '150px',
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '50%',
          zIndex: 1
        }}></div>
      </section>

      {/* Section Aperçu Global du Gouvernement */}
      <section style={{ padding: '80px 0', backgroundColor: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ 
              fontSize: '2.75rem', 
              fontWeight: 'bold', 
              marginBottom: '16px',
              color: '#111827'
            }}>
              Aperçu Global du Gouvernement
            </h2>
            <p style={{ 
              fontSize: '1.25rem', 
              color: '#6b7280',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Une vue d'ensemble de la composition et de l'action de l'exécutif congolais
            </p>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '32px',
            marginBottom: '48px'
          }}>
            <LoadingIndicator isLoaded={dataLoadingStatus.ministries}>
              <div style={{ textAlign: 'center', padding: '32px' }}>
                <div style={{ 
                  fontSize: '4rem', 
                  fontWeight: 'bold', 
                  color: '#2563eb',
                  marginBottom: '16px'
                }}>
                  {ministries.length}
                </div>
                <div style={{ 
                  fontSize: '1.25rem', 
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '8px'
                }}>
                  Ministères Actifs
                </div>
                <div style={{ color: '#6b7280' }}>
                  Ministères actuellement en activité
                </div>
              </div>
            </LoadingIndicator>
            
            <LoadingIndicator isLoaded={dataLoadingStatus.actions}>
              <div style={{ textAlign: 'center', padding: '32px' }}>
                <div style={{ 
                  fontSize: '4rem', 
                  fontWeight: 'bold', 
                  color: '#22c55e',
                  marginBottom: '16px'
                }}>
                  {recentActions.length}
                </div>
                <div style={{ 
                  fontSize: '1.25rem', 
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '8px'
                }}>
                  Actions Récentes
                </div>
                <div style={{ color: '#6b7280' }}>
                  Dernières actions gouvernementales
                </div>
              </div>
            </LoadingIndicator> 
            
            <LoadingIndicator isLoaded={dataLoadingStatus.commitments}>
              <div style={{ textAlign: 'center', padding: '32px' }}>
                <div style={{ 
                  fontSize: '4rem', 
                  fontWeight: 'bold', 
                  color: '#f59e0b',
                  marginBottom: '16px'
                }}>
                  {activeCommitments.length}
                </div>
                <div style={{ 
                  fontSize: '1.25rem', 
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '8px'
                }}>
                  Engagements Actifs
                </div>
                <div style={{ color: '#6b7280' }}>
                  Promesses en cours de réalisation
                </div>
              </div>
            </LoadingIndicator>
          </div>

          {/* Répartition par secteurs */}
          <div style={{
            backgroundColor: '#f8fafc',
            borderRadius: '12px',
            padding: '40px',
            marginBottom: '32px'
          }}>
            <h3 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              color: '#111827',
              marginBottom: '24px',
              textAlign: 'center'
            }}>
              Répartition des Ministères par Domaine d'Action
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '24px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}></div>
                <div style={{ fontWeight: '600', color: '#111827' }}>Gouvernance</div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>8 ministères</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}></div>
                <div style={{ fontWeight: '600', color: '#111827' }}>Finances</div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>4 ministères</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}></div>
                <div style={{ fontWeight: '600', color: '#111827' }}>Défense</div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>3 ministères</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}></div>
                <div style={{ fontWeight: '600', color: '#111827' }}>Justice</div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>2 ministères</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}><i className="fas fa-users text-blue-600"></i></div>
                <div style={{ fontWeight: '600', color: '#111827' }}>Droits Humains</div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>3 ministères</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}><i className="fas fa-globe text-green-600"></i></div>
                <div style={{ fontWeight: '600', color: '#111827' }}>Développement</div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>6 ministères</div>
              </div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '32px' }}>
              <Link to="/cartography" className="btn btn-primary" style={{ fontSize: '1rem' }}>
                → Voir la cartographie complète
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section Focus Ministères */}
      <section style={{ padding: '80px 0', backgroundColor: '#f8fafc' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ 
              fontSize: '2.75rem', 
              fontWeight: 'bold', 
              marginBottom: '16px',
              color: '#111827'
            }}>
              Focus Ministères / Ministres
            </h2>
            <p style={{ 
              fontSize: '1.25rem', 
              color: '#6b7280',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Les ministères les plus actifs et leurs réformes prioritaires
            </p>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
            gap: '32px',
            marginBottom: '48px'
          }}>
            {/* Top 3 Ministres les plus actifs */}
            <div className="card" style={{ padding: '32px' }}>
              <div style={{
                backgroundColor: '#2563eb',
                color: 'white',
                padding: '20px',
                borderRadius: '8px',
                marginBottom: '24px'
              }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px' }}>
                  <i className="fas fa-trophy mr-2"></i>Top 3 Ministres les Plus Actifs
                </h3>
                <p style={{ opacity: 0.9, fontSize: '0.875rem' }}>
                  Selon le nombre de réformes lancées
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#111827' }}>Ministre des Finances</div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>15 réformes actives</div>
                  </div>
                  <div style={{ 
                    backgroundColor: '#22c55e', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    95%
                  </div>
                </div>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#111827' }}>Ministre de la Justice</div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>12 réformes actives</div>
                  </div>
                  <div style={{ 
                    backgroundColor: '#f59e0b', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    78%
                  </div>
                </div>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '12px 0'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#111827' }}>Ministre de l'Éducation</div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>10 réformes actives</div>
                  </div>
                  <div style={{ 
                    backgroundColor: '#3b82f6', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    65%
                  </div>
                </div>
              </div>
            </div>

            {/* Top 3 Réformes prioritaires */}
            <div className="card" style={{ padding: '32px' }}>
              <div style={{
                backgroundColor: '#22c55e',
                color: 'white',
                padding: '20px',
                borderRadius: '8px',
                marginBottom: '24px'
              }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px' }}>
                  Top 3 Réformes Prioritaires
                </h3>
                <p style={{ opacity: 0.9, fontSize: '0.875rem' }}>
                  En cours de mise en œuvre
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#111827' }}>Réforme du Système Judiciaire</div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Ministère de la Justice</div>
                  </div>
                  <div style={{ 
                    backgroundColor: '#22c55e', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    En cours
                  </div>
                </div>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#111827' }}>Modernisation des Finances Publiques</div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Ministère des Finances</div>
                  </div>
                  <div style={{ 
                    backgroundColor: '#f59e0b', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    En cours
                  </div>
                </div>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '12px 0'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#111827' }}>Réforme de l'Éducation Nationale</div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Ministère de l'Éducation</div>
                  </div>
                  <div style={{ 
                    backgroundColor: '#3b82f6', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    En cours
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link to="/ministries" className="btn btn-primary" style={{ fontSize: '1rem' }}>
              Voir toutes les fiches ministérielles →
            </Link>
          </div>
        </div>
      </section>

      {/* Section Engagements Gouvernementaux */}
      <section style={{ padding: '80px 0', backgroundColor: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ 
              fontSize: '2.75rem', 
              fontWeight: 'bold', 
              marginBottom: '16px',
              color: '#111827'
            }}>
              Engagements Gouvernementaux
            </h2>
            <p style={{ 
              fontSize: '1.25rem', 
              color: '#6b7280',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Suivi de la mise en œuvre des promesses et programmes gouvernementaux
            </p>
          </div>

          {/* Statistiques des engagements */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '32px',
            marginBottom: '48px'
          }}>
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{ 
                fontSize: '3.5rem', 
                fontWeight: 'bold', 
                color: '#22c55e',
                marginBottom: '16px'
              }}>
                25%
              </div>
              <div style={{ 
                fontSize: '1.25rem', 
                fontWeight: '600',
                color: '#111827',
                marginBottom: '8px'
              }}>
                Engagements Tenus
              </div>
              <div style={{ color: '#6b7280' }}>
                30 sur 120 engagements
              </div>
            </div>
            
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{ 
                fontSize: '3.5rem', 
                fontWeight: 'bold', 
                color: '#f59e0b',
                marginBottom: '16px'
              }}>
                50%
              </div>
              <div style={{ 
                fontSize: '1.25rem', 
                fontWeight: '600',
                color: '#111827',
                marginBottom: '8px'
              }}>
                En Cours
              </div>
              <div style={{ color: '#6b7280' }}>
                60 sur 120 engagements
              </div>
            </div>
            
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{ 
                fontSize: '3.5rem', 
                fontWeight: 'bold', 
                color: '#ef4444',
                marginBottom: '16px'
              }}>
                25%
              </div>
              <div style={{ 
                fontSize: '1.25rem', 
                fontWeight: '600',
                color: '#111827',
                marginBottom: '8px'
              }}>
                Non Entamés
              </div>
              <div style={{ color: '#6b7280' }}>
                30 sur 120 engagements
              </div>
            </div>
          </div>

          {/* Graphique de suivi */}
          <div style={{
            backgroundColor: '#f8fafc',
            borderRadius: '12px',
            padding: '40px',
            marginBottom: '32px'
          }}>
            <h3 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              color: '#111827',
              marginBottom: '24px',
              textAlign: 'center'
            }}>
              Suivi Global des Engagements
            </h3>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '40px',
              flexWrap: 'wrap'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  background: 'conic-gradient(#22c55e 0deg 90deg, #f3f4f6 90deg 360deg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}>
                  <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    backgroundColor: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    color: '#22c55e'
                  }}>
                    25%
                  </div>
                </div>
                <div style={{ fontWeight: '600', color: '#111827' }}>Réalisés</div>
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  background: 'conic-gradient(#f59e0b 0deg 180deg, #f3f4f6 180deg 360deg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}>
                  <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    backgroundColor: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    color: '#f59e0b'
                  }}>
                    50%
                  </div>
                </div>
                <div style={{ fontWeight: '600', color: '#111827' }}>En cours</div>
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  background: 'conic-gradient(#ef4444 0deg 90deg, #f3f4f6 90deg 360deg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}>
                  <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    backgroundColor: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    color: '#ef4444'
                  }}>
                    25%
                  </div>
                </div>
                <div style={{ fontWeight: '600', color: '#111827' }}>Non entamés</div>
              </div>
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            gap: '20px', 
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <Link to="/commitments" className="btn btn-primary" style={{ fontSize: '1rem' }}>
              Voir la base complète des engagements →
            </Link>
            <button className="btn btn-secondary" style={{ fontSize: '1rem' }}>
              <i className="fas fa-download mr-2"></i>Télécharger les données
            </button>
          </div>
        </div>
      </section>

      {/* Section Indicateurs de Performance */}
      <section style={{ padding: '80px 0', backgroundColor: '#f8fafc' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ 
              fontSize: '2.75rem', 
              fontWeight: 'bold', 
              marginBottom: '16px',
              color: '#111827'
            }}>
              Indicateurs de Performance
            </h2>
            <p style={{ 
              fontSize: '1.25rem', 
              color: '#6b7280',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Performance agrégée de l'exécutif selon les critères internationaux
            </p>
          </div>

          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '40px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '32px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  color: 'white'
                }}>
                  7.2
                </div>
                <div style={{ fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                  Indicateur de Transparence
                </div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                  Sur 10 (données Ebuteli)
                </div>
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  color: 'white'
                }}>
                  6.8
                </div>
                <div style={{ fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                  Indicateur de Gouvernance
                </div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                  Sur 10 (données Ebuteli)
                </div>
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  color: 'white'
                }}>
                  6.5
                </div>
                <div style={{ fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                  Indicateur de Mise en Œuvre
                </div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                  Sur 10 (données Ebuteli)
                </div>
              </div>
            </div>
            
            <div style={{ textAlign: 'center', marginTop: '32px' }}>
              <Link to="/performance" className="btn btn-primary" style={{ fontSize: '1rem' }}>
                Explorer les performances par ministère →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section Cartographie Dynamique */}
      <section style={{ padding: '80px 0', backgroundColor: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ 
              fontSize: '2.75rem', 
              fontWeight: 'bold', 
              marginBottom: '16px',
              color: '#111827'
            }}>
              Cartographie Dynamique
            </h2>
            <p style={{ 
              fontSize: '1.25rem', 
              color: '#6b7280',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Explorez la structure du gouvernement, ses interconnexions et ses missions
            </p>
          </div>

          <div style={{
            backgroundColor: '#f8fafc',
            borderRadius: '12px',
            padding: '40px',
            textAlign: 'center'
          }}>
            {/* Carte Leaflet Interactive de la RDC */}
            <LoadingIndicator isLoaded={dataLoadingStatus.provinces}>
              <div style={{
                width: '100%',
                height: '400px',
                borderRadius: '8px',
                overflow: 'hidden',
                marginBottom: '24px',
                border: '1px solid #e5e7eb'
              }}>
                <RDCMap 
                  provinces={provinces}
                  onProvinceClick={(province) => {
                    console.log('Province sélectionnée depuis la page d\'accueil:', province);
                  }}
                />
              </div>
            </LoadingIndicator>
            
            <p style={{
              fontSize: '1rem',
              color: '#6b7280',
              marginBottom: '24px'
            }}>
              Cliquez sur les provinces pour explorer les actions gouvernementales et les ministères actifs
            </p>
            
            <Link to="/cartography" className="btn btn-primary" style={{ fontSize: '1rem' }}>
              Explorer la cartographie complète →
            </Link>
          </div>
        </div>
      </section>

      {/* Section À Propos / Méthodologie */}
      <section style={{ padding: '80px 0', backgroundColor: '#f8fafc' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ 
              fontSize: '2.75rem', 
              fontWeight: 'bold', 
              marginBottom: '16px',
              color: '#111827'
            }}>
              À Propos / Méthodologie
            </h2>
            <p style={{ 
              fontSize: '1.25rem', 
              color: '#6b7280',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Transparence et crédibilité dans la collecte et l'analyse des données
            </p>
          </div>

          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '48px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '40px',
              marginBottom: '40px'
            }}>
              <div>
                <h3 style={{
                  fontSize: '1.5rem',
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '16px'
                }}>
                  À Propos d'Ebuteli
                </h3>
                <p style={{
                  color: '#6b7280',
                  lineHeight: '1.6',
                  marginBottom: '16px'
                }}>
                  Ebuteli est une organisation de la société civile congolaise spécialisée 
                  dans l'analyse des politiques publiques et la promotion de la transparence 
                  gouvernementale.
                </p>
                <p style={{
                  color: '#6b7280',
                  lineHeight: '1.6'
                }}>
                  Landila s'inscrit dans notre mission de renforcement de la redevabilité 
                  et de la participation citoyenne en République Démocratique du Congo.
                </p>
              </div>
              
              <div>
                <h3 style={{
                  fontSize: '1.5rem',
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '16px'
                }}>
                  Méthodologie de Collecte
                </h3>
                <ul style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0
                }}>
                  <li style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '12px',
                    color: '#6b7280'
                  }}>
                    <span style={{ marginRight: '12px', fontSize: '1.25rem' }}>📄</span>
                    Sources officielles (lettres de mission, feuilles de route)
                  </li>
                  <li style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '12px',
                    color: '#6b7280'
                  }}>
                    <span style={{ marginRight: '12px', fontSize: '1.25rem' }}></span>
                    Documents stratégiques gouvernementaux
                  </li>
                  <li style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '12px',
                    color: '#6b7280'
                  }}>
                    <span style={{ marginRight: '12px', fontSize: '1.25rem' }}>🔄</span>
                    Mise à jour mensuelle des données
                  </li>
                  <li style={{
                    display: 'flex',
                    alignItems: 'center',
                    color: '#6b7280'
                  }}>
                    <span style={{ marginRight: '12px', fontSize: '1.25rem' }}></span>
                    Critères d'évaluation standardisés
                  </li>
                </ul>
              </div>
            </div>
            
            <div style={{
              borderTop: '1px solid #e5e7eb',
              paddingTop: '32px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '20px'
            }}>
              <div>
                <Link to="/about" className="btn btn-primary" style={{ fontSize: '1rem' }}>
                  Voir la méthodologie complète →
                </Link>
              </div>
              <button className="btn btn-secondary" style={{ fontSize: '1rem' }}>
                <i className="fas fa-download mr-2"></i>Télécharger le guide PDF
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section Actualités et Mises à Jour */}
      <section style={{ padding: '80px 0', backgroundColor: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ 
              fontSize: '2.75rem', 
              fontWeight: 'bold', 
              marginBottom: '16px',
              color: '#111827'
            }}>
              Actualités et Mises à Jour
            </h2>
            <p style={{ 
              fontSize: '1.25rem', 
              color: '#6b7280',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Suivez les dernières publications et mises à jour du projet Landila
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: '32px'
          }}>
            <div className="card" style={{ padding: '24px' }}>
              <div style={{
                backgroundColor: '#2563eb',
                color: 'white',
                padding: '12px 16px',
                borderRadius: '6px',
                fontSize: '0.875rem',
                fontWeight: '600',
                marginBottom: '16px',
                display: 'inline-block'
              }}>
                <i className="fas fa-newspaper mr-2"></i>Publication Ebuteli
              </div>
              <h3 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '8px'
              }}>
                Nouveau rapport sur la transparence gouvernementale
              </h3>
              <p style={{
                color: '#6b7280',
                fontSize: '0.875rem',
                marginBottom: '16px'
              }}>
                Ebuteli publie son rapport trimestriel sur l'évolution des indicateurs 
                de transparence dans l'administration publique congolaise.
              </p>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                  15 Janvier 2025
                </span>
                <a href="#" style={{
                  color: '#2563eb',
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}>
                  Lire plus →
                </a>
              </div>
            </div>
            
            <div className="card" style={{ padding: '24px' }}>
              <div style={{
                backgroundColor: '#22c55e',
                color: 'white',
                padding: '12px 16px',
                borderRadius: '6px',
                fontSize: '0.875rem',
                fontWeight: '600',
                marginBottom: '16px',
                display: 'inline-block'
              }}>
                <i className="fas fa-sync-alt mr-2"></i>Mise à jour
              </div>
              <h3 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '8px'
              }}>
                Nouvelles réformes suivies
              </h3>
              <p style={{
                color: '#6b7280',
                fontSize: '0.875rem',
                marginBottom: '16px'
              }}>
                Ajout de 5 nouvelles réformes dans le système de suivi, 
                notamment dans les secteurs de l'éducation et de la santé.
              </p>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                  12 Janvier 2025
                </span>
                <a href="#" style={{
                  color: '#2563eb',
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}>
                  Voir détails →
                </a>
              </div>
            </div>
            
            <div className="card" style={{ padding: '24px' }}>
              <div style={{
                backgroundColor: '#f59e0b',
                color: 'white',
                padding: '12px 16px',
                borderRadius: '6px',
                fontSize: '0.875rem',
                fontWeight: '600',
                marginBottom: '16px',
                display: 'inline-block'
              }}>
                Communiqué officiel
              </div>
              <h3 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '8px'
              }}>
                Rapport gouvernemental sur les engagements
              </h3>
              <p style={{
                color: '#6b7280',
                fontSize: '0.875rem',
                marginBottom: '16px'
              }}>
                Le gouvernement publie son rapport semestriel sur l'état d'avancement 
                des engagements pris dans le cadre du programme de réformes.
              </p>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                  8 Janvier 2025
                </span>
                <a href="#" style={{
                  color: '#2563eb',
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}>
                  Télécharger →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Animation CSS pour les spinners */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Home;