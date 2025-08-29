import { logger } from '@/src/shared/services/errorHandler';
import { useCallback, useEffect, useState } from 'react';

// 示例：首页数据获取 hook
export function useHomeData() {
  const [data, setData] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // 模拟 API 调用
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 模拟可能的随机错误
      if (Math.random() < 0.1) {
        throw new Error('模拟网络错误');
      }

      const mockData = ['今日访问量: 1,234', '新增用户: 56', '活跃用户: 789', '总收入: ¥12,345'];

      setData(mockData);
      logger.info('首页数据加载成功', { dataCount: mockData.length });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取首页数据失败';
      setError(errorMessage);
      logger.error('首页数据加载失败', err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refresh,
  };
}
