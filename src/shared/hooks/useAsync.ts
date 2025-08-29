import { useCallback, useState } from 'react';
import { logger } from '../services/errorHandler';

interface UseAsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  execute: (...args: any[]) => Promise<T | null>;
  reset: () => void;
}

// 通用异步操作 Hook
export function useAsync<T = any>(
  asyncFunction: (...args: any[]) => Promise<T>,
  immediate = true
): UseAsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (...args: any[]): Promise<T | null> => {
      try {
        setLoading(true);
        setError(null);

        const result = await asyncFunction(...args);
        setData(result);

        logger.info('Async operation completed successfully');
        return result;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMessage);
        logger.error('Async operation failed', err as Error);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [asyncFunction]
  );

  const reset = useCallback(() => {
    setData(null);
    setLoading(false);
    setError(null);
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    reset,
  };
}

// 用于数据列表的 Hook
export function useDataList<T>(fetchFunction: () => Promise<T[]>, immediate = true) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError(null);

        const result = await fetchFunction();
        setData(result);

        logger.info('Data list fetched successfully', { count: result.length });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data';
        setError(errorMessage);
        logger.error('Data list fetch failed', err as Error);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [fetchFunction]
  );

  const refresh = useCallback(() => {
    fetchData(true);
  }, [fetchData]);

  const addItem = useCallback((item: T) => {
    setData(prev => [...prev, item]);
  }, []);

  const removeItem = useCallback((predicate: (item: T) => boolean) => {
    setData(prev => prev.filter(item => !predicate(item)));
  }, []);

  const updateItem = useCallback((predicate: (item: T) => boolean, updater: (item: T) => T) => {
    setData(prev => prev.map(item => (predicate(item) ? updater(item) : item)));
  }, []);

  return {
    data,
    loading,
    error,
    refreshing,
    fetchData,
    refresh,
    addItem,
    removeItem,
    updateItem,
  };
}

// 用于分页数据的 Hook
export function usePagination<T>(
  fetchFunction: (page: number, limit: number) => Promise<{ data: T[]; total: number }>,
  limit = 20
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchData = useCallback(
    async (pageNumber = 1, reset = false) => {
      try {
        if (pageNumber === 1) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }
        setError(null);

        const result = await fetchFunction(pageNumber, limit);

        if (reset || pageNumber === 1) {
          setData(result.data);
        } else {
          setData(prev => [...prev, ...result.data]);
        }

        setTotal(result.total);
        setHasMore(result.data.length === limit && data.length + result.data.length < result.total);
        setPage(pageNumber);

        logger.info('Paginated data fetched', {
          page: pageNumber,
          count: result.data.length,
          total: result.total,
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data';
        setError(errorMessage);
        logger.error('Paginated data fetch failed', err as Error);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [fetchFunction, limit, data.length]
  );

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      fetchData(page + 1);
    }
  }, [fetchData, page, loadingMore, hasMore]);

  const refresh = useCallback(() => {
    fetchData(1, true);
  }, [fetchData]);

  return {
    data,
    loading,
    loadingMore,
    error,
    hasMore,
    total,
    page,
    fetchData,
    loadMore,
    refresh,
  };
}
