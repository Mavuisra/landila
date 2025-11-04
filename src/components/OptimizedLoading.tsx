import React from 'react';

interface OptimizedLoadingProps {
  message?: string;
  showProgress?: boolean;
  progress?: number;
}

const OptimizedLoading: React.FC<OptimizedLoadingProps> = ({ 
  message = "Chargement des engagements", 
  showProgress = false,
  progress = 0 
}) => {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '60vh',
      flexDirection: 'column',
      gap: '20px'
    }}>
      <div style={{
        width: '50px',
        height: '50px',
        border: '4px solid #e5e7eb',
        borderTop: '4px solid #2563eb',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
      }}></div>
      
      <div style={{ textAlign: 'center' }}>
        <h3 style={{ color: '#111827', fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px' }}>
          {message}
        </h3>
        <p style={{ color: '#6b7280', fontSize: '1rem' }}>
          Récupération des données gouvernementales...
        </p>
        
        {showProgress && (
          <div style={{ 
            width: '200px', 
            height: '4px', 
            backgroundColor: '#e5e7eb', 
            borderRadius: '2px',
            marginTop: '16px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${progress}%`,
              height: '100%',
              backgroundColor: '#2563eb',
              borderRadius: '2px',
              transition: 'width 0.3s ease'
            }}></div>
          </div>
        )}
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

export default OptimizedLoading;





