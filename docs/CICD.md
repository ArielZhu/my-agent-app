# CI/CD 使用指南

## 🚀 快速部署

### 本地部署

```bash
# 部署到预发布环境
pnpm run deploy staging

# 部署到生产环境
pnpm run deploy production

# 使用脚本部署（推荐）
./scripts/deploy.sh staging
./scripts/deploy.sh production ios production
```

### 手动命令

```bash
# 构建应用
pnpm run build:preview    # 预览版本
pnpm run build:prod       # 生产版本

# 发布 OTA 更新
pnpm run update:staging   # 预发布环境
pnpm run update:prod      # 生产环境

# 提交到应用商店
pnpm run submit:ios       # App Store
pnpm run submit:android   # Google Play
pnpm run submit           # 所有平台
```

## 🔄 自动化 CI/CD

### GitHub Actions 触发条件

- **develop 分支推送** → 自动构建并部署到 staging
- **main 分支推送** → 自动构建并部署到 production
- **创建 tag** → 生产构建 + 应用商店提交
- **手动触发** → 选择环境和平台

### 环境配置

确保在 GitHub Secrets 中配置：

- `EXPO_TOKEN` - Expo 认证令牌
- `FEISHU_WEBHOOK` - 飞书通知 Webhook
- `EXPO_APPLE_ID` - Apple 开发者账号
- `EXPO_APPLE_APP_SPECIFIC_PASSWORD` - App 专用密码

## 🔧 配置验证

```bash
# 验证当前环境配置
pnpm run config:validate

# CI 环境完整检查
pnpm run ci:check
```

## 🔙 回滚操作

```bash
# 查看可回滚版本
./scripts/rollback.sh list staging

# 执行回滚
./scripts/rollback.sh rollback production

# 紧急回滚
./scripts/rollback.sh emergency production
```

## 📋 发布流程

### 预发布流程

1. 创建 feature 分支开发
2. 提交 PR 到 develop 分支
3. 合并后自动部署到 staging
4. 测试验证功能

### 生产发布流程

1. 从 develop 创建 release 分支
2. 提交 PR 到 main 分支
3. 合并后自动部署到 production
4. 创建 release tag
5. 自动提交到应用商店

### 热修复流程

1. 从 main 创建 hotfix 分支
2. 修复问题并测试
3. 合并到 main 触发部署
4. 必要时执行回滚

## 🏷️ 版本管理

```bash
# 发布补丁版本 (1.0.0 → 1.0.1)
pnpm run release:patch

# 发布次要版本 (1.0.0 → 1.1.0)
pnpm run release:minor

# 发布主要版本 (1.0.0 → 2.0.0)
pnpm run release:major
```

## 📱 环境说明

- **development**: 本地开发环境
- **staging**: 预发布测试环境
- **production**: 生产环境

每个环境都有对应的配置文件：`.env.development`、`.env.staging`、`.env.production`
