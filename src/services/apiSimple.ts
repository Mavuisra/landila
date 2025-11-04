import axios, { AxiosInstance } from 'axios';
import { API_CONFIG } from '../config/api';

class ApiServiceSimple {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });
  }

  // Méthodes publiques sans authentification
  async getProvinces() {
    try {
      const response = await this.api.get('/cartography/provinces/');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des provinces:', error);
      throw error;
    }
  }

  async getGovernmentActions(params: any = {}) {
    try {
      const response = await this.api.get('/commitments/commitments/', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des actions:', error);
      throw error;
    }
  }

  async getGovernmentCommitments(params: any = {}) {
    try {
      const response = await this.api.get('/commitments/commitments/', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des engagements:', error);
      throw error;
    }
  }

  async getMinistries(params: any = {}) {
    try {
      const response = await this.api.get('/ministries/ministries/', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des ministères:', error);
      throw error;
    }
  }

  async getTerritories(params: any = {}) {
    try {
      const response = await this.api.get('/cartography/territories/', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des territoires:', error);
      throw error;
    }
  }

  async getExecutivePositions() {
    try {
      const response = await this.api.get('/ministries/executive-positions/');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des postes exécutifs:', error);
      throw error;
    }
  }
}

export default new ApiServiceSimple();
