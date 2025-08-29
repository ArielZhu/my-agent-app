import appConfig from '@/config';
import { Platform } from 'react-native';

// 日志级别
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

// 日志条目接口
interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: any;
  stack?: string;
}

// 存储接口定义
interface Storage {
  setItem(key: string, value: string): void;
  getItem(key: string): string | null;
  removeItem(key: string): void;
}

// Web平台使用localStorage，原生平台使用MMKV
let logStorage: Storage;

if (Platform.OS === 'web') {
  // Web平台存储
  logStorage = {
    setItem: (key: string, value: string) => {
      try {
        localStorage.setItem(key, value);
      } catch (error) {
        console.warn('localStorage not available:', error);
      }
    },
    getItem: (key: string) => {
      try {
        return localStorage.getItem(key);
      } catch (error) {
        console.warn('localStorage not available:', error);
        return null;
      }
    },
    removeItem: (key: string) => {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.warn('localStorage not available:', error);
      }
    },
  };
} else {
  // 原生平台使用MMKV (动态导入)
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { MMKV } = require('react-native-mmkv');
    const mmkvInstance = new MMKV({
      id: 'app-logs',
    });

    logStorage = {
      setItem: (key: string, value: string) => mmkvInstance.set(key, value),
      getItem: (key: string) => mmkvInstance.getString(key) || null,
      removeItem: (key: string) => mmkvInstance.delete(key),
    };
  } catch (error) {
    console.warn('MMKV not available, falling back to memory storage:', error);
    // 降级到内存存储
    const memoryStorage: Record<string, string> = {};
    logStorage = {
      setItem: (key: string, value: string) => {
        memoryStorage[key] = value;
      },
      getItem: (key: string) => memoryStorage[key] || null,
      removeItem: (key: string) => {
        delete memoryStorage[key];
      },
    };
  }
}

class LoggerService {
  private maxLogEntries = 1000; // 最多保存1000条日志
  private logKey = 'stored_logs';

  private shouldLog(level: LogLevel): boolean {
    const configLevel = this.getLogLevelFromConfig();
    return level >= configLevel;
  }

  private getLogLevelFromConfig(): LogLevel {
    switch (appConfig.debug.logLevel) {
      case 'debug':
        return LogLevel.DEBUG;
      case 'info':
        return LogLevel.INFO;
      case 'warn':
        return LogLevel.WARN;
      case 'error':
        return LogLevel.ERROR;
      default:
        return LogLevel.INFO;
    }
  }

  private createLogEntry(level: LogLevel, message: string, data?: any): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      stack: level === LogLevel.ERROR ? new Error().stack : undefined,
    };
  }

  private persistLog(entry: LogEntry): void {
    try {
      const existingLogs = this.getStoredLogs();
      const updatedLogs = [entry, ...existingLogs.slice(0, this.maxLogEntries - 1)];
      logStorage.setItem(this.logKey, JSON.stringify(updatedLogs));
    } catch (error) {
      // 如果持久化失败，至少在控制台输出
      console.error('Failed to persist log:', error);
    }
  }

  private logToConsole(entry: LogEntry): void {
    if (!appConfig.debug.enableLogger) return;

    const formattedMessage = `[${entry.timestamp}] ${entry.message}`;
    const logData = entry.data ? [formattedMessage, entry.data] : [formattedMessage];

    switch (entry.level) {
      case LogLevel.DEBUG:
        console.log(...logData);
        break;
      case LogLevel.INFO:
        console.info(...logData);
        break;
      case LogLevel.WARN:
        console.warn(...logData);
        break;
      case LogLevel.ERROR:
        console.error(...logData);
        if (entry.stack) {
          console.error('Stack trace:', entry.stack);
        }
        break;
    }
  }

  private log(level: LogLevel, message: string, data?: any): void {
    if (!this.shouldLog(level)) return;

    const entry = this.createLogEntry(level, message, data);

    // 控制台输出
    this.logToConsole(entry);

    // 持久化存储
    this.persistLog(entry);
  }

  // 公共方法
  debug(message: string, data?: any): void {
    this.log(LogLevel.DEBUG, message, data);
  }

  info(message: string, data?: any): void {
    this.log(LogLevel.INFO, message, data);
  }

  warn(message: string, data?: any): void {
    this.log(LogLevel.WARN, message, data);
  }

  error(message: string, data?: any): void {
    this.log(LogLevel.ERROR, message, data);
  }

  // 获取存储的日志
  getStoredLogs(): LogEntry[] {
    try {
      const logsString = logStorage.getItem(this.logKey);
      return logsString ? JSON.parse(logsString) : [];
    } catch (error) {
      console.error('Failed to retrieve stored logs:', error);
      return [];
    }
  }

  // 清除存储的日志
  clearLogs(): void {
    try {
      logStorage.removeItem(this.logKey);
    } catch (error) {
      console.error('Failed to clear logs:', error);
    }
  }

  // 导出日志（用于调试或报告）
  exportLogs(): string {
    const logs = this.getStoredLogs();
    return JSON.stringify(logs, null, 2);
  }

  // 获取日志统计
  getLogStats(): { total: number; byLevel: Record<string, number> } {
    const logs = this.getStoredLogs();
    const byLevel = {
      debug: 0,
      info: 0,
      warn: 0,
      error: 0,
    };

    logs.forEach(log => {
      switch (log.level) {
        case LogLevel.DEBUG:
          byLevel.debug++;
          break;
        case LogLevel.INFO:
          byLevel.info++;
          break;
        case LogLevel.WARN:
          byLevel.warn++;
          break;
        case LogLevel.ERROR:
          byLevel.error++;
          break;
      }
    });

    return {
      total: logs.length,
      byLevel,
    };
  }
}

// 导出单例实例
export const Logger = new LoggerService();

// 全局错误处理器
export const setupGlobalErrorHandler = (): void => {
  // 处理未捕获的Promise拒绝
  const originalHandler = (global as any).onunhandledrejection;
  (global as any).onunhandledrejection = (event: any) => {
    Logger.error('Unhandled Promise Rejection:', {
      reason: event.reason,
      promise: event.promise,
    });

    if (originalHandler) {
      originalHandler.call(global, event);
    }
  };

  // 处理未捕获的异常（React Native特有）
  if ((global as any).ErrorUtils) {
    const originalGlobalHandler = (global as any).ErrorUtils.getGlobalHandler();
    (global as any).ErrorUtils.setGlobalHandler((error: Error, isFatal: boolean) => {
      Logger.error('Global Error:', {
        message: error.message,
        stack: error.stack,
        isFatal,
      });

      if (originalGlobalHandler) {
        originalGlobalHandler(error, isFatal);
      }
    });
  }
};
