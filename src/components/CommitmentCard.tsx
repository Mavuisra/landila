import React, { memo } from 'react';
import { GovernmentCommitment } from '../types';

interface CommitmentCardProps {
  commitment: GovernmentCommitment;
  viewMode: 'grid' | 'list';
  getStatusColor: (status: string) => string;
  getStatusText: (status: string) => string;
  getPriorityColor: (priority: string) => string;
  getPriorityText: (priority: string) => string;
}

const CommitmentCard: React.FC<CommitmentCardProps> = memo(({
  commitment,
  viewMode,
  getStatusColor,
  getStatusText,
  getPriorityColor,
  getPriorityText
}) => {
  return (
    <div className="card" style={{ 
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      padding: viewMode === 'list' ? '20px' : '24px',
      backgroundColor: 'white',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      position: 'relative',
      overflow: 'hidden'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.borderColor = '#2563eb';
      e.currentTarget.style.boxShadow = '0 8px 25px rgba(37, 99, 235, 0.15)';
      e.currentTarget.style.transform = 'translateY(-2px)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.borderColor = '#e5e7eb';
      e.currentTarget.style.boxShadow = 'none';
      e.currentTarget.style.transform = 'translateY(0)';
    }}>
      {/* En-tête de la carte avec informations enrichies */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'start', 
        marginBottom: '20px' 
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px', 
            marginBottom: '12px' 
          }}>
            <div style={{
              width: '14px',
              height: '14px',
              backgroundColor: commitment.category_color,
              borderRadius: '50%',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}></div>
            <span style={{ 
              fontSize: '0.875rem', 
              color: '#6b7280', 
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              {commitment.category_name}
            </span>
            {commitment.is_verified && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                backgroundColor: '#f0fdf4',
                color: '#22c55e',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '0.75rem',
                fontWeight: '500'
              }}>
                <i className="fas fa-check text-lg"></i>
                Vérifié
              </div>
            )}
          </div>
          
          <h3 style={{ 
            fontSize: viewMode === 'list' ? '1.25rem' : '1.5rem', 
            fontWeight: 'bold', 
            marginBottom: '12px', 
            color: '#111827',
            lineHeight: '1.3'
          }}>
            {commitment.title}
          </h3>
          
          <p style={{ 
            color: '#6b7280', 
            marginBottom: '16px',
            lineHeight: '1.6',
            fontSize: '0.95rem'
          }}>
            {commitment.description}
          </p>
          
          {commitment.responsible_ministry && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              marginBottom: '16px', 
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#2563eb'
            }}>
              <i className="fas fa-file-alt text-lg"></i>
              <span>{commitment.responsible_ministry}</span>
            </div>
          )}
        </div>
        
        {/* Badges de statut et priorité améliorés */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column',
          gap: '8px', 
          alignItems: 'flex-end' 
        }}>
          <span style={{ 
            backgroundColor: getStatusColor(commitment.status), 
            color: 'white', 
            padding: '8px 16px', 
            borderRadius: '20px',
            fontSize: '0.875rem',
            fontWeight: '600',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            {getStatusText(commitment.status)}
          </span>
          <span style={{ 
            backgroundColor: getPriorityColor(commitment.priority), 
            color: 'white', 
            padding: '6px 12px', 
            borderRadius: '16px',
            fontSize: '0.75rem',
            fontWeight: '500',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            {getPriorityText(commitment.priority)}
          </span>
        </div>
      </div>
      
      {/* Barre de progression améliorée */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '12px' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="fas fa-clock text-lg text-gray-500"></i>
            <span style={{ fontSize: '0.875rem', color: '#374151', fontWeight: '600' }}>
              Progression
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ 
              fontSize: '1.125rem', 
              color: '#111827', 
              fontWeight: 'bold' 
            }}>
              {commitment.progress_percentage}%
            </span>
            {commitment.progress_percentage === 100 && (
              <i className="fas fa-check text-lg text-green-600"></i>
            )}
          </div>
        </div>
        <div style={{
          width: '100%',
          height: '10px',
          backgroundColor: '#e5e7eb',
          borderRadius: '5px',
          overflow: 'hidden',
          position: 'relative'
        }}>
          <div style={{
            width: `${commitment.progress_percentage}%`,
            height: '100%',
            backgroundColor: commitment.progress_percentage === 100 ? '#22c55e' : 
                           commitment.progress_percentage >= 75 ? '#10b981' :
                           commitment.progress_percentage >= 50 ? '#f59e0b' : '#2563eb',
            borderRadius: '5px',
            transition: 'all 0.5s ease',
            boxShadow: commitment.progress_percentage > 0 ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
          }}></div>
        </div>
      </div>
      
      {/* Informations détaillées avec icônes */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: viewMode === 'list' ? 'repeat(auto-fit, minmax(180px, 1fr))' : 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px',
        padding: '20px',
        backgroundColor: '#f8fafc',
        borderRadius: '10px',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px',
          padding: '12px',
          backgroundColor: 'white',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <i className="fas fa-calendar text-lg text-blue-600"></i>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '2px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Annoncé le
            </div>
            <div style={{ fontWeight: 'bold', color: '#111827', fontSize: '0.875rem' }}>
              {new Date(commitment.announcement_date).toLocaleDateString('fr-FR')}
            </div>
          </div>
        </div>
        
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px',
          padding: '12px',
          backgroundColor: 'white',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <i className="fas fa-clock text-lg text-yellow-600"></i>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '2px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Échéance
            </div>
            <div style={{ fontWeight: 'bold', color: '#111827', fontSize: '0.875rem' }}>
              {new Date(commitment.target_date).toLocaleDateString('fr-FR')}
            </div>
          </div>
        </div>
        
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px',
          padding: '12px',
          backgroundColor: 'white',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <i className="fas fa-file-alt text-lg text-purple-600"></i>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '2px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Type
            </div>
            <div style={{ fontWeight: 'bold', color: '#111827', fontSize: '0.875rem' }}>
              {commitment.commitment_type === 'program' ? 'Programme' : 
               commitment.commitment_type === 'policy' ? 'Politique' : 
               commitment.commitment_type === 'electoral' ? 'Électoral' :
               commitment.commitment_type === 'international' ? 'International' :
               commitment.commitment_type === 'sectoral' ? 'Sectoriel' : 'Autre'}
            </div>
          </div>
        </div>
        
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px',
          padding: '12px',
          backgroundColor: 'white',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <i className={`fas fa-check text-lg ${commitment.is_verified ? 'text-green-600' : 'text-yellow-600'}`}></i>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '2px', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Statut
            </div>
            <div style={{ 
              fontWeight: 'bold', 
              color: commitment.is_verified ? '#22c55e' : '#f59e0b', 
              fontSize: '0.875rem' 
            }}>
              {commitment.is_verified ? 'Vérifié' : 'En attente'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

CommitmentCard.displayName = 'CommitmentCard';

export default CommitmentCard;





