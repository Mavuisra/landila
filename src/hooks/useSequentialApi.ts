/**
 * Hook pour le chargement séquentiel optimisé des données
 * Évite les erreurs ERR_INSUFFICIENT_RESOURCES en chargeant une seule donnée à la fois
 */
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ApiError } from '../types';

interface SequentialApiCall {
  key: string;
  apiCall: () => Promise<any>;
  priority?: number; // Plus le nombre est bas, plus la priorité est haute
}

interface SequentialApiState {
  data: Record<string, any>;
  loading: boolean;
  error: ApiError | null;
  currentStep: string;
  totalSteps: number;
  completedSteps: number;
  progress: number;
  refetch: () => void;
}

export function useSequentialApi(apiCalls: SequentialApiCall[]): SequentialApiState {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [data, setData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [currentStep, setCurrentStep] = useState('');
  const [completedSteps, setCompletedSteps] = useState(0);
  const [totalSteps] = useState(apiCalls.length);
  const [triggerRefetch, setTriggerRefetch] = useState(0);

  const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const executeSequential = useCallback(async () => {
    if (!isAuthenticated || authLoading || apiCalls.length === 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setData({});
    setCompletedSteps(0);
    
    // Trier les appels par priorité (plus bas = plus prioritaire)
    const sortedCalls = [...apiCalls].sort((a, b) => (a.priority || 0) - (b.priority || 0));
    
    const results: Record<string, any> = {};

    try {
      for (let i = 0; i < sortedCalls.length; i++) {
        const { key, apiCall } = sortedCalls[i];
        
        setCurrentStep(`${key} (${i + 1}/${totalSteps})`);
        console.log(`🔄 Chargement ${key}... (${i + 1}/${totalSteps})`);
        
        let success = false;
        let attempts = 0;
        const maxAttempts = 3;
        
        while (!success && attempts < maxAttempts) {
          attempts++;
          
          try {
            console.log(`🔄 Tentative ${attempts}/${maxAttempts} pour ${key}`);
            const result = await apiCall();
            results[key] = result;
            setData(prev => ({ ...prev, [key]: result }));
            setCompletedSteps(prev => prev + 1);
            success = true;
            console.log(`✅ ${key} chargé avec succès (tentative ${attempts})`);
          } catch (err: any) {
            console.error(`❌ Erreur pour ${key} (tentative ${attempts}):`, err.message);
            
            // Gestion spécifique des erreurs de ressources
            if (err.message.includes('ERR_INSUFFICIENT_RESOURCES') || 
                err.code === 'ECONNABORTED' || 
                err.message.includes('timeout') ||
                err.message.includes('Network Error')) {
              
              if (attempts < maxAttempts) {
                const waitTime = attempts * 3000; // Attente progressive : 3s, 6s, 9s
                console.warn(`⚠️ Ressources insuffisantes pour ${key}, attente de ${waitTime}ms...`);
                await new Promise(resolve => setTimeout(resolve, waitTime));
              } else {
                console.error(`❌ Toutes les tentatives échouées pour ${key}`);
                results[key] = null;
                setData(prev => ({ ...prev, [key]: null }));
                setCompletedSteps(prev => prev + 1);
              }
            } else {
              // Pour les autres erreurs, on continue sans retry
              console.error(`❌ Erreur non-récupérable pour ${key}:`, err.message);
              results[key] = null;
              setData(prev => ({ ...prev, [key]: null }));
              setCompletedSteps(prev => prev + 1);
              success = true; // On considère comme "traité" pour continuer
            }
          }
        }
        
        // Délai obligatoire entre chaque requête pour éviter la surcharge
        if (i < sortedCalls.length - 1) {
          const delay = 2000; // 2 secondes entre chaque requête
          console.log(`⏳ Attente de ${delay}ms avant la prochaine requête...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
      
      console.log('🎉 Toutes les données chargées avec succès');
    } catch (err: any) {
      console.error('❌ Erreur générale:', err.message);
      setError(err);
    } finally {
      setLoading(false);
      setCurrentStep('');
    }
  }, [apiCalls, isAuthenticated, authLoading, totalSteps]);

  useEffect(() => {
    executeSequential();
  }, [executeSequential, triggerRefetch]);

  const refetch = useCallback(() => {
    setTriggerRefetch(prev => prev + 1);
  }, []);

  return {
    data,
    loading,
    error,
    currentStep,
    totalSteps,
    completedSteps,
    progress,
    refetch
  };
}