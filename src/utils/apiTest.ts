import apiService from '../services/api';
import { errorHandler } from '../services/errorHandler';

/**
 * Fonction de test pour vérifier la connectivité avec l'API
 */
export const testApiConnection = async (): Promise<boolean> => {
  try {
    console.log('🔍 Test de connexion à l\'API...');
    
    // Test de base - vérifier si l'API répond
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/v1/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      console.log('✅ Connexion à l\'API réussie');
      errorHandler.showSuccess('Connexion à l\'API établie avec succès');
      return true;
    } else {
      console.log('❌ Erreur de connexion à l\'API:', response.status);
      errorHandler.handleApiError({
        detail: `Erreur HTTP ${response.status}: ${response.statusText}`
      });
      return false;
    }
  } catch (error) {
    console.error('❌ Erreur de connexion à l\'API:', error);
    errorHandler.handleNetworkError(error as Error, 'Test de connexion');
    return false;
  }
};

/**
 * Test des endpoints d'authentification
 */
export const testAuthEndpoints = async (): Promise<boolean> => {
  try {
    console.log('🔍 Test des endpoints d\'authentification...');
    
    // Test de l'endpoint de profil (sans authentification)
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/v1/auth/profile/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // On s'attend à une erreur 401 (non autorisé) car on n'est pas connecté
    if (response.status === 401) {
      console.log('✅ Endpoint d\'authentification accessible (401 attendu)');
      return true;
    } else {
      console.log('⚠️ Réponse inattendue de l\'endpoint d\'authentification:', response.status);
      return false;
    }
  } catch (error) {
    console.error('❌ Erreur lors du test des endpoints d\'authentification:', error);
    return false;
  }
};

/**
 * Test des endpoints de cartographie
 */
export const testCartographyEndpoints = async (): Promise<boolean> => {
  try {
    console.log('🔍 Test des endpoints de cartographie...');
    
    const endpoints = [
      '/cartography/provinces/',
      '/cartography/territories/',
      '/cartography/structures/',
      '/cartography/executives/',
      '/cartography/actions/',
      '/cartography/indicators/',
    ];

    const results = await Promise.allSettled(
      endpoints.map(async (endpoint) => {
        const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/v1${endpoint}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        return { endpoint, status: response.status, ok: response.ok };
      })
    );

    const successful = results.filter(result => 
      result.status === 'fulfilled' && 
      (result.value.ok || result.value.status === 401) // 401 est acceptable car on n'est pas connecté
    );

    console.log(`✅ ${successful.length}/${endpoints.length} endpoints de cartographie accessibles`);
    return successful.length === endpoints.length;
  } catch (error) {
    console.error('❌ Erreur lors du test des endpoints de cartographie:', error);
    return false;
  }
};

/**
 * Test des endpoints de ministères
 */
export const testMinistriesEndpoints = async (): Promise<boolean> => {
  try {
    console.log('🔍 Test des endpoints de ministères...');
    
    const endpoints = [
      '/ministries/ministries/',
      '/ministries/ministers/',
      '/ministries/positions/',
      '/ministries/indicators/',
      '/ministries/budgets/',
      '/ministries/projects/',
      '/ministries/reports/',
    ];

    const results = await Promise.allSettled(
      endpoints.map(async (endpoint) => {
        const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/v1${endpoint}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        return { endpoint, status: response.status, ok: response.ok };
      })
    );

    const successful = results.filter(result => 
      result.status === 'fulfilled' && 
      (result.value.ok || result.value.status === 401)
    );

    console.log(`✅ ${successful.length}/${endpoints.length} endpoints de ministères accessibles`);
    return successful.length === endpoints.length;
  } catch (error) {
    console.error('❌ Erreur lors du test des endpoints de ministères:', error);
    return false;
  }
};

/**
 * Test des endpoints d'engagements
 */
export const testCommitmentsEndpoints = async (): Promise<boolean> => {
  try {
    console.log('🔍 Test des endpoints d\'engagements...');
    
    const endpoints = [
      '/commitments/categories/',
      '/commitments/commitments/',
      '/commitments/milestones/',
      '/commitments/indicators/',
      '/commitments/updates/',
      '/commitments/evaluations/',
    ];

    const results = await Promise.allSettled(
      endpoints.map(async (endpoint) => {
        const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/v1${endpoint}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        return { endpoint, status: response.status, ok: response.ok };
      })
    );

    const successful = results.filter(result => 
      result.status === 'fulfilled' && 
      (result.value.ok || result.value.status === 401)
    );

    console.log(`✅ ${successful.length}/${endpoints.length} endpoints d'engagements accessibles`);
    return successful.length === endpoints.length;
  } catch (error) {
    console.error('❌ Erreur lors du test des endpoints d\'engagements:', error);
    return false;
  }
};

/**
 * Test complet de l'intégration
 */
export const runFullIntegrationTest = async (): Promise<{
  apiConnection: boolean;
  authEndpoints: boolean;
  cartographyEndpoints: boolean;
  ministriesEndpoints: boolean;
  commitmentsEndpoints: boolean;
  overall: boolean;
}> => {
  console.log('🚀 Démarrage du test d\'intégration complet...');
  
  const results = await Promise.allSettled([
    testApiConnection(),
    testAuthEndpoints(),
    testCartographyEndpoints(),
    testMinistriesEndpoints(),
    testCommitmentsEndpoints(),
  ]);

  const [
    apiConnection,
    authEndpoints,
    cartographyEndpoints,
    ministriesEndpoints,
    commitmentsEndpoints,
  ] = results.map(result => result.status === 'fulfilled' ? result.value : false);

  const overall = apiConnection && authEndpoints && cartographyEndpoints && ministriesEndpoints && commitmentsEndpoints;

  console.log('📊 Résultats du test d\'intégration:');
  console.log(`  - Connexion API: ${apiConnection ? '✅' : '❌'}`);
  console.log(`  - Endpoints d'authentification: ${authEndpoints ? '✅' : '❌'}`);
  console.log(`  - Endpoints de cartographie: ${cartographyEndpoints ? '✅' : '❌'}`);
  console.log(`  - Endpoints de ministères: ${ministriesEndpoints ? '✅' : '❌'}`);
  console.log(`  - Endpoints d'engagements: ${commitmentsEndpoints ? '✅' : '❌'}`);
  console.log(`  - Résultat global: ${overall ? '✅' : '❌'}`);

  if (overall) {
    errorHandler.showSuccess('Tous les tests d\'intégration ont réussi !');
  } else {
    errorHandler.showWarning('Certains tests d\'intégration ont échoué. Vérifiez la configuration.');
  }

  return {
    apiConnection,
    authEndpoints,
    cartographyEndpoints,
    ministriesEndpoints,
    commitmentsEndpoints,
    overall,
  };
};

export default {
  testApiConnection,
  testAuthEndpoints,
  testCartographyEndpoints,
  testMinistriesEndpoints,
  testCommitmentsEndpoints,
  runFullIntegrationTest,
};





