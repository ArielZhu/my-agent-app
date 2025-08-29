import appConfig from '@/config';
import NetInfo from '@react-native-community/netinfo';
import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';
import { Logger } from './Logger';
import { StorageManager, storage } from './storageManager';

const storageManager = new StorageManager(storage);

export interface ApiResponse<T = any> {
  data: T;
  message: string;
  success: boolean;
  code: number;
}

export interface ApiError {
  message: string;
  code: number;
  details?: any;
}

class ApiClientService {
  private client: AxiosInstance;
  private isOnline = true;

  constructor() {
    this.client = axios.create({
      baseURL: appConfig.api.baseUrl,
      timeout: appConfig.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    this.setupInterceptors();
    this.setupNetworkListener();
  }

  private setupNetworkListener(): void {
    NetInfo.addEventListener(state => {
      this.isOnline = state.isConnected ?? false;
      Logger.info('Network status changed:', { isConnected: this.isOnline });
    });
  }

  private setupInterceptors(): void {
    // 请求拦截器
    this.client.interceptors.request.use(
      async config => {
        // 添加认证token
        const token = storageManager.getString('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // 添加设备信息
        config.headers['X-App-Version'] = appConfig.app.version;
        config.headers['X-App-Environment'] = appConfig.app.environment;

        if (appConfig.debug.enableNetworkLogs) {
          Logger.debug('API Request:', {
            url: config.url,
            method: config.method?.toUpperCase(),
          });
        }

        return config;
      },
      error => Promise.reject(error)
    );

    // 响应拦截器
    this.client.interceptors.response.use(
      response => {
        if (appConfig.debug.enableNetworkLogs) {
          Logger.debug('API Response:', {
            url: response.config.url,
            status: response.status,
          });
        }
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        Logger.error('API Error:', {
          url: error.config?.url,
          status: error.response?.status,
          message: error.message,
        });

        // 处理401认证错误 - 自动刷新token
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = storageManager.getString('refresh_token');
            if (refreshToken) {
              const response = await this.client.post('/auth/refresh', { refreshToken });
              const { accessToken } = response.data;
              storageManager.set('auth_token', accessToken);

              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              }
              return this.client(originalRequest);
            }
          } catch {
            await this.clearAuthTokens();
          }
        }

        // 处理网络错误
        if (!this.isOnline) {
          throw this.normalizeError(error);
        }

        return Promise.reject(this.normalizeError(error));
      }
    );
  }

  private normalizeError(error: AxiosError): ApiError {
    if (error.response) {
      const data = error.response.data as any;
      return {
        message: data?.message || 'Server error occurred',
        code: error.response.status,
        details: data,
      };
    } else if (error.request) {
      return {
        message: 'Network error - please check your connection',
        code: 0,
        details: error.message,
      };
    } else {
      return {
        message: error.message || 'An unexpected error occurred',
        code: -1,
        details: error,
      };
    }
  }

  private async clearAuthTokens(): Promise<void> {
    storageManager.remove('auth_token');
    storageManager.remove('refresh_token');
    storageManager.remove('user_profile');
  }

  // 重试机制
  private async retryRequest<T>(
    requestFn: () => Promise<T>,
    retryCount: number = appConfig.api.retryCount
  ): Promise<T> {
    try {
      return await requestFn();
    } catch (error) {
      if (retryCount > 0 && this.shouldRetry(error as AxiosError)) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return this.retryRequest(requestFn, retryCount - 1);
      }
      throw error;
    }
  }

  private shouldRetry(error: AxiosError): boolean {
    return !error.response || error.response.status >= 500;
  }

  // 公共API方法
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.retryRequest(async () => {
      const response = await this.client.get<ApiResponse<T>>(url, config);
      return response.data;
    });
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(url, config);
    return response.data;
  }

  // 文件上传
  async uploadFile<T>(
    url: string,
    file: any,
    progressCallback?: (progress: number) => void
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      type: file.type,
      name: file.name || 'file',
    } as any);

    const response = await this.client.post<ApiResponse<T>>(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: progressEvent => {
        if (progressCallback && progressEvent.total) {
          const progress = (progressEvent.loaded / progressEvent.total) * 100;
          progressCallback(progress);
        }
      },
    });

    return response.data;
  }

  // 工具方法
  isNetworkAvailable(): boolean {
    return this.isOnline;
  }

  setBaseURL(baseURL: string): void {
    this.client.defaults.baseURL = baseURL;
  }
}

export const apiClient = new ApiClientService();
