# 书签管家样式设置技术方案

> **项目**: 书签管家 (Bookmark Butler)  
> **版本**: 1.0  
> **创建日期**: 2024-12-19  
> **目标**: 统一的样式系统，支持主题色设置和暗夜模式

---

## 🎨 样式架构概览

### 1. 样式文件结构

```
src/sidepanel/styles/
├── variables.scss          # 全局 CSS 变量定义
├── layout.scss            # 布局相关样式
├── tdesign-theme.scss     # TDesign 组件主题定制
└── style.scss             # 全局样式入口
```

### 2. 样式层级关系

```
┌─────────────────────────────────────────────────────────────┐
│                    全局样式入口 (style.scss)                 │
├─────────────────────────────────────────────────────────────┤
│                   CSS 变量系统 (variables.scss)              │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ 主题色变量   │ │ 布局变量     │ │ 功能色变量   │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
├─────────────────────────────────────────────────────────────┤
│                TDesign 主题定制 (tdesign-theme.scss)        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ 全局变量覆盖 │ │ 暗夜模式     │ │ 组件特定     │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
├─────────────────────────────────────────────────────────────┤
│                    布局样式 (layout.scss)                   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ 导航栏样式   │ │ 内容区域     │ │ 响应式布局   │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 主题色设置方案

### 1. CSS 变量系统

**文件**: `src/sidepanel/styles/variables.scss`

#### **主色调定义**
```scss
:root {
  // 主色调
  --color-primary: #0052d9;           // TDesign 蓝色
  --color-primary-hover: #0041b3;     // 悬停状态
  --color-primary-active: #003399;    // 激活状态
}
```

#### **背景色层级**
```scss
:root {
  // 背景色层级（从浅到深）
  --color-bg-primary: #ffffff;        // 主背景
  --color-bg-secondary: #f5f5f5;      // 次要背景
  --color-bg-hover: #f0f0f0;          // 悬停背景
  --color-bg-active: #e6e6e6;         // 激活背景
}
```

#### **文字颜色层级**
```scss
:root {
  // 文字颜色层级（从深到浅）
  --color-text-primary: #1d2129;      // 主要文字
  --color-text-secondary: #4e5969;    // 次要文字
  --color-text-tertiary: #86909c;     // 三级文字
  --color-text-disabled: #c9cdd4;     // 禁用文字
}
```

#### **功能色彩**
```scss
:root {
  // 功能色
  --color-success: #00a870;           // 成功色
  --color-warning: #ed7b2f;           // 警告色
  --color-error: #d54941;             // 错误色
}
```

### 2. 设计令牌系统

#### **间距系统**
```scss
:root {
  --spacing-xs: 4px;                  // 超小间距
  --spacing-sm: 8px;                  // 小间距
  --spacing-md: 12px;                 // 中等间距
  --spacing-lg: 16px;                 // 大间距
  --spacing-xl: 24px;                 // 超大间距
  --spacing-xxl: 32px;                // 特大间距
}
```

#### **圆角系统**
```scss
:root {
  --radius-small: 3px;                // 小圆角
  --radius-medium: 6px;               // 中等圆角
  --radius-large: 9px;                // 大圆角
}
```

#### **阴影系统**
```scss
:root {
  --shadow-small: 0 1px 3px rgba(0, 0, 0, 0.1);
  --shadow-medium: 0 2px 8px rgba(0, 0, 0, 0.12);
  --shadow-large: 0 4px 16px rgba(0, 0, 0, 0.15);
}
```

---

## 🌙 暗夜模式技术方案

### 1. 主题切换机制

**文件**: `src/sidepanel/composables/useTheme.ts`

#### **主题类型定义**
```typescript
export type Theme = 'light' | 'dark' | 'auto'
```

#### **主题检测逻辑**
- **自动模式**: 检测系统主题偏好
- **手动模式**: 用户手动选择浅色/深色
- **持久化**: 使用 Chrome Storage 保存用户选择

#### **DOM 属性设置**
```typescript
// 同时设置两个属性确保兼容性
if (actualTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark')      // 自定义样式
  document.documentElement.setAttribute('theme-mode', 'dark')      // TDesign 组件
} else {
  document.documentElement.setAttribute('theme-mode', 'light')
}
```

### 2. 自定义样式暗夜模式

**文件**: `src/sidepanel/styles/variables.scss`

#### **暗夜模式变量覆盖**
```scss
[data-theme="dark"] {
  // 背景色（深色系）
  --color-bg-primary: #191919;
  --color-bg-secondary: #242424;
  --color-bg-hover: #444444;
  --color-bg-active: #363d4c;

  // 文字颜色（浅色系）
  --color-text-primary: #ffffff;
  --color-text-secondary: #c9cdd4;
  --color-text-tertiary: #86909c;
  --color-text-disabled: #4e5969;

  // 边框颜色
  --color-border: #2e3542;
  --color-border-hover: #4e5969;

  // 主色调调整
  --color-primary: #ffffff;
  --color-primary-hover: #e5e5e5;
  --color-primary-active: #cccccc;
}
```

### 3. TDesign 组件暗夜模式

**文件**: `src/sidepanel/styles/tdesign-theme.scss`

#### **全局变量覆盖**
```scss
:root {
  // 品牌色映射
  --td-brand-color: var(--color-primary);
  --td-brand-color-hover: var(--color-primary-hover);
  --td-brand-color-active: var(--color-primary-active);
  
  // 背景色映射
  --td-bg-color-page: var(--color-bg-primary);
  --td-bg-color-container: var(--color-bg-secondary);
  --td-bg-color-container-hover: var(--color-bg-hover);
  --td-bg-color-container-active: var(--color-bg-active);
  
  // 文字颜色映射
  --td-text-color-primary: var(--color-text-primary);
  --td-text-color-secondary: var(--color-text-secondary);
  --td-text-color-placeholder: var(--color-text-tertiary);
  --td-text-color-disabled: var(--color-text-disabled);
}
```

#### **暗夜模式特定覆盖**
```scss
[data-theme="dark"],
[theme-mode="dark"] {
  // 按钮组件暗夜模式
  --td-button-default-bg-color: var(--color-bg-hover);
  --td-button-default-hover-bg-color: var(--color-bg-active);
  --td-button-default-color: #ffffff;
  --td-button-default-hover-color: #ffffff;
  --td-button-default-border-color: var(--color-border);
}
```

---

## 🔧 组件样式集成

### 1. 自定义组件样式

#### **使用 CSS 变量**
```scss
.my-component {
  background-color: var(--color-bg-primary);
  color: var(--color-text-primary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  padding: var(--spacing-md);
  
  &:hover {
    background-color: var(--color-bg-hover);
  }
}
```

#### **响应式设计**
```scss
.my-component {
  // 基础样式
  font-size: 14px;
  
  // 暗夜模式特定样式
  [data-theme="dark"] & {
    // 暗夜模式下的特殊处理
  }
}
```

### 2. TDesign 组件样式

#### **自动主题适配**
```vue
<template>
  <!-- TDesign 组件自动使用主题变量 -->
  <Button theme="default" shape="round" variant="base" size="small">
    按钮文本
  </Button>
</template>
```

#### **自定义样式类**
```scss
// 基于 TDesign 变量的自定义样式
.custom-button {
  background-color: var(--td-bg-color-container);
  color: var(--td-text-color-primary);
  border-color: var(--td-border-color);
}
```

---

## 📱 主题切换实现

### 1. 主题切换组件

**文件**: `src/sidepanel/components/Layout/SideNav.vue`

#### **切换按钮**
- 位置：右侧导航栏底部
- 图标：根据当前主题显示不同图标
- 功能：循环切换 light → dark → auto

#### **主题状态显示**
```typescript
const themeIcon = computed(() => {
  switch (currentTheme.value) {
    case "light": return SunnyIcon;
    case "dark": return MoonIcon;
    default: return DesktopIcon;
  }
})
```

### 2. 主题初始化

**文件**: `src/sidepanel/main.ts`

#### **主题初始化流程**
1. 读取用户保存的主题设置
2. 检测系统主题偏好（auto 模式）
3. 应用主题到 DOM
4. 监听系统主题变化

---

## 🎨 设计系统规范

### 1. 颜色使用规范

#### **主色调使用**
- **主要操作**: 使用 `--color-primary`
- **次要操作**: 使用 `--color-text-secondary`
- **危险操作**: 使用 `--color-error`
- **成功提示**: 使用 `--color-success`

#### **背景色使用**
- **页面背景**: 使用 `--color-bg-primary`
- **卡片背景**: 使用 `--color-bg-secondary`
- **悬停效果**: 使用 `--color-bg-hover`
- **激活状态**: 使用 `--color-bg-active`

### 2. 间距使用规范

#### **组件内间距**
- **紧凑布局**: `--spacing-xs` (4px)
- **常规布局**: `--spacing-sm` (8px)
- **宽松布局**: `--spacing-md` (12px)

#### **组件间间距**
- **相关组件**: `--spacing-lg` (16px)
- **独立组件**: `--spacing-xl` (24px)
- **页面区域**: `--spacing-xxl` (32px)

### 3. 圆角使用规范

#### **组件圆角**
- **小元素**: `--radius-small` (3px)
- **按钮/输入框**: `--radius-medium` (6px)
- **卡片/面板**: `--radius-large` (9px)

---

## 🚀 最佳实践

### 1. 样式开发规范

#### **CSS 变量优先**
- 优先使用预定义的 CSS 变量
- 避免硬编码颜色值
- 保持设计系统的一致性

#### **语义化命名**
- 使用描述性的变量名
- 遵循 BEM 命名规范
- 保持命名的一致性

### 2. 主题适配规范

#### **暗夜模式适配**
- 确保所有颜色都有暗夜模式对应
- 测试文字对比度
- 验证交互状态的可视性

#### **响应式设计**
- 使用相对单位
- 考虑不同屏幕尺寸
- 保持布局的灵活性

### 3. 性能优化

#### **CSS 变量优化**
- 减少重复的变量定义
- 使用 CSS 变量继承
- 避免深层嵌套

#### **主题切换优化**
- 使用 CSS 变量而非 JavaScript 切换
- 减少重绘和重排
- 保持切换的流畅性

---

## 📊 技术特点总结

### 1. **统一性**
- 单一的设计令牌系统
- 一致的命名规范
- 统一的主题切换机制

### 2. **可维护性**
- 模块化的样式文件
- 清晰的层级关系
- 易于扩展的变量系统

### 3. **兼容性**
- 同时支持自定义样式和 TDesign 组件
- 兼容不同的主题检测机制
- 向后兼容的 API 设计

### 4. **性能**
- 基于 CSS 变量的高效主题切换
- 最小化的重绘和重排
- 优化的样式加载顺序

通过这套完整的样式设置技术方案，书签管家实现了统一、可维护、高性能的主题系统，为用户提供了优秀的视觉体验。
