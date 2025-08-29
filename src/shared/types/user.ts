/**
 * 用户相关类型定义
 */

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  role: 'user' | 'admin' | 'moderator';
  status: 'active' | 'inactive' | 'suspended';
  emailVerified: boolean;
  phoneVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile extends User {
  preferences: UserPreferences;
  statistics: UserStatistics;
}

export interface UserPreferences {
  language: string;
  timezone: string;
  theme: 'light' | 'dark' | 'auto';
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  privacy: {
    profileVisibility: 'public' | 'private' | 'friends';
    showEmail: boolean;
    showPhone: boolean;
  };
}

export interface UserStatistics {
  loginCount: number;
  lastActiveAt: string;
  totalTimeSpent: number; // 秒
  featuresUsed: string[];
}

export interface CreateUserRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role?: 'user' | 'admin';
}

export interface UpdateUserRequest {
  name?: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  preferences?: Partial<UserPreferences>;
}

// 用户会话信息
export interface UserSession {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    tokenType: string;
  };
  permissions: string[];
  sessionId: string;
  loginTime: string;
}
