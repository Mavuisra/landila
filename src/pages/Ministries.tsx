import React, { useState, useEffect } from 'react';
import { Ministry, Minister, MinistryPosition, MinistryIndicator, MinistryBudget, MinistryProject, MinistryReport } from '../types';
import { useApi } from '../hooks/useApi';
import apiService from '../services/api';

const Ministries: React.FC = () => {
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [ministers, setMinisters] = useState<Minister[]>([]);
  const [positions, setPositions] = useState<MinistryPosition[]>([]);
  const [indicators, setIndicators] = useState<MinistryIndicator[]>([]);
  const [budgets, setBudgets] = useState<MinistryBudget[]>([]);
  const [projects, setProjects] = useState<MinistryProject[]>([]);
  const [reports, setReports] = useState<MinistryReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMinistry, setSelectedMinistry] = useState<string>('');

  // Hooks pour récupérer les données
  const { data: ministriesData, loading: ministriesLoading } = useApi(
    () => apiService.getMinistries({ 
      search: searchTerm || undefined,
      is_active: true 
    }),
    { immediate: true }
  );

  const { data: ministersData, loading: ministersLoading } = useApi(
    () => apiService.getMinisters({ is_current: true }),
    { immediate: true }
  );

  const { data: positionsData, loading: positionsLoading } = useApi(
    () => apiService.getMinistryPositions({ is_current: true }),
    { immediate: true }
  );

  const { data: indicatorsData, loading: indicatorsLoading } = useApi(
    () => apiService.getMinistryIndicators({ ministry: selectedMinistry || undefined }),
    { immediate: true }
  );

  const { data: budgetsData, loading: budgetsLoading } = useApi(
    () => apiService.getMinistryBudgets({ ministry: selectedMinistry || undefined }),
    { immediate: true }
  );

  const { data: projectsData, loading: projectsLoading } = useApi(
    () => apiService.getMinistryProjects({ ministry: selectedMinistry || undefined }),
    { immediate: true }
  );

  const { data: reportsData, loading: reportsLoading } = useApi(
    () => apiService.getMinistryReports({ ministry: selectedMinistry || undefined }),
    { immediate: true }
  );

  useEffect(() => {
    if (ministriesData?.results) {
      setMinistries(ministriesData.results);
    }
  }, [ministriesData]);

  useEffect(() => {
    if (ministersData?.results) {
      setMinisters(ministersData.results);
    }
  }, [ministersData]);

  useEffect(() => {
    if (positionsData?.results) {
      setPositions(positionsData.results);
    }
  }, [positionsData]);

  useEffect(() => {
    if (indicatorsData?.results) {
      setIndicators(indicatorsData.results);
    }
  }, [indicatorsData]);

  useEffect(() => {
    if (budgetsData?.results) {
      setBudgets(budgetsData.results);
    }
  }, [budgetsData]);

  useEffect(() => {
    if (projectsData?.results) {
      setProjects(projectsData.results);
    }
  }, [projectsData]);

  useEffect(() => {
    if (reportsData?.results) {
      setReports(reportsData.results);
    }
  }, [reportsData]);

  useEffect(() => {
    setIsLoading(ministriesLoading || ministersLoading || positionsLoading || 
                 indicatorsLoading || budgetsLoading || projectsLoading || reportsLoading);
  }, [ministriesLoading, ministersLoading, positionsLoading, 
      indicatorsLoading, budgetsLoading, projectsLoading, reportsLoading]);

  if (isLoading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div>Chargement des données...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <div className="container" style={{ padding: '40px 0' }}>
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '16px', color: '#111827' }}>
            Fiches Ministérielles
          </h1>
          <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
            Informations détaillées sur les ministères et leurs actions
          </p>
        </div>

        {/* Liste des Ministères */}
        <div style={{ display: 'grid', gap: '24px' }}>
          {ministries.map((ministry) => (
            <div key={ministry.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>
                    {ministry.name}
                  </h2>
                  <div style={{ 
                    backgroundColor: '#2563eb', 
                    color: 'white', 
                    padding: '4px 12px', 
                    borderRadius: '20px',
                    fontSize: '0.875rem',
                    display: 'inline-block',
                    marginBottom: '12px'
                  }}>
                    {ministry.acronym}
                  </div>
                </div>
                <a 
                  href={ministry.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ fontSize: '0.875rem', padding: '8px 16px' }}
                >
                  Site Web →
                </a>
              </div>
              
              <p style={{ color: '#6b7280', marginBottom: '20px' }}>
                {ministry.description}
              </p>

              {/* Statistiques du Ministère */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                gap: '16px',
                marginTop: '20px'
              }}>
                <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f0f9ff', borderRadius: '8px' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '4px' }}>
                    12
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Projets Actifs</div>
                </div>
                
                <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f0fdf4', borderRadius: '8px' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#22c55e', marginBottom: '4px' }}>
                    85%
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Taux d'Exécution</div>
                </div>
                
                <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#fef3c7', borderRadius: '8px' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '4px' }}>
                    $2.5M
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Budget Alloué</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Statistiques Globales */}
        <div className="card" style={{ marginTop: '40px' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '24px', color: '#111827' }}>
            Vue d'Ensemble des Ministères
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '24px' 
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '3rem', 
                fontWeight: 'bold', 
                color: '#2563eb',
                marginBottom: '8px'
              }}>
                {ministries.length}
              </div>
              <div style={{ color: '#6b7280', fontSize: '1.125rem' }}>
                Ministères Actifs
              </div>
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '3rem', 
                fontWeight: 'bold', 
                color: '#22c55e',
                marginBottom: '8px'
              }}>
                45
              </div>
              <div style={{ color: '#6b7280', fontSize: '1.125rem' }}>
                Projets en Cours
              </div>
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '3rem', 
                fontWeight: 'bold', 
                color: '#f59e0b',
                marginBottom: '8px'
              }}>
                $15.2M
              </div>
              <div style={{ color: '#6b7280', fontSize: '1.125rem' }}>
                Budget Total
              </div>
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '3rem', 
                fontWeight: 'bold', 
                color: '#ef4444',
                marginBottom: '8px'
              }}>
                78%
              </div>
              <div style={{ color: '#6b7280', fontSize: '1.125rem' }}>
                Taux Moyen d'Exécution
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Ministries;