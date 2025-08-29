import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import Toast from 'react-native-toast-message';

import { initializeConfig } from '@/config';
import { ErrorBoundary } from '@/src/shared/components/ErrorBoundary';
import { queryClient } from '@/src/shared/lib/react-query';
import { useAppTheme } from '@/src/shared/theme';
import { Logger, setupGlobalErrorHandler } from '../src/shared/services/Logger';

export default function RootLayout() {
  const theme = useAppTheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    // 初始化应用配置
    initializeConfig();

    // 设置全局错误处理
    setupGlobalErrorHandler();

    // 记录应用启动
    Logger.info('App started');

    return () => {
      Logger.info('App cleanup');
    };
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={theme.isDark ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style={theme.isDark ? 'light' : 'dark'} />
          <Toast />
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
