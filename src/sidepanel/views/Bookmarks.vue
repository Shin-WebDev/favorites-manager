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
        <TagTree
          :tree-data="pinnedTags"
          :show-only-unpin="true"
          @tree-click="handleTreeClick"
          @toggle-pin="handleTogglePin"
          @rename="handleRename"
          @change-icon="handleChangeIcon"
          @delete="handleDelete"
          @favicon-error="handleFaviconError"
        />
      </div>

      <!-- 分隔线 -->
      <div v-if="pinnedTags.length > 0" class="divider"></div>

      <!-- 全部标签区域 -->
      <div class="all-tags-section">
        <div class="section-header">
          <FolderIcon class="section-icon" />
          <span class="section-title">全部标签</span>
        </div>
        <TagTree
          :tree-data="treeData"
          @tree-click="handleTreeClick"
          @toggle-pin="handleTogglePin"
          @rename="handleRename"
          @change-icon="handleChangeIcon"
          @delete="handleDelete"
          @favicon-error="handleFaviconError"
        />
      </div>
    </div>

    <!-- 新增书签弹窗 -->
    <AddBookmarkDialog
      v-model:visible="addDialogVisible"
      :title="currentPageTitle"
      :url="currentPageUrl"
      @save="handleSaveBookmark"
    />

    <!-- 重命名弹窗 -->
    <Dialog
      v-model:visible="renameDialogVisible"
      header="重命名标签"
      :confirm-btn="{
        content: '确定',
        theme: 'primary',
      }"
      :cancel-btn="{
        content: '取消',
        theme: 'default',
      }"
      @confirm="handleConfirmRename"
    >
      <Input
        v-model="renameValue"
        placeholder="请输入新的标签名"
        autofocus
        @enter="handleConfirmRename"
      />
    </Dialog>

    <!-- 删除标签弹窗 -->
    <Dialog
      v-model:visible="deleteTagDialogVisible"
      header="删除标签"
      :footer="false"
      width="400px"
    >
      <div class="delete-tag-dialog">
        <p class="dialog-text">
          删除标签"{{ deletingTag?.name }}"，请选择操作方式：
        </p>
        <div class="dialog-actions">
          <Button
            block
            theme="danger"
            @click="
              handleDeleteTagWithBookmarks(
                deletingTag?.path || '',
                deletingTag?.name || ''
              )
            "
          >
            删除标签及其下所有书签
          </Button>
          <Button
            block
            variant="outline"
            @click="
              handleRemoveTagOnly(
                deletingTag?.path || '',
                deletingTag?.name || ''
              )
            "
          >
            仅从书签中移除此标签
          </Button>
          <Button block variant="text" @click="deleteTagDialogVisible = false">
            取消
          </Button>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, h } from "vue";
import { useRouter } from "vue-router";
import {
  Button,
  MessagePlugin,
  Dialog,
  DialogPlugin,
  Input,
} from "tdesign-vue-next";
import {
  SearchIcon,
  FolderIcon,
  StarIcon,
  SettingIcon,
  PinIcon,
} from "tdesign-icons-vue-next";
import AddBookmarkDialog from "../components/bookmark/AddBookmarkDialog.vue";
import TagTree from "../components/bookmark/TagTree.vue";
import { useBookmarkStore } from "@/stores/useBookmarkStore";
import type { BookmarkItem } from "@/stores/types";
import type { TagTree as TagTreeType } from "../components/bookmark/types";

const router = useRouter();
const bookmarkStore = useBookmarkStore();

// 弹窗相关
const addDialogVisible = ref(false);
const currentPageTitle = ref("");
const currentPageUrl = ref("");

// 重命名弹窗相关
const renameDialogVisible = ref(false);
const renameValue = ref("");
const renamingNode = ref<any>(null);

// 删除标签弹窗相关
const deleteTagDialogVisible = ref(false);
const deletingTag = ref<{ path: string; name: string } | null>(null);

// 置顶标签管理
const pinnedTagsVersion = ref(0); // 用于触发 computed 重新计算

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
const TagIcon = {
  name: "TagIcon",
  render() {
    return h("span", { class: "category-icon" }, "#");
  },
};

// 不再需要 treeKeys，已移到 TagTree 组件中

// 使用导入的 TagTree 类型

// 判断是否为系统标签（需要过滤掉的）
const isSystemTag = (tagName: string): boolean => {
  const systemTags = [
    "书签栏",
    "Bookmarks Bar",
    "Bookmark Bar",
    "其他书签",
    "Other Bookmarks",
    "移动设备书签",
    "Mobile Bookmarks",
    "书签管理器",
    "Bookmark Manager",
  ];

  return systemTags.some(
    (systemName) =>
      tagName === systemName ||
      tagName.includes(systemName) ||
      systemName.includes(tagName)
  );
};

// 从所有书签中提取标签并构建树结构
const buildTagTree = (bookmarks: BookmarkItem[]): TagTreeType[] => {
  const tagMap = new Map<string, TagTreeType>();
  const bookmarkMap = new Map<string, BookmarkItem[]>();

  // 收集所有标签并关联书签
  bookmarks.forEach((bookmark) => {
    if (
      bookmark.tags &&
      Array.isArray(bookmark.tags) &&
      bookmark.tags.length > 0
    ) {
      bookmark.tags.forEach((tag) => {
        // 暂时不过滤系统标签，以便用户可以手动删除
        // if (isSystemTag(tag)) {
        //   return;
        // }

        // 解析标签层级，如 "#开发/前端" -> ["#开发", "#开发/前端"]
        const parts = tag.split("/");
        let currentPath = "";

        parts.forEach((part, partIndex) => {
          currentPath += (partIndex === 0 ? "" : "/") + part;
          const normalizedTag = currentPath.startsWith("#")
            ? currentPath
            : "#" + currentPath;

          // 暂时不过滤系统标签的各个层级，以便用户可以手动删除
          // const displayName =
          //   partIndex === 0
          //     ? part.startsWith("#")
          //       ? part.substring(1)
          //       : part
          //     : part;

          // if (isSystemTag(displayName)) {
          //   return;
          // }

          // 创建标签节点（如果不存在）
          if (!tagMap.has(normalizedTag)) {
            // 获取显示名称：去掉 # 号
            // 例如：#开发/前端 显示为 "开发/前端"，子标签只显示最后一级 "前端"
            let displayName = part;
            if (partIndex === 0) {
              // 第一级标签，去掉开头的 #
              displayName = part.startsWith("#") ? part.substring(1) : part;
            }

            tagMap.set(normalizedTag, {
              id: `tag-${normalizedTag}`,
              name: displayName, // 使用简化的显示名称（不带 # 号）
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
      const bookmarkNodes: TagTreeType[] = bookmarks.map((bookmark) => ({
        id: bookmark.id,
        name: bookmark.title,
        url: bookmark.url,
        favicon: bookmark.favicon,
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
  const rootTags: TagTreeType[] = [];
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

// 从标签树中查找指定路径的标签节点
const findTagInTree = (
  tree: TagTreeType[],
  tagPath: string
): TagTreeType | null => {
  for (const node of tree) {
    if (node.fullPath === tagPath && node.type === "tag") {
      return node;
    }
    if (node.children) {
      const found = findTagInTree(node.children, tagPath);
      if (found) return found;
    }
  }
  return null;
};

// 计算置顶标签
const pinnedTags = computed<TagTreeType[]>(() => {
  // 触发依赖，确保在置顶状态改变时重新计算
  pinnedTagsVersion.value;

  try {
    const pinnedTagPaths = JSON.parse(
      localStorage.getItem("pinnedTags") || "[]"
    );
    if (pinnedTagPaths.length === 0) return [];

    const allBookmarks = bookmarkStore.allBookmarks;
    const fullTagTree = buildTagTree(allBookmarks);

    // 从完整标签树中找到置顶的标签
    const pinned: TagTreeType[] = [];
    pinnedTagPaths.forEach((tagPath: string) => {
      const tagNode = findTagInTree(fullTagTree, tagPath);
      if (tagNode) {
        // 深拷贝节点并标记为置顶
        const pinnedNode = { ...tagNode, isPinned: true };
        pinned.push(pinnedNode);
      }
    });

    console.log("🌳pinnedTree", pinned);

    return pinned;
  } catch (error) {
    console.error("加载置顶标签失败:", error);
    return [];
  }
});

// 标记树中的置顶标签
const markPinnedInTree = (
  tree: TagTreeType[],
  pinnedPaths: string[]
): TagTreeType[] => {
  return tree.map((node) => {
    const newNode = { ...node };

    // 如果是标签节点，检查是否置顶
    if (newNode.type === "tag" && newNode.fullPath) {
      newNode.isPinned = pinnedPaths.includes(newNode.fullPath);
    }

    // 递归处理子节点
    if (newNode.children) {
      newNode.children = markPinnedInTree(newNode.children, pinnedPaths);
    }

    return newNode;
  });
};

// 计算全部标签树
const treeData = computed<TagTreeType[]>(() => {
  // 触发依赖
  pinnedTagsVersion.value;

  const allBookmarks = bookmarkStore.allBookmarks;
  const tagTree = buildTagTree(allBookmarks);
  console.log("🌳tagTree", tagTree);
  // 获取置顶标签路径
  try {
    const pinnedTagPaths = JSON.parse(
      localStorage.getItem("pinnedTags") || "[]"
    );
    return markPinnedInTree(tagTree, pinnedTagPaths);
  } catch (error) {
    return tagTree;
  }
});

// Tree 事件处理
const handleTreeClick = (context: any) => {
  const { node } = context;

  // 如果是书签，打开链接
  if (node.data.type === "bookmark" && node.data.url) {
    window.open(node.data.url, "_blank");
  }
};

// 处理 favicon 加载错误
const handleFaviconError = (e: Event) => {
  const img = e.target as HTMLImageElement;
  // 使用默认图标
  img.src =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23999'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z'/%3E%3C/svg%3E";
};

// 操作：置顶/取消置顶
const handleTogglePin = async (node: any) => {
  try {
    const tagPath = node.data.fullPath || node.data.name;
    const currentPinnedTags = JSON.parse(
      localStorage.getItem("pinnedTags") || "[]"
    );

    if (node.data.isPinned) {
      // 取消置顶
      const index = currentPinnedTags.indexOf(tagPath);
      if (index > -1) {
        currentPinnedTags.splice(index, 1);
      }
      node.data.isPinned = false;
      MessagePlugin.success("已取消置顶");
    } else {
      // 置顶
      if (!currentPinnedTags.includes(tagPath)) {
        currentPinnedTags.push(tagPath);
      }
      node.data.isPinned = true;
      MessagePlugin.success("已置顶");
    }

    localStorage.setItem("pinnedTags", JSON.stringify(currentPinnedTags));

    // 触发置顶标签重新计算
    pinnedTagsVersion.value++;
  } catch (error) {
    console.error("置顶操作失败:", error);
    MessagePlugin.error("操作失败，请重试");
  }
};

// 操作：重命名
const handleRename = (node: any) => {
  renamingNode.value = node;
  renameValue.value = node.label;
  renameDialogVisible.value = true;
};

// 确认重命名
const handleConfirmRename = async () => {
  if (!renamingNode.value || !renameValue.value.trim()) {
    MessagePlugin.warning("请输入新的标签名");
    return;
  }

  try {
    const oldTagPath = renamingNode.value.data.fullPath;
    const newTagName = renameValue.value.trim();

    // 获取所有书签
    const allBookmarks = bookmarkStore.customBookmarks;

    // 更新所有包含该标签的书签
    const updatedBookmarks = allBookmarks.map((bookmark: BookmarkItem) => {
      if (bookmark.tags && bookmark.tags.includes(oldTagPath)) {
        // 替换标签名
        const newTags = bookmark.tags.map((tag: string) => {
          if (tag === oldTagPath) {
            // 保持层级结构
            const parts = oldTagPath.split("/");
            parts[parts.length - 1] = newTagName;
            return parts.join("/");
          }
          return tag;
        });
        return { ...bookmark, tags: newTags, updatedAt: Date.now() };
      }
      return bookmark;
    });

    // 保存更新后的书签
    await bookmarkStore.saveAllBookmarks(updatedBookmarks);

    MessagePlugin.success("重命名成功");
    renameDialogVisible.value = false;
    renamingNode.value = null;
  } catch (error) {
    console.error("重命名失败:", error);
    MessagePlugin.error("重命名失败，请重试");
  }
};

// 操作：更改图标
const handleChangeIcon = (node: any) => {
  MessagePlugin.info(`更改图标: ${node.label}`);
  // TODO: 实现更改图标对话框
};

// 操作：删除书签
const handleDeleteBookmark = (node: any) => {
  const dialog = DialogPlugin.confirm({
    header: "删除书签",
    body: `确定要删除书签"${node.label}"吗？此操作不可恢复。`,
    confirmBtn: {
      content: "删除",
      theme: "danger",
    },
    cancelBtn: "取消",
    onConfirm: async () => {
      try {
        // 从书签列表中删除
        const allBookmarks = bookmarkStore.customBookmarks;
        const updatedBookmarks = allBookmarks.filter(
          (b: BookmarkItem) => b.id !== node.data.id
        );

        await bookmarkStore.saveAllBookmarks(updatedBookmarks);
        MessagePlugin.success("书签已删除");
        dialog.hide();
      } catch (error) {
        console.error("删除书签失败:", error);
        MessagePlugin.error("删除失败，请重试");
      }
    },
  });
};

// 操作：删除标签
const handleDeleteTag = (node: any) => {
  deletingTag.value = {
    path: node.data.fullPath,
    name: node.label,
  };
  deleteTagDialogVisible.value = true;
};

// 删除标签及其下所有书签
const handleDeleteTagWithBookmarks = async (
  tagPath: string,
  tagName: string
) => {
  try {
    console.log("🗑️ 开始删除标签:", { tagPath, tagName });

    const allBookmarks = bookmarkStore.customBookmarks;
    console.log("📊 删除前书签数量:", allBookmarks.length);

    // 过滤掉包含该标签的所有书签
    const updatedBookmarks = allBookmarks.filter((b: BookmarkItem) => {
      if (!b.tags || !Array.isArray(b.tags)) {
        return true;
      }

      // 检查是否包含该标签
      const hasTag = b.tags.some((tag) => {
        // 支持多种匹配方式
        return (
          tag === tagPath ||
          tag.includes(tagPath) ||
          tagPath.includes(tag) ||
          tag.endsWith(tagPath) ||
          tagPath.endsWith(tag)
        );
      });

      if (hasTag) {
        console.log("🗑️ 删除书签:", b.title, "标签:", b.tags);
        return false;
      }

      return true;
    });

    console.log("📊 删除后书签数量:", updatedBookmarks.length);
    console.log(
      "📊 删除了",
      allBookmarks.length - updatedBookmarks.length,
      "个书签"
    );

    await bookmarkStore.saveAllBookmarks(updatedBookmarks);
    deleteTagDialogVisible.value = false;
    MessagePlugin.success(`已删除标签"${tagName}"及其下所有书签`);
  } catch (error) {
    console.error("删除标签失败:", error);
    MessagePlugin.error("删除失败，请重试");
  }
};

// 仅从书签中移除标签
const handleRemoveTagOnly = async (tagPath: string, tagName: string) => {
  try {
    console.log("🏷️ 开始移除标签:", { tagPath, tagName });

    const allBookmarks = bookmarkStore.customBookmarks;
    console.log("📊 移除前书签数量:", allBookmarks.length);

    // 从所有书签中移除该标签
    const updatedBookmarks = allBookmarks.map((b: BookmarkItem) => {
      if (!b.tags || !Array.isArray(b.tags)) {
        return b;
      }

      // 检查是否包含该标签
      const hasTag = b.tags.some((tag) => {
        return (
          tag === tagPath ||
          tag.includes(tagPath) ||
          tagPath.includes(tag) ||
          tag.endsWith(tagPath) ||
          tagPath.endsWith(tag)
        );
      });

      if (hasTag) {
        const newTags = b.tags.filter((tag: string) => {
          return !(
            tag === tagPath ||
            tag.includes(tagPath) ||
            tagPath.includes(tag) ||
            tag.endsWith(tagPath) ||
            tagPath.endsWith(tag)
          );
        });

        console.log(
          "🏷️ 从书签移除标签:",
          b.title,
          "原标签:",
          b.tags,
          "新标签:",
          newTags
        );
        return { ...b, tags: newTags, updatedAt: Date.now() };
      }

      return b;
    });

    await bookmarkStore.saveAllBookmarks(updatedBookmarks);
    deleteTagDialogVisible.value = false;
    MessagePlugin.success(`已从书签中移除标签"${tagName}"`);
  } catch (error) {
    console.error("移除标签失败:", error);
    MessagePlugin.error("移除失败，请重试");
  }
};

// 操作：删除（统一入口）
const handleDelete = (node: any) => {
  if (node.data.type === "bookmark") {
    handleDeleteBookmark(node);
  } else {
    handleDeleteTag(node);
  }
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

// 分类图标样式
.category-icon {
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-secondary);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-small);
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

// 删除标签弹窗样式
.delete-tag-dialog {
  .dialog-text {
    margin: 0 0 20px;
    font-size: 14px;
    color: var(--color-text-primary);
    line-height: 1.5;
  }

  .dialog-actions {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
}
</style>
