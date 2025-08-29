import { ThemedText } from '@/src/shared/components/ui/ThemedText';
import { ThemedView } from '@/src/shared/components/ui/ThemedView';
import { ErrorHandler } from '@/src/shared/services/errorHandler';
import { useGlobalStore } from '@/src/shared/stores/globalStore';
import { useAppTheme } from '@/src/shared/theme';
import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useHomeData } from '../hooks/useHomeData';

export function HomeScreen() {
  const theme = useAppTheme();
  const { user, isLoading } = useGlobalStore();
  const { data, loading, refresh, error } = useHomeData();

  const handleThemeToggle = () => {
    theme.toggleTheme();
    ErrorHandler.showSuccess('主题切换成功');
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={theme.colors.primary} />
      }
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          {user ? `欢迎回来, ${user.name}` : '欢迎'}
        </ThemedText>
        <ThemedText type="subtitle" style={styles.subtitle}>
          首页模块
        </ThemedText>
      </ThemedView>

      <ThemedView style={[styles.card, theme.shadows.medium]}>
        <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
          快速操作
        </ThemedText>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleThemeToggle}
        >
          <ThemedText style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
            切换到 {theme.isDark ? '浅色' : '深色'} 主题
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={[styles.card, theme.shadows.medium]}>
        <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
          数据统计
        </ThemedText>

        {loading && <ThemedText style={styles.loadingText}>正在加载数据...</ThemedText>}

        {error && (
          <ThemedText style={[styles.errorText, { color: theme.colors.error }]}>
            加载失败: {error}
          </ThemedText>
        )}

        {data && data.length > 0 && (
          <View style={styles.dataContainer}>
            {data.map((item, index) => (
              <View key={index} style={[styles.dataItem, { borderColor: theme.colors.border }]}>
                <ThemedText>{item}</ThemedText>
              </View>
            ))}
          </View>
        )}
      </ThemedView>

      <ThemedView style={[styles.card, theme.shadows.medium]}>
        <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
          应用状态
        </ThemedText>
        <ThemedText style={styles.statusText}>
          主题模式: {theme.isDark ? '深色' : '浅色'}
        </ThemedText>
        <ThemedText style={styles.statusText}>登录状态: {user ? '已登录' : '未登录'}</ThemedText>
        <ThemedText style={styles.statusText}>全局加载: {isLoading ? '是' : '否'}</ThemedText>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  card: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  cardTitle: {
    marginBottom: 12,
    fontSize: 18,
  },
  actionButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    textAlign: 'center',
    fontStyle: 'italic',
  },
  errorText: {
    textAlign: 'center',
    fontStyle: 'italic',
  },
  dataContainer: {
    marginTop: 8,
  },
  dataItem: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
  },
  statusText: {
    marginBottom: 4,
    fontSize: 14,
  },
});
