/**
 * 应用配置管理中心
 *
 * 此文件负责管理应用的所有配置，包括：
 * - 环境变量的读取和解析
 * - 不同环境的配置区分
 * - 类型安全的配置访问
 * - 配置项的统一管理
 */

import Constants from 'expo-constants';
import { Platform } from 'react-native';

// 环境类型定义
export type Environment = 'development' | 'staging' | 'production';

// 应用配置接口定义
export interface AppConfig {
  // 应用基础信息
  app: {
    name: string; // 应用名称
    version: string; // 应用版本
    environment: Environment; // 当前环境
    isDev: boolean; // 是否为开发环境
    isProduction: boolean; // 是否为生产环境
  };

  // API 服务配置
  api: {
    baseUrl: string; // API 基础地址
    timeout: number; // 请求超时时间 (毫秒)
    retryCount: number; // 重试次数
  };

  // WebSocket 配置
  websocket: {
    url: string; // WebSocket 服务地址
    reconnectInterval: number; // 重连间隔 (毫秒)
    maxReconnectAttempts: number; // 最大重连次数
  };

  // 第三方服务配置
  services: {
    googleMaps: {
      apiKey: string; // Google Maps API 密钥
    };
    firebase: {
      apiKey: string; // Firebase API 密钥
      projectId: string; // Firebase 项目 ID
    };
    sentry: {
      dsn: string; // Sentry 错误监控 DSN
    };
  };

  // 存储配置
  storage: {
    encryptionKey: string; // 数据加密密钥
  };

  // 功能开关
  features: {
    enableAnalytics: boolean; // 启用数据分析
    enablePushNotifications: boolean; // 启用推送通知
    enableOfflineMode: boolean; // 启用离线模式
  };

  // 调试配置
  debug: {
    enableLogger: boolean; // 启用日志输出
    enableNetworkLogs: boolean; // 启用网络请求日志
    logLevel: 'debug' | 'info' | 'warn' | 'error'; // 日志级别
  };
}

/**
 * 获取环境变量值
 * @param key 环境变量名
 * @param defaultValue 默认值
 * @returns 环境变量值或默认值
 */
export function getEnvVar(key: string, defaultValue: string = ''): string {
  if (Platform.OS === 'web') {
    return process.env[key] || defaultValue;
  }
  return Constants.expoConfig?.extra?.[key] || defaultValue;
}

/**
 * 获取数字类型的环境变量
 * @param key 环境变量名
 * @param defaultValue 默认值
 * @returns 解析后的数字或默认值
 */
export function getEnvNumber(key: string, defaultValue: number): number {
  const value = getEnvVar(key);
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * 获取布尔类型的环境变量
 * @param key 环境变量名
 * @param defaultValue 默认值
 * @returns 解析后的布尔值或默认值
 */
export function getEnvBoolean(key: string, defaultValue: boolean): boolean {
  const value = getEnvVar(key).toLowerCase();
  return value === 'true' || value === '1' || defaultValue;
}

/**
 * 获取当前运行环境
 * @returns 当前环境类型
 */
export function getCurrentEnvironment(): Environment {
  const env = getEnvVar('NODE_ENV', 'development');
  const appVariant = getEnvVar('APP_VARIANT', 'development');

  if (env === 'production' || appVariant === 'production') {
    return 'production';
  }
  if (env === 'staging' || appVariant === 'staging') {
    return 'staging';
  }
  return 'development';
}

/**
 * 创建应用配置对象
 * 根据当前环境读取相应的配置项
 * @returns 完整的应用配置
 */
function createConfig(): AppConfig {
  const environment = getCurrentEnvironment();
  const isDev = environment === 'development';
  const isProduction = environment === 'production';

  return {
    app: {
      name: Constants.expoConfig?.name || 'My Agent App',
      version: Constants.expoConfig?.version || '1.0.0',
      environment,
      isDev,
      isProduction,
    },
    api: {
      baseUrl: getEnvVar(
        'API_BASE_URL',
        isDev ? 'http://localhost:3000' : 'https://api.example.com'
      ),
      timeout: getEnvNumber('API_TIMEOUT', isDev ? 10000 : 15000),
      retryCount: getEnvNumber('API_RETRY_COUNT', 3),
    },
    websocket: {
      url: getEnvVar('WEBSOCKET_URL', isDev ? 'ws://localhost:3001' : 'wss://ws.example.com'),
      reconnectInterval: parseInt(getEnvVar('WEBSOCKET_RECONNECT_INTERVAL', '5000'), 10),
      maxReconnectAttempts: parseInt(getEnvVar('WEBSOCKET_MAX_RECONNECT_ATTEMPTS', '5'), 10),
    },
    services: {
      googleMaps: {
        apiKey: getEnvVar('GOOGLE_MAPS_API_KEY'),
      },
      firebase: {
        apiKey: getEnvVar('FIREBASE_API_KEY'),
        projectId: getEnvVar('FIREBASE_PROJECT_ID'),
      },
      sentry: {
        dsn: getEnvVar('SENTRY_DSN'),
      },
    },
    storage: {
      encryptionKey: getEnvVar('STORAGE_ENCRYPTION_KEY', 'default_key_32_chars_long_demo'),
    },
    features: {
      enableAnalytics: getEnvBoolean('ENABLE_ANALYTICS', !isDev),
      enablePushNotifications: getEnvBoolean('ENABLE_PUSH_NOTIFICATIONS', true),
      enableOfflineMode: getEnvBoolean('ENABLE_OFFLINE_MODE', true),
    },
    debug: {
      enableLogger: getEnvBoolean('ENABLE_LOGGER', isDev),
      enableNetworkLogs: getEnvBoolean('ENABLE_NETWORK_LOGS', isDev),
      logLevel: getEnvVar('LOG_LEVEL', isDev ? 'debug' : 'warn') as AppConfig['debug']['logLevel'],
    },
  };
}

// 导出配置实例 - 在应用启动时创建，全局使用
export const config = createConfig();

// 默认导出，方便其他模块导入使用
export default config;

/**
 * 初始化应用配置
 * 在应用启动时调用，验证配置并输出必要的调试信息
 */
export function initializeConfig(): void {
  // 开发环境下输出配置信息，便于调试
  if (config.app.isDev && config.debug.enableLogger) {
    console.log('📱 应用配置加载完成:', {
      environment: config.app.environment, // 当前环境
      apiBaseUrl: config.api.baseUrl, // API 地址
      version: config.app.version, // 应用版本
      websocketUrl: config.websocket.url, // WebSocket 地址
      analyticsEnabled: config.features.enableAnalytics, // 数据分析状态
    });
  }
}
