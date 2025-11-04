import { useState, useEffect, useMemo } from 'react';
import { useApi } from './useApi';
import apiService from '../services/api';

interface UseOptimizedCommitmentsOptions {
  search?: string;
  status?: string;
  category?: string;
  priority?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export function useOptimizedCommitments(options: UseOptimizedCommitmentsOptions = {}) {
  const [loadSecondaryData, setLoadSecondaryData] = useState(false);
  
  // Appels API optimisés - seulement les données critiques au début
  const { data: commitmentsData, loading: commitmentsLoading, error: commitmentsError } = useApi(
    () => {
      console.log('🔍 useOptimizedCommitments: Appel API getGovernmentCommitments avec options:', options);
      return apiService.getGovernmentCommitments({ 
        search: options.search || undefined,
        status: options.status || undefined,
        category: options.category || undefined,
        priority: options.priority || undefined,
        ordering: options.sortOrder === 'desc' ? `-${options.sortBy}` : options.sortBy
      });
    },
    { 
      immediate: true,
      onSuccess: (data) => {
        console.log('✅ useOptimizedCommitments: Données reçues:', data);
      },
      onError: (error) => {
        console.error('❌ useOptimizedCommitments: Erreur API:', error);
      }
    }
  );

  const { data: categoriesData, loading: categoriesLoading } = useApi(
    () => apiService.getCommitmentCategories({ is_active: true }),
    { immediate: true }
  );

  // Données secondaires chargées de manière paresseuse
  const { data: milestonesData, loading: milestonesLoading } = useApi(
    () => apiService.getCommitmentMilestones(),
    { immediate: loadSecondaryData }
  );

  const { data: indicatorsData, loading: indicatorsLoading } = useApi(
    () => apiService.getCommitmentIndicators(),
    { immediate: loadSecondaryData }
  );

  const { data: updatesData, loading: updatesLoading } = useApi(
    () => apiService.getCommitmentUpdates(),
    { immediate: loadSecondaryData }
  );

  const { data: evaluationsData, loading: evaluationsLoading } = useApi(
    () => apiService.getCommitmentEvaluations(),
    { immediate: loadSecondaryData }
  );

  // Chargement des données secondaires après un délai
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadSecondaryData(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // États locaux
  const [commitments, setCommitments] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [indicators, setIndicators] = useState<any[]>([]);
  const [updates, setUpdates] = useState<any[]>([]);
  const [evaluations, setEvaluations] = useState<any[]>([]);

  // Mise à jour des états
  useEffect(() => {
    console.log('🔄 useOptimizedCommitments: Mise à jour des états - commitmentsData:', commitmentsData);
    if (commitmentsData?.results) {
      console.log('✅ useOptimizedCommitments: Définition des engagements:', commitmentsData.results.length);
      setCommitments(commitmentsData.results);
    } else {
      console.log('❌ useOptimizedCommitments: Aucune donnée d\'engagements trouvée');
    }
  }, [commitmentsData]);

  useEffect(() => {
    if (categoriesData?.results) {
      setCategories(categoriesData.results);
    }
  }, [categoriesData]);

  useEffect(() => {
    if (milestonesData?.results) {
      setMilestones(milestonesData.results);
    }
  }, [milestonesData]);

  useEffect(() => {
    if (indicatorsData?.results) {
      setIndicators(indicatorsData.results);
    }
  }, [indicatorsData]);

  useEffect(() => {
    if (updatesData?.results) {
      setUpdates(updatesData.results);
    }
  }, [updatesData]);

  useEffect(() => {
    if (evaluationsData?.results) {
      setEvaluations(evaluationsData.results);
    }
  }, [evaluationsData]);

  // Loading state optimisé - seulement les données critiques
  const isLoading = commitmentsLoading || categoriesLoading;
  const isSecondaryLoading = milestonesLoading || indicatorsLoading || updatesLoading || evaluationsLoading;

  // Statistiques calculées avec useMemo
  const statistics = useMemo(() => {
    const total = commitments.length;
    const completed = commitments.filter((c: any) => c.status === 'completed').length;
    const inProgress = commitments.filter((c: any) => c.status === 'in_progress').length;
    const draft = commitments.filter((c: any) => c.status === 'draft').length;
    const delayed = commitments.filter((c: any) => c.status === 'delayed').length;
    const averageProgress = total > 0 ? commitments.reduce((sum: number, c: any) => sum + (c.progress_percentage || 0), 0) / total : 0;
    const overdue = commitments.filter((c: any) => c.is_overdue).length;
    const highPriority = commitments.filter((c: any) => c.priority === 'high' || c.priority === 'critical').length;
    const verified = commitments.filter((c: any) => c.is_verified).length;

    console.log('Statistics Debug:', {
      total,
      completed,
      inProgress,
      draft,
      delayed,
      averageProgress,
      overdue,
      highPriority,
      verified,
      commitmentsLength: commitments.length
    });

    return {
      total,
      completed,
      inProgress,
      draft,
      delayed,
      averageProgress,
      overdue,
      highPriority,
      verified
    };
  }, [commitments]);

  return {
    // Données principales
    commitments,
    categories,
    milestones,
    indicators,
    updates,
    evaluations,
    
    // États de chargement
    isLoading,
    isSecondaryLoading,
    
    // Statistiques
    statistics,
    
    // Données brutes pour les hooks individuels
    commitmentsData,
    categoriesData,
    milestonesData,
    indicatorsData,
    updatesData,
    evaluationsData
  };
}
