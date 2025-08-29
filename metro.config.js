const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// 企业级Metro配置优化
config.resolver.alias = {
  '@/src': './src',
  '@/components': './components',
  '@/assets': './assets',
  '@/constants': './constants',
  '@/config': './config',
};

// 支持额外的文件扩展名
config.resolver.sourceExts.push('cjs', 'mjs');

module.exports = config;
