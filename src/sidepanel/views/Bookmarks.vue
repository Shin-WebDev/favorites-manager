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
      <Button
        theme="default"
        shape="round"
        variant="base"
        size="small"
        @click="showAddDialog"
      >
        <template #icon>
          <StarIcon size="12" />
        </template>
        收藏
      </Button>
    </div>

    <!-- 主内容区 -->
    <div class="page-content">
      <!-- 置顶标签区域 -->
      <div v-if="pinnedTags.length > 0" class="pinned-section">
        <div class="section-header">
          <PinIcon class="section-icon" />
          <span class="section-title">置顶标签</span>
        </div>
        <Tree
          :data="pinnedTags"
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

      <!-- 分隔线 -->
      <div v-if="pinnedTags.length > 0" class="divider"></div>

      <!-- 全部标签区域 -->
      <div class="all-tags-section">
        <div class="section-header">
          <FolderIcon class="section-icon" />
          <span class="section-title">全部标签</span>
        </div>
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

    <!-- 新增书签弹窗 -->
    <AddBookmarkDialog
      v-model:visible="addDialogVisible"
      :title="currentPageTitle"
      :url="currentPageUrl"
      @save="handleSaveBookmark"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { Button, Tree, MessagePlugin } from "tdesign-vue-next";
import {
  SearchIcon,
  FolderIcon,
  StarIcon,
  SettingIcon,
  PinIcon,
} from "tdesign-icons-vue-next";
import AddBookmarkDialog from "../components/bookmark/AddBookmarkDialog.vue";
import { useBookmarkStore } from "@/stores/useBookmarkStore";
import type { BookmarkItem } from "@/stores/types";

const router = useRouter();
const bookmarkStore = useBookmarkStore();

// 弹窗相关
const addDialogVisible = ref(false);
const currentPageTitle = ref("");
const currentPageUrl = ref("");

// 跳转到设置面板
const goToSettings = () => {
  router.push({
    path: "/settings",
    query: { module: "bookmark" },
  });
};

// 显示添加书签弹窗
const showAddDialog = async () => {
  try {
    // 获取当前标签页信息
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (tab) {
      currentPageTitle.value = tab.title || "";
      currentPageUrl.value = tab.url || "";
    }
  } catch (error) {
    console.error("获取当前页面信息失败:", error);
    currentPageTitle.value = "";
    currentPageUrl.value = "";
  }

  addDialogVisible.value = true;
};

// 保存书签
const handleSaveBookmark = async (data: any) => {
  try {
    // 确保 tags 是数组
    const tags = Array.isArray(data.tags) ? data.tags : [];

    // 直接保存到本地存储，不创建浏览器书签
    const newBookmark: BookmarkItem = {
      id: `bookmark_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: data.title,
      url: data.url,
      tags: tags,
      notes: data.notes || "",
      favicon: bookmarkStore.getFaviconUrl(data.url),
      category: bookmarkStore.categorizeBookmark(data.title, data.url),
      isPinned: false,
      visitCount: 0,
      lastVisited: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // 保存到本地存储
    await bookmarkStore.saveCustomBookmark(newBookmark);

    MessagePlugin.success("书签保存成功");
    addDialogVisible.value = false;
  } catch (error) {
    console.error("保存书签失败:", error);
    MessagePlugin.error("保存失败，请重试");
  }
};

// 分类图标组件
const TagIcon = { template: '<span class="category-icon">#</span>' };

// Tree 组件的键值配置
const treeKeys = {
  value: "id",
  label: "name",
  children: "children",
};

// 从书签构建标签树结构
interface TagTree {
  id: string;
  name: string; // 显示名称（简化后的）
  fullPath?: string; // 完整路径（用于逻辑判断）
  icon?: any;
  count?: number;
  isPinned?: boolean;
  type?: string;
  url?: string;
  children?: TagTree[];
}

// 从所有书签中提取标签并构建树结构
const buildTagTree = (bookmarks: BookmarkItem[]): TagTree[] => {
  const tagMap = new Map<string, TagTree>();
  const bookmarkMap = new Map<string, BookmarkItem[]>();

  // 收集所有标签并关联书签
  bookmarks.forEach((bookmark) => {
    if (
      bookmark.tags &&
      Array.isArray(bookmark.tags) &&
      bookmark.tags.length > 0
    ) {
      bookmark.tags.forEach((tag) => {
        // 解析标签层级，如 "#开发/前端" -> ["#开发", "#开发/前端"]
        const parts = tag.split("/");
        let currentPath = "";

        parts.forEach((part, partIndex) => {
          currentPath += (partIndex === 0 ? "" : "/") + part;
          const normalizedTag = currentPath.startsWith("#")
            ? currentPath
            : "#" + currentPath;

          // 创建标签节点（如果不存在）
          if (!tagMap.has(normalizedTag)) {
            // 获取显示名称：子标签只显示最后一级名称
            // 例如：#开发/前端 显示为 "前端"，#开发 显示为 "#开发"
            const displayName = partIndex === 0 ? normalizedTag : part;

            tagMap.set(normalizedTag, {
              id: `tag-${normalizedTag}`,
              name: displayName, // 使用简化的显示名称
              fullPath: normalizedTag, // 保存完整路径用于逻辑处理
              icon: TagIcon,
              count: 0,
              type: "tag",
              children: [],
            });
            bookmarkMap.set(normalizedTag, []);
          }

          // 只将书签添加到最深层级的标签中（最后一个part）
          // 例如：#开发/前端 只添加到 #开发/前端，不添加到 #开发
          const isLeafTag = partIndex === parts.length - 1;
          if (isLeafTag) {
            const tagBookmarks = bookmarkMap.get(normalizedTag);
            if (
              tagBookmarks &&
              !tagBookmarks.find((b) => b.id === bookmark.id)
            ) {
              tagBookmarks.push(bookmark);
            }
          }
        });
      });
    }
  });

  // 统计每个标签下的书签数量并创建书签子节点
  bookmarkMap.forEach((bookmarks, tagName) => {
    const tagNode = tagMap.get(tagName);
    if (tagNode) {
      tagNode.count = bookmarks.length;

      // 为每个书签创建子节点
      const bookmarkNodes: TagTree[] = bookmarks.map((bookmark) => ({
        id: bookmark.id,
        name: bookmark.title,
        url: bookmark.url,
        icon: undefined,
        type: "bookmark",
      }));

      // 如果有子标签，将书签节点添加到最后
      if (tagNode.children) {
        tagNode.children.push(...bookmarkNodes);
      }
    }
  });

  // 构建树结构 - 使用 fullPath 而不是 name 来判断层级关系
  const rootTags: TagTree[] = [];
  const tagArray = Array.from(tagMap.values());

  tagArray.forEach((tag) => {
    // 使用 fullPath 来判断是否为根标签
    const fullPath = tag.fullPath || tag.name;
    const lastSlashIndex = fullPath.lastIndexOf("/");

    if (lastSlashIndex === -1) {
      // 根标签（没有 / 符号）
      rootTags.push(tag);
    } else {
      // 子标签 - 找到父标签并添加
      const parentTagPath = fullPath.substring(0, lastSlashIndex);
      const parentTag = tagMap.get(parentTagPath);
      if (parentTag && parentTag.children) {
        // 将子标签插入到书签节点之前
        const bookmarkNodes = parentTag.children.filter(
          (c) => c.type === "bookmark"
        );
        const tagNodes = parentTag.children.filter((c) => c.type === "tag");
        parentTag.children = [...tagNodes, tag, ...bookmarkNodes];
      }
    }
  });

  return rootTags;
};

// 计算置顶标签（暂时为空，后续可以从设置中读取）
const pinnedTags = computed<TagTree[]>(() => {
  // TODO: 从用户设置中读取置顶的标签
  return [];
});

// 计算全部标签树
const treeData = computed<TagTree[]>(() => {
  const allBookmarks = bookmarkStore.allBookmarks;
  const tagTree = buildTagTree(allBookmarks);

  return [
    {
      id: "root",
      name: "所有标签",
      icon: FolderIcon,
      count: allBookmarks.length,
      children: tagTree,
    },
  ];
});

// Tree 事件处理
const handleTreeClick = (context: any) => {
  const { node } = context;

  // 如果是书签，打开链接
  if (node.data.type === "bookmark" && node.data.url) {
    window.open(node.data.url, "_blank");
  }
};

const handleTreeExpand = (context: any) => {
  // 展开/收起节点
};

// 初始化
onMounted(async () => {
  try {
    // 加载本地存储的自定义书签
    await bookmarkStore.loadCustomBookmarks();
  } catch (error) {
    console.error("加载书签失败:", error);
  }
});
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
  padding: 0;
}

.pinned-section,
.all-tags-section {
  padding: var(--spacing-md) var(--spacing-lg);
}

.section-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
  padding: var(--spacing-xs) 0;
}

.section-icon {
  width: 16px;
  height: 16px;
  color: var(--color-text-secondary);
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.divider {
  height: 1px;
  background: var(--color-border);
  margin: var(--spacing-md) var(--spacing-lg);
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
