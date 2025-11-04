import { useState, useEffect } from 'react';
import apiService from '../services/api';

interface ProvinceStats {
  total: number;
  completed: number;
  inProgress: number;
  averageProgress: number;
  highPriority: number;
  verified: number;
  overdue?: number;
}

interface UseProvinceStatsReturn {
  stats: ProvinceStats | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useProvinceStats(provinceId?: number): UseProvinceStatsReturn {
  const [stats, setStats] = useState<ProvinceStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    if (!provinceId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.getProvinceCommitmentsStats(provinceId);
      
      if (response.commitments) {
        setStats({
          total: response.commitments.total,
          completed: response.commitments.completed,
          inProgress: response.commitments.in_progress,
          averageProgress: response.commitments.average_progress,
          highPriority: response.commitments.high_priority,
          verified: response.commitments.verified,
          overdue: response.commitments.overdue
        });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement des statistiques';
      setError(errorMessage);
      console.error('Erreur lors du chargement des statistiques de la province:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (provinceId) {
      fetchStats();
    }
  }, [provinceId]);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats
  };
}

export default useProvinceStats;





