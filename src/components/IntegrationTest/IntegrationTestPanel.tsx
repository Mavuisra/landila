import React, { useState } from 'react';
import { runFullIntegrationTest } from '../../utils/apiTest';

interface TestResult {
  apiConnection: boolean;
  authEndpoints: boolean;
  cartographyEndpoints: boolean;
  ministriesEndpoints: boolean;
  commitmentsEndpoints: boolean;
  overall: boolean;
}

const IntegrationTestPanel: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<TestResult | null>(null);

  const runTest = async () => {
    setIsRunning(true);
    try {
      const testResults = await runFullIntegrationTest();
      setResults(testResults);
    } catch (error) {
      console.error('Erreur lors du test d\'intégration:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (status: boolean) => {
    return status ? '✅' : '❌';
  };

  const getStatusColor = (status: boolean) => {
    return status ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">
          Test d'Intégration API
        </h2>
        <button
          onClick={runTest}
          disabled={isRunning}
          className={`
            px-4 py-2 rounded-md font-medium transition-colors
            ${isRunning 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-blue-600 text-white hover:bg-blue-700'
            }
          `}
        >
          {isRunning ? 'Test en cours...' : 'Lancer le test'}
        </button>
      </div>

      {results && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
              <span className="font-medium">Connexion API</span>
              <span className={`${getStatusColor(results.apiConnection)} font-semibold`}>
                {getStatusIcon(results.apiConnection)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
              <span className="font-medium">Endpoints d'authentification</span>
              <span className={`${getStatusColor(results.authEndpoints)} font-semibold`}>
                {getStatusIcon(results.authEndpoints)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
              <span className="font-medium">Endpoints de cartographie</span>
              <span className={`${getStatusColor(results.cartographyEndpoints)} font-semibold`}>
                {getStatusIcon(results.cartographyEndpoints)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
              <span className="font-medium">Endpoints de ministères</span>
              <span className={`${getStatusColor(results.ministriesEndpoints)} font-semibold`}>
                {getStatusIcon(results.ministriesEndpoints)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
              <span className="font-medium">Endpoints d'engagements</span>
              <span className={`${getStatusColor(results.commitmentsEndpoints)} font-semibold`}>
                {getStatusIcon(results.commitmentsEndpoints)}
              </span>
            </div>
          </div>

          <div className="mt-4 p-4 rounded-md border-2 border-dashed">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">Résultat global</span>
              <span className={`text-2xl ${getStatusColor(results.overall)}`}>
                {getStatusIcon(results.overall)}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-600">
              {results.overall 
                ? 'Tous les tests d\'intégration ont réussi ! L\'API est correctement configurée.'
                : 'Certains tests ont échoué. Vérifiez la configuration de l\'API et assurez-vous que le backend est en cours d\'exécution.'
              }
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 rounded-md">
        <h3 className="font-semibold text-blue-800 mb-2">Instructions</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Assurez-vous que le backend Django est en cours d'exécution</li>
          <li>• Vérifiez que l'URL de l'API est correctement configurée</li>
          <li>• Les tests vérifient la connectivité et la disponibilité des endpoints</li>
          <li>• Les erreurs 401 sont normales car l'authentification est requise</li>
        </ul>
      </div>
    </div>
  );
};

export default IntegrationTestPanel;





