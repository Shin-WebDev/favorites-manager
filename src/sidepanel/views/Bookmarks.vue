<template>
  <div class="bookmarks-page">
    <!-- 顶部栏 -->
    <header class="page-header">
      <h1 class="page-title">书签管理</h1>
      <button class="icon-btn" title="搜索">
        <SearchIcon />
      </button>
    </header>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <button class="action-btn">
        <ImportIcon />
        <span>导入书签</span>
      </button>
      <button class="action-btn">
        <ExportIcon />
        <span>导出书签</span>
      </button>
      <button class="action-btn">
        <OrganizeIcon />
        <span>整理书签</span>
      </button>
    </div>

    <!-- 书签树 -->
    <div class="page-content">
      <div class="bookmark-tree">
        <!-- 根目录 -->
        <div class="tree-node root">
          <div class="node-header">
            <FolderIcon />
            <span class="node-title">所有书签</span>
            <span class="node-count">({{ totalCount }})</span>
          </div>
        </div>

        <!-- 分类列表 -->
        <div
          v-for="category in categories"
          :key="category.id"
          class="tree-node"
        >
          <div
            class="node-header"
            :class="{ expanded: category.expanded }"
            @click="toggleCategory(category.id)"
          >
            <ChevronIcon class="chevron" />
            <component :is="category.icon" class="node-icon" />
            <span class="node-title">{{ category.name }}</span>
            <span class="node-count">({{ category.count }})</span>
          </div>

          <!-- 子项目 -->
          <div v-show="category.expanded" class="node-children">
            <div
              v-for="bookmark in category.bookmarks"
              :key="bookmark.id"
              class="bookmark-item"
            >
              <div class="bookmark-icon">🌐</div>
              <span class="bookmark-title">{{ bookmark.title }}</span>
              <button class="more-btn">
                <MoreIcon />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加按钮 -->
    <button class="fab" title="添加新书签">
      <PlusIcon />
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

// 图标组件
const SearchIcon = {
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="11" cy="11" r="8"></circle>
      <path d="m21 21-4.35-4.35"></path>
    </svg>
  `,
};

const ImportIcon = {
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="7 10 12 15 17 10"></polyline>
      <line x1="12" y1="15" x2="12" y2="3"></line>
    </svg>
  `,
};

const ExportIcon = {
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="17 8 12 3 7 8"></polyline>
      <line x1="12" y1="3" x2="12" y2="15"></line>
    </svg>
  `,
};

const OrganizeIcon = {
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <line x1="8" y1="6" x2="21" y2="6"></line>
      <line x1="8" y1="12" x2="21" y2="12"></line>
      <line x1="8" y1="18" x2="21" y2="18"></line>
      <line x1="3" y1="6" x2="3.01" y2="6"></line>
      <line x1="3" y1="12" x2="3.01" y2="12"></line>
      <line x1="3" y1="18" x2="3.01" y2="18"></line>
    </svg>
  `,
};

const FolderIcon = {
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.5 21a3 3 0 003-3v-4.5a3 3 0 00-3-3h-15a3 3 0 00-3 3V18a3 3 0 003 3h15zM1.5 10.146V6a3 3 0 013-3h5.379a2.25 2.25 0 011.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 013 3v1.146A4.483 4.483 0 0019.5 9h-15a4.483 4.483 0 00-3 1.146z" />
    </svg>
  `,
};

const ChevronIcon = {
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path fill-rule="evenodd" d="M16.28 11.47a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 01-1.06-1.06L14.69 12 7.72 5.03a.75.75 0 011.06-1.06l7.5 7.5z" clip-rule="evenodd" />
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

const DevIcon = { template: '<span style="font-size: 20px">💻</span>' };
const StudyIcon = { template: '<span style="font-size: 20px">📚</span>' };
const EntertainIcon = { template: '<span style="font-size: 20px">🎮</span>' };
const OtherIcon = { template: '<span style="font-size: 20px">📌</span>' };

// 模拟数据
const categories = ref([
  {
    id: 1,
    name: "开发工具",
    icon: DevIcon,
    count: 12,
    expanded: true,
    bookmarks: [
      { id: 101, title: "GitHub", url: "https://github.com" },
      { id: 102, title: "Stack Overflow", url: "https://stackoverflow.com" },
      { id: 103, title: "CodePen", url: "https://codepen.io" },
    ],
  },
  {
    id: 2,
    name: "学习资源",
    icon: StudyIcon,
    count: 8,
    expanded: false,
    bookmarks: [
      { id: 201, title: "MDN Web Docs", url: "https://developer.mozilla.org" },
      { id: 202, title: "W3Schools", url: "https://www.w3schools.com" },
    ],
  },
  {
    id: 3,
    name: "娱乐",
    icon: EntertainIcon,
    count: 5,
    expanded: false,
    bookmarks: [
      { id: 301, title: "YouTube", url: "https://youtube.com" },
      { id: 302, title: "Netflix", url: "https://netflix.com" },
    ],
  },
  {
    id: 4,
    name: "其他",
    icon: OtherIcon,
    count: 3,
    expanded: false,
    bookmarks: [{ id: 401, title: "Gmail", url: "https://mail.google.com" }],
  },
]);

const totalCount = ref(28);

const toggleCategory = (id: number) => {
  const category = categories.value.find((c) => c.id === id);
  if (category) {
    category.expanded = !category.expanded;
  }
};
</script>

<style scoped lang="scss">
.bookmarks-page {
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

.action-bar {
  display: flex;
  gap: var(--spacing-sm);
  padding: var(--spacing-md) var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg-primary);
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  background: var(--color-bg-primary);
  color: var(--color-text-secondary);
  font-size: 13px;
  cursor: pointer;
  border-radius: var(--radius-medium);
  transition: all var(--transition-fast);

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    background: var(--color-bg-hover);
    border-color: var(--color-primary);
    color: var(--color-primary);
  }
}

.page-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-lg);
}

.bookmark-tree {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.tree-node {
  &.root {
    margin-bottom: var(--spacing-md);

    .node-header {
      font-weight: 600;
      color: var(--color-text-primary);
      cursor: default;

      &:hover {
        background: transparent;
      }
    }
  }
}

.node-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-medium);
  cursor: pointer;
  transition: all var(--transition-fast);
  user-select: none;

  &:hover {
    background: var(--color-bg-hover);
  }

  .chevron {
    width: 16px;
    height: 16px;
    color: var(--color-text-tertiary);
    transition: transform var(--transition-fast);
  }

  &.expanded .chevron {
    transform: rotate(90deg);
  }

  svg {
    width: 20px;
    height: 20px;
    color: var(--color-text-secondary);
  }
}

.node-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.node-title {
  flex: 1;
  font-size: 14px;
  color: var(--color-text-primary);
}

.node-count {
  font-size: 12px;
  color: var(--color-text-tertiary);
}

.node-children {
  padding-left: var(--spacing-xl);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  margin-top: var(--spacing-xs);
}

.bookmark-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-medium);
  cursor: pointer;
  transition: all var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);

    .more-btn {
      opacity: 1;
    }
  }
}

.bookmark-icon {
  font-size: 16px;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.bookmark-title {
  flex: 1;
  font-size: 13px;
  color: var(--color-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.more-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: var(--color-text-tertiary);
  cursor: pointer;
  border-radius: var(--radius-small);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all var(--transition-fast);

  svg {
    width: 16px;
    height: 16px;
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
