<template>
  <Tree
    :data="treeData"
    :keys="treeKeys"
    :expand-all="false"
    :expand-on-click-node="false"
    :checkable="false"
    :hover="true"
    :line="true"
    @click="handleTreeClick"
  >
    <template #icon="{ node }">
      <!-- 标签节点显示 # 图标 -->
      <span v-if="node.data?.type === 'tag'" class="category-icon">#</span>
      <!-- 根节点显示文件夹图标 -->
      <component
        v-else-if="node.data?.icon"
        :is="node.data.icon"
        class="tree-node-icon"
      />
      <!-- 书签节点显示空占位 -->
      <span v-else class="icon-placeholder"></span>
    </template>
    <template #label="{ node }">
      <div class="tree-node-label">
        <!-- 书签节点 -->
        <div
          v-if="node.data?.type === 'bookmark' || node.type === 'bookmark'"
          class="bookmark-node"
        >
          <img
            v-if="node.data?.favicon || node.favicon"
            :src="node.data?.favicon || node.favicon"
            class="bookmark-favicon"
            @error="handleFaviconError"
          />
          <div class="bookmark-info">
            <div class="bookmark-title">{{ node.label }}</div>
            <div v-if="node.data?.url || node.url" class="bookmark-url">
              {{ node.data?.url || node.url }}
            </div>
          </div>
        </div>
        <!-- 标签节点 -->
        <div v-else class="tag-node">
          <span class="tag-name">{{ node.label }}</span>
          <span v-if="node.data?.count || node.count" class="tag-count"
            >({{ node.data?.count || node.count }})</span
          >
        </div>
      </div>
    </template>
    <template #operations="{ node }">
      <Dropdown :min-column-width="120" trigger="click" @click.stop>
        <button class="more-btn" @click.stop>
          <MoreIcon />
        </button>
        <template #dropdown>
          <DropdownMenu>
            <!-- 置顶/取消置顶 - 根据 isPinned 状态和 showOnlyUnpin 属性决定显示 -->
            <DropdownItem
              v-if="
                node.data?.type !== 'bookmark' &&
                node.type !== 'bookmark' &&
                shouldShowPinAction(node)
              "
              @click="handleTogglePin(node)"
            >
              {{ getPinActionText(node) }}
            </DropdownItem>
            <DropdownItem
              v-if="node.data?.type !== 'bookmark' && node.type !== 'bookmark'"
              @click="handleRename(node)"
            >
              重命名
            </DropdownItem>
            <DropdownItem
              v-if="node.data?.type !== 'bookmark' && node.type !== 'bookmark'"
              @click="handleChangeIcon(node)"
            >
              更改图标
            </DropdownItem>
            <DropdownItem @click="handleDelete(node)" theme="error">
              {{
                node.data?.type === "bookmark" || node.type === "bookmark"
                  ? "删除书签"
                  : "删除标签"
              }}
            </DropdownItem>
          </DropdownMenu>
        </template>
      </Dropdown>
    </template>
  </Tree>
</template>

<script setup lang="ts">
import { Tree, Dropdown, DropdownMenu, DropdownItem } from "tdesign-vue-next";
import { MoreIcon } from "tdesign-icons-vue-next";
// 定义 TagTree 类型
interface TagTree {
  id: string;
  name: string;
  fullPath?: string;
  icon?: any;
  count?: number;
  isPinned?: boolean;
  type?: string;
  url?: string;
  favicon?: string;
  children?: TagTree[];
}

interface Props {
  treeData: TagTree[];
  showOnlyUnpin?: boolean; // 是否只显示取消置顶操作（用于置顶标签树）
}

interface Emits {
  (e: "tree-click", context: any): void;
  (e: "toggle-pin", node: any): void;
  (e: "rename", node: any): void;
  (e: "change-icon", node: any): void;
  (e: "delete", node: any): void;
  (e: "favicon-error", event: Event): void;
}

const props = withDefaults(defineProps<Props>(), {
  showOnlyUnpin: false,
});

const emit = defineEmits<Emits>();

// Tree 组件的键值配置
const treeKeys = {
  value: "id",
  label: "name",
  children: "children",
};

// 判断是否显示置顶操作
const shouldShowPinAction = (node: any): boolean => {
  if (props.showOnlyUnpin) {
    // 置顶标签树：只显示取消置顶
    return node.data?.isPinned === true || node.isPinned === true;
  } else {
    // 全部标签树：显示置顶/取消置顶
    return true;
  }
};

// 获取置顶操作文本
const getPinActionText = (node: any): string => {
  if (props.showOnlyUnpin) {
    return "取消置顶";
  } else {
    return node.data?.isPinned || node.isPinned ? "取消置顶" : "置顶";
  }
};

// Tree 事件处理
const handleTreeClick = (context: any) => {
  emit("tree-click", context);
};

// 处理 favicon 加载错误
const handleFaviconError = (e: Event) => {
  emit("favicon-error", e);
};

// 操作事件处理
const handleTogglePin = (node: any) => {
  emit("toggle-pin", node);
};

const handleRename = (node: any) => {
  emit("rename", node);
};

const handleChangeIcon = (node: any) => {
  emit("change-icon", node);
};

const handleDelete = (node: any) => {
  emit("delete", node);
};
</script>

<style scoped lang="scss">
// Tree 组件自定义样式
:deep(.t-tree) {
  .t-tree__item {
    &:hover {
      .more-btn {
        opacity: 1;
      }
    }
  }
}

// 覆盖 TDesign 默认的文件夹图标
:deep(.t-tree_icon.t-folder-icon) {
  &::before,
  &::after {
    display: none !important;
  }

  // 当有自定义图标时，隐藏默认图标
  &:has(.category-icon) {
    background: none !important;

    &::before,
    &::after {
      display: none !important;
    }
  }
}

// Tree 节点图标样式
.tree-node-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
    color: var(--color-text-secondary);
  }
}

// 图标占位符
.icon-placeholder {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  display: inline-block;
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
  position: relative;
  z-index: 1;
}

// 节点标签容器
.tree-node-label {
  flex: 1;
  min-width: 0; // 允许子元素正常收缩
}

// 标签节点样式
.tag-node {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.tag-name {
  font-size: 14px;
  color: var(--color-text-primary);
}

.tag-count {
  font-size: 12px;
  color: var(--color-text-tertiary);
}

// 书签节点样式
.bookmark-node {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-sm);
  width: 100%;
  min-width: 0;
}

.bookmark-favicon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  border-radius: var(--radius-small);
  margin-top: 2px;
}

.bookmark-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.bookmark-title {
  font-size: 14px;
  color: var(--color-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bookmark-url {
  font-size: 12px;
  color: var(--color-text-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// 更多操作按钮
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
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    background: var(--color-bg-hover);
    color: var(--color-primary);
  }
}
</style>
