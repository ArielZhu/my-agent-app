# 测试框架演示

这个项目包含了一个简单的测试框架演示，展示如何为React Native应用编写测试。

## 📁 测试文件结构

```
项目/
├── config/__tests__/          # 配置管理测试
│   └── config.test.ts
├── src/shared/
│   ├── utils/__tests__/       # 工具函数测试
│   │   └── helpers.test.ts
│   └── services/__tests__/    # 服务层测试
│       └── helpers-simple.test.ts
└── src/shared/components/ui/__tests__/  # UI组件测试
    └── Button.test.tsx
```

## 🧪 测试类型说明

### 1. 工具函数测试 (`utils/__tests__/`)

- **文件**: `helpers.test.ts`, `helpers-simple.test.ts`
- **测试内容**: 纯函数的单元测试
- **包含**:
  - 日期格式化函数
  - 邮箱验证函数
  - 手机号验证函数
  - 深度克隆函数
  - 随机字符串生成
  - 防抖和节流函数

### 2. 配置管理测试 (`config/__tests__/`)

- **文件**: `config.test.ts`
- **测试内容**: 应用配置系统
- **包含**:
  - 环境变量读取
  - 配置对象结构验证
  - 环境检测函数
  - 配置值类型验证

### 3. UI组件测试 (`components/__tests__/`)

- **文件**: `Button.test.tsx`
- **测试内容**: React组件渲染和交互
- **包含**:
  - 组件渲染测试
  - 用户交互测试
  - 属性传递测试
  - 状态变化测试

## 🚀 运行测试

### 基本命令

\`\`\`bash

# 运行所有测试

npm test

# 运行测试并生成覆盖率报告

npm run test:coverage

# 监听模式运行测试

npm run test:watch

# CI环境运行测试

npm run test:ci
\`\`\`

### 运行特定测试

\`\`\`bash

# 运行特定文件的测试

npm test helpers.test.ts

# 运行特定目录的测试

npm test src/shared/utils

# 运行匹配模式的测试

npm test --testNamePattern="邮箱验证"
\`\`\`

## 📊 测试覆盖率

运行 \`npm run test:coverage\` 后，会在 \`coverage/\` 目录生成覆盖率报告：

- **lcov-report/index.html** - 可视化HTML报告
- **coverage-final.json** - JSON格式数据
- **lcov.info** - LCOV格式数据
- **clover.xml** - Clover格式数据

## 🔧 测试配置

### Jest配置 (`jest.config.js`)

\`\`\`javascript
module.exports = {
preset: 'jest-expo', // 使用Expo预设
setupFilesAfterEnv: ['<rootDir>/jest.setup.js'], // 测试setup文件
testMatch: [ // 测试文件匹配模式
'**/__tests__/**/*.(ts|tsx|js)',
'**/*.(test|spec).(ts|tsx|js)',
],
collectCoverageFrom: [ // 覆盖率收集范围
'src/**/*.{ts,tsx}',
'!src/**/*.d.ts',
],
};
\`\`\`

### Mock设置 (`jest.setup.js`)

包含了对React Native和Expo模块的mock设置。

## 📝 编写测试的最佳实践

### 1. 测试文件命名

- 测试文件应该和被测试文件同名，加上 \`.test.ts\` 或 \`.spec.ts\` 后缀
- 测试文件应该放在 \`**tests**\` 目录中

### 2. 测试结构

\`\`\`typescript
describe('功能模块名称', () => {
describe('子功能', () => {
it('应该执行期望的行为', () => {
// 准备数据
const input = 'test@example.com';

      // 执行测试
      const result = validateEmail(input);

      // 验证结果
      expect(result).toBe(true);
    });

});
});
\`\`\`

### 3. 测试覆盖范围

- **单元测试**: 测试单个函数或方法
- **集成测试**: 测试模块间的交互
- **组件测试**: 测试React组件的渲染和交互

### 4. 测试用例类型

- **正常情况**: 测试预期的输入和输出
- **边界情况**: 测试极限值和边界条件
- **异常情况**: 测试错误处理和异常场景

## 📚 测试示例

### 简单函数测试

\`\`\`typescript
it('应该正确验证邮箱格式', () => {
expect(validateEmail('test@example.com')).toBe(true);
expect(validateEmail('invalid-email')).toBe(false);
});
\`\`\`

### 异步函数测试

\`\`\`typescript
it('应该正确处理异步操作', async () => {
const result = await asyncFunction();
expect(result).toBeDefined();
});
\`\`\`

### Mock函数测试

\`\`\`typescript
it('应该调用回调函数', () => {
const mockCallback = jest.fn();
functionWithCallback(mockCallback);
expect(mockCallback).toHaveBeenCalledTimes(1);
});
\`\`\`

## 🎯 下一步

1. **安装测试依赖**:
   \`\`\`bash
   pnpm add -D @testing-library/react-native @types/jest
   \`\`\`

2. **运行现有测试**:
   \`\`\`bash
   npm run test:coverage
   \`\`\`

3. **查看覆盖率报告**:
   \`\`\`bash
   open coverage/lcov-report/index.html
   \`\`\`

4. **编写更多测试**:
   - 为现有组件添加测试
   - 为新功能编写测试用例
   - 提高测试覆盖率

测试是保证代码质量的重要手段，建议在开发过程中持续编写和维护测试用例！ 🚀
