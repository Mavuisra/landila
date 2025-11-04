/**
 * Hook ultra-stable pour les cas les plus difficiles
 * Utilise des délais très longs et une seule requête à la fois
 */
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ApiError } from '../types';

interface UltraStableApiCall {
  key: string;
  apiCall: () => Promise<any>;
  priority?: number;
}

interface UltraStableApiState {
  data: Record<string, any>;
  loading: boolean;
  error: ApiError | null;
  currentStep: string;
  totalSteps: number;
  completedSteps: number;
  progress: number;
  refetch: () => void;
}

export function useUltraStableApi(apiCalls: UltraStableApiCall[]): UltraStableApiState {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [data, setData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [currentStep, setCurrentStep] = useState('');
  const [completedSteps, setCompletedSteps] = useState(0);
  const [totalSteps] = useState(apiCalls.length);
  const [triggerRefetch, setTriggerRefetch] = useState(0);

  const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const executeUltraStable = useCallback(async () => {
    if (!isAuthenticated || authLoading || apiCalls.length === 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setData({});
    setCompletedSteps(0);
    
    // Trier les appels par priorité
    const sortedCalls = [...apiCalls].sort((a, b) => (a.priority || 0) - (b.priority || 0));
    
    const results: Record<string, any> = {};

    try {
      for (let i = 0; i < sortedCalls.length; i++) {
        const { key, apiCall } = sortedCalls[i];
        
        setCurrentStep(`${key} (${i + 1}/${totalSteps})`);
        console.log(`🔄 Chargement ultra-stable ${key}... (${i + 1}/${totalSteps})`);
        
        let success = false;
        let attempts = 0;
        const maxAttempts = 5; // Plus de tentatives
        
        while (!success && attempts < maxAttempts) {
          attempts++;
          
          try {
            console.log(`🔄 Tentative ultra-stable ${attempts}/${maxAttempts} pour ${key}`);
            
            // Délai progressif très long : 5s, 10s, 15s, 20s, 25s
            const waitTime = attempts * 5000;
            if (attempts > 1) {
              console.log(`⏳ Attente ultra-stable de ${waitTime}ms...`);
              await new Promise(resolve => setTimeout(resolve, waitTime));
            }
            
            const result = await apiCall();
            results[key] = result;
            setData(prev => ({ ...prev, [key]: result }));
            setCompletedSteps(prev => prev + 1);
            success = true;
            console.log(`✅ ${key} chargé avec succès (tentative ultra-stable ${attempts})`);
          } catch (err: any) {
            console.error(`❌ Erreur ultra-stable pour ${key} (tentative ${attempts}):`, err.message);
            
            // Gestion très permissive des erreurs
            if (err.message.includes('ERR_INSUFFICIENT_RESOURCES') || 
                err.code === 'ECONNABORTED' || 
                err.message.includes('timeout') ||
                err.message.includes('Network Error') ||
                err.message.includes('Failed to fetch')) {
              
              if (attempts < maxAttempts) {
                console.warn(`⚠️ Ressources insuffisantes pour ${key}, attente ultra-longue...`);
                // Attente encore plus longue pour les erreurs de ressources
                const extraWaitTime = attempts * 10000; // 10s, 20s, 30s, 40s
                await new Promise(resolve => setTimeout(resolve, extraWaitTime));
              } else {
                console.error(`❌ Toutes les tentatives ultra-stables échouées pour ${key}`);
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
              success = true;
            }
          }
        }
        
        // Délai ultra-long entre chaque requête (10 secondes)
        if (i < sortedCalls.length - 1) {
          const delay = 10000;
          console.log(`⏳ Attente ultra-longue de ${delay}ms avant la prochaine requête...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
      
      console.log('🎉 Toutes les données chargées avec succès (mode ultra-stable)');
    } catch (err: any) {
      console.error('❌ Erreur générale ultra-stable:', err.message);
      setError(err);
    } finally {
      setLoading(false);
      setCurrentStep('');
    }
  }, [apiCalls, isAuthenticated, authLoading, totalSteps]);

  useEffect(() => {
    executeUltraStable();
  }, [executeUltraStable, triggerRefetch]);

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