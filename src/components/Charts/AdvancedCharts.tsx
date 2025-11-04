import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart,
  ScatterChart,
  Scatter,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ComposedChart
} from 'recharts';

// Couleurs pour les graphiques
const COLORS = ['#2563eb', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'];

interface ChartProps {
  data: any[];
  width?: number;
  height?: number;
  title?: string;
}

// Graphique en barres avancé
export const AdvancedBarChart: React.FC<ChartProps> = ({ data, width = 800, height = 400, title }) => {
  return (
    <div style={{ width: '100%', height: height }}>
      {title && (
        <h3 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 'bold', 
          marginBottom: '20px', 
          color: '#111827',
          textAlign: 'center'
        }}>
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#f8fafc', 
              border: '1px solid #e5e7eb',
              borderRadius: '8px'
            }}
          />
          <Legend />
          <Bar dataKey="value" fill="#2563eb" name="Valeur" />
          <Bar dataKey="target" fill="#22c55e" name="Objectif" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Graphique circulaire avancé
export const AdvancedPieChart: React.FC<ChartProps> = ({ data, width = 400, height = 400, title }) => {
  return (
    <div style={{ width: '100%', height: height }}>
      {title && (
        <h3 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 'bold', 
          marginBottom: '20px', 
          color: '#111827',
          textAlign: 'center'
        }}>
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// Graphique linéaire avec aires
export const AdvancedAreaChart: React.FC<ChartProps> = ({ data, width = 800, height = 400, title }) => {
  return (
    <div style={{ width: '100%', height: height }}>
      {title && (
        <h3 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 'bold', 
          marginBottom: '20px', 
          color: '#111827',
          textAlign: 'center'
        }}>
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#f8fafc', 
              border: '1px solid #e5e7eb',
              borderRadius: '8px'
            }}
          />
          <Legend />
          <Area 
            type="monotone" 
            dataKey="value" 
            stackId="1" 
            stroke="#2563eb" 
            fill="#2563eb" 
            fillOpacity={0.6}
            name="Progression"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// Graphique radar pour les indicateurs
export const AdvancedRadarChart: React.FC<ChartProps> = ({ data, width = 400, height = 400, title }) => {
  return (
    <div style={{ width: '100%', height: height }}>
      {title && (
        <h3 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 'bold', 
          marginBottom: '20px', 
          color: '#111827',
          textAlign: 'center'
        }}>
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="subject" />
          <PolarRadiusAxis angle={30} domain={[0, 100]} />
          <Radar
            name="Performance"
            dataKey="A"
            stroke="#2563eb"
            fill="#2563eb"
            fillOpacity={0.6}
          />
          <Radar
            name="Objectif"
            dataKey="B"
            stroke="#22c55e"
            fill="#22c55e"
            fillOpacity={0.6}
          />
          <Legend />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Graphique combiné (barres + lignes)
export const AdvancedComposedChart: React.FC<ChartProps> = ({ data, width = 800, height = 400, title }) => {
  return (
    <div style={{ width: '100%', height: height }}>
      {title && (
        <h3 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 'bold', 
          marginBottom: '20px', 
          color: '#111827',
          textAlign: 'center'
        }}>
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#f8fafc', 
              border: '1px solid #e5e7eb',
              borderRadius: '8px'
            }}
          />
          <Legend />
          <Bar yAxisId="left" dataKey="value" fill="#2563eb" name="Valeur" />
          <Line yAxisId="right" type="monotone" dataKey="target" stroke="#22c55e" name="Objectif" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

// Heatmap pour les données géospatiales
export const HeatmapChart: React.FC<{ data: any[][], title?: string }> = ({ data, title }) => {
  const maxValue = Math.max(...data.flat());
  
  return (
    <div style={{ width: '100%' }}>
      {title && (
        <h3 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 'bold', 
          marginBottom: '20px', 
          color: '#111827',
          textAlign: 'center'
        }}>
          {title}
        </h3>
      )}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: `repeat(${data[0]?.length || 0}, 1fr)`, 
        gap: '2px',
        maxWidth: '600px',
        margin: '0 auto'
      }}>
        {data.map((row, rowIndex) => 
          row.map((value, colIndex) => {
            const intensity = value / maxValue;
            const color = `rgba(37, 99, 235, ${intensity})`;
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                style={{
                  width: '40px',
                  height: '40px',
                  backgroundColor: color,
                  border: '1px solid #e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  color: intensity > 0.5 ? 'white' : 'black',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                title={`Valeur: ${value}`}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'scale(1.1)';
                  e.currentTarget.style.zIndex = '10';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.zIndex = '1';
                }}
              >
                {value}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// Timeline pour les engagements
export const TimelineChart: React.FC<{ data: any[], title?: string }> = ({ data, title }) => {
  return (
    <div style={{ width: '100%' }}>
      {title && (
        <h3 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 'bold', 
          marginBottom: '20px', 
          color: '#111827',
          textAlign: 'center'
        }}>
          {title}
        </h3>
      )}
      <div style={{ position: 'relative', padding: '20px 0' }}>
        {data.map((item, index) => (
          <div key={index} style={{ 
            display: 'flex', 
            alignItems: 'center', 
            marginBottom: '20px',
            position: 'relative'
          }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: item.status === 'completed' ? '#22c55e' : 
                              item.status === 'in_progress' ? '#f59e0b' : '#ef4444',
              marginRight: '20px',
              zIndex: 2,
              position: 'relative'
            }} />
            <div style={{
              flex: 1,
              padding: '12px 16px',
              backgroundColor: 'white',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ 
                fontWeight: 'bold', 
                marginBottom: '4px',
                color: '#111827'
              }}>
                {item.title}
              </div>
              <div style={{ 
                fontSize: '0.875rem', 
                color: '#6b7280',
                marginBottom: '8px'
              }}>
                {item.description}
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ 
                  fontSize: '0.75rem', 
                  color: '#6b7280'
                }}>
                  {item.date}
                </span>
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  backgroundColor: item.status === 'completed' ? '#dcfce7' : 
                                  item.status === 'in_progress' ? '#fef3c7' : '#fee2e2',
                  color: item.status === 'completed' ? '#166534' : 
                         item.status === 'in_progress' ? '#92400e' : '#991b1b'
                }}>
                  {item.status === 'completed' ? 'Terminé' : 
                   item.status === 'in_progress' ? 'En cours' : 'En retard'}
                </span>
              </div>
            </div>
            {index < data.length - 1 && (
              <div style={{
                position: 'absolute',
                left: '5px',
                top: '24px',
                width: '2px',
                height: '20px',
                backgroundColor: '#e5e7eb',
                zIndex: 1
              }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
