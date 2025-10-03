# 开发指南

## 📁 项目结构

```
favorites-plugins/
├── src/
│   ├── sidepanel/              # 侧边栏应用（Vue3）
│   │   ├── main.ts            # 入口 - 自动检测环境并注入 Mock
│   │   ├── App.vue            # 根组件
│   │   ├── index.html         # HTML 模板
│   │   └── style.scss         # 全局样式
│   │
│   ├── background/            # Service Worker
│   │   └── index.ts           # 后台脚本
│   │
│   ├── services/              # 服务层
│   │   └── chrome/
│   │       ├── index.ts       # Chrome API 封装
│   │       └── mock.ts        # Mock API（Web 模式）
│   │
│   └── utils/                 # 工具函数
│       └── env.ts             # 环境检测
│
├── public/
│   └── icons/                 # 插件图标
│
├── docs/                      # 文档
│   ├── development.md         # 本文件
│   ├── main.md                # 技术方案文档
│   └── prd.md                 # 产品需求文档
│
├── manifest.json              # Chrome 插件配置
├── vite.config.ts             # Vite 配置（支持双模式）
├── package.json               # 依赖和脚本
└── README.md                  # 项目说明
```

## 💻 开发命令

```bash
# Web 开发模式（热更新）
pnpm dev

# 插件开发模式（自动构建）
pnpm dev:ext

# 生产构建
pnpm build
```

## 🔄 开发流程

### 1. Web 模式开发 UI（推荐）

```bash
pnpm dev
# 访问 http://localhost:5173
```

**90% 的开发工作在这个模式完成**：
- ✅ 页面布局和样式调整
- ✅ 组件开发和逻辑
- ✅ 状态管理和路由

**环境自动切换**：
- 自动注入 Mock Chrome API
- 修改代码即时生效（HMR）
- 可使用浏览器 DevTools 调试

### 2. 插件模式测试功能

```bash
pnpm dev:ext
# 在 Chrome 加载 dist 文件夹
```

**用于测试真实 API**：
- ✅ 书签 CRUD 操作
- ✅ 存储功能
- ✅ Chrome API 集成

**注意事项**：
- 修改代码后自动重新构建
- 需要在 `chrome://extensions/` 刷新插件
- 重新打开侧边栏查看更新

## 🎨 环境自动切换

项目会自动检测运行环境，无需手动配置：

```typescript
// src/utils/env.ts
export const isExtension = () => {
  return typeof chrome !== 'undefined' && 
         chrome.runtime && 
         chrome.runtime.id
}

export const isWebMode = isDevelopment && !isExtension()
```

### 在组件中使用

```vue
<script setup lang="ts">
import { isWebMode } from '@/utils/env'
import { bookmarkService } from '@/services/chrome'

// 自动根据环境使用真实或 Mock API
const bookmarks = await bookmarkService.getAll()
</script>

<template>
  <div>
    <!-- 开发提示 -->
    <div v-if="isWebMode" class="dev-banner">
      🚧 Web 开发模式
    </div>
  </div>
</template>
```

## 🐛 调试技巧

### Web 模式调试
- 直接使用浏览器 DevTools
- Vue DevTools 可用
- 所有 console.log 可见

### 插件模式调试
- 侧边栏：右键 → 检查
- Background: `chrome://extensions/` → service worker

## 📦 构建说明

### Web 模式（pnpm dev）
- 内存中构建，不生成文件
- 访问 `http://localhost:5173`

### 插件模式（pnpm dev:ext / pnpm build）
```
dist/
├── assets/              # 构建后的资源
├── src/
│   └── sidepanel/
│       └── index.html
├── public/
│   └── icons/
├── manifest.json        # 处理后的 manifest
└── service-worker-loader.js
```

## 🔑 核心设计理念

1. **一份代码，自动适配环境** - 无需维护两套代码
2. **Web 模式开发 UI，极速迭代** - 90% 工作使用热更新
3. **插件模式测试功能，真实环境** - 确保功能正确性
4. **简洁架构，易于扩展** - 清晰的分层设计

---

查看 [技术方案文档](./main.md) 了解完整设计

