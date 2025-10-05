<template>
  <div class="watch-later-page">
    <!-- 顶部栏 -->
    <header class="page-header">
      <h1 class="page-title">稍后再看</h1>
      <div class="header-actions">
        <button class="icon-btn" title="搜索">
          <SearchIcon />
        </button>
        <button class="icon-btn" title="设置" @click="goToSettings">
          <SettingIcon />
        </button>
      </div>
    </header>

    <!-- 筛选标签 -->
    <div class="filter-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        :class="['tab-btn', { active: activeTab === tab.value }]"
        @click="activeTab = tab.value"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- 列表内容 -->
    <div class="page-content">
      <div v-if="watchList.length === 0" class="empty-state">
        <div class="empty-icon">📚</div>
        <p class="empty-text">暂无内容</p>
        <p class="empty-hint">点击右下角按钮添加当前页面</p>
      </div>

      <div v-else class="watch-list">
        <div v-for="item in filteredList" :key="item.id" class="watch-item">
          <div class="item-icon">🌐</div>
          <div class="item-content">
            <h3 class="item-title">{{ item.title }}</h3>
            <p class="item-url">{{ item.url }}</p>
            <div class="item-meta">
              <div class="progress-info">
                <div class="progress-bar">
                  <div
                    class="progress-fill"
                    :style="{ width: item.progress + '%' }"
                    :class="getProgressClass(item.progress)"
                  ></div>
                </div>
                <span class="progress-text">{{ item.progress }}%</span>
              </div>
              <span class="item-time">{{ item.addedTime }}</span>
            </div>
          </div>
          <button class="more-btn">
            <MoreIcon />
          </button>
        </div>
      </div>
    </div>

    <!-- 添加按钮 -->
    <button class="fab" title="添加当前页面">
      <PlusIcon />
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { SettingIcon } from "tdesign-icons-vue-next";

const router = useRouter();

// 图标组件
const SearchIcon = {
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="11" cy="11" r="8"></circle>
      <path d="m21 21-4.35-4.35"></path>
    </svg>
  `,
};

const PlusIcon = {
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  `,
};

const MoreIcon = {
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
    </svg>
  `,
};

const tabs = [
  { label: "全部", value: "all" },
  { label: "未读", value: "unread" },
  { label: "进行中", value: "reading" },
  { label: "已完成", value: "completed" },
];

const activeTab = ref("all");

// 模拟数据
const watchList = ref([
  {
    id: 1,
    title: "Vue 3 完整指南 - 从入门到精通",
    url: "https://example.com/vue-guide",
    progress: 45,
    addedTime: "2小时前",
  },
  {
    id: 2,
    title: "TypeScript 高级技巧与最佳实践",
    url: "https://example.com/typescript",
    progress: 0,
    addedTime: "昨天",
  },
  {
    id: 3,
    title: "深入理解 Vite 构建工具",
    url: "https://example.com/vite",
    progress: 100,
    addedTime: "3天前",
  },
  {
    id: 4,
    title: "Chrome 扩展开发实战",
    url: "https://example.com/chrome-ext",
    progress: 30,
    addedTime: "1周前",
  },
]);

const filteredList = computed(() => {
  if (activeTab.value === "all") return watchList.value;
  if (activeTab.value === "unread") {
    return watchList.value.filter((item) => item.progress === 0);
  }
  if (activeTab.value === "reading") {
    return watchList.value.filter(
      (item) => item.progress > 0 && item.progress < 100
    );
  }
  if (activeTab.value === "completed") {
    return watchList.value.filter((item) => item.progress === 100);
  }
  return watchList.value;
});

const getProgressClass = (progress: number) => {
  if (progress === 0) return "unread";
  if (progress === 100) return "completed";
  return "reading";
};

// 跳转到设置面板
const goToSettings = () => {
  router.push({
    path: "/settings",
    query: { module: "watchlater" },
  });
};
</script>

<style scoped lang="scss">
.watch-later-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.page-header {
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--color-bg-primary);
}

.header-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-primary);
}

.icon-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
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
  }
}

.filter-tabs {
  display: flex;
  gap: var(--spacing-sm);
  padding: var(--spacing-md) var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg-primary);
}

.tab-btn {
  padding: var(--spacing-xs) var(--spacing-md);
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
  font-size: 14px;
  cursor: pointer;
  border-radius: var(--radius-medium);
  transition: all var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);
  }

  &.active {
    background: var(--color-primary);
    color: white;
  }
}

.page-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-lg);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: var(--spacing-md);
}

.empty-icon {
  font-size: 48px;
  opacity: 0.5;
}

.empty-text {
  font-size: 16px;
  color: var(--color-text-primary);
}

.empty-hint {
  font-size: 14px;
  color: var(--color-text-tertiary);
}

.watch-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.watch-item {
  display: flex;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border-radius: var(--radius-medium);
  background: var(--color-bg-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);
    transform: translateY(-2px);
    box-shadow: var(--shadow-small);
  }
}

.item-icon {
  font-size: 24px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg-primary);
  border-radius: var(--radius-medium);
  flex-shrink: 0;
}

.item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  min-width: 0;
}

.item-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-url {
  font-size: 12px;
  color: var(--color-text-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-sm);
}

.progress-info {
  flex: 1;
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
  transition: width var(--transition-normal);

  &.unread {
    background: var(--color-text-disabled);
  }

  &.reading {
    background: var(--color-primary);
  }

  &.completed {
    background: var(--color-success);
  }
}

.progress-text {
  font-size: 12px;
  color: var(--color-text-tertiary);
  min-width: 35px;
  text-align: right;
}

.item-time {
  font-size: 12px;
  color: var(--color-text-tertiary);
  white-space: nowrap;
}

.more-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--color-text-tertiary);
  cursor: pointer;
  border-radius: var(--radius-small);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
  flex-shrink: 0;

  svg {
    width: 20px;
    height: 20px;
  }

  &:hover {
    background: var(--color-bg-primary);
    color: var(--color-primary);
  }
}

.fab {
  position: absolute;
  right: var(--spacing-lg);
  bottom: var(--spacing-lg);
  width: 56px;
  height: 56px;
  border: none;
  background: var(--color-primary);
  color: white;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-medium);
  transition: all var(--transition-fast);

  svg {
    width: 24px;
    height: 24px;
  }

  &:hover {
    background: var(--color-primary-hover);
    transform: scale(1.05);
    box-shadow: var(--shadow-large);
  }

  &:active {
    transform: scale(0.95);
  }
}
</style>
