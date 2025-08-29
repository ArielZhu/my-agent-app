import { Alert } from 'react-native';
import Toast from 'react-native-toast-message';
import { mainStorage } from './storageManager';

// 日志级别
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

// 日志条目接口
interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: number;
  data?: any;
  stack?: string;
}

// 日志管理器
export class Logger {
  private static instance: Logger;
  private logs: LogEntry[] = [];
  private maxLogs = 1000; // 最大日志条数
  private isEnabled = __DEV__; // 开发环境默认启用

  private constructor() {
    this.loadLogs();
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  // 加载已保存的日志
  private loadLogs(): void {
    try {
      const savedLogs = mainStorage.get<LogEntry[]>('app_logs', []);
      this.logs = savedLogs || [];
    } catch (error) {
      console.error('Failed to load logs:', error);
    }
  }

  // 保存日志到存储
  private saveLogs(): void {
    try {
      // 只保存最近的日志
      const logsToSave = this.logs.slice(-this.maxLogs);
      mainStorage.set('app_logs', logsToSave);
    } catch (error) {
      console.error('Failed to save logs:', error);
    }
  }

  // 添加日志
  private addLog(level: LogLevel, message: string, data?: any, error?: Error): void {
    if (!this.isEnabled && level < LogLevel.ERROR) {
      return;
    }

    const logEntry: LogEntry = {
      level,
      message,
      timestamp: Date.now(),
      data,
      stack: error?.stack,
    };

    this.logs.push(logEntry);

    // 控制台输出
    const timestamp = new Date(logEntry.timestamp).toISOString();

    switch (level) {
      case LogLevel.DEBUG:
        console.log(`[${timestamp}] DEBUG: ${message}`, data);
        break;
      case LogLevel.INFO:
        console.info(`[${timestamp}] INFO: ${message}`, data);
        break;
      case LogLevel.WARN:
        console.warn(`[${timestamp}] WARN: ${message}`, data);
        break;
      case LogLevel.ERROR:
        console.error(`[${timestamp}] ERROR: ${message}`, data, error);
        break;
    }

    // 定期保存日志
    if (this.logs.length % 10 === 0) {
      this.saveLogs();
    }
  }

  // 公共日志方法
  debug(message: string, data?: any): void {
    this.addLog(LogLevel.DEBUG, message, data);
  }

  info(message: string, data?: any): void {
    this.addLog(LogLevel.INFO, message, data);
  }

  warn(message: string, data?: any): void {
    this.addLog(LogLevel.WARN, message, data);
  }

  error(message: string, error?: Error, data?: any): void {
    this.addLog(LogLevel.ERROR, message, data, error);
  }

  // 获取日志
  getLogs(level?: LogLevel): LogEntry[] {
    if (level !== undefined) {
      return this.logs.filter(log => log.level >= level);
    }
    return [...this.logs];
  }

  // 清除日志
  clearLogs(): void {
    this.logs = [];
    this.saveLogs();
  }

  // 设置启用状态
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  // 导出日志（用于调试）
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

// 创建全局日志实例
export const logger = Logger.getInstance();

// 错误处理器
export class ErrorHandler {
  static handleError(error: Error, context?: string): void {
    const message = context ? `${context}: ${error.message}` : error.message;

    // 记录错误日志
    logger.error(message, error, { context });

    // 在开发环境显示详细错误
    if (__DEV__) {
      console.error('Unhandled Error:', error);
    }
  }

  static handleApiError(error: any, showToast = true): void {
    let message = '网络请求失败，请稍后重试';

    if (error?.response?.data?.message) {
      message = error.response.data.message;
    } else if (error?.message) {
      message = error.message;
    }

    logger.error('API Error', error, {
      url: error?.config?.url,
      method: error?.config?.method,
      status: error?.response?.status,
    });

    if (showToast) {
      Toast.show({
        type: 'error',
        text1: '请求失败',
        text2: message,
        visibilityTime: 3000,
      });
    }
  }

  static showSuccess(message: string): void {
    Toast.show({
      type: 'success',
      text1: '成功',
      text2: message,
      visibilityTime: 2000,
    });
  }

  static showWarning(message: string): void {
    Toast.show({
      type: 'info',
      text1: '提示',
      text2: message,
      visibilityTime: 2500,
    });
  }

  static showConfirm(
    title: string,
    message: string,
    onConfirm: () => void,
    onCancel?: () => void
  ): void {
    Alert.alert(title, message, [
      {
        text: '取消',
        style: 'cancel',
        onPress: onCancel,
      },
      {
        text: '确定',
        onPress: onConfirm,
      },
    ]);
  }
}

// 全局错误处理
export function setupGlobalErrorHandler(): void {
  // Note: Global error handling would be implemented here
  // This is a placeholder for now due to import restrictions
  console.info('Global error handler setup - placeholder implementation');
}

// React 错误边界使用的错误处理
export function handleComponentError(error: Error, errorInfo: any): void {
  logger.error('Component Error', error, errorInfo);

  if (__DEV__) {
    console.error('Component Error:', error, errorInfo);
  }
}
