<template>
  <div class="home-page">
    <!-- 顶部栏 -->
    <header class="page-header">
      <h1 class="page-title">欢迎使用</h1>
      <div class="header-actions">
        <button class="icon-btn" title="搜索">
          <SearchIcon />
        </button>
        <button class="icon-btn" title="设置" @click="goToSettings">
          <SettingIcon />
        </button>
      </div>
    </header>

    <!-- 主内容区域 -->
    <div class="page-content">
      <!-- 常用网页模块 -->
      <section class="content-section">
        <div class="section-header">
          <h2 class="section-title">常用网页</h2>
          <button class="add-btn">
            <AddIcon />
          </button>
        </div>
        <div class="favorites-grid">
          <div v-for="i in 8" :key="i" class="favorite-item">
            <div class="favorite-icon">🌐</div>
            <span class="favorite-name">网站 {{ i }}</span>
          </div>
        </div>
        <div class="pagination-dots">
          <span class="dot active"></span>
          <span class="dot"></span>
          <span class="dot"></span>
        </div>
      </section>

      <!-- 稍后再看预览 -->
      <section class="content-section">
        <div class="section-header">
          <h2 class="section-title">稍后再看</h2>
          <router-link to="/watch-later" class="more-link"
            >查看全部</router-link
          >
        </div>
        <div class="watch-later-preview">
          <div class="watch-item">
            <div class="watch-info">
              <span class="watch-title">Vue 3 完整指南</span>
              <div class="watch-progress">
                <div class="progress-bar">
                  <div class="progress-fill" style="width: 45%"></div>
                </div>
                <span class="progress-text">45%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 推荐阅读模块 -->
      <section class="content-section">
        <div class="section-header">
          <h2 class="section-title">推荐阅读</h2>
        </div>
        <div class="articles-list">
          <div class="article-item">
            <div class="article-icon gradient-blue">
              <FileIcon />
            </div>
            <div class="article-content">
              <h4 class="article-title">2024年前端开发趋势分析</h4>
              <p class="article-desc">深度解析最新的前端技术发展方向</p>
            </div>
          </div>

          <div class="article-item">
            <div class="article-icon gradient-green">
              <LightbulbIcon />
            </div>
            <div class="article-content">
              <h4 class="article-title">AI辅助编程的最佳实践</h4>
              <p class="article-desc">如何有效利用AI工具提升开发效率</p>
            </div>
          </div>

          <div class="article-item">
            <div class="article-icon gradient-purple">
              <ThunderIcon />
            </div>
            <div class="article-content">
              <h4 class="article-title">React 18新特性详解</h4>
              <p class="article-desc">全面了解React 18的并发特性</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 置顶书签模块 -->
      <section class="content-section">
        <div class="section-header">
          <h2 class="section-title">置顶书签</h2>
        </div>
        <div class="bookmarks-tree">
          <!-- 根目录 -->
          <div class="bookmark-item">
            <div class="bookmark-content">
              <div class="bookmark-icon">
                <FolderIcon />
              </div>
              <span class="bookmark-name">所有书签</span>
              <span class="bookmark-count">(36)</span>
            </div>
            <button class="bookmark-action">
              <AddIcon />
            </button>
          </div>

          <!-- 开发工具 -->
          <div class="bookmark-item bookmark-sub">
            <div class="bookmark-content">
              <div class="bookmark-icon">
                <CodeIcon />
              </div>
              <span class="bookmark-name">开发工具</span>
              <span class="bookmark-count">(12)</span>
            </div>
            <button class="bookmark-action">
              <AddIcon />
            </button>
          </div>

          <!-- 开发工具子项 -->
          <div class="bookmark-item bookmark-sub-sub">
            <div class="bookmark-content">
              <div class="bookmark-icon bookmark-icon-small bg-blue">G</div>
              <span class="bookmark-name">GitHub</span>
            </div>
            <button class="bookmark-action bookmark-action-small">
              <AddIcon />
            </button>
          </div>

          <div class="bookmark-item bookmark-sub-sub">
            <div class="bookmark-content">
              <div class="bookmark-icon bookmark-icon-small bg-yellow">S</div>
              <span class="bookmark-name">Stack Overflow</span>
            </div>
            <button class="bookmark-action bookmark-action-small">
              <AddIcon />
            </button>
          </div>

          <!-- 学习资源 -->
          <div class="bookmark-item bookmark-sub">
            <div class="bookmark-content">
              <div class="bookmark-icon">
                <BookIcon />
              </div>
              <span class="bookmark-name">学习资源</span>
              <span class="bookmark-count">(8)</span>
            </div>
            <button class="bookmark-action">
              <AddIcon />
            </button>
          </div>

          <!-- 娱乐 -->
          <div class="bookmark-item bookmark-sub">
            <div class="bookmark-content">
              <div class="bookmark-icon">
                <PlayIcon />
              </div>
              <span class="bookmark-name">娱乐</span>
              <span class="bookmark-count">(6)</span>
            </div>
            <button class="bookmark-action">
              <AddIcon />
            </button>
          </div>
        </div>
      </section>

      <!-- 智能推荐模块 -->
      <section class="content-section">
        <div class="section-header">
          <h2 class="section-title">智能推荐</h2>
        </div>
        <div class="programmer-grid">
          <div class="programmer-item">
            <div class="programmer-icon gradient-blue">A</div>
            <span class="programmer-name">AI工具</span>
          </div>
          <div class="programmer-item">
            <div class="programmer-icon gradient-green">D</div>
            <span class="programmer-name">设计</span>
          </div>
          <div class="programmer-item">
            <div class="programmer-icon gradient-purple">P</div>
            <span class="programmer-name">产品</span>
          </div>
          <div class="programmer-item">
            <div class="programmer-icon gradient-orange">M</div>
            <span class="programmer-name">营销</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import {
  SearchIcon,
  SettingIcon,
  AddIcon,
  FolderIcon,
  CodeIcon,
  BookIcon,
  PlayIcon,
  FileIcon,
  LightbulbIcon,
  ThunderIcon,
} from "tdesign-icons-vue-next";

const router = useRouter();

// 跳转到设置面板
const goToSettings = () => {
  router.push({
    path: "/settings",
    query: { module: "home" },
  });
};
</script>

<style scoped lang="scss">
.home-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.page-header {
  padding: var(--spacing-lg);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--color-bg-primary);
  position: sticky;
  top: 0;
  z-index: 10;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-primary);
}

.header-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.icon-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: var(--color-text-tertiary);
  cursor: pointer;
  border-radius: var(--radius-small);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);

  svg {
    width: 20px;
    height: 20px;
  }

  &:hover {
    background: var(--color-bg-hover);
    color: var(--color-primary);
    border-radius: 50%;
  }
}

.page-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-lg);
}

.content-section {
  margin-bottom: var(--spacing-xl);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  padding: var(--spacing-md);

  &:last-child {
    margin-bottom: 0;
  }
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-primary);
}

.add-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: var(--color-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 16px;
    height: 16px;
  }
}

.more-link {
  font-size: 14px;
  color: var(--color-primary);
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

.favorites-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-sm);
}

.favorite-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm);
  border-radius: var(--radius-medium);
  cursor: pointer;
  transition: background var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);
  }
}

.favorite-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  border-radius: var(--radius-medium);
}

.favorite-name {
  font-size: 12px;
  color: var(--color-text-secondary);
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.pagination-dots {
  display: flex;
  justify-content: center;
  gap: var(--spacing-xs);
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-border);
  cursor: pointer;

  &.active {
    background: var(--color-primary);
  }
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.category-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border-radius: var(--radius-medium);
  background: var(--color-bg-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);
    transform: translateX(4px);
  }
}

.category-icon {
  font-size: 20px;
}

.category-name {
  flex: 1;
  font-size: 14px;
  color: var(--color-text-primary);
}

.category-count {
  font-size: 12px;
  color: var(--color-text-tertiary);
  background: var(--color-bg-primary);
  padding: 2px 8px;
  border-radius: 10px;
}

.watch-later-preview {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.watch-item {
  padding: var(--spacing-md);
  border-radius: var(--radius-medium);
  background: var(--color-bg-secondary);
  cursor: pointer;
  transition: background var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);
  }
}

.watch-info {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.watch-title {
  font-size: 14px;
  color: var(--color-text-primary);
}

.watch-progress {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.progress-bar {
  flex: 1;
  height: 4px;
  background: var(--color-border);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--color-primary);
  transition: width var(--transition-normal);
}

.progress-text {
  font-size: 12px;
  color: var(--color-text-tertiary);
  min-width: 35px;
  text-align: right;
}

.programmer-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
}

.programmer-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm);
  border-radius: var(--radius-medium);
  cursor: pointer;
  transition: background var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);
  }
}

.programmer-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  border-radius: var(--radius-medium);
  color: white;

  &.gradient-blue {
    background: linear-gradient(135deg, #dbeafe, #bfdbfe);
    color: #2563eb;
  }

  &.gradient-green {
    background: linear-gradient(135deg, #dcfce7, #bbf7d0);
    color: #16a34a;
  }

  &.gradient-purple {
    background: linear-gradient(135deg, #e9d5ff, #ddd6fe);
    color: #9333ea;
  }

  &.gradient-orange {
    background: linear-gradient(135deg, #fed7aa, #fdba74);
    color: #ea580c;
  }
}

.programmer-name {
  font-size: 12px;
  color: var(--color-text-secondary);
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.bookmarks-tree {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.bookmark-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-sm);
  border-radius: var(--radius-small);
  cursor: pointer;
  transition: background var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);
  }

  &.bookmark-sub {
    margin-left: var(--spacing-md);
  }

  &.bookmark-sub-sub {
    margin-left: calc(var(--spacing-md) + var(--spacing-md));
  }
}

.bookmark-content {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex: 1;
}

.bookmark-icon {
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-tertiary);

  svg {
    width: 16px;
    height: 16px;
  }

  &.bookmark-icon-small {
    width: 16px;
    height: 16px;
    border-radius: var(--radius-small);
    font-size: 10px;
    font-weight: 600;
    color: white;

    &.bg-blue {
      background: #dbeafe;
      color: #2563eb;
    }

    &.bg-yellow {
      background: #fef3c7;
      color: #d97706;
    }
  }
}

.bookmark-name {
  font-size: 14px;
  color: var(--color-text-primary);
}

.bookmark-count {
  font-size: 12px;
  color: var(--color-text-tertiary);
}

.bookmark-action {
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  color: var(--color-text-tertiary);
  cursor: pointer;
  border-radius: var(--radius-small);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);

  svg {
    width: 12px;
    height: 12px;
  }

  &:hover {
    background: var(--color-bg-hover);
    color: var(--color-text-secondary);
  }

  &.bookmark-action-small {
    width: 16px;
    height: 16px;

    svg {
      width: 10px;
      height: 10px;
    }
  }
}

.articles-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.article-item {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-md);
  padding: var(--spacing-sm);
  border-radius: var(--radius-medium);
  cursor: pointer;
  transition: background var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);
  }
}

.article-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-medium);
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
  }

  &.gradient-blue {
    background: linear-gradient(135deg, #dbeafe, #bfdbfe);
    color: #2563eb;
  }

  &.gradient-green {
    background: linear-gradient(135deg, #dcfce7, #bbf7d0);
    color: #16a34a;
  }

  &.gradient-purple {
    background: linear-gradient(135deg, #e9d5ff, #ddd6fe);
    color: #9333ea;
  }
}

.article-content {
  flex: 1;
  min-width: 0;
}

.article-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-primary);
  margin: 0 0 var(--spacing-xs) 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.article-desc {
  font-size: 12px;
  color: var(--color-text-tertiary);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
