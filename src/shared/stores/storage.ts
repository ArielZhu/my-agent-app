/**
 * Zustand 存储适配器
 * 跨平台存储解决方案
 */

import { Platform } from 'react-native';

export const createZustandStorage = () => {
  if (Platform.OS === 'web') {
    // Web平台使用localStorage
    return {
      setItem: (name: string, value: string) => {
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem(name, value);
          }
        } catch (error) {
          console.warn('localStorage not available:', error);
        }
      },
      getItem: (name: string) => {
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            return localStorage.getItem(name);
          }
          return null;
        } catch (error) {
          console.warn('localStorage not available:', error);
          return null;
        }
      },
      removeItem: (name: string) => {
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.removeItem(name);
          }
        } catch (error) {
          console.warn('localStorage not available:', error);
        }
      },
    };
  } else {
    // 原生平台降级到内存存储以避免import问题
    console.warn('Using memory storage - MMKV import disabled for build compatibility');
    const memoryStorage: Record<string, string> = {};
    return {
      setItem: (name: string, value: string) => {
        memoryStorage[name] = value;
      },
      getItem: (name: string) => {
        return memoryStorage[name] ?? null;
      },
      removeItem: (name: string) => {
        delete memoryStorage[name];
      },
    };
  }
};
