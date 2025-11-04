import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix pour les icônes Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

interface Province {
  name: string;
  code: string;
  color: string;
  actions: number;
  ministries: number;
  coordinates: [number, number];
  id?: number;
  commitments?: {
    total: number;
    completed: number;
    inProgress: number;
    averageProgress: number;
    highPriority: number;
    verified: number;
  };
}

interface RDCMapProps {
  provinces: Province[];
  onProvinceClick?: (province: Province) => void;
}

const RDCMap: React.FC<RDCMapProps> = ({ provinces, onProvinceClick }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  useEffect(() => {
    if (!mapRef.current) {
      console.log('Map container not ready');
      return;
    }

    console.log('Initializing map with provinces:', provinces.length);

    // Initialiser la carte centrée sur la RDC
    const map = L.map(mapRef.current, {
      center: [-4.0383, 21.7587], // Centre de la RDC
      zoom: 6,
      zoomControl: true,
      attributionControl: true
    });

    // Ajouter la couche de tuiles OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Ajouter les marqueurs pour chaque province
    provinces.forEach((province) => {
      const marker = L.circleMarker(province.coordinates, {
        radius: Math.max(8, Math.min(20, province.actions / 2)), // Taille basée sur le nombre d'actions
        fillColor: province.color,
        color: '#fff',
        weight: 2,
        opacity: 0.8,
        fillOpacity: 0.8
      });

      // Popup professionnel avec informations détaillées de la province
      const popupContent = `
        <div style="padding: 16px; min-width: 280px; max-width: 320px;">
          <div style="display: flex; align-items: center; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid #e5e7eb;">
            <div style="width: 20px; height: 20px; background: ${province.color}; border-radius: 50%; margin-right: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);"></div>
            <div>
              <h3 style="margin: 0; font-size: 1.2rem; font-weight: bold; color: #111827;">${province.name}</h3>
              <p style="margin: 4px 0 0 0; font-size: 0.9rem; color: #6b7280;">Code: ${province.code}</p>
            </div>
          </div>
          
          <!-- Statistiques des engagements -->
          <div style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); padding: 12px; border-radius: 8px; margin-bottom: 12px;">
            <div style="font-size: 13px; color: #374151; margin-bottom: 8px; font-weight: 600; text-align: center;">📊 Engagements Gouvernementaux</div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
              <div style="text-align: center; padding: 6px; background: white; border-radius: 6px;">
                <div style="font-size: 16px; font-weight: bold; color: #2563eb;">${province.commitments?.total || 0}</div>
                <div style="font-size: 10px; color: #6b7280;">Totaux</div>
              </div>
              <div style="text-align: center; padding: 6px; background: white; border-radius: 6px;">
                <div style="font-size: 16px; font-weight: bold; color: #22c55e;">${province.commitments?.completed || 0}</div>
                <div style="font-size: 10px; color: #6b7280;">Terminés</div>
              </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
              <div style="text-align: center; padding: 6px; background: white; border-radius: 6px;">
                <div style="font-size: 16px; font-weight: bold; color: #f59e0b;">${province.commitments?.inProgress || 0}</div>
                <div style="font-size: 10px; color: #6b7280;">En Cours</div>
              </div>
              <div style="text-align: center; padding: 6px; background: white; border-radius: 6px;">
                <div style="font-size: 16px; font-weight: bold; color: #8b5cf6;">${Math.round(province.commitments?.averageProgress || 0)}%</div>
                <div style="font-size: 10px; color: #6b7280;">Progression</div>
              </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              <div style="text-align: center; padding: 6px; background: white; border-radius: 6px;">
                <div style="font-size: 16px; font-weight: bold; color: #ef4444;">${province.commitments?.highPriority || 0}</div>
                <div style="font-size: 10px; color: #6b7280;">Priorité Élevée</div>
              </div>
              <div style="text-align: center; padding: 6px; background: white; border-radius: 6px;">
                <div style="font-size: 16px; font-weight: bold; color: #0ea5e9;">${province.commitments?.verified || 0}</div>
                <div style="font-size: 10px; color: #6b7280;">Vérifiés</div>
              </div>
            </div>
          </div>
          
          <!-- Actions gouvernementales -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; padding: 8px; background: #f0fdf4; border-radius: 6px;">
            <span style="color: #374151; font-size: 12px; font-weight: 500;">Actions gouvernementales</span>
            <span style="color: #111827; font-weight: bold; font-size: 13px; background: #dcfce7; padding: 3px 8px; border-radius: 12px;">${province.actions}</span>
          </div>
          
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; padding: 8px; background: #fef3c7; border-radius: 6px;">
            <span style="color: #374151; font-size: 12px; font-weight: 500;">Ministères actifs</span>
            <span style="color: #111827; font-weight: bold; font-size: 13px; background: #fef3c7; padding: 3px 8px; border-radius: 12px;">${province.ministries}</span>
          </div>
          
          <div style="text-align: center; font-size: 11px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 8px; margin-top: 8px;">
            <i className="fas fa-mouse-pointer" style="margin-right: 4px;"></i>
            Cliquez pour voir tous les détails
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      // Gestionnaire de clic
      marker.on('click', () => {
        if (onProvinceClick) {
          onProvinceClick(province);
        }
      });

      // Effet hover amélioré avec animation
      marker.on('mouseover', (e) => {
        e.target.setStyle({
          weight: 4,
          opacity: 1,
          fillOpacity: 1,
          color: '#ffffff',
          shadow: true
        });
        // Ajouter un effet de pulsation
        e.target.getElement().style.animation = 'pulse 1.5s infinite';
      });

      marker.on('mouseout', (e) => {
        e.target.setStyle({
          weight: 2,
          opacity: 0.8,
          fillOpacity: 0.8,
          color: '#ffffff'
        });
        e.target.getElement().style.animation = 'none';
      });

      marker.addTo(map);
    });


    mapInstanceRef.current = map;
    setIsMapReady(true);
    console.log('Map initialized successfully');

    // Nettoyage
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }
      setIsMapReady(false);
    };
  }, [provinces, onProvinceClick]);

  // Calculer les statistiques pour la légende
  const totalActions = provinces.reduce((sum, p) => sum + p.actions, 0);
  const totalMinistries = provinces.reduce((sum, p) => sum + p.ministries, 0);
  const maxActions = Math.max(...provinces.map(p => p.actions));
  const minActions = Math.min(...provinces.map(p => p.actions));

  return (
    <div style={{ width: '100%' }}>
      {/* Légende externe structurée */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '20px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{
          fontSize: '1.25rem',
          fontWeight: 'bold',
          marginBottom: '20px',
          color: '#111827',
          textAlign: 'center',
          borderBottom: '2px solid #e5e7eb',
          paddingBottom: '12px'
        }}>
          <i className="fas fa-info-circle text-blue-600 mr-2"></i>
          Légende Interactive
        </h3>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '24px'
        }}>
          {/* Taille des cercles */}
          <div style={{
            backgroundColor: '#f8fafc',
            padding: '16px',
            borderRadius: '8px',
            border: '1px solid #e5e7eb'
          }}>
            <h4 style={{
              fontSize: '1rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <i className="fas fa-circle text-blue-600"></i>
              Taille des cercles
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{
                width: '12px',
                height: '12px',
                backgroundColor: '#2563eb',
                borderRadius: '50%',
                marginRight: '12px'
              }}></div>
              <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                Petit cercle: {minActions} action(s)
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{
                width: '20px',
                height: '20px',
                backgroundColor: '#2563eb',
                borderRadius: '50%',
                marginRight: '12px'
              }}></div>
              <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                Grand cercle: {maxActions} action(s)
              </span>
            </div>
          </div>

          {/* Couleurs des provinces */}
          <div style={{
            backgroundColor: '#f8fafc',
            padding: '16px',
            borderRadius: '8px',
            border: '1px solid #e5e7eb'
          }}>
            <h4 style={{
              fontSize: '1rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <i className="fas fa-palette text-green-600"></i>
              Couleurs des provinces
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '6px' }}>
              <div style={{
                width: '16px',
                height: '16px',
                backgroundColor: '#2563eb',
                borderRadius: '50%',
                marginRight: '12px'
              }}></div>
              <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>Kinshasa (Capitale)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '6px' }}>
              <div style={{
                width: '16px',
                height: '16px',
                backgroundColor: '#22c55e',
                borderRadius: '50%',
                marginRight: '12px'
              }}></div>
              <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>Provinces industrielles</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '6px' }}>
              <div style={{
                width: '16px',
                height: '16px',
                backgroundColor: '#f59e0b',
                borderRadius: '50%',
                marginRight: '12px'
              }}></div>
              <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>Provinces minières</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{
                width: '16px',
                height: '16px',
                backgroundColor: '#ef4444',
                borderRadius: '50%',
                marginRight: '12px'
              }}></div>
              <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>Provinces agricoles</span>
            </div>
          </div>

          {/* Statistiques globales */}
          <div style={{
            backgroundColor: '#f8fafc',
            padding: '16px',
            borderRadius: '8px',
            border: '1px solid #e5e7eb'
          }}>
            <h4 style={{
              fontSize: '1rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <i className="fas fa-chart-bar text-purple-600"></i>
              Statistiques globales
            </h4>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px'
            }}>
              <div style={{
                textAlign: 'center',
                padding: '8px',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb' }}>
                  {totalActions}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Actions</div>
              </div>
              <div style={{
                textAlign: 'center',
                padding: '8px',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#22c55e' }}>
                  {totalMinistries}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Ministères</div>
              </div>
              <div style={{
                textAlign: 'center',
                padding: '8px',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
                  {provinces.length}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Provinces</div>
              </div>
              <div style={{
                textAlign: 'center',
                padding: '8px',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>
                  {Math.round((totalActions / provinces.length) * 10) / 10}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Moyenne</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{
          textAlign: 'center',
          marginTop: '16px',
          padding: '12px',
          backgroundColor: '#f1f5f9',
          borderRadius: '8px',
          border: '1px solid #e2e8f0'
        }}>
          <p style={{
            margin: 0,
            fontSize: '0.875rem',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}>
            <i className="fas fa-mouse-pointer text-blue-600"></i>
            Cliquez sur une province pour explorer ses détails et interconnexions
          </p>
        </div>
      </div>

      {/* Carte */}
      <div style={{ position: 'relative', width: '100%', height: '500px' }}>
        {!isMapReady && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1000,
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '4px solid #e5e7eb',
              borderTop: '4px solid #2563eb',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 16px'
            }}></div>
            <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
              Initialisation de la cartographie...
            </p>
          </div>
        )}
        <div
          ref={mapRef}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '8px',
            overflow: 'hidden',
            backgroundColor: '#f8fafc',
            border: '1px solid #e5e7eb'
          }}
        />
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        .leaflet-popup-content-wrapper {
          border-radius: 12px !important;
          box-shadow: 0 8px 25px rgba(0,0,0,0.15) !important;
        }
        .leaflet-popup-tip {
          background: white !important;
        }
      `}</style>
    </div>
  );
};

export default RDCMap;
