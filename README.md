# 🚀 My Agent App

> 跨平台智能助手移动应用

[![React Native](https://img.shields.io/badge/React%20Native-0.79.6-blue.svg)](https://reactnative.dev/)
[![Expo SDK](https://img.shields.io/badge/Expo%20SDK-53.0.22-black.svg)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
[![EAS Build](https://img.shields.io/badge/EAS%20Build-Ready-green.svg)](https://expo.dev/eas)

## 📋 项目概述

My Agent App 是一款基于 React Native 和 Expo 构建的跨平台智能助手应用。支持 iOS、Android 和 Web 平台，采用现代化的开发架构和完整的自动化部署流程。

### ✨ 核心特性

- 🎯 **全平台支持** - iOS、Android、Web 统一体验
- 🏗️ **模块化架构** - 清晰的代码组织，便于维护和扩展
- 🔧 **TypeScript** - 完整的类型安全保障
- 🚀 **自动化部署** - GitHub Actions + EAS Build
- 🔄 **热更新支持** - 快速迭代，无需发版
- 📱 **原生性能** - Expo Dev Client + 原生模块集成
- 🎨 **响应式设计** - 适配多种屏幕尺寸，支持深色模式
- 🔐 **安全可靠** - 数据加密存储、网络安全传输、实时错误监控

## 🛠️ 技术栈

### 核心框架

- **React Native** `0.79.6` - 跨平台移动应用框架
- **Expo SDK** `53.0.22` - 开发工具链和服务
- **TypeScript** `5.8.3` - 类型安全的 JavaScript
- **Expo Router** `5.1.5` - 文件系统路由

### 状态管理

- **Zustand** `5.0.8` - 轻量级状态管理
- **React Query** `5.85.5` - 服务端状态管理
- **React Hook Form** `7.62.0` - 表单状态管理

### 网络通信

- **Axios** `1.11.0` - HTTP 客户端
- **Socket.IO** `4.8.1` - 实时通信

### 存储方案

- **MMKV** `3.3.0` - 高性能键值存储
- **AsyncStorage** `2.2.0` - 异步存储

### UI 组件

- **Expo Symbols** `0.4.5` - 图标系统
- **React Native Reanimated** `3.17.4` - 动画库
- **React Native Gesture Handler** `2.24.0` - 手势处理

### 开发工具

- **ESLint** + **Prettier** - 代码质量
- **Husky** + **Lint-staged** - Git Hooks
- **Jest** - 单元测试

## 🚀 快速开始

### 环境要求

- **Node.js** >= 20.x
- **pnpm** >= 9.x
- **iOS**: Xcode 15+ (macOS)
- **Android**: Android Studio + JDK 17+

### 安装依赖

```bash
# 克隆项目
git clone <repository-url>
cd my-agent-app

# 安装依赖
pnpm install

# iOS 依赖 (仅 macOS)
cd ios && pod install && cd ..
```

### 开发环境启动

```bash
# 启动开发服务器
pnpm start

# 特定平台启动
pnpm run ios        # iOS 模拟器
pnpm run android    # Android 模拟器
pnpm run start:web  # Web 浏览器
```

### 构建应用

```bash
# 开发构建
pnpm run build:dev

# 预览构建
pnpm run build:preview

# 生产构建
pnpm run build:prod
```

## 📁 项目结构

```
my-agent-app/
├── app/                    # 应用路由 (Expo Router)
│   ├── (tabs)/            # 标签页路由
│   ├── _layout.tsx        # 根布局
│   └── +not-found.tsx     # 404 页面
├── src/                   # 源代码
│   ├── features/          # 功能模块
│   │   ├── explore/       # 探索功能
│   │   ├── home/          # 首页功能
│   │   └── profile/       # 个人资料
│   └── shared/            # 共享资源
│       ├── components/    # 通用组件
│       ├── hooks/         # 自定义 Hooks
│       ├── services/      # 服务层
│       ├── stores/        # 状态管理
│       ├── types/         # 类型定义
│       └── utils/         # 工具函数
├── assets/                # 静态资源
├── components/            # Expo Router 组件
├── config/                # 配置管理
├── scripts/               # 构建脚本
├── .github/workflows/     # CI/CD 工作流
└── docs/                  # 项目文档
```

## ⚙️ 配置管理

项目采用多环境配置管理，支持开发、预发布、生产三套环境。

### 环境配置文件

- `.env.development` - 开发环境
- `.env.staging` - 预发布环境
- `.env.production` - 生产环境

### 配置验证

```bash
# 验证当前环境配置
pnpm run config:validate

# CI 环境完整检查
pnpm run ci:check
```

### 主要配置项

```bash
# API 服务
API_BASE_URL=https://api.example.com
WEBSOCKET_URL=wss://ws.example.com

# 第三方服务
GOOGLE_MAPS_API_KEY=your_api_key
FIREBASE_API_KEY=your_api_key
SENTRY_DSN=your_sentry_dsn

# 功能开关
ENABLE_ANALYTICS=true
ENABLE_PUSH_NOTIFICATIONS=true
```

## 🔄 CI/CD 流程

### 自动化工作流

- **开发分支** → 自动构建和测试
- **预发布分支** → 构建 + 部署到 staging
- **主分支** → 构建 + 部署到 production
- **标签发布** → 构建 + 应用商店提交

### 手动部署

```bash
# 使用部署脚本 (推荐)
./scripts/deploy.sh staging
./scripts/deploy.sh production

# 直接命令
pnpm run deploy:staging
pnpm run deploy:prod
```

### 版本发布

```bash
# 补丁版本 (1.0.0 → 1.0.1)
pnpm run release:patch

# 次要版本 (1.0.0 → 1.1.0)
pnpm run release:minor

# 主要版本 (1.0.0 → 2.0.0)
pnpm run release:major
```

### 回滚机制

```bash
# 查看可回滚版本
./scripts/rollback.sh list production

# 执行回滚
./scripts/rollback.sh rollback production

# 紧急回滚
./scripts/rollback.sh emergency production
```

## 🧪 测试

```bash
# 运行所有测试
pnpm test

# 监听模式
pnpm run test:watch

# 生成覆盖率报告
pnpm run test:coverage

# CI 环境测试
pnpm run test:ci
```

## 📋 代码规范

### 代码检查

```bash
# ESLint 检查
pnpm run lint

# 自动修复
pnpm run lint:fix

# TypeScript 类型检查
pnpm run type-check
```

### 代码格式化

```bash
# 格式化所有文件
pnpm run format

# 检查格式
pnpm run format:check
```

### Git Hooks

项目配置了 pre-commit hooks，会在提交前自动执行：

- ESLint 检查和修复
- Prettier 格式化
- TypeScript 类型检查

## 📱 应用功能

### 核心模块

- **🏠 首页** - 应用主界面，核心功能入口
- **🔍 探索** - 内容发现，实时资讯，智能推荐
- **👤 个人中心** - 用户信息管理，应用设置

### 技术特性

- **🌐 网络通信** - 智能重试、本地缓存、异常处理
- **📡 实时连接** - WebSocket 长连接，断线重连
- **💾 数据存储** - 安全加密存储，高效缓存策略
- **🔔 消息推送** - 本地通知和远程推送服务
- **📊 用户分析** - 行为数据收集与分析
- **🐛 异常监控** - Sentry 实时错误追踪
- **🌙 主题切换** - 深色/浅色模式自动适配

## 🔐 安全特性

- **数据保护** - MMKV 加密存储，敏感信息安全保障
- **网络安全** - HTTPS 传输 + SSL 证书验证
- **身份认证** - JWT Token 机制 + 自动续期
- **异常监控** - Sentry 实时监控，快速响应
- **依赖安全** - 定期安全扫描，及时更新补丁

## 📚 文档

- [CI/CD 使用指南](./docs/CICD.md)
- [配置管理说明](./config/README.md)
- [API 接口文档](./docs/API.md)
- [部署指南](./docs/DEPLOYMENT.md)

## 🤝 开发团队

### 分支管理

- `main` - 生产环境代码分支
- `develop` - 开发主分支
- `feature/*` - 新功能开发分支
- `hotfix/*` - 紧急修复分支
- `release/*` - 版本发布分支

### 提交规范

```bash
feat: 新功能
fix: 修复问题
docs: 文档更新
style: 代码格式
refactor: 重构代码
test: 测试相关
chore: 构建配置
```

## 📊 性能优化

- **代码分割** - 按需加载，减少包体积
- **图片优化** - WebP 格式，多尺寸适配
- **缓存策略** - 网络请求缓存，数据持久化
- **包分析** - 定期分析依赖包大小
- **性能监控** - 关键指标追踪

## 🐛 问题排查

### 常见问题

1. **Metro 构建失败**

   ```bash
   pnpm start -- --clear-cache
   ```

2. **iOS 构建问题**

   ```bash
   cd ios && pod install && cd ..
   ```

3. **Android 构建问题**
   ```bash
   cd android && ./gradlew clean && cd ..
   ```

### 日志查看

```bash
# 查看 Expo 日志
npx expo logs

# 查看设备日志
npx react-native log-ios
npx react-native log-android
```

## 📄 许可证

MIT License - 详见 [LICENSE](./LICENSE) 文件

## 🔗 相关链接

- [Expo 官方文档](https://docs.expo.dev/)
- [React Native 文档](https://reactnative.dev/)
- [EAS Build 文档](https://docs.expo.dev/build/introduction/)
- [项目 Issue 跟踪](https://github.com/your-repo/issues)

---

**📞 技术支持**

如有问题或建议，请提交 Issue 或联系开发团队。
