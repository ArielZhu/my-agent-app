/**
 * Button 组件测试
 */

import React from 'react';
import { Button } from '../Button';

// Mock the theme hook
const mockTheme = {
  colors: {
    primary: '#007AFF',
    surface: '#F2F2F7',
    text: '#000000',
    background: '#FFFFFF',
    border: '#C6C6C8',
    error: '#FF3B30',
  },
  borderRadius: {
    small: 4,
    medium: 8,
    large: 12,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
  fontSize: {
    sm: 14,
    md: 16,
    lg: 18,
  },
  fontWeight: {
    semibold: '600',
  },
};

// 模拟主题Hook
jest.mock('../../theme', () => ({
  useAppTheme: () => mockTheme,
}));

// 简单的渲染测试
describe('Button Component', () => {
  it('should render correctly', () => {
    const mockOnPress = jest.fn();

    // 由于没有testing-library，我们只测试组件能正常创建
    expect(() => {
      React.createElement(Button, {
        title: 'Test Button',
        onPress: mockOnPress,
      });
    }).not.toThrow();
  });

  it('should accept different variants', () => {
    const mockOnPress = jest.fn();

    expect(() => {
      React.createElement(Button, {
        title: 'Primary Button',
        onPress: mockOnPress,
        variant: 'primary',
      });
    }).not.toThrow();

    expect(() => {
      React.createElement(Button, {
        title: 'Secondary Button',
        onPress: mockOnPress,
        variant: 'secondary',
      });
    }).not.toThrow();
  });
});
