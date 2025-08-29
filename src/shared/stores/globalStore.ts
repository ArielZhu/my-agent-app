import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// 跨平台存储适配器
const createZustandStorage = () => {
  if (Platform.OS === 'web') {
    // Web平台使用localStorage（检查是否可用）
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
    // 原生平台使用MMKV
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();

      return {
        setItem: (name: string, value: string) => {
          return storage.set(name, value);
        },
        getItem: (name: string) => {
          const value = storage.getString(name);
          return value ?? null;
        },
        removeItem: (name: string) => {
          return storage.delete(name);
        },
      };
    } catch (error) {
      console.warn('MMKV not available, using memory storage:', error);
      // 降级到内存存储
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
  }
};

const zustandStorage = createZustandStorage();

// 用户状态接口
interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

// 全局状态接口
interface GlobalState {
  // 用户相关
  user: User | null;
  isAuthenticated: boolean;

  // 主题相关
  isDarkMode: boolean;

  // 应用状态
  isLoading: boolean;
  error: string | null;

  // Actions
  setUser: (user: User | null) => void;
  setAuthenticated: (authenticated: boolean) => void;
  toggleTheme: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  logout: () => void;
}

// 创建全局状态 store
export const useGlobalStore = create<GlobalState>()(
  persist(
    (set, get) => ({
      // 初始状态
      user: null,
      isAuthenticated: false,
      isDarkMode: false,
      isLoading: false,
      error: null,

      // Actions
      setUser: user => set({ user, isAuthenticated: !!user }),

      setAuthenticated: authenticated => set({ isAuthenticated: authenticated }),

      toggleTheme: () => set(state => ({ isDarkMode: !state.isDarkMode })),

      setLoading: loading => set({ isLoading: loading }),

      setError: error => set({ error }),

      clearError: () => set({ error: null }),

      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          error: null,
        }),
    }),
    {
      name: 'global-store',
      storage: createJSONStorage(() => zustandStorage),
      // 只持久化需要的字段
      partialize: state => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        isDarkMode: state.isDarkMode,
      }),
    }
  )
);
