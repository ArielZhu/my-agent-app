#!/usr/bin/env node

/**
 * 应用配置验证脚本
 * 验证部署环境的关键配置项
 */

const fs = require('fs');
const path = require('path');

// 关键配置项
const CRITICAL_ENV_VARS = {
  // API服务配置
  API_BASE_URL: 'API服务地址',
  WEBSOCKET_URL: 'WebSocket服务地址',

  // 第三方服务
  SENTRY_DSN: '错误监控服务 (生产环境必需)',

  // 功能配置
  ENABLE_ANALYTICS: '数据分析开关',
  ENABLE_PUSH_NOTIFICATIONS: '推送通知开关',
};

function validateEnvFile(filePath, envName) {
  console.log(`\n🔍 验证 ${envName} 环境配置...`);

  if (!fs.existsSync(filePath)) {
    console.error(`❌ 配置文件不存在: ${filePath}`);
    return false;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const env = {};

  // 解析环境变量
  content.split('\n').forEach(line => {
    const trimmedLine = line.trim();
    if (trimmedLine && !trimmedLine.startsWith('#') && trimmedLine.includes('=')) {
      const equalIndex = trimmedLine.indexOf('=');
      const key = trimmedLine.substring(0, equalIndex).trim();
      const value = trimmedLine.substring(equalIndex + 1).trim();
      env[key] = value;
    }
  });

  let isValid = true;
  const errors = [];

  // 检查关键配置
  Object.entries(CRITICAL_ENV_VARS).forEach(([key, description]) => {
    if (!env[key] || env[key] === '') {
      // SENTRY_DSN 在开发环境可以为空
      if (key === 'SENTRY_DSN' && envName === 'development') {
        console.log(`⚠️  ${key} 为空 (开发环境可接受)`);
        return;
      }
      errors.push(`缺少 ${key} - ${description}`);
      isValid = false;
    } else if (
      env[key].includes('example.com') ||
      env[key].includes('your_') ||
      env[key].includes('yourapp.com')
    ) {
      if (envName === 'production') {
        errors.push(`${key} 仍使用占位符值: ${env[key]}`);
        isValid = false;
      } else {
        console.log(`⚠️  ${key} 使用占位符值 (${envName} 环境可接受)`);
      }
    }
  });

  if (errors.length > 0) {
    console.log('❌ 配置错误:');
    errors.forEach(error => console.log(`   - ${error}`));
  } else {
    console.log('✅ 配置验证通过');
  }

  return isValid;
}

function main() {
  console.log('🔧 应用配置验证');
  console.log('================');

  const envToCheck = process.env.NODE_ENV || process.env.APP_VARIANT || 'development';
  const envFile = `.env.${envToCheck}`;
  const envPath = path.join(process.cwd(), envFile);

  console.log(`当前环境: ${envToCheck}`);
  console.log(`配置文件: ${envFile}`);

  const isValid = validateEnvFile(envPath, envToCheck);

  if (!isValid) {
    console.log('\n❌ 配置验证失败');
    if (process.env.CI) {
      process.exit(1); // CI 环境中失败时退出
    }
  } else {
    console.log('\n✅ 配置验证成功');
  }

  // 显示重要提醒
  if (envToCheck === 'production') {
    console.log('\n📋 生产环境检查清单:');
    console.log('   ✓ 确认所有 API 地址指向生产服务器');
    console.log('   ✓ 确认 Sentry DSN 配置正确');
    console.log('   ✓ 确认推送服务配置完整');
    console.log('   ✓ 确认数据分析服务已启用');
  }
}

main();
