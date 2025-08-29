import { ThemedText } from '@/src/shared/components/ui/ThemedText';
import { ThemedView } from '@/src/shared/components/ui/ThemedView';
import { useAppTheme } from '@/src/shared/theme';
import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import NewsListScreen from './NewsListScreen';
import WebSocketDemoScreen from './WebSocketDemoScreen';

export function ExploreScreen() {
  const theme = useAppTheme();
  const [activeDemo, setActiveDemo] = useState<'websocket' | 'news'>('websocket');

  const demos = [
    { id: 'websocket', title: 'WebSocket 实时通信', description: '实时聊天演示' },
    { id: 'news', title: '长列表图文', description: '新闻列表演示' },
  ];

  const renderDemo = () => {
    switch (activeDemo) {
      case 'websocket':
        return <WebSocketDemoScreen />;
      case 'news':
        return <NewsListScreen />;
      default:
        return null;
    }
  };

  return (
    <ThemedView style={styles.container}>
      {/* 演示选择器 */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <ThemedText type="title" style={styles.headerTitle}>
          企业级功能演示
        </ThemedText>
        <View style={styles.tabContainer}>
          {demos.map(demo => (
            <TouchableOpacity
              key={demo.id}
              style={[
                styles.tab,
                {
                  backgroundColor: activeDemo === demo.id ? theme.colors.primary : 'transparent',
                  borderColor: theme.colors.primary,
                },
              ]}
              onPress={() => setActiveDemo(demo.id as any)}
            >
              <ThemedText
                type="defaultSemiBold"
                style={[
                  styles.tabText,
                  {
                    color: activeDemo === demo.id ? theme.colors.background : theme.colors.primary,
                  },
                ]}
              >
                {demo.title}
              </ThemedText>
              <ThemedText
                style={[
                  styles.tabDescription,
                  {
                    color:
                      activeDemo === demo.id ? theme.colors.background : theme.colors.textSecondary,
                  },
                ]}
              >
                {demo.description}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 演示内容 */}
      <View style={styles.content}>{renderDemo()}</View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    textAlign: 'center',
    marginBottom: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    marginBottom: 4,
  },
  tabDescription: {
    fontSize: 12,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
});
