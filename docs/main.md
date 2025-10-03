# 书签管家 - 技术方案文档

> **文档版本**: v1.0 | **更新日期**: 2024-10-03

## 🎯 技术选型

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue 3 | ^3.4.x | 前端框架（Composition API） |
| TypeScript | ^5.x | 类型安全 |
| Vite | ^5.x | 构建工具 |
| Pinia | ^2.x | 状态管理 |
| Vue Router | ^4.x | 路由管理 |
| SCSS | ^1.x | CSS 预处理器 |
| Tailwind CSS | ^3.x | UI 基础样式 |
| VueUse | ^10.x | Composition API 工具集 |
| @crxjs/vite-plugin | ^2.x | Chrome 插件开发 |

**开发工具**: pnpm · ESLint · Prettier · vue-tsc · Heroicons

---

## 📁 项目架构

### 核心目录结构

```
src/
├── sidepanel/              # 侧边栏应用（主应用）
│   ├── views/              # 页面视图
│   ├── components/         # 公共组件
│   ├── composables/        # 组合式函数
│   ├── stores/             # Pinia 状态管理
│   ├── router/             # 路由配置
│   └── styles/             # 样式文件
│
├── background/             # Service Worker
│   ├── handlers/           # 消息处理器
│   └── utils/              # 工具函数
│
├── content/                # Content Script
│   ├── trackers/           # 进度追踪器
│   └── injectors/          # 页面注入
│
├── services/               # 服务层
│   ├── chrome/             # Chrome API 封装
│   ├── ai/                 # AI 服务
│   └── export/             # 导出服务
│
├── utils/                  # 工具函数
│   ├── bookmark/           # 书签工具
│   ├── storage/            # 存储工具
│   └── search/             # 搜索工具
│
├── types/                  # TypeScript 类型定义
└── constants/              # 常量定义
```

---

## 🎨 主题切换方案

### 实现方案

使用 **CSS Variables + SCSS** 实现主题切换，支持浅色/深色/跟随系统。

```scss
// CSS Variables 定义
:root {
  --color-primary: #0052d9;
  --color-bg-primary: #ffffff;
  --color-text-primary: #1d2129;
  // ...
}

[data-theme='dark'] {
  --color-bg-primary: #1d2129;
  --color-text-primary: #ffffff;
  // ...
}
```

### 主题切换 Hook

```typescript
// composables/useTheme.ts
export function useTheme() {
  const theme = useStorage<'light' | 'dark' | 'auto'>('theme', 'auto')
  
  const setTheme = async (newTheme) => {
    theme.value = newTheme
    // 应用到 DOM 和 Chrome Storage
  }
  
  return { theme, setTheme }
}
```

---

## 🏗️ 核心模块设计

### 1. 双模式开发架构

**核心设计**：一份代码，自动适配 Web 和 Chrome 插件环境

```typescript
// utils/env.ts - 环境检测
export const isExtension = () => {
  return typeof chrome !== 'undefined' && chrome.runtime?.id
}

export const isWebMode = import.meta.env.DEV && !isExtension()
```

```typescript
// services/chrome/mock.ts - Mock API
export const mockChrome = {
  bookmarks: { /* 模拟实现 */ },
  storage: { /* 模拟实现 */ },
  tabs: { /* 模拟实现 */ },
}

export function injectMockChrome() {
  if (typeof chrome === 'undefined') {
    (window as any).chrome = mockChrome
  }
}
```

**应用入口自动注入**：

```typescript
// sidepanel/main.ts
if (isWebMode) {
  injectMockChrome()  // Web 模式注入 Mock
}
createApp(App).mount('#app')
```

### 2. 书签服务模块

**设计目标**：封装 Chrome Bookmarks API，提供统一接口

```typescript
// services/chrome/index.ts
export const bookmarkService = {
  async getAll() {
    return chrome.bookmarks.getTree()
  },
  
  async search(query: string) {
    return chrome.bookmarks.search(query)
  },
  
  async create(bookmark) { /* ... */ },
  async update(id, changes) { /* ... */ },
  async remove(id) { /* ... */ },
}
```

### 3. AI 分类服务（规则引擎）

**V1 方案**：使用规则引擎模拟 AI 分类，基于关键词和 URL 模式匹配

```typescript
// services/ai/classifier.service.ts
interface CategoryRule {
  keywords: string[]
  urlPatterns: RegExp[]
  category: 'development' | 'learning' | 'entertainment' | 'other'
}

export class AIClassifier {
  rules: CategoryRule[] = [
    {
      keywords: ['github', 'code'],
      urlPatterns: [/github\.com/, /stackoverflow\.com/],
      category: 'development'
    },
    // ...
  ]
  
  classifyBookmark(bookmark) {
    // 规则匹配逻辑
  }
}
```

**未来扩展**：为真实 AI API 预留接口

### 4. 进度追踪服务

**设计方案**：通过 Content Script 注入页面，追踪滚动和视频播放进度

```typescript
// content/trackers/scroll.tracker.ts
export class ScrollTracker {
  getProgress(): number {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight
    return (window.scrollY / scrollable) * 100
  }
  
  async saveProgress() {
    chrome.runtime.sendMessage({
      type: 'SAVE_PROGRESS',
      data: { url, progress, timestamp }
    })
  }
  
  async restoreProgress() {
    // 恢复滚动位置
  }
}
```

### 5. 状态管理（Pinia）

**设计原则**：按功能模块划分 Store

```typescript
// stores/bookmark.store.ts
export const useBookmarkStore = defineStore('bookmark', () => {
  const bookmarks = ref<BookmarkTreeNode[]>([])
  const categories = ref<Map<string, Category>>(new Map())
  
  async function fetchBookmarks() {
    const tree = await bookmarkService.getAll()
    bookmarks.value = tree
    await classifyAllBookmarks()
  }
  
  return { bookmarks, categories, fetchBookmarks }
})
```

---

## 🔧 配置文件

### manifest.json（核心权限）

```json
{
  "manifest_version": 3,
  "name": "书签管家",
  "version": "1.0.0",
  "permissions": [
    "sidePanel",
    "bookmarks",
    "tabs",
    "storage",
    "scripting",
    "activeTab"
  ],
  "host_permissions": ["<all_urls>"],
  "background": {
    "service_worker": "src/background/index.ts"
  },
  "side_panel": {
    "default_path": "src/sidepanel/index.html"
  }
}
```

### vite.config.ts（双模式构建）

```typescript
export default defineConfig(({ mode }) => {
  const isExtensionMode = mode === 'extension'
  
  return {
    plugins: [
      vue(),
      // 只在插件模式启用 crx 插件
      ...(isExtensionMode ? [crx({ manifest })] : [])
    ],
    resolve: {
      alias: { '@': path.resolve(__dirname, './src') }
    }
  }
})
```

---

## 🎯 核心技术难点与解决方案

### 1. 侧边栏 API 兼容性

**问题**：Chrome 114+ 才支持 `chrome.sidePanel` API

**解决**：版本检测 + 降级方案（Popup）

### 2. 书签树递归处理

**问题**：书签是树形结构，需要扁平化处理

**解决**：递归遍历 + 扁平化工具函数

### 3. Content Script 注入时机

**问题**：进度追踪需要在适当时机注入脚本

**解决**：使用 `chrome.scripting.executeScript` 动态注入

### 4. 跨上下文通信

**问题**：Side Panel、Background、Content Script 之间通信

**解决**：统一的消息通信工具函数

```typescript
// utils/message.ts
export async function sendMessage<T>(type: string, data?: any): Promise<T> {
  return chrome.runtime.sendMessage({ type, data })
}
```

---

## 🚀 开发路线图

### Phase 1: MVP（2-3 周）

- [x] 项目初始化和基础架构
- [ ] 侧边栏容器与路由
- [ ] 书签导入和展示
- [ ] 基础搜索功能
- [ ] 常用网页管理
- [ ] 稍后再看列表
- [ ] 主题切换

### Phase 2: 智能化（3-4 周）

- [ ] 规则引擎 AI 分类
- [ ] 智能标签生成
- [ ] 滚动进度追踪
- [ ] 拖拽排序功能
- [ ] 高级搜索
- [ ] 数据导出

### Phase 3: 高级功能（2-3 周）

- [ ] 视频进度追踪
- [ ] 真实 AI 集成（预留）
- [ ] 批量操作
- [ ] 性能优化
- [ ] 测试和文档

---

## 🔍 性能优化策略

### 1. 虚拟滚动
- 书签列表数量较多时使用虚拟滚动

### 2. 懒加载
- 路由组件按需加载

### 3. 防抖/节流
- 搜索和滚动事件使用防抖

### 4. 缓存策略
- 书签数据缓存到 Chrome Storage

---

## 🐛 调试技巧

### Source Maps
```typescript
// vite.config.ts
build: {
  sourcemap: true
}
```

### 开发者工具
- **Side Panel**: 右键 → 检查
- **Background**: `chrome://extensions/` → service worker
- **Content Script**: 页面 DevTools → Sources

---

## 📚 参考资料

- [Chrome Extensions 官方文档](https://developer.chrome.com/docs/extensions/)
- [Vue 3 官方文档](https://vuejs.org/)
- [Vite 官方文档](https://vitejs.dev/)
- [Pinia 官方文档](https://pinia.vuejs.org/)
- [VueUse 官方文档](https://vueuse.org/)

---

查看 [开发进度](./todo.md) | [开发指南](./development.md) | [产品需求](./prd.md)
