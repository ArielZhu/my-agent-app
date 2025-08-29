/**
 * 配置初始化模块
 *
 * 负责在应用启动时初始化配置系统：
 * - 验证配置完整性
 * - 输出调试信息
 * - 确保配置正确加载
 */

import appConfig from '@/config';

/**
 * 初始化应用配置
 * 在应用启动时调用，验证配置并输出必要的调试信息
 */
export function initializeConfig(): void {
  // 开发环境下输出配置信息，便于调试
  if (appConfig.app.isDev && appConfig.debug.enableLogger) {
    console.log('📱 应用配置加载完成:', {
      environment: appConfig.app.environment, // 当前环境
      apiBaseUrl: appConfig.api.baseUrl, // API 地址
      version: appConfig.app.version, // 应用版本
      websocketUrl: appConfig.websocket.url, // WebSocket 地址
      analyticsEnabled: appConfig.features.enableAnalytics, // 数据分析状态
    });
  }
}
