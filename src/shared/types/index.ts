/**
 * 类型定义统一导出
 */

// API相关类型
export * from './api';

// 用户相关类型
export * from './user';

// 通用业务类型
export * from './common';

// 导航参数类型 (根据实际路由结构定义)
export type RootStackParamList = {
  Home: undefined;
  Profile: undefined;
  Explore: undefined;
  // 其他路由...
};

export type TabParamList = {
  index: undefined;
  explore: undefined;
  profile: undefined;
};

// 主题相关类型
export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  error: string;
  success: string;
  warning: string;
  info: string;
}

export interface ThemeSpacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
}

// 工具类型
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredKeys<T, K extends keyof T> = T & Required<Pick<T, K>>;
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// 异步操作状态
export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface AsyncState<T> {
  status: AsyncStatus;
  data?: T;
  error?: string;
}

// 兼容旧类型（渐进式迁移）
export type ColorScheme = 'light' | 'dark';
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';
