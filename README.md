# 书签管家 (Bookmark Butler)

智能书签管理 Chrome 插件

## 🚀 快速开始

```bash
# 安装依赖
pnpm install

# Web 开发模式（UI 开发，支持热更新）
pnpm dev

# 插件开发模式（功能测试，使用真实 Chrome API）
pnpm dev:ext

# 生产构建
pnpm build
```

## 📖 文档

- **开发指南**: [docs/development.md](./docs/development.md) - 项目结构和开发方式
- **技术方案**: [docs/main.md](./docs/main.md) - 完整技术设计文档
- **产品需求**: [docs/prd.md](./docs/prd.md) - 产品功能说明

## 💻 两种开发模式

### 🌐 Web 模式（推荐用于 UI 开发）

```bash
pnpm dev
# 访问 http://localhost:5173
```

- ✨ 真正的热更新
- 🚀 极速开发体验
- 💡 自动使用 Mock API

### 🔌 插件模式（用于功能测试）

```bash
pnpm dev:ext
# 在 Chrome 中加载 dist 文件夹
```

1. 打开 `chrome://extensions/`
2. 开启"开发者模式"
3. 点击"加载已解压的扩展程序"
4. 选择 `dist` 文件夹

---

**技术栈**: Vue 3 · TypeScript · Vite · SCSS · Pinia

查看 [开发指南](./docs/development.md) 了解更多
