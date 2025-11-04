import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { 
  User, AuthTokens, LoginRequest, RegisterRequest,
  ApiResponse, ApiError 
} from '../types';
import { API_CONFIG, APP_CONFIG } from '../config/api';
import { errorHandler } from './errorHandler';

class ApiService {
  private api: AxiosInstance;
  private requestQueue: Array<() => Promise<any>> = [];
  private activeRequests = 0;
  private maxConcurrentRequests = 3; // Trois requêtes simultanées pour les données critiques
  private requestDelay = 1000; // Délai réduit à 1 seconde entre chaque requête
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTimeout = 300000; // Cache de 5 minutes pour les données statiques
  private retryAttempts = 3; // Nombre de tentatives de retry
  private retryDelay = 5000; // Délai de 5 secondes entre les retry

  constructor() {
    this.api = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: API_CONFIG.HEADERS,
    });

    // Intercepteur pour ajouter le token d'authentification
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem(APP_CONFIG.STORAGE.TOKEN_KEY);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Intercepteur pour gérer les erreurs de réponse
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && originalRequest && !(originalRequest as any)._retry) {
          (originalRequest as any)._retry = true;

          try {
            const refreshToken = localStorage.getItem(APP_CONFIG.STORAGE.REFRESH_TOKEN_KEY);
            if (refreshToken) {
              const response = await this.refreshToken(refreshToken);
              const { access } = response.data;
              localStorage.setItem(APP_CONFIG.STORAGE.TOKEN_KEY, access);
              this.api.defaults.headers.common['Authorization'] = `Bearer ${access}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            this.logout();
            window.location.href = '/login';
          }
        }

        // Gestion des erreurs personnalisées
        if (error.response?.data) {
          const responseData = error.response.data as any;
          const apiError: ApiError = {
            detail: responseData.detail || 'Une erreur est survenue',
            ...responseData
          };
          errorHandler.handleApiError(apiError);
          return Promise.reject(apiError);
        }

        // Gestion des erreurs réseau
        if (error.code === 'NETWORK_ERROR' || !error.response) {
          errorHandler.handleNetworkError(error);
        }

        return Promise.reject(error);
      }
    );
  }

  private async processQueue() {
    if (this.activeRequests >= this.maxConcurrentRequests || this.requestQueue.length === 0) {
      return;
    }

    this.activeRequests++;
    const request = this.requestQueue.shift();
    
    if (request) {
      try {
        await request();
        // Délai après chaque requête pour éviter l'épuisement des ressources
        await new Promise(resolve => setTimeout(resolve, this.requestDelay));
      } finally {
        this.activeRequests--;
        this.processQueue();
      }
    }
  }

  private getCacheKey(url: string, params?: any): string {
    const paramString = params ? JSON.stringify(params) : '';
    return `${url}${paramString}`;
  }

  private getFromCache(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      console.log(`📦 Cache hit pour ${key}`);
      return cached.data;
    }
    return null;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private async queueRequest<T>(requestFn: () => Promise<T>, cacheKey?: string): Promise<T> {
    // Vérifier le cache d'abord
    if (cacheKey) {
      const cachedData = this.getFromCache(cacheKey);
      if (cachedData) {
        console.log(`📦 Utilisation du cache pour ${cacheKey}`);
        return cachedData;
      }
    }

    return new Promise((resolve, reject) => {
      this.requestQueue.push(async () => {
        let lastError: any = null;
        
        for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
          try {
            console.log(`🔄 Tentative ${attempt}/${this.retryAttempts} pour ${cacheKey || 'requête'}`);
            const result = await requestFn();
            
            // Mettre en cache si une clé est fournie
            if (cacheKey) {
              this.setCache(cacheKey, result);
            }
            
            console.log(`✅ Succès pour ${cacheKey || 'requête'} (tentative ${attempt})`);
            resolve(result);
            return;
          } catch (error: any) {
            lastError = error;
            console.warn(`⚠️ Tentative ${attempt} échouée:`, error.message);
            
            // Si ce n'est pas la dernière tentative, attendre avant de retry
            if (attempt < this.retryAttempts) {
              console.log(`⏳ Attente de ${this.retryDelay}ms avant retry...`);
              await new Promise(resolve => setTimeout(resolve, this.retryDelay));
            }
          }
        }
        
        console.error(`❌ Toutes les tentatives ont échoué pour ${cacheKey || 'requête'}`);
        reject(lastError);
      });
      this.processQueue();
    });
  }

  // Méthodes d'authentification
  async login(credentials: LoginRequest): Promise<{ user: User; tokens: AuthTokens }> {
    return this.queueRequest(async () => {
      const response = await this.api.post(API_CONFIG.ENDPOINTS.AUTH.LOGIN, credentials);
      const { user, tokens } = response.data;
      localStorage.setItem(APP_CONFIG.STORAGE.TOKEN_KEY, tokens.access);
      localStorage.setItem(APP_CONFIG.STORAGE.REFRESH_TOKEN_KEY, tokens.refresh);
      localStorage.setItem(APP_CONFIG.STORAGE.USER_KEY, JSON.stringify(user));
      return { user, tokens };
    });
  }

  async register(userData: RegisterRequest): Promise<{ user: User; tokens: AuthTokens }> {
    const response = await this.api.post(API_CONFIG.ENDPOINTS.AUTH.REGISTER, userData);
    const { user, tokens } = response.data;
    localStorage.setItem(APP_CONFIG.STORAGE.TOKEN_KEY, tokens.access);
    localStorage.setItem(APP_CONFIG.STORAGE.REFRESH_TOKEN_KEY, tokens.refresh);
    localStorage.setItem(APP_CONFIG.STORAGE.USER_KEY, JSON.stringify(user));
    return { user, tokens };
  }

  async refreshToken(refreshToken: string): Promise<AxiosResponse<{ access: string }>> {
    return this.api.post(API_CONFIG.ENDPOINTS.AUTH.REFRESH_TOKEN, { refresh: refreshToken });
  }

  async getProfile(): Promise<User> {
    const response = await this.api.get(API_CONFIG.ENDPOINTS.AUTH.PROFILE);
    return response.data;
  }

  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await this.api.put(API_CONFIG.ENDPOINTS.AUTH.UPDATE_PROFILE, userData);
    return response.data;
  }

  logout(): void {
    localStorage.removeItem(APP_CONFIG.STORAGE.TOKEN_KEY);
    localStorage.removeItem(APP_CONFIG.STORAGE.REFRESH_TOKEN_KEY);
    localStorage.removeItem(APP_CONFIG.STORAGE.USER_KEY);
    delete this.api.defaults.headers.common['Authorization'];
  }

  // Méthodes génériques pour les ressources
  async get<T>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    const cacheKey = this.getCacheKey(endpoint, params);
    return this.queueRequest(async () => {
      const response = await this.api.get(endpoint, { params });
      return response.data;
    }, cacheKey);
  }

  async getById<T>(endpoint: string, id: number): Promise<T> {
    const response = await this.api.get(`${endpoint}/${id}/`);
    return response.data;
  }

  async create<T>(endpoint: string, data: any): Promise<T> {
    const response = await this.api.post(endpoint, data);
    return response.data;
  }

  async update<T>(endpoint: string, id: number, data: any): Promise<T> {
    const response = await this.api.put(`${endpoint}/${id}/`, data);
    return response.data;
  }

  async partialUpdate<T>(endpoint: string, id: number, data: any): Promise<T> {
    const response = await this.api.patch(`${endpoint}/${id}/`, data);
    return response.data;
  }

  async delete(endpoint: string, id: number): Promise<void> {
    await this.api.delete(`${endpoint}/${id}/`);
  }

  // Méthodes spécifiques pour les cartes
  async getProvinces(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.CARTOGRAPHY.PROVINCES, params);
  }

  async getTerritories(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.CARTOGRAPHY.TERRITORIES, params);
  }

  async getGovernmentStructures(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.CARTOGRAPHY.STRUCTURES, params);
  }

  async getExecutivePositions(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.CARTOGRAPHY.EXECUTIVES, params);
  }

  async getGovernmentActions(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.CARTOGRAPHY.ACTIONS, params);
  }

  async getGovernmentIndicators(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.CARTOGRAPHY.INDICATORS, params);
  }

  // Méthodes spécifiques pour les engagements
  async getCommitments(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.COMMITMENTS.COMMITMENTS, params);
  }

  async createCommitment(data: any): Promise<any> {
    return this.create(API_CONFIG.ENDPOINTS.COMMITMENTS.COMMITMENTS, data);
  }

  async updateCommitment(id: number, data: any): Promise<any> {
    return this.update(API_CONFIG.ENDPOINTS.COMMITMENTS.COMMITMENTS, id, data);
  }

  async deleteCommitment(id: number): Promise<void> {
    return this.delete(API_CONFIG.ENDPOINTS.COMMITMENTS.COMMITMENTS, id);
  }

  async getCommitmentById(id: number): Promise<any> {
    return this.getById(API_CONFIG.ENDPOINTS.COMMITMENTS.COMMITMENTS, id);
  }

  // Méthodes spécifiques pour les ministères
  async getMinistries(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.MINISTRIES.MINISTRIES, params);
  }

  async createMinistry(data: any): Promise<any> {
    return this.create(API_CONFIG.ENDPOINTS.MINISTRIES.MINISTRIES, data);
  }

  async updateMinistry(id: number, data: any): Promise<any> {
    return this.update(API_CONFIG.ENDPOINTS.MINISTRIES.MINISTRIES, id, data);
  }

  async deleteMinistry(id: number): Promise<void> {
    return this.delete(API_CONFIG.ENDPOINTS.MINISTRIES.MINISTRIES, id);
  }

  async getMinistryById(id: number): Promise<any> {
    return this.getById(API_CONFIG.ENDPOINTS.MINISTRIES.MINISTRIES, id);
  }

  async getMinisters(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.MINISTRIES.MINISTERS, params);
  }

  async createMinister(data: any): Promise<any> {
    return this.create(API_CONFIG.ENDPOINTS.MINISTRIES.MINISTERS, data);
  }

  async updateMinister(id: number, data: any): Promise<any> {
    return this.update(API_CONFIG.ENDPOINTS.MINISTRIES.MINISTERS, id, data);
  }

  async deleteMinister(id: number): Promise<void> {
    return this.delete(API_CONFIG.ENDPOINTS.MINISTRIES.MINISTERS, id);
  }

  async getMinisterById(id: number): Promise<any> {
    return this.getById(API_CONFIG.ENDPOINTS.MINISTRIES.MINISTERS, id);
  }

  async getMinistryPositions(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.MINISTRIES.POSITIONS, params);
  }

  async getMinistryIndicators(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.MINISTRIES.INDICATORS, params);
  }

  async getMinistryBudgets(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.MINISTRIES.BUDGETS, params);
  }

  async getMinistryProjects(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.MINISTRIES.PROJECTS, params);
  }

  async getMinistryReports(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.MINISTRIES.REPORTS, params);
  }

  // Méthodes spécifiques pour les engagements
  async getCommitmentCategories(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.COMMITMENTS.CATEGORIES, params);
  }

  async getGovernmentCommitments(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.COMMITMENTS.COMMITMENTS, params);
  }

  async getCommitmentMilestones(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.COMMITMENTS.MILESTONES, params);
  }

  async getCommitmentIndicators(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.COMMITMENTS.INDICATORS, params);
  }

  async getCommitmentUpdates(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.COMMITMENTS.UPDATES, params);
  }

  async getCommitmentEvaluations(params?: Record<string, any>): Promise<ApiResponse<any>> {
    return this.get(API_CONFIG.ENDPOINTS.COMMITMENTS.EVALUATIONS, params);
  }

  // Méthodes pour les statistiques des engagements par province
  async getProvinceCommitmentsStats(provinceId: number): Promise<any> {
    return this.get(`/api/cartography/provinces/${provinceId}/commitments-stats/`);
  }

  async getAllProvincesCommitmentsStats(): Promise<any> {
    return this.get('/api/cartography/provinces/commitments-stats/');
  }
}

export const apiService = new ApiService();
export default apiService;

