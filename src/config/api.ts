// Configuration de l'API
export const API_CONFIG = {
  // URL de base de l'API
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1',
  
  // Timeout pour les requêtes (augmenté pour éviter les timeouts)
  TIMEOUT: parseInt(process.env.REACT_APP_API_TIMEOUT || '60000'),
  
  // Configuration des endpoints
  ENDPOINTS: {
    // Authentification
    AUTH: {
      LOGIN: '/auth/login/',
      REGISTER: '/auth/register/',
      PROFILE: '/auth/profile/',
      UPDATE_PROFILE: '/auth/profile/update/',
      REFRESH_TOKEN: '/auth/token/refresh/',
    },
    
    // Cartographie
    CARTOGRAPHY: {
      PROVINCES: '/cartography/provinces/',
      TERRITORIES: '/cartography/territories/',
      STRUCTURES: '/cartography/structures/',
      EXECUTIVES: '/cartography/executives/',
      ACTIONS: '/cartography/actions/',
      INDICATORS: '/cartography/indicators/',
    },
    
    // Ministères
    MINISTRIES: {
      MINISTRIES: '/ministries/ministries/',
      MINISTERS: '/ministries/ministers/',
      POSITIONS: '/ministries/positions/',
      INDICATORS: '/ministries/indicators/',
      BUDGETS: '/ministries/budgets/',
      PROJECTS: '/ministries/projects/',
      REPORTS: '/ministries/reports/',
    },
    
    // Engagements
    COMMITMENTS: {
      CATEGORIES: '/commitments/categories/',
      COMMITMENTS: '/commitments/commitments/',
      MILESTONES: '/commitments/milestones/',
      INDICATORS: '/commitments/indicators/',
      UPDATES: '/commitments/updates/',
      EVALUATIONS: '/commitments/evaluations/',
    },
  },
  
  // Configuration des headers
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  
  // Configuration de la pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100,
  },
  
  // Configuration des médias
  MEDIA: {
    BASE_URL: process.env.REACT_APP_MEDIA_URL || 'http://localhost:8000/media/',
    STATIC_URL: process.env.REACT_APP_STATIC_URL || 'http://localhost:8000/static/',
  },
  
  // Configuration de la cartographie
  MAP: {
    CENTER: {
      LAT: parseFloat(process.env.REACT_APP_MAP_CENTER_LAT || '-4.0383'),
      LNG: parseFloat(process.env.REACT_APP_MAP_CENTER_LNG || '21.7587'),
    },
    ZOOM: parseInt(process.env.REACT_APP_MAP_ZOOM || '6'),
  },
};

// Configuration de l'application
export const APP_CONFIG = {
  NAME: process.env.REACT_APP_APP_NAME || 'Landila',
  VERSION: process.env.REACT_APP_APP_VERSION || '1.0.0',
  DESCRIPTION: process.env.REACT_APP_APP_DESCRIPTION || 'Plateforme de suivi et visualisation de l\'action du gouvernement congolais',
  
  // Configuration du stockage local
  STORAGE: {
    TOKEN_KEY: process.env.REACT_APP_TOKEN_STORAGE_KEY || 'landila_access_token',
    REFRESH_TOKEN_KEY: process.env.REACT_APP_REFRESH_TOKEN_KEY || 'landila_refresh_token',
    USER_KEY: 'landila_user',
  },
};

export default API_CONFIG;
