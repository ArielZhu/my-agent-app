/**
 * 通用业务类型定义
 */

// 通知类型
export interface Notification {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'system';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'unread' | 'read' | 'archived';
  userId: string;
  metadata?: Record<string, any>;
  actionUrl?: string;
  imageUrl?: string;
  createdAt: string;
  readAt?: string;
  expiresAt?: string;
}

// 应用设置
export interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  autoSave: boolean;
  enableNotifications: boolean;
  enableAnalytics: boolean;
  offlineMode: boolean;
}

// 错误类型
export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
  userId?: string;
  stack?: string;
}

// 分页信息
export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// 加载状态
export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
  lastUpdated?: string;
}

// 搜索过滤器
export interface SearchFilter {
  keyword?: string;
  category?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  status?: string[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 文件信息
export interface FileInfo {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  uploadedAt: string;
  uploadedBy: string;
  thumbnailUrl?: string;
}

// 地理位置
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  country?: string;
  timestamp?: string;
}

// 设备信息
export interface DeviceInfo {
  id: string;
  platform: 'ios' | 'android' | 'web';
  model: string;
  osVersion: string;
  appVersion: string;
  pushToken?: string;
  lastActiveAt: string;
}

// 分析事件
export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  userId?: string;
  sessionId?: string;
  timestamp: string;
}
