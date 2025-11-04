// Configuration des performances pour l'application
export const PERFORMANCE_CONFIG = {
  // Configuration du cache
  CACHE: {
    TIMEOUT: 300000, // 5 minutes
    MAX_SIZE: 100, // Nombre maximum d'éléments en cache
    ENABLED: true
  },
  
  // Configuration des requêtes API
  API: {
    MAX_CONCURRENT_REQUESTS: 3,
    REQUEST_DELAY: 1000, // 1 seconde
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 5000, // 5 secondes
    TIMEOUT: 30000 // 30 secondes
  },
  
  // Configuration du chargement paresseux
  LAZY_LOADING: {
    SECONDARY_DATA_DELAY: 2000, // 2 secondes
    ENABLED: true
  },
  
  // Configuration du rendu
  RENDERING: {
    VIRTUALIZATION_THRESHOLD: 100, // Seuil pour activer la virtualisation
    DEBOUNCE_DELAY: 300, // Délai de debounce pour les recherches
    MEMOIZATION_ENABLED: true
  },
  
  // Configuration des composants
  COMPONENTS: {
    COMMITMENT_CARD_MEMO: true,
    STATISTICS_MEMO: true,
    FILTER_MEMO: true
  }
};

// Fonctions utilitaires pour les performances
export const PerformanceUtils = {
  // Debounce pour les recherches
  debounce: <T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): ((...args: Parameters<T>) => void) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  },
  
  // Throttle pour les événements fréquents
  throttle: <T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): ((...args: Parameters<T>) => void) => {
    let lastCall = 0;
    return (...args: Parameters<T>) => {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        func(...args);
      }
    };
  },
  
  // Vérification si la virtualisation est nécessaire
  shouldVirtualize: (itemCount: number): boolean => {
    return itemCount > PERFORMANCE_CONFIG.RENDERING.VIRTUALIZATION_THRESHOLD;
  },
  
  // Calcul du délai de chargement progressif
  getProgressiveLoadingDelay: (index: number): number => {
    return Math.min(index * 100, 1000); // Maximum 1 seconde
  }
};

export default PERFORMANCE_CONFIG;





