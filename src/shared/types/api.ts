/**
 * API接口类型定义
 * 统一管理所有API相关的类型
 */

import { Notification } from './common';
import { User } from './user';

// 基础API响应接口
export interface ApiResponse<T = any> {
  data: T;
  message: string;
  success: boolean;
  code: number;
  timestamp?: string;
}

// 分页响应接口
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// API错误接口
export interface ApiError {
  message: string;
  code: number;
  details?: any;
  field?: string;
  timestamp?: string;
}

// 认证相关API类型
export namespace AuthAPI {
  export interface LoginRequest {
    email: string;
    password: string;
    rememberMe?: boolean;
  }

  export interface LoginResponse {
    user: User;
    tokens: {
      accessToken: string;
      refreshToken: string;
      expiresIn: number;
    };
  }

  export interface RefreshTokenRequest {
    refreshToken: string;
  }

  export interface RegisterRequest {
    email: string;
    password: string;
    name: string;
    phone?: string;
  }

  export interface ForgotPasswordRequest {
    email: string;
  }

  export interface ResetPasswordRequest {
    token: string;
    newPassword: string;
  }
}

// 用户相关API类型
export namespace UserAPI {
  export type GetProfileResponse = ApiResponse<User>;

  export interface UpdateProfileRequest {
    name?: string;
    phone?: string;
    avatar?: string;
    bio?: string;
  }

  export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
  }

  export type UploadAvatarResponse = ApiResponse<{
    url: string;
    thumbnailUrl?: string;
  }>;
}

// 文件上传相关
export namespace FileAPI {
  export interface UploadRequest {
    file: File | any; // React Native的文件对象
    type: 'image' | 'document' | 'video';
    folder?: string;
  }

  export type UploadResponse = ApiResponse<{
    url: string;
    originalName: string;
    size: number;
    mimeType: string;
    thumbnailUrl?: string;
  }>;

  export interface FileInfo {
    id: string;
    url: string;
    originalName: string;
    size: number;
    mimeType: string;
    uploadedAt: string;
    uploadedBy: string;
  }
}

// 通知相关API类型
export namespace NotificationAPI {
  export type GetNotificationsResponse = PaginatedResponse<Notification>;

  export interface MarkAsReadRequest {
    notificationIds: string[];
  }

  export interface PushTokenRequest {
    token: string;
    platform: 'ios' | 'android';
    deviceId: string;
  }
}

// 通用查询参数
export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchParams extends PaginationParams {
  keyword?: string;
  filters?: Record<string, any>;
}

// WebSocket相关类型
export namespace WebSocketAPI {
  export interface Message {
    id: string;
    type: string;
    payload: any;
    timestamp: string;
    from?: string;
  }

  export interface ConnectionEvent {
    type: 'connected' | 'disconnected' | 'error' | 'reconnecting';
    timestamp: string;
    details?: any;
  }
}

// HTTP请求方法类型
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

// 请求配置接口
export interface RequestConfig {
  timeout?: number;
  retryCount?: number;
  headers?: Record<string, string>;
  params?: Record<string, any>;
  skipAuth?: boolean;
  skipErrorHandling?: boolean;
}
