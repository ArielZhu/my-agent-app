import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// 存储接口定义
interface StorageInterface {
  set(key: string, value: any): void;
  get<T = any>(key: string, defaultValue?: T): T | undefined;
  getString(key: string): string | undefined;
  getNumber(key: string): number | undefined;
  getBoolean(key: string): boolean | undefined;
  delete(key: string): void;
  getAllKeys(): string[];
  clearAll(): void;
}

// Web平台存储实现
class WebStorage implements StorageInterface {
  set(key: string, value: any): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        if (typeof value === 'string') {
          localStorage.setItem(key, value);
        } else if (typeof value === 'number') {
          localStorage.setItem(key, `num:${value}`);
        } else if (typeof value === 'boolean') {
          localStorage.setItem(key, `bool:${value}`);
        } else {
          localStorage.setItem(key, `json:${JSON.stringify(value)}`);
        }
      }
    } catch (error) {
      console.warn('localStorage set failed:', error);
    }
  }

  get<T = any>(key: string, defaultValue?: T): T | undefined {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const value = localStorage.getItem(key);
        if (value === null) return defaultValue;

        if (value.startsWith('num:')) {
          return Number(value.slice(4)) as T;
        } else if (value.startsWith('bool:')) {
          return (value.slice(5) === 'true') as T;
        } else if (value.startsWith('json:')) {
          return JSON.parse(value.slice(5)) as T;
        } else {
          return value as T;
        }
      }
      return defaultValue;
    } catch (error) {
      console.warn('localStorage get failed:', error);
      return defaultValue;
    }
  }

  getString(key: string): string | undefined {
    return this.get<string>(key);
  }

  getNumber(key: string): number | undefined {
    return this.get<number>(key);
  }

  getBoolean(key: string): boolean | undefined {
    return this.get<boolean>(key);
  }

  delete(key: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem(key);
      }
    } catch (error) {
      console.warn('localStorage delete failed:', error);
    }
  }

  getAllKeys(): string[] {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return Object.keys(localStorage);
      }
      return [];
    } catch (error) {
      console.warn('localStorage getAllKeys failed:', error);
      return [];
    }
  }

  clearAll(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.clear();
      }
    } catch (error) {
      console.warn('localStorage clear failed:', error);
    }
  }
}

// MMKV存储实现
class MMKVStorage implements StorageInterface {
  private mmkv: any;

  constructor(options?: { id?: string }) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { MMKV } = require('react-native-mmkv');
      this.mmkv = new MMKV(options);
    } catch (error) {
      console.warn('MMKV not available, falling back to memory storage:', error);
      // 降级到内存存储
      const memoryStorage: Record<string, any> = {};
      this.mmkv = {
        set: (key: string, value: any) => {
          memoryStorage[key] = value;
        },
        getString: (key: string) => memoryStorage[key],
        getNumber: (key: string) => memoryStorage[key],
        getBoolean: (key: string) => memoryStorage[key],
        delete: (key: string) => {
          delete memoryStorage[key];
        },
        getAllKeys: () => Object.keys(memoryStorage),
        clearAll: () => Object.keys(memoryStorage).forEach(key => delete memoryStorage[key]),
      };
    }
  }

  set(key: string, value: any): void {
    if (typeof value === 'string') {
      this.mmkv.set(key, value);
    } else if (typeof value === 'number') {
      this.mmkv.set(key, value);
    } else if (typeof value === 'boolean') {
      this.mmkv.set(key, value);
    } else {
      this.mmkv.set(key, JSON.stringify(value));
    }
  }

  get<T = any>(key: string, defaultValue?: T): T | undefined {
    const stringValue = this.mmkv.getString(key);
    const numberValue = this.mmkv.getNumber(key);
    const booleanValue = this.mmkv.getBoolean(key);

    if (stringValue !== undefined) {
      try {
        return JSON.parse(stringValue) as T;
      } catch {
        return stringValue as T;
      }
    }
    if (numberValue !== undefined) return numberValue as T;
    if (booleanValue !== undefined) return booleanValue as T;

    return defaultValue;
  }

  getString(key: string): string | undefined {
    return this.mmkv.getString(key);
  }

  getNumber(key: string): number | undefined {
    return this.mmkv.getNumber(key);
  }

  getBoolean(key: string): boolean | undefined {
    return this.mmkv.getBoolean(key);
  }

  delete(key: string): void {
    this.mmkv.delete(key);
  }

  getAllKeys(): string[] {
    return this.mmkv.getAllKeys();
  }

  clearAll(): void {
    this.mmkv.clearAll();
  }
}

// 根据平台创建存储实例
const createStorage = (options?: { id?: string }): StorageInterface => {
  if (Platform.OS === 'web') {
    return new WebStorage();
  } else {
    return new MMKVStorage(options);
  }
};

// 创建不同用途的存储实例
export const storage = createStorage();
export const userStorage = createStorage({ id: 'user-data' });
export const cacheStorage = createStorage({ id: 'cache-data' });

// 存储管理类
export class StorageManager {
  private mmkv: any;

  constructor(instance: any = storage) {
    this.mmkv = instance;
  }

  // 基础存储方法
  set(key: string, value: any): void {
    if (typeof value === 'string') {
      this.mmkv.set(key, value);
    } else if (typeof value === 'number') {
      this.mmkv.set(key, value);
    } else if (typeof value === 'boolean') {
      this.mmkv.set(key, value);
    } else {
      // 对象和数组序列化为 JSON
      this.mmkv.set(key, JSON.stringify(value));
    }
  }

  get<T = any>(key: string, defaultValue?: T): T | undefined {
    try {
      const value = this.mmkv.getString(key);

      if (value === undefined) {
        return defaultValue;
      }

      // 尝试解析 JSON
      try {
        return JSON.parse(value) as T;
      } catch {
        // 如果不是 JSON，返回原始值
        return value as T;
      }
    } catch {
      return defaultValue;
    }
  }

  getString(key: string, defaultValue?: string): string | undefined {
    return this.mmkv.getString(key) ?? defaultValue;
  }

  getNumber(key: string, defaultValue?: number): number | undefined {
    return this.mmkv.getNumber(key) ?? defaultValue;
  }

  getBoolean(key: string, defaultValue?: boolean): boolean | undefined {
    return this.mmkv.getBoolean(key) ?? defaultValue;
  }

  remove(key: string): void {
    this.mmkv.delete(key);
  }

  clear(): void {
    this.mmkv.clearAll();
  }

  getAllKeys(): string[] {
    return this.mmkv.getAllKeys();
  }

  // 带过期时间的缓存
  setWithExpiry(key: string, value: any, expiryInMinutes: number): void {
    const expiryTime = Date.now() + expiryInMinutes * 60 * 1000;
    const data = {
      value,
      expiry: expiryTime,
    };
    this.set(key, data);
  }

  getWithExpiry<T = any>(key: string): T | null {
    const data = this.get<{ value: T; expiry: number }>(key);

    if (!data) {
      return null;
    }

    if (Date.now() > data.expiry) {
      // 数据已过期，删除它
      this.remove(key);
      return null;
    }

    return data.value;
  }
}

// 创建不同用途的存储管理器实例
export const mainStorage = new StorageManager(storage);
export const userDataStorage = new StorageManager(userStorage);
export const cacheDataStorage = new StorageManager(cacheStorage);

// 异步存储管理器（用于大数据）
export class AsyncStorageManager {
  static async set(key: string, value: any): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('AsyncStorage set error:', error);
    }
  }

  static async get<T = any>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('AsyncStorage get error:', error);
      return null;
    }
  }

  static async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('AsyncStorage remove error:', error);
    }
  }

  static async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('AsyncStorage clear error:', error);
    }
  }

  static async getAllKeys(): Promise<readonly string[]> {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('AsyncStorage getAllKeys error:', error);
      return [];
    }
  }
}

// 存储 Key 常量
export const STORAGE_KEYS = {
  // 用户相关
  USER_TOKEN: 'user_token',
  USER_PROFILE: 'user_profile',
  USER_PREFERENCES: 'user_preferences',

  // 应用设置
  THEME_MODE: 'theme_mode',
  LANGUAGE: 'language',
  FIRST_LAUNCH: 'first_launch',

  // 缓存
  API_CACHE: 'api_cache',
  IMAGE_CACHE: 'image_cache',

  // 临时数据
  TEMP_DATA: 'temp_data',
} as const;
