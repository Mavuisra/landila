import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginRequest, RegisterRequest } from '../types';
import apiService from '../services/api';
import { APP_CONFIG } from '../config/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem(APP_CONFIG.STORAGE.TOKEN_KEY);
      const storedUser = localStorage.getItem(APP_CONFIG.STORAGE.USER_KEY);
      
      if (token && storedUser) {
        try {
          // Vérifier si le token est encore valide en faisant un appel API
          const userData = await apiService.getProfile();
          setUser(userData);
        } catch (error) {
          console.error('Erreur lors de la récupération du profil:', error);
          // Nettoyer le localStorage en cas d'erreur
          localStorage.removeItem(APP_CONFIG.STORAGE.TOKEN_KEY);
          localStorage.removeItem(APP_CONFIG.STORAGE.REFRESH_TOKEN_KEY);
          localStorage.removeItem(APP_CONFIG.STORAGE.USER_KEY);
          setUser(null);
        }
      } else if (storedUser) {
        // Utiliser les données stockées si le token n'est pas disponible
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        } catch (error) {
          console.error('Erreur lors du parsing des données utilisateur:', error);
          localStorage.removeItem(APP_CONFIG.STORAGE.USER_KEY);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: LoginRequest) => {
    try {
      const { user: userData } = await apiService.login(credentials);
      setUser(userData);
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData: RegisterRequest) => {
    try {
      const { user: newUser } = await apiService.register(userData);
      setUser(newUser);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    apiService.logout();
    setUser(null);
  };

  const updateUser = async (userData: Partial<User>) => {
    try {
      const updatedUser = await apiService.updateProfile(userData);
      setUser(updatedUser);
    } catch (error) {
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

