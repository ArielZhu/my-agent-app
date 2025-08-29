# 项目架构

## 📁 目录结构

```
my-agent-app/
├── app/                     # 页面路由
│   └── (tabs)/             # Tab导航页面
├── src/                    # 业务代码
│   ├── features/           # 功能模块
│   │   ├── home/          # 首页
│   │   ├── explore/       # 探索页
│   │   └── profile/       # 个人中心
│   └── shared/            # 共享资源
│       ├── components/    # 通用组件
│       ├── services/      # 服务层
│       ├── stores/        # 状态管理
│       ├── theme/         # 主题系统
│       └── utils/         # 工具函数
├── config/                # 应用配置
├── assets/                # 静态资源
└── scripts/               # 构建脚本
```

## 🏗️ 架构原则

- **Feature-based**: 按功能模块组织代码
- **共享资源**: 通用代码统一管理
- **类型安全**: 全面使用TypeScript
- **模块化**: 支持独立开发和测试

## 🔧 技术栈

- **React Native + Expo**: 跨平台应用
- **TypeScript**: 类型安全
- **Zustand**: 状态管理
- **Expo Router**: 路由系统
