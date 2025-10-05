# 设置面板组件

## 概述

设置面板由四个独立的Vue组件组成，每个组件负责一个特定的设置模块。这种模块化的设计便于维护和扩展。

## 组件结构

```
src/sidepanel/components/settings/
├── GeneralSettings.vue      # 通用设置
├── HomeSettings.vue         # 主页设置
├── WatchLaterSettings.vue   # 稍后再看设置
├── BookmarkSettings.vue     # 书签管理设置
└── README.md               # 说明文档
```

## 组件功能

### 1. GeneralSettings.vue - 通用设置
- **主题模式**：浅色/深色/跟随系统
- **语言设置**：中文/English
- **数据同步**：启用/禁用云端同步
- **隐私设置**：启用/禁用数据收集
- **快捷键设置**：自定义快捷键配置
- **插件版本**：显示当前版本号
- **关于我们**：跳转到项目介绍页面

### 2. HomeSettings.vue - 主页设置
- **模块显示控制**：可拖拽排序的模块开关
  - 常用网页模块
  - 稍后再看模块
  - 推荐阅读模块
  - 置顶书签模块
  - 智能推荐模块
- **智能推荐设置**：
  - 用户角色选择（程序员/设计师/产品经理/学生/其他）
  - 推荐数量（4个/6个/8个）
  - 推荐来源（AI推荐/热门网站/自定义）

### 3. WatchLaterSettings.vue - 稍后再看设置
- **状态**：功能开发中
- **计划功能**：
  - 自动添加设置
  - 进度跟踪设置
  - 显示设置
  - 清理设置

### 4. BookmarkSettings.vue - 书签管理设置
- **自动导入浏览器书签**：启用/禁用
- **导入频率**：每次启动/每天/每周/手动
- **手动导入**：立即从浏览器导入所有书签
- **导出书签**：将插件中的书签导出为HTML文件
- **书签统计**：显示总数/文件夹/链接数量
- **清理设置**：清理无效或重复的书签

## 特性

### 折叠面板
- 每个设置模块都可以折叠/展开
- 默认状态为展开
- 折叠状态会保存到本地存储

### 数据持久化
- 所有设置都会自动保存到 localStorage
- 支持设置项的实时保存
- 页面刷新后设置会保持

### 拖拽排序
- 主页设置中的模块支持拖拽排序
- 使用 HTML5 拖拽 API 实现
- 排序结果会保存到本地存储

### 响应式设计
- 适配不同屏幕尺寸
- 支持触摸设备交互
- 使用 TDesign 组件库保持一致性

## 使用方法

### 在设置页面中使用
```vue
<template>
  <div class="settings-container">
    <GeneralSettings />
    <HomeSettings />
    <WatchLaterSettings />
    <BookmarkSettings />
  </div>
</template>

<script setup>
import GeneralSettings from './components/settings/GeneralSettings.vue'
import HomeSettings from './components/settings/HomeSettings.vue'
import WatchLaterSettings from './components/settings/WatchLaterSettings.vue'
import BookmarkSettings from './components/settings/BookmarkSettings.vue'
</script>
```

### URL 导航
支持通过 URL 参数直接跳转到指定设置模块：
- `#settings=general` - 跳转到通用设置
- `#settings=home` - 跳转到主页设置
- `#settings=watchlater` - 跳转到稍后再看设置
- `#settings=bookmark` - 跳转到书签管理设置

## 开发说明

### 添加新的设置项
1. 在对应组件的 `settings` 响应式对象中添加新字段
2. 在模板中添加对应的 UI 控件
3. 添加处理函数并调用 `saveSettings()`
4. 在 `loadSettings()` 中添加加载逻辑

### 添加新的设置模块
1. 创建新的 Vue 组件文件
2. 按照现有组件的结构实现功能
3. 在设置主页面中引入并使用
4. 更新路由配置（如需要）

### 样式规范
- 使用 SCSS 编写样式
- 遵循项目的 CSS 变量规范
- 使用 TDesign 的设计语言
- 保持响应式设计

## 注意事项

1. 所有设置数据都保存在 localStorage 中
2. 组件间没有直接的数据共享，通过 localStorage 同步
3. 拖拽功能需要浏览器支持 HTML5 拖拽 API
4. 图标使用 TDesign Icons 库，确保导入正确的图标名称
