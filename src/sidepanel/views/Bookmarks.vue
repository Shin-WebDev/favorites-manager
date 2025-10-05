<template>
  <div class="bookmarks-page">
    <!-- 顶部栏 -->
    <header class="page-header">
      <h1 class="page-title">书签管理</h1>
      <div class="header-actions">
        <button class="icon-btn" title="搜索">
          <SearchIcon />
        </button>
        <button class="icon-btn" title="设置" @click="goToSettings">
          <SettingIcon />
        </button>
      </div>
    </header>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <Button theme="default" shape="round" variant="base" size="small">
        <template #icon>
          <StarIcon size="12" />
        </template>
        收藏
      </Button>

      <Button theme="default" shape="round" variant="base" size="small">
        <template #icon>
          <DownloadIcon size="12" />
        </template>
        导入
      </Button>
      <Button theme="default" shape="round" variant="base" size="small">
        <template #icon>
          <UploadIcon size="12" />
        </template>
        导出
      </Button>
    </div>

    <!-- 书签树 -->
    <div class="page-content">
      <Tree
        :data="treeData"
        :keys="treeKeys"
        :expand-all="false"
        :expand-on-click-node="false"
        :checkable="false"
        :selectable="true"
        :hover="true"
        :line="true"
        @click="handleTreeClick"
        @expand="handleTreeExpand"
      >
        <template #label="{ node }">
          <div class="tree-node-content">
            <component
              v-if="node.data.icon"
              :is="node.data.icon"
              class="tree-node-icon"
            />
            <span class="tree-node-title">{{ node.label }}</span>
            <span v-if="node.data.count" class="tree-node-count">
              ({{ node.data.count }})
            </span>
          </div>
        </template>
      </Tree>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { Button, Tree } from "tdesign-vue-next";
import {
  SearchIcon,
  DownloadIcon,
  UploadIcon,
  FolderIcon,
  StarIcon,
  SettingIcon,
} from "tdesign-icons-vue-next";

const router = useRouter();

// 跳转到设置面板
const goToSettings = () => {
  router.push({
    path: "/settings",
    query: { module: "bookmark" },
  });
};

// 分类图标组件
const DevIcon = { template: '<span class="category-icon">#</span>' };
const StudyIcon = { template: '<span class="category-icon">#</span>' };
const EntertainIcon = { template: '<span class="category-icon">#</span>' };
const OtherIcon = { template: '<span class="category-icon">#</span>' };

// Tree 组件的键值配置
const treeKeys = {
  value: "id",
  label: "name",
  children: "children",
};

// 模拟数据 - 转换为 Tree 组件格式
const treeData = ref([
  {
    id: "root",
    name: "所有书签",
    icon: FolderIcon,
    count: 28,
    children: [
      {
        id: 1,
        name: "开发工具",
        icon: DevIcon,
        count: 12,
        children: [
          {
            id: 101,
            name: "GitHub",
            url: "https://github.com",
            type: "bookmark",
          },
          {
            id: 102,
            name: "Stack Overflow",
            url: "https://stackoverflow.com",
            type: "bookmark",
          },
          {
            id: 103,
            name: "CodePen",
            url: "https://codepen.io",
            type: "bookmark",
          },
        ],
      },
      {
        id: 2,
        name: "学习资源",
        icon: StudyIcon,
        count: 8,
        children: [
          {
            id: 201,
            name: "MDN Web Docs",
            url: "https://developer.mozilla.org",
            type: "bookmark",
          },
          {
            id: 202,
            name: "W3Schools",
            url: "https://www.w3schools.com",
            type: "bookmark",
          },
        ],
      },
      {
        id: 3,
        name: "娱乐",
        icon: EntertainIcon,
        count: 5,
        children: [
          {
            id: 301,
            name: "YouTube",
            url: "https://youtube.com",
            type: "bookmark",
          },
          {
            id: 302,
            name: "Netflix",
            url: "https://netflix.com",
            type: "bookmark",
          },
        ],
      },
      {
        id: 4,
        name: "其他",
        icon: OtherIcon,
        count: 3,
        children: [
          {
            id: 401,
            name: "Gmail",
            url: "https://mail.google.com",
            type: "bookmark",
          },
        ],
      },
    ],
  },
]);

// Tree 事件处理
const handleTreeClick = (context: any) => {
  const { node } = context;
  console.log("点击节点:", node);

  // 如果是书签，打开链接
  if (node.data.type === "bookmark" && node.data.url) {
    window.open(node.data.url, "_blank");
  }
};

const handleTreeExpand = (context: any) => {
  const { node, expanded } = context;
  console.log("展开/收起节点:", node.label, expanded);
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

.header-actions {
  display: flex;
  gap: var(--spacing-sm);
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
  padding: var(--spacing-sm) var(--spacing-lg);
  background: var(--color-bg-primary);
}

.page-content {
  flex: 1;
  overflow-y: auto;
  margin: var(--spacing-lg);
  padding: var(--spacing-sm);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
}

// Tree 组件自定义样式
.tree-node-content {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  width: 100%;
}

.tree-node-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  svg {
    width: 20px;
    height: 20px;
    color: var(--color-text-secondary);
  }
}

.tree-node-title {
  flex: 1;
  font-size: 14px;
  color: var(--color-text-primary);
}

.tree-node-count {
  font-size: 12px;
  color: var(--color-text-tertiary);
  margin-left: var(--spacing-xs);
}

// 分类图标样式
.category-icon {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-secondary);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-small);
}

// 书签项样式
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
