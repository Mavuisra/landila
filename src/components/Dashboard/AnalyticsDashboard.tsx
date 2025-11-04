import React, { useState, useEffect } from 'react';
import {
  AdvancedBarChart,
  AdvancedPieChart,
  AdvancedAreaChart,
  AdvancedRadarChart,
  AdvancedComposedChart,
  HeatmapChart,
  TimelineChart
} from '../Charts/AdvancedCharts';

interface AnalyticsDashboardProps {
  commitments?: any[];
  ministries?: any[];
  provinces?: any[];
  indicators?: any[];
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  commitments = [],
  ministries = [],
  provinces = [],
  indicators = []
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('6months');
  const [selectedView, setSelectedView] = useState('overview');

  // Données simulées pour les graphiques
  const commitmentStatusData = [
    { name: 'Terminés', value: commitments.filter(c => c.status === 'completed').length },
    { name: 'En cours', value: commitments.filter(c => c.status === 'in_progress').length },
    { name: 'En retard', value: commitments.filter(c => c.status === 'delayed').length },
    { name: 'Planifiés', value: commitments.filter(c => c.status === 'draft').length }
  ];

  const ministryPerformanceData = ministries.map(ministry => ({
    name: ministry.acronym || ministry.name,
    value: Math.floor(Math.random() * 100),
    target: 80,
    budget: Math.floor(Math.random() * 1000000),
    projects: Math.floor(Math.random() * 20)
  }));

  const provinceEngagementData = provinces.map(province => ({
    name: province.name,
    engagements: Math.floor(Math.random() * 50),
    completed: Math.floor(Math.random() * 30),
    progress: Math.floor(Math.random() * 100)
  }));

  const timelineData = commitments.slice(0, 10).map(commitment => ({
    title: commitment.title,
    description: commitment.description?.substring(0, 100) + '...',
    date: new Date(commitment.target_date).toLocaleDateString(),
    status: commitment.status
  }));

  const radarData = [
    { subject: 'Transparence', A: 85, B: 90 },
    { subject: 'Efficacité', A: 70, B: 80 },
    { subject: 'Responsabilité', A: 75, B: 85 },
    { subject: 'Participation', A: 60, B: 70 },
    { subject: 'Innovation', A: 65, B: 75 }
  ];

  // Heatmap data (simulation)
  const heatmapData = Array.from({ length: 12 }, () => 
    Array.from({ length: 8 }, () => Math.floor(Math.random() * 100))
  );

  const kpiCards = [
    {
      title: 'Engagements Totaux',
      value: commitments.length,
      change: '+12%',
      changeType: 'positive',
      icon: '📊'
    },
    {
      title: 'Taux de Réalisation',
      value: '68%',
      change: '+5%',
      changeType: 'positive',
      icon: '🎯'
    },
    {
      title: 'Ministères Actifs',
      value: ministries.length,
      change: '+2',
      changeType: 'positive',
      icon: '🏛️'
    },
    {
      title: 'Provinces Couvertes',
      value: provinces.length,
      change: '100%',
      changeType: 'neutral',
      icon: '🗺️'
    }
  ];

  return (
    <div style={{ padding: '20px', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      {/* Header avec contrôles */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '30px',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <h1 style={{ 
          fontSize: '2rem', 
          fontWeight: 'bold', 
          color: '#111827',
          margin: 0
        }}>
          Tableau de Bord Analytique
        </h1>
        
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              backgroundColor: 'white'
            }}
          >
            <option value="1month">1 Mois</option>
            <option value="3months">3 Mois</option>
            <option value="6months">6 Mois</option>
            <option value="1year">1 An</option>
          </select>
          
          <select
            value={selectedView}
            onChange={(e) => setSelectedView(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              backgroundColor: 'white'
            }}
          >
            <option value="overview">Vue d'ensemble</option>
            <option value="commitments">Engagements</option>
            <option value="ministries">Ministères</option>
            <option value="provinces">Provinces</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '20px',
        marginBottom: '30px'
      }}>
        {kpiCards.map((kpi, index) => (
          <div key={index} style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.2s'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '2rem', marginRight: '12px' }}>{kpi.icon}</span>
              <h3 style={{ 
                fontSize: '1rem', 
                fontWeight: '600', 
                color: '#6b7280',
                margin: 0
              }}>
                {kpi.title}
              </h3>
            </div>
            <div style={{ 
              fontSize: '2.5rem', 
              fontWeight: 'bold', 
              color: '#111827',
              marginBottom: '8px'
            }}>
              {kpi.value}
            </div>
            <div style={{ 
              fontSize: '0.875rem',
              color: kpi.changeType === 'positive' ? '#22c55e' : 
                     kpi.changeType === 'negative' ? '#ef4444' : '#6b7280',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span style={{ marginRight: '4px' }}>
                {kpi.changeType === 'positive' ? '↗' : 
                 kpi.changeType === 'negative' ? '↘' : '→'}
              </span>
              {kpi.change}
            </div>
          </div>
        ))}
      </div>

      {/* Graphiques principaux */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
        gap: '30px',
        marginBottom: '30px'
      }}>
        {/* Graphique en barres - Performance des ministères */}
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}>
          <AdvancedBarChart 
            data={ministryPerformanceData.slice(0, 8)} 
            title="Performance des Ministères"
            height={300}
          />
        </div>

        {/* Graphique circulaire - Statut des engagements */}
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}>
          <AdvancedPieChart 
            data={commitmentStatusData} 
            title="Répartition des Engagements"
            height={300}
          />
        </div>
      </div>

      {/* Graphiques secondaires */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', 
        gap: '30px',
        marginBottom: '30px'
      }}>
        {/* Graphique radar - Indicateurs de gouvernance */}
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}>
          <AdvancedRadarChart 
            data={radarData} 
            title="Indicateurs de Gouvernance"
            height={400}
          />
        </div>

        {/* Heatmap - Activité par province */}
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}>
          <HeatmapChart 
            data={heatmapData} 
            title="Activité par Province (Heatmap)"
          />
        </div>
      </div>

      {/* Timeline des engagements */}
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        marginBottom: '30px'
      }}>
        <TimelineChart 
          data={timelineData} 
          title="Timeline des Engagements Récents"
        />
      </div>

      {/* Graphique combiné - Évolution temporelle */}
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
      }}>
        <AdvancedComposedChart 
          data={provinceEngagementData.slice(0, 10)} 
          title="Évolution des Engagements par Province"
          height={400}
        />
      </div>
    </div>
  );
};

export default AnalyticsDashboard;


