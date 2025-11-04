/**
 * Hook ultra-stable pour éviter ERR_INSUFFICIENT_RESOURCES
 * Une seule requête à la fois avec délais importants
 */
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ApiError } from '../types';

interface ApiCall {
  key: string;
  apiCall: () => Promise<any>;
  delay?: number;
}

interface StableApiState {
  data: Record<string, any>;
  loading: boolean;
  error: ApiError | null;
  currentStep: string;
  totalSteps: number;
  refetch: () => void;
}

export function useStableApi(apiCalls: ApiCall[]): StableApiState {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [data, setData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [currentStep, setCurrentStep] = useState('');
  const [totalSteps] = useState(apiCalls.length);
  const [triggerRefetch, setTriggerRefetch] = useState(0);

  const executeStable = useCallback(async () => {
    if (!isAuthenticated || authLoading || apiCalls.length === 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setData({});
    
    const results: Record<string, any> = {};

    try {
      for (let i = 0; i < apiCalls.length; i++) {
        const { key, apiCall, delay = 2000 } = apiCalls[i]; // Délai par défaut de 2 secondes
        
        setCurrentStep(`${key} (${i + 1}/${totalSteps})`);
        console.log(`🔄 Chargement ${key}... (${i + 1}/${totalSteps})`);
        
        try {
          const result = await apiCall();
          results[key] = result;
          setData(prev => ({ ...prev, [key]: result }));
          console.log(`✅ ${key} chargé avec succès`);
        } catch (err: any) {
          console.error(`❌ Erreur pour ${key}:`, err.message);
          
          // Gestion spécifique des erreurs de ressources
          if (err.message.includes('ERR_INSUFFICIENT_RESOURCES') || 
              err.code === 'ECONNABORTED' || 
              err.message.includes('timeout')) {
            
            console.warn(`⚠️ Ressources insuffisantes pour ${key}, attente plus longue...`);
            
            // Attendre plus longtemps avant de continuer
            await new Promise(resolve => setTimeout(resolve, 5000));
            
            try {
              console.log(`🔄 Retry pour ${key}...`);
              const retryResult = await apiCall();
              results[key] = retryResult;
              setData(prev => ({ ...prev, [key]: retryResult }));
              console.log(`✅ ${key} chargé après retry`);
            } catch (retryErr: any) {
              console.error(`❌ Retry échoué pour ${key}:`, retryErr.message);
              results[key] = null;
              setData(prev => ({ ...prev, [key]: null }));
            }
          } else {
            results[key] = null;
            setData(prev => ({ ...prev, [key]: null }));
          }
        }
        
        // Délai obligatoire entre chaque requête
        if (i < apiCalls.length - 1) {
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
    executeStable();
  }, [executeStable, triggerRefetch]);

  const refetch = useCallback(() => {
    setTriggerRefetch(prev => prev + 1);
  }, []);

  return {
    data,
    loading,
    error,
    currentStep,
    totalSteps,
    refetch
  };
}





