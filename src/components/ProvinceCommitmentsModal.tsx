import React, { useState, useEffect } from 'react';
import { GovernmentCommitment } from '../types';
import apiService from '../services/api';

interface ProvinceCommitmentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  provinceName: string;
  provinceCode: string;
  provinceId?: number;
}

const ProvinceCommitmentsModal: React.FC<ProvinceCommitmentsModalProps> = ({
  isOpen,
  onClose,
  provinceName,
  provinceCode,
  provinceId
}) => {
  const [commitments, setCommitments] = useState<GovernmentCommitment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [statistics, setStatistics] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    averageProgress: 0,
    highPriority: 0,
    verified: 0
  });

  useEffect(() => {
    if (isOpen && provinceName) {
      fetchProvinceCommitments();
      fetchProvinceStats();
    }
  }, [isOpen, provinceName, provinceId]);

  // Recalculer les statistiques quand les engagements changent
  useEffect(() => {
    if (commitments.length > 0) {
      calculateStatistics(commitments);
    }
  }, [commitments]);

  const fetchProvinceCommitments = async () => {
    setIsLoading(true);
    try {
      const response = await apiService.getGovernmentCommitments({
        province: provinceName,
        limit: 100
      });
      
      if (response.results) {
        setCommitments(response.results);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des engagements:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProvinceStats = async () => {
    if (!provinceId) return;
    
    try {
      const response = await apiService.getProvinceCommitmentsStats(provinceId);
      
      if (response.commitments) {
        setStatistics({
          total: response.commitments.total,
          completed: response.commitments.completed,
          inProgress: response.commitments.in_progress,
          averageProgress: response.commitments.average_progress,
          highPriority: response.commitments.high_priority,
          verified: response.commitments.verified
        });
      }
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
      // Fallback vers le calcul local
      calculateStatistics(commitments);
    }
  };

  const calculateStatistics = (commitments: GovernmentCommitment[]) => {
    const total = commitments.length;
    const completed = commitments.filter(c => c.status === 'completed').length;
    const inProgress = commitments.filter(c => c.status === 'in_progress').length;
    const averageProgress = total > 0 ? commitments.reduce((sum, c) => sum + (c.progress_percentage || 0), 0) / total : 0;
    const highPriority = commitments.filter(c => c.priority === 'high' || c.priority === 'critical').length;
    const verified = commitments.filter(c => c.is_verified).length;

    console.log('Modal Statistics Calculated:', {
      total,
      completed,
      inProgress,
      averageProgress,
      highPriority,
      verified,
      commitmentsLength: commitments.length
    });

    setStatistics({
      total,
      completed,
      inProgress,
      averageProgress,
      highPriority,
      verified
    });
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        maxWidth: '800px',
        width: '100%',
        maxHeight: '90vh',
        overflow: 'hidden',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* En-tête avec carte transparente */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1) 0%, rgba(37, 99, 235, 0.05) 100%)',
          padding: '24px',
          borderBottom: '1px solid #e5e7eb',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Carte transparente en arrière-plan */}
          <div style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '200px',
            height: '200px',
            background: 'radial-gradient(circle, rgba(37, 99, 235, 0.1) 0%, transparent 70%)',
            borderRadius: '50%',
            opacity: 0.3
          }}></div>
          
          <div style={{
            position: 'absolute',
            bottom: '-30px',
            left: '-30px',
            width: '150px',
            height: '150px',
            background: 'radial-gradient(circle, rgba(34, 197, 94, 0.1) 0%, transparent 70%)',
            borderRadius: '50%',
            opacity: 0.2
          }}></div>

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
              <div>
                <h2 style={{
                  fontSize: '1.75rem',
                  fontWeight: 'bold',
                  color: '#111827',
                  marginBottom: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <i className="fas fa-map-marker-alt text-lg text-blue-600"></i>
                  {provinceName}
                </h2>
                <p style={{
                  color: '#6b7280',
                  fontSize: '1rem',
                  marginBottom: '0'
                }}>
                  Code: {provinceCode} • Engagements Gouvernementaux
                </p>
              </div>
              
              <button
                onClick={onClose}
                style={{
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px',
                  cursor: 'pointer',
                  color: '#6b7280',
                  fontSize: '1.25rem',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                  e.currentTarget.style.color = '#374151';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.color = '#6b7280';
                }}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
          </div>
        </div>

        {/* Statistiques des engagements */}
        <div style={{ padding: '24px', backgroundColor: '#f8fafc' }}>
          <h3 style={{
            fontSize: '1.25rem',
            fontWeight: 'bold',
            color: '#111827',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <i className="fas fa-chart-bar text-lg text-green-600"></i>
            Statistiques des Engagements
          </h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '16px'
          }}>
            <div style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '12px',
              textAlign: 'center',
              border: '1px solid #e5e7eb',
              transition: 'all 0.2s'
            }}>
              <div style={{
                fontSize: '2rem',
                fontWeight: 'bold',
                color: '#2563eb',
                marginBottom: '8px'
              }}>
                {statistics.total}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                Engagements Totaux
              </div>
            </div>
            
            <div style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '12px',
              textAlign: 'center',
              border: '1px solid #e5e7eb',
              transition: 'all 0.2s'
            }}>
              <div style={{
                fontSize: '2rem',
                fontWeight: 'bold',
                color: '#22c55e',
                marginBottom: '8px'
              }}>
                {statistics.completed}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                Terminés
              </div>
            </div>
            
            <div style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '12px',
              textAlign: 'center',
              border: '1px solid #e5e7eb',
              transition: 'all 0.2s'
            }}>
              <div style={{
                fontSize: '2rem',
                fontWeight: 'bold',
                color: '#f59e0b',
                marginBottom: '8px'
              }}>
                {statistics.inProgress}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                En Cours
              </div>
            </div>
            
            <div style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '12px',
              textAlign: 'center',
              border: '1px solid #e5e7eb',
              transition: 'all 0.2s'
            }}>
              <div style={{
                fontSize: '2rem',
                fontWeight: 'bold',
                color: '#8b5cf6',
                marginBottom: '8px'
              }}>
                {Math.round(statistics.averageProgress)}%
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                Progression Moyenne
              </div>
            </div>
            
            <div style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '12px',
              textAlign: 'center',
              border: '1px solid #e5e7eb',
              transition: 'all 0.2s'
            }}>
              <div style={{
                fontSize: '2rem',
                fontWeight: 'bold',
                color: '#ef4444',
                marginBottom: '8px'
              }}>
                {statistics.highPriority}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                Priorité Élevée
              </div>
            </div>
            
            <div style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '12px',
              textAlign: 'center',
              border: '1px solid #e5e7eb',
              transition: 'all 0.2s'
            }}>
              <div style={{
                fontSize: '2rem',
                fontWeight: 'bold',
                color: '#0ea5e9',
                marginBottom: '8px'
              }}>
                {statistics.verified}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>
                Vérifiés
              </div>
            </div>
          </div>
        </div>

        {/* Liste des engagements */}
        <div style={{ 
          padding: '24px', 
          flex: 1, 
          overflow: 'auto',
          backgroundColor: 'white'
        }}>
          <h3 style={{
            fontSize: '1.25rem',
            fontWeight: 'bold',
            color: '#111827',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <i className="fas fa-list text-lg text-blue-600"></i>
            Liste des Engagements
          </h3>
          
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                border: '4px solid #e5e7eb',
                borderTop: '4px solid #2563eb',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto 16px'
              }}></div>
              <p style={{ color: '#6b7280' }}>Chargement des engagements...</p>
            </div>
          ) : commitments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              <i className="fas fa-inbox text-4xl mb-4" style={{ opacity: 0.5 }}></i>
              <p>Aucun engagement trouvé pour cette province</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {commitments.slice(0, 10).map((commitment) => (
                <div key={commitment.id} style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '20px',
                  backgroundColor: '#f8fafc',
                  transition: 'all 0.2s'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                    <h4 style={{
                      fontSize: '1.125rem',
                      fontWeight: 'bold',
                      color: '#111827',
                      marginBottom: '8px',
                      flex: 1
                    }}>
                      {commitment.title}
                    </h4>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span style={{
                        backgroundColor: commitment.status === 'completed' ? '#22c55e' : 
                                       commitment.status === 'in_progress' ? '#f59e0b' : '#6b7280',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: '500'
                      }}>
                        {commitment.status === 'completed' ? 'Terminé' : 
                         commitment.status === 'in_progress' ? 'En Cours' : 'Brouillon'}
                      </span>
                      {commitment.is_verified && (
                        <span style={{
                          backgroundColor: '#0ea5e9',
                          color: 'white',
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: '500'
                        }}>
                          Vérifié
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <p style={{
                    color: '#6b7280',
                    marginBottom: '12px',
                    fontSize: '0.875rem',
                    lineHeight: '1.5'
                  }}>
                    {commitment.description}
                  </p>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '0.75rem', color: '#6b7280' }}>
                      <span>📅 {new Date(commitment.target_date).toLocaleDateString()}</span>
                      <span>🎯 {commitment.progress_percentage}%</span>
                      <span>⚡ {commitment.priority === 'high' ? 'Élevée' : commitment.priority === 'medium' ? 'Moyenne' : 'Faible'}</span>
                    </div>
                  </div>
                </div>
              ))}
              
              {commitments.length > 10 && (
                <div style={{
                  textAlign: 'center',
                  padding: '16px',
                  color: '#6b7280',
                  fontSize: '0.875rem',
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}>
                  Et {commitments.length - 10} autres engagements...
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ProvinceCommitmentsModal;
