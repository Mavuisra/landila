import { useState, useEffect, useCallback } from 'react';
import { ApiResponse, ApiError } from '../types';
import apiService from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  refetch: () => Promise<void>;
}

interface UseApiOptions {
  immediate?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: ApiError) => void;
}

/**
 * Hook personnalisé pour gérer les appels API
 */
export function useApi<T>(
  apiCall: () => Promise<T>,
  options: UseApiOptions = {}
): UseApiState<T> {
  const { immediate = true, onSuccess, onError } = options;
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState<ApiError | null>(null);

  const execute = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiCall();
      setData(result);
      onSuccess?.(result);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError);
      onError?.(apiError);
    } finally {
      setLoading(false);
    }
  }, [apiCall, onSuccess, onError]);

  useEffect(() => {
    if (immediate && !authLoading) {
      execute();
    }
  }, [immediate, authLoading, execute]);

  return {
    data,
    loading,
    error,
    refetch: execute,
  };
}

/**
 * Hook pour gérer les listes paginées
 */
export function usePaginatedApi<T>(
  apiCall: (params?: Record<string, any>) => Promise<ApiResponse<T>>,
  initialParams: Record<string, any> = {}
) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [data, setData] = useState<ApiResponse<T> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [params, setParams] = useState(initialParams);

  const fetchData = useCallback(async (newParams?: Record<string, any>) => {
    try {
      setLoading(true);
      setError(null);
      const queryParams = { ...params, ...newParams };
      const result = await apiCall(queryParams);
      setData(result);
      setParams(queryParams);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError);
    } finally {
      setLoading(false);
    }
  }, [apiCall, params]);

  const refetch = useCallback(() => {
    return fetchData();
  }, [fetchData]);

  const updateParams = useCallback((newParams: Record<string, any>) => {
    setParams(prev => ({ ...prev, ...newParams }));
    fetchData(newParams);
  }, [fetchData]);

  const nextPage = useCallback(() => {
    if (data?.next) {
      const url = new URL(data.next);
      const page = url.searchParams.get('page');
      if (page) {
        updateParams({ page: parseInt(page) });
      }
    }
  }, [data, updateParams]);

  const previousPage = useCallback(() => {
    if (data?.previous) {
      const url = new URL(data.previous);
      const page = url.searchParams.get('page');
      if (page) {
        updateParams({ page: parseInt(page) });
      }
    }
  }, [data, updateParams]);

  useEffect(() => {
    if (!authLoading) {
      fetchData();
    }
  }, [authLoading, fetchData]);

  return {
    data,
    loading,
    error,
    refetch,
    updateParams,
    nextPage,
    previousPage,
    hasNext: !!data?.next,
    hasPrevious: !!data?.previous,
    currentPage: data ? Math.floor((data.count || 0) / 20) + 1 : 1,
    totalPages: data ? Math.ceil((data.count || 0) / 20) : 0,
  };
}

/**
 * Hook pour gérer les mutations (POST, PUT, DELETE)
 */
export function useMutation<T, P = any>(
  mutationFn: (params: P) => Promise<T>,
  options: {
    onSuccess?: (data: T) => void;
    onError?: (error: ApiError) => void;
  } = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const mutate = useCallback(async (params: P) => {
    try {
      setLoading(true);
      setError(null);
      const result = await mutationFn(params);
      setData(result);
      options.onSuccess?.(result);
      return result;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError);
      options.onError?.(apiError);
      throw apiError;
    } finally {
      setLoading(false);
    }
  }, [mutationFn, options]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    error,
    mutate,
    reset,
  };
}

export default useApi;
