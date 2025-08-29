import appConfig from '@/config';
import { DefaultOptions, QueryClient } from '@tanstack/react-query';

// React Query 默认配置
const defaultOptions: DefaultOptions = {
  queries: {
    // 缓存时间（数据在内存中保留的时间）
    gcTime: 1000 * 60 * 60 * 24, // 24小时
    // 数据过期时间（数据被认为是新鲜的时间）
    staleTime: 1000 * 60 * 5, // 5分钟
    // 重试配置
    retry: (failureCount, error: any) => {
      // API错误不重试
      if (error?.status >= 400 && error?.status < 500) {
        return false;
      }
      // 网络错误重试，最多3次
      return failureCount < 3;
    },
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    // 窗口重新获得焦点时重新获取数据
    refetchOnWindowFocus: appConfig.app.isProduction,
    // 网络重连时重新获取数据
    refetchOnReconnect: true,
    // 组件挂载时不自动重新获取数据（除非数据过期）
    refetchOnMount: false,
  },
  mutations: {
    // 突变重试配置
    retry: (failureCount, error: any) => {
      // 客户端错误不重试
      if (error?.status >= 400 && error?.status < 500) {
        return false;
      }
      // 服务器错误重试，最多2次
      return failureCount < 2;
    },
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 10000),
  },
};

// 创建QueryClient实例
export const queryClient = new QueryClient({
  defaultOptions,
});

// Query Keys 工厂
export const queryKeys = {
  // 用户相关
  users: {
    all: ['users'] as const,
    profile: (id: string) => [...queryKeys.users.all, 'profile', id] as const,
    settings: (id: string) => [...queryKeys.users.all, 'settings', id] as const,
  },
  // 新闻相关
  news: {
    all: ['news'] as const,
    list: (params: any) => [...queryKeys.news.all, 'list', params] as const,
    detail: (id: string) => [...queryKeys.news.all, 'detail', id] as const,
    categories: () => [...queryKeys.news.all, 'categories'] as const,
  },
  // 聊天相关
  chat: {
    all: ['chat'] as const,
    rooms: () => [...queryKeys.chat.all, 'rooms'] as const,
    messages: (roomId: string) => [...queryKeys.chat.all, 'messages', roomId] as const,
    participants: (roomId: string) => [...queryKeys.chat.all, 'participants', roomId] as const,
  },
  // 表单相关
  forms: {
    all: ['forms'] as const,
    templates: () => [...queryKeys.forms.all, 'templates'] as const,
    submissions: (formId: string) => [...queryKeys.forms.all, 'submissions', formId] as const,
  },
} as const;

// 导出查询键类型
export type QueryKeys = typeof queryKeys;
