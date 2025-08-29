import { useColorScheme } from 'react-native';
import { useGlobalStore } from '../stores/globalStore';

// 颜色主题定义
export const lightTheme = {
  colors: {
    // 基础颜色
    primary: '#007AFF',
    secondary: '#5856D6',
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
    info: '#5AC8FA',

    // 背景颜色
    background: '#FFFFFF',
    surface: '#F2F2F7',
    card: '#FFFFFF',

    // 文本颜色
    text: '#000000',
    textSecondary: '#3C3C43',
    textTertiary: '#8E8E93',
    placeholder: '#C7C7CC',

    // 边框和分割线
    border: '#C6C6C8',
    separator: '#E5E5EA',

    // 状态颜色
    disabled: '#F2F2F7',
    overlay: 'rgba(0, 0, 0, 0.5)',

    // Tab 相关
    tabBarBackground: '#F2F2F7',
    tabBarBorder: '#E5E5EA',
    tabActive: '#007AFF',
    tabInactive: '#8E8E93',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    small: 6,
    medium: 10,
    large: 16,
    circle: 9999,
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  fontWeight: {
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    },
  },
};

export const darkTheme = {
  ...lightTheme,
  colors: {
    ...lightTheme.colors,
    // 基础颜色 (保持不变)
    primary: '#0A84FF',
    secondary: '#5E5CE6',
    success: '#32D74B',
    warning: '#FF9F0A',
    error: '#FF453A',
    info: '#64D2FF',

    // 背景颜色
    background: '#000000',
    surface: '#1C1C1E',
    card: '#2C2C2E',

    // 文本颜色
    text: '#FFFFFF',
    textSecondary: '#EBEBF5',
    textTertiary: '#8E8E93',
    placeholder: '#48484A',

    // 边框和分割线
    border: '#38383A',
    separator: '#38383A',

    // 状态颜色
    disabled: '#2C2C2E',
    overlay: 'rgba(0, 0, 0, 0.7)',

    // Tab 相关
    tabBarBackground: '#1C1C1E',
    tabBarBorder: '#38383A',
    tabActive: '#0A84FF',
    tabInactive: '#8E8E93',
  },
};

export type Theme = typeof lightTheme;

// 主题 Hook
export function useAppTheme(): Theme & { isDark: boolean; toggleTheme: () => void } {
  const systemColorScheme = useColorScheme();
  const { isDarkMode, toggleTheme } = useGlobalStore();

  // 如果用户没有设置偏好，跟随系统
  const effectiveTheme = isDarkMode ?? systemColorScheme === 'dark';
  const theme = effectiveTheme ? darkTheme : lightTheme;

  return {
    ...theme,
    isDark: effectiveTheme,
    toggleTheme,
  };
}

// 样式工具函数
export const createThemedStyles = <T extends Record<string, any>>(
  styleFunc: (theme: Theme) => T
) => {
  return (theme: Theme): T => styleFunc(theme);
};

// 响应式断点
export const breakpoints = {
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
};

// 设备类型检测
export const deviceTypes = {
  isSmallDevice: (width: number) => width < breakpoints.sm,
  isMediumDevice: (width: number) => width >= breakpoints.sm && width < breakpoints.md,
  isLargeDevice: (width: number) => width >= breakpoints.md,
};
