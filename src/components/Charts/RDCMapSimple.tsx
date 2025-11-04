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
  id: number;
  name: string;
  code: string;
  population: number;
  area_km2: number;
  governor: string;
  geometry?: string;
  commitments?: {
    total: number;
    completed: number;
    inProgress: number;
    averageProgress: number;
    highPriority: number;
    verified: number;
  };
}

interface RDCMapSimpleProps {
  provinces: Province[];
  onProvinceClick?: (province: Province) => void;
}

const RDCMapSimple: React.FC<RDCMapSimpleProps> = ({ provinces, onProvinceClick }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  // Coordonnées par défaut pour les provinces de la RDC
  const defaultCoordinates: { [key: string]: [number, number] } = {
    'Kinshasa': [-4.4419, 15.2663],
    'Kongo-Central': [-5.8258, 13.3756],
    'Kwilu': [-5.0389, 18.8167],
    'Kasai': [-6.1333, 20.5833],
    'Bas-Uele': [2.8167, 24.7333],
    'Equateur': [0.0417, 18.2603],
    'Haut-Katanga': [-11.6609, 27.4794],
    'Haut-Lomami': [-8.7333, 24.4167],
    'Haut-Uele': [2.8167, 27.6167],
    'Ituri': [1.6333, 30.2167],
    'Kasaï-Central': [-5.8833, 22.4167],
    'Kasaï-Oriental': [-6.1333, 23.5833],
    'Kwango': [-4.8333, 17.0000],
    'Lomami': [-6.1333, 24.4167],
    'Lualaba': [-10.7167, 25.4667],
    'Mai-Ndombe': [-2.1500, 18.2667],
    'Maniema': [-2.9500, 25.9500],
    'Mongala': [1.6333, 22.4500],
    'Nord-Kivu': [-1.6333, 29.1833],
    'Nord-Ubangi': [3.5167, 21.0000],
    'Sankuru': [-2.1500, 23.6000],
    'Sud-Kivu': [-2.5000, 28.8667],
    'Sud-Ubangi': [3.5167, 19.0000],
    'Tanganyika': [-6.1333, 29.2000],
    'Tshopo': [0.5167, 25.2000],
    'Tshuapa': [-0.7667, 20.8667]
  };

  useEffect(() => {
    if (!mapRef.current) {
      console.log('Map container not ready');
      return;
    }

    console.log('Initializing simple map with provinces:', provinces.length);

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

    mapInstanceRef.current = map;

    // Ajouter les marqueurs pour chaque province
    const markers: L.CircleMarker[] = [];
    
    provinces.forEach((province) => {
      try {
        // Utiliser les coordonnées par défaut ou parser la géométrie
        let coordinates: [number, number] = defaultCoordinates[province.name] || [-4.0383, 21.7587];
        
        if (province.geometry) {
          try {
            const geometry = JSON.parse(province.geometry);
            if (geometry.coordinates && geometry.coordinates.length >= 2) {
              coordinates = [geometry.coordinates[1], geometry.coordinates[0]]; // [lat, lng]
            }
          } catch (e) {
            console.warn(`Erreur parsing geometry pour ${province.name}:`, e);
          }
        }

        // Créer un marqueur personnalisé
        const marker = L.circleMarker(coordinates, {
          radius: Math.max(8, Math.min(20, province.population / 1000000)), // Taille basée sur la population
          fillColor: '#2563eb',
          color: '#1e40af',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.7
        });

        // Ajouter un popup avec les informations de la province et les engagements
        const popupContent = `
          <div style="min-width: 280px; max-width: 320px; padding: 8px;">
            <div style="display: flex; align-items: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #e5e7eb;">
              <div style="width: 16px; height: 16px; background: #2563eb; border-radius: 50%; margin-right: 8px;"></div>
              <h3 style="margin: 0; color: #111827; font-size: 1.1rem; font-weight: bold;">${province.name}</h3>
            </div>
            
            <!-- Statistiques des engagements -->
            <div style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); padding: 10px; border-radius: 6px; margin-bottom: 10px;">
              <div style="font-size: 12px; color: #374151; margin-bottom: 6px; font-weight: 600; text-align: center;">📊 Engagements</div>
              
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 6px;">
                <div style="text-align: center; padding: 4px; background: white; border-radius: 4px;">
                  <div style="font-size: 14px; font-weight: bold; color: #2563eb;">${province.commitments?.total || 0}</div>
                  <div style="font-size: 9px; color: #6b7280;">Totaux</div>
                </div>
                <div style="text-align: center; padding: 4px; background: white; border-radius: 4px;">
                  <div style="font-size: 14px; font-weight: bold; color: #22c55e;">${province.commitments?.completed || 0}</div>
                  <div style="font-size: 9px; color: #6b7280;">Terminés</div>
                </div>
              </div>
              
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                <div style="text-align: center; padding: 4px; background: white; border-radius: 4px;">
                  <div style="font-size: 14px; font-weight: bold; color: #f59e0b;">${province.commitments?.inProgress || 0}</div>
                  <div style="font-size: 9px; color: #6b7280;">En Cours</div>
                </div>
                <div style="text-align: center; padding: 4px; background: white; border-radius: 4px;">
                  <div style="font-size: 14px; font-weight: bold; color: #8b5cf6;">${Math.round(province.commitments?.averageProgress || 0)}%</div>
                  <div style="font-size: 9px; color: #6b7280;">Progression</div>
                </div>
              </div>
            </div>
            
            <p style="margin: 4px 0; color: #6b7280; font-size: 0.9rem;">
              <strong>Code:</strong> ${province.code}
            </p>
            <p style="margin: 4px 0; color: #6b7280; font-size: 0.9rem;">
              <strong>Population:</strong> ${province.population.toLocaleString()}
            </p>
            <p style="margin: 4px 0; color: #6b7280; font-size: 0.9rem;">
              <strong>Superficie:</strong> ${province.area_km2 ? province.area_km2.toLocaleString() + ' km²' : 'N/A'}
            </p>
            <p style="margin: 4px 0; color: #6b7280; font-size: 0.9rem;">
              <strong>Gouverneur:</strong> ${province.governor}
            </p>
            
            <div style="text-align: center; font-size: 10px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 6px; margin-top: 8px;">
              <i className="fas fa-mouse-pointer" style="margin-right: 4px;"></i>
              Cliquez pour voir tous les détails
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);

        // Ajouter un événement de clic
        marker.on('click', () => {
          if (onProvinceClick) {
            onProvinceClick(province);
          }
        });

        marker.addTo(map);
        markers.push(marker);

      } catch (error) {
        console.error(`Erreur lors de l'ajout de la province ${province.name}:`, error);
      }
    });

    console.log(`✅ ${markers.length} marqueurs ajoutés à la carte`);

    setIsMapReady(true);

    // Nettoyage
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [provinces, onProvinceClick]);

  return (
    <div style={{ width: '100%', height: '500px', position: 'relative' }}>
      <div
        ref={mapRef}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '8px',
          border: '1px solid #e2e8f0'
        }}
      />
      {!isMapReady && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          padding: '20px',
          borderRadius: '8px',
          textAlign: 'center',
          zIndex: 1000
        }}>
          <div style={{
            width: '30px',
            height: '30px',
            border: '3px solid #e5e7eb',
            borderTop: '3px solid #2563eb',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 10px'
          }}></div>
          <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>
            Chargement de la carte...
          </div>
        </div>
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

export default RDCMapSimple;
