import React, { Component, ErrorInfo, ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { handleComponentError } from '../services/errorHandler';
import { useAppTheme } from '../theme';

interface Props {
  children: ReactNode;
  fallback?: (error: Error, retry: () => void) => ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

// 默认错误展示组件
function DefaultErrorFallback({
  error,
  onRetry,
  theme,
}: {
  error: Error;
  onRetry: () => void;
  theme: ReturnType<typeof useAppTheme>;
}) {
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>应用出现错误</Text>
      <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
        {__DEV__ ? error.message : '抱歉，应用遇到了问题'}
      </Text>
      {__DEV__ && (
        <Text style={[styles.stack, { color: theme.colors.textTertiary }]}>{error.stack}</Text>
      )}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={onRetry}
      >
        <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>重试</Text>
      </TouchableOpacity>
    </View>
  );
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    handleComponentError(error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.handleRetry);
      }

      // 使用函数组件来获取主题
      return <ErrorFallbackWrapper error={this.state.error} onRetry={this.handleRetry} />;
    }

    return this.props.children;
  }
}

// 包装组件来使用 Hook
function ErrorFallbackWrapper({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const theme = useAppTheme();
  return <DefaultErrorFallback error={error} onRetry={onRetry} theme={theme} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  stack: {
    fontSize: 12,
    marginBottom: 20,
    textAlign: 'left',
    fontFamily: 'monospace',
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
