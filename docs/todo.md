# 开发进度管理

> **项目**: 书签管家 (Bookmark Butler)  
> **开始日期**: 2024-10-03  
> **当前阶段**: Phase 1 - MVP 开发  
> **架构理念**: 本地优先 + 渐进增强 + 离线可用

---

## 📊 总体进度

- **Phase 1 (MVP)**: 🔄 进行中 - 70%
- **Phase 2 (智能化)**: ⏳ 待开始
- **Phase 3 (云端同步)**: ⏳ 待开始
- **Phase 4 (多端扩展)**: ⏳ 待开始

---

## 🎯 Phase 1: MVP 核心功能（2-3 周）

### ✅ 已完成

- [x] 项目初始化
  - [x] 创建项目结构
  - [x] 配置 Vite + Vue 3 + TypeScript
  - [x] 配置双模式开发环境
  - [x] 配置 SCSS 和 Tailwind CSS
  - [x] 编写技术文档

- [x] 基础架构
  - [x] 环境检测工具（`utils/env.ts`）
  - [x] Mock Chrome API（`services/chrome/mock.ts`）
  - [x] Chrome API 服务层（`services/chrome/index.ts`）
  - [x] manifest.json 配置

- [x] 侧边栏容器
  - [x] 创建基础布局组件（AppLayout.vue）
  - [x] 实现顶部导航栏
  - [x] 实现右侧菜单栏（SideNav.vue）
  - [x] 添加全局样式和主题系统

- [x] 路由系统
  - [x] 配置 Vue Router
  - [x] 创建路由配置文件
  - [x] 实现三个核心页面路由

- [x] 主页面板设计
  - [x] 创建主页视图组件（Home.vue）
  - [x] 设计模块化布局结构
  - [x] 实现常用网页模块
  - [x] 实现稍后再看预览模块
  - [x] 实现推荐阅读模块
  - [x] 实现置顶书签模块
  - [x] 实现智能推荐模块
  - [x] 集成 TDesign 图标系统
  - [x] 优化模块结构和功能定位

- [x] 稍后再看面板
  - [x] 创建稍后再看视图组件（WatchLater.vue）
  - [x] 实现筛选功能（全部/未读/进行中/已完成）
  - [x] 实现进度显示组件
  - [x] 实现基础操作功能
  - [x] 添加设置按钮跳转功能

- [x] 设置面板系统
  - [x] 创建设置主页面（Settings.vue）
  - [x] 实现通用设置模块（GeneralSettings.vue）
  - [x] 实现主页设置模块（HomeSettings.vue）
  - [x] 实现稍后再看设置模块（WatchLaterSettings.vue）
  - [x] 实现书签管理设置模块（BookmarkSettings.vue）
  - [x] 实现设置模块折叠/展开功能
  - [x] 实现URL参数跳转到指定设置模块
  - [x] 集成TDesign组件库
  - [x] 实现设置数据持久化

- [x] 主题系统
  - [x] 主题配置文件（CSS Variables）
  - [x] useTheme Composable
  - [x] 主题切换组件
  - [x] 主题持久化
  - [x] 系统主题跟随功能
  - [x] SideNav主题切换逻辑优化

### 🔄 进行中

- [ ] **书签管理面板** (40%)
  - [x] 创建书签管理视图组件（Bookmarks.vue）
  - [x] 实现基础树形结构展示
  - [x] 集成TDesign Tree组件
  - [x] 添加设置按钮跳转功能
  - [ ] 实现书签导入功能
  - [ ] 实现书签操作功能
  - [ ] 实现本地搜索功能
  - [ ] 实现数据持久化

### ⏳ 待开始（按优先级排序）

#### 🎯 里程碑 1：状态管理基础（优先级：🔥 最高）
> 目标：建立数据管理基础，所有功能的前置条件

- [ ] **Pinia Store 创建**
  - [ ] `useBookmarkStore.ts` - 书签数据管理
    - [ ] 书签列表状态
    - [ ] 书签 CRUD 操作
    - [ ] 书签搜索和筛选
  - [ ] `useWatchLaterStore.ts` - 稍后再看
    - [ ] 稍后再看列表状态
    - [ ] 添加/删除/标记完成
    - [ ] 进度记录和恢复
  - [ ] `useFavoriteStore.ts` - 常用网页
    - [ ] 常用网页列表状态
    - [ ] 添加/删除/排序操作
    - [ ] 图标获取和缓存
  - [ ] 状态持久化到 Chrome Storage

#### 🎯 里程碑 2：书签核心功能（优先级：🔥 高）
> 目标：实现书签的导入、展示和基础操作

- [ ] **Chrome 书签导入**
  - [ ] 调用 `chrome.bookmarks.getTree()` 获取书签
  - [ ] 递归解析书签树结构
  - [ ] 文件夹结构转换为标签系统
  - [ ] 存储到 Chrome Storage Local
  - [ ] 导入进度显示（Loading 组件）
  - [ ] 错误处理和用户提示

- [ ] **书签展示和操作**
  - [ ] 列表视图组件（默认）
  - [ ] 书签卡片组件（显示图标、标题、URL）
  - [ ] 书签详情弹窗（编辑标题、URL、标签）
  - [ ] 获取网站 favicon
  - [ ] 添加新书签功能
  - [ ] 删除书签功能
  - [ ] 编辑书签信息

#### 🎯 里程碑 3：本地搜索功能（优先级：⭐ 中）
> 目标：实现快速的本地搜索，无需后端

- [ ] **Fuse.js 集成**
  - [ ] 安装 Fuse.js 依赖
  - [ ] 配置模糊搜索选项
  - [ ] 搜索索引构建

- [ ] **搜索功能实现**
  - [ ] 搜索栏组件（TDesign Input）
  - [ ] 实时搜索（防抖优化）
  - [ ] 多维度搜索（标题、URL、标签）
  - [ ] 搜索结果高亮显示
  - [ ] 搜索历史记录（本地存储）
  - [ ] 清空搜索和重置

#### 🎯 里程碑 4：稍后再看功能（优先级：⭐ 中）
> 目标：实现稍后再看的完整功能

- [ ] **核心功能**
  - [ ] 添加当前页面到稍后再看（浏览器右键菜单）
  - [ ] 显示稍后再看列表
  - [ ] 标记为已完成/未读/进行中
  - [ ] 删除稍后再看项目

- [ ] **进度追踪（V1 简化版）**
  - [ ] 记录添加时间戳
  - [ ] 手动更新进度百分比
  - [ ] 进度条显示（不同颜色）

#### 🎯 里程碑 5：常用网页功能（优先级：⭐ 中）
> 目标：快捷访问常用网站

- [ ] **核心功能**
  - [ ] 添加常用网页（手动输入 URL）
  - [ ] 从书签中添加到常用网页
  - [ ] 删除常用网页
  - [ ] 编辑网页信息（名称、URL）
  - [ ] 拖拽排序（Vue Draggable）
  - [ ] 获取并缓存网站图标
  - [ ] 分页显示（每页 8 个）

---

## 🚀 Phase 2: 智能化与体验增强（3-4 周）

### ⏳ 待开始

#### 1. AI 智能分类（本地规则引擎）
> 目标：基于规则的智能分类，为真实 AI 预留接口

- [ ] **规则引擎设计**
  - [ ] 定义分类规则数据结构
  - [ ] URL 模式匹配（正则表达式）
  - [ ] 关键词匹配算法
  - [ ] 分类置信度计算

- [ ] **智能标签生成**
  - [ ] 从 URL 提取技术栈标签（github.com/vue → #Vue）
  - [ ] 从标题提取关键词标签
  - [ ] 生成状态标签（#待读、#已读）
  - [ ] 手动调整和确认标签

- [ ] **AI 服务抽象层**
  - [ ] `AIClassifierService` 接口定义
  - [ ] `RuleBasedClassifier` 实现（V1）
  - [ ] 预留 `OpenAIClassifier` 接口（V2）

#### 2. 阅读进度追踪（Content Script）
> 目标：自动记录和恢复阅读位置

- [ ] **Content Script 注入**
  - [ ] 配置 manifest.json content_scripts
  - [ ] 页面滚动事件监听
  - [ ] 与 Background 通信

- [ ] **滚动进度追踪**
  - [ ] 捕获当前滚动位置
  - [ ] 计算阅读百分比
  - [ ] 定时保存到 Chrome Storage
  - [ ] 页面加载时恢复位置
  - [ ] 显示"继续阅读"提示

#### 3. UI/UX 体验优化
> 目标：提升交互流畅度和视觉体验

- [ ] **交互优化**
  - [ ] 列表项拖拽排序（Vue Draggable）
  - [ ] 批量选择和操作
  - [ ] 右键菜单（Context Menu）
  - [ ] 快捷键支持（Ctrl+K 搜索）

- [ ] **视觉优化**
  - [ ] 页面切换动画（Vue Transition）
  - [ ] Loading 状态组件
  - [ ] Toast 提示组件（成功/错误/警告）
  - [ ] 空状态设计（Empty Component）
  - [ ] Skeleton 骨架屏

#### 4. 数据管理增强
> 目标：完善数据导入导出和备份

- [ ] **数据导出**
  - [ ] 导出为 HTML 格式（浏览器兼容）
  - [ ] 导出为 JSON 格式（完整数据）
  - [ ] 导出为 CSV 格式（Excel 可读）

- [ ] **数据导入**
  - [ ] 导入 HTML 书签文件
  - [ ] 导入 JSON 备份文件
  - [ ] 数据合并策略

---

## 🎨 Phase 3: 云端同步与多端扩展（4-6 周）

### ⏳ 待开始

#### 1. 云端同步基础设施
> 目标：实现多设备数据同步

- [ ] **Firebase 集成**
  - [ ] Firebase 项目搭建
  - [ ] Firestore 数据库设计
  - [ ] 用户认证系统（匿名/Google 登录）
  - [ ] 实时数据同步监听

- [ ] **同步服务层**
  - [ ] `SyncService` 接口设计
  - [ ] 增量同步算法
  - [ ] 冲突解决策略（last-write-wins）
  - [ ] 离线队列管理

- [ ] **设备管理**
  - [ ] 设备注册和识别
  - [ ] 设备列表展示
  - [ ] 远程登出设备

#### 2. 高级搜索功能
> 目标：支持复杂的搜索和筛选

- [ ] **高级搜索 UI**
  - [ ] 搜索过滤面板
  - [ ] 标签多选筛选
  - [ ] 时间范围筛选
  - [ ] 状态筛选（已读/未读）

- [ ] **搜索优化**
  - [ ] 搜索建议和自动补全
  - [ ] 热门搜索词统计
  - [ ] 搜索结果分页
  - [ ] 搜索结果排序（相关度/时间）

#### 3. 性能优化
> 目标：支持大规模书签数据

- [ ] **前端性能优化**
  - [ ] 虚拟滚动（Virtual Scroller）
  - [ ] 懒加载和预加载
  - [ ] 图片懒加载和占位符
  - [ ] 防抖和节流优化

- [ ] **数据优化**
  - [ ] 索引优化（Chrome Storage）
  - [ ] 数据压缩（Gzip）
  - [ ] 缓存策略（LRU Cache）
  - [ ] 包体积优化（Tree Shaking）

#### 4. 测试与文档
> 目标：确保代码质量和可维护性

- [ ] **自动化测试**
  - [ ] Vitest 单元测试配置
  - [ ] 核心功能单元测试
  - [ ] Playwright E2E 测试
  - [ ] 测试覆盖率报告

- [ ] **文档完善**
  - [ ] API 文档（TypeDoc）
  - [ ] 用户使用手册
  - [ ] 开发者贡献指南
  - [ ] CHANGELOG 维护

---

## 🌐 Phase 4: 多端应用扩展（6-8 周）

### ⏳ 待开始

#### 1. 移动端 App 开发
- [ ] React Native / Flutter 技术选型
- [ ] 移动端 UI 设计
- [ ] 与云端数据同步
- [ ] 应用商店发布

#### 2. Web 端开发
- [ ] 独立 Web 应用开发
- [ ] PWA 支持
- [ ] 响应式设计
- [ ] 域名和部署

#### 3. 浏览器插件扩展
- [ ] Firefox 插件适配
- [ ] Safari 插件适配
- [ ] Edge 插件发布

---

## 📝 开发计划

### ✅ Week 1 已完成（2024-12-12 ~ 2024-12-19）
- [x] 完成侧边栏容器基础布局
- [x] 实现路由系统
- [x] 创建三个核心页面的基础结构
- [x] 完成主页面板设计和模块优化
- [x] 完成稍后再看面板功能
- [x] 完成设置面板系统
- [x] 完成主题系统

### 🎯 Week 2 计划（当前周：2024-12-19 ~ 2024-12-26）
> **本周重点**：完成状态管理基础，为核心功能开发做准备

#### 核心任务
- [ ] **里程碑 1：状态管理基础** (预计 3 天)
  - [ ] Day 1: 创建 `useBookmarkStore.ts`
    - [ ] 定义书签数据类型（TypeScript Interface）
    - [ ] 实现基础状态（bookmarks、loading、error）
    - [ ] 实现 Chrome Storage 持久化
  - [ ] Day 2: 创建 `useWatchLaterStore.ts` 和 `useFavoriteStore.ts`
    - [ ] 稍后再看数据模型和状态管理
    - [ ] 常用网页数据模型和状态管理
    - [ ] 统一错误处理机制
  - [ ] Day 3: 集成和测试
    - [ ] 在视图组件中集成 Store
    - [ ] 测试数据持久化
    - [ ] 优化代码结构

- [ ] **里程碑 2 开始：书签导入功能** (预计 2 天)
  - [ ] Day 4-5: Chrome 书签 API 集成
    - [ ] 实现 `chrome.bookmarks.getTree()` 调用
    - [ ] 递归解析书签树结构
    - [ ] 实现导入按钮和 Loading 状态
    - [ ] 在书签管理面板展示导入的书签

#### 次要任务
- [ ] 优化现有组件的交互体验
- [ ] 完善错误提示和 Loading 状态
- [ ] 编写技术文档和代码注释

### 📅 Week 3 计划（2024-12-26 ~ 2025-01-02）
> **下周重点**：完成书签核心功能和搜索功能

- [ ] 完成书签展示和操作功能
- [ ] 实现本地搜索功能（Fuse.js）
- [ ] 开始稍后再看功能开发
- [ ] 开始常用网页功能开发

---

## 🐛 当前问题与阻塞

### 问题列表
*暂无*

### 技术决策待讨论
*暂无*

---

## 🎯 下一步立即执行任务

### 任务 1：创建 Pinia Store（优先级：🔥 最高）

**目标**：建立数据管理基础

**技术方案**：
```typescript
// src/stores/useBookmarkStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useBookmarkStore = defineStore('bookmark', () => {
  // 状态
  const bookmarks = ref<Bookmark[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  // 操作
  async function fetchBookmarks() {
    // 从 chrome.bookmarks 获取数据
  }
  
  async function saveToStorage() {
    // 保存到 chrome.storage.local
  }
  
  return { bookmarks, loading, error, fetchBookmarks, saveToStorage }
})
```

**文件清单**：
- `src/stores/useBookmarkStore.ts` - 书签管理
- `src/stores/useWatchLaterStore.ts` - 稍后再看
- `src/stores/useFavoriteStore.ts` - 常用网页
- `src/stores/types.ts` - 共享类型定义
- `src/stores/storage.ts` - Storage 工具函数

**预计时间**：3 天

---

### 任务 2：实现书签导入功能

**目标**：从浏览器导入书签到插件

**技术实现**：
```typescript
// src/services/chrome/bookmarks.service.ts
export class BookmarkService {
  async importFromChrome() {
    const tree = await chrome.bookmarks.getTree()
    const flatBookmarks = this.flattenTree(tree[0])
    return flatBookmarks
  }
  
  private flattenTree(node: BookmarkTreeNode): Bookmark[] {
    // 递归解析树结构
  }
}
```

**UI 组件**：
- 导入按钮（带 Loading 状态）
- 进度条组件
- 成功/失败提示

**预计时间**：2 天

---

### 任务 3：实现本地搜索功能

**目标**：快速搜索书签，无需后端

**技术方案**：使用 Fuse.js 模糊搜索
```bash
pnpm add fuse.js
```

**实现步骤**：
1. 安装和配置 Fuse.js
2. 创建搜索索引
3. 实现搜索组件（带防抖）
4. 高亮搜索结果

**预计时间**：1-2 天

---

## 📊 MVP 功能边界（最小可用产品）

### ✅ 必须包含
- [x] 侧边栏基础 UI
- [x] 路由系统
- [x] 主题切换
- [ ] 书签导入和展示
- [ ] 书签搜索
- [ ] 数据持久化

### ⭐ 应该包含（体验增强）
- [ ] 稍后再看功能（简化版：手动添加+时间戳）
- [ ] 常用网页功能（添加/删除/排序）
- [ ] 书签基础操作（添加/删除/编辑）

### 💎 可以延后（V2 功能）
- AI 智能分类（Phase 2）
- 阅读进度追踪（Phase 2）
- 云端同步（Phase 3）
- 多端应用（Phase 4）

---

## 📌 开发规范

### 代码提交规范
- `feat:` 新功能
- `fix:` 修复 bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建/工具配置

### 分支管理
- `main` - 稳定版本
- `dev` - 开发分支
- `feat/xxx` - 功能分支
- `fix/xxx` - 修复分支

### 测试要求
- 核心功能必须有单元测试
- 发布前必须手动测试完整流程
- 记录已知问题到 GitHub Issues

---

**最后更新**: 2024-10-08  
**更新人**: Dev Team  
**当前进度**: Phase 1 - 70%

