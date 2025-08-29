import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../theme';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

interface LoadingProps {
  size?: 'small' | 'large';
  text?: string;
  fullScreen?: boolean;
}

export function Loading({ size = 'large', text = '加载中...', fullScreen = false }: LoadingProps) {
  const theme = useAppTheme();

  const content = (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={theme.colors.primary} />
      {text && (
        <ThemedText style={[styles.text, { color: theme.colors.textSecondary }]}>{text}</ThemedText>
      )}
    </View>
  );

  if (fullScreen) {
    return <ThemedView style={styles.fullScreen}>{content}</ThemedView>;
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  fullScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    marginTop: 12,
    fontSize: 16,
  },
});
