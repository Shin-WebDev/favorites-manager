<template>
  <div id="settings-module-home" class="settings-module">
    <!-- 模块标题 -->
    <div class="module-header" @click="toggleCollapse">
      <div class="module-title">
        <ChevronRightIcon
          :class="['chevron-icon', { expanded: !isCollapsed }]"
        />
        <span>主页</span>
      </div>
    </div>

    <!-- 模块内容 -->
    <div v-show="!isCollapsed" class="module-content">
      <!-- 模块显示控制 -->
      <div class="setting-section">
        <div class="section-title">模块显示控制（并且可以拖拽排序）</div>

        <div class="module-list">
          <div
            v-for="(module, index) in homeModules"
            :key="module.key"
            class="module-item"
            draggable="true"
            @dragstart="handleDragStart($event, index)"
            @dragover="handleDragOver($event)"
            @drop="handleDrop($event, index)"
          >
            <div class="module-info">
              <MoveIcon class="drag-handle" />
              <component :is="module.icon" class="module-icon" />
              <span class="module-name">{{ module.name }}</span>
            </div>
            <div class="module-control">
              <Switch
                v-model="module.visible"
                @change="handleModuleVisibilityChange(module.key, $event)"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 智能推荐设置 -->
      <div class="setting-section">
        <div class="section-title">智能推荐设置</div>

        <!-- 用户角色选择 -->
        <div class="setting-item">
          <div class="setting-label">
            <span>用户角色选择</span>
          </div>
          <div class="setting-control">
            <Select
              v-model="settings.userRole"
              :options="userRoleOptions"
              placeholder="选择用户角色"
              size="small"
              @change="handleUserRoleChange"
            />
          </div>
        </div>

        <!-- 推荐数量 -->
        <div class="setting-item">
          <div class="setting-label">
            <span>推荐数量</span>
          </div>
          <div class="setting-control">
            <Select
              v-model="settings.recommendCount"
              :options="recommendCountOptions"
              placeholder="选择推荐数量"
              size="small"
              @change="handleRecommendCountChange"
            />
          </div>
        </div>

        <!-- 推荐来源 -->
        <div class="setting-item">
          <div class="setting-label">
            <span>推荐来源</span>
          </div>
          <div class="setting-control">
            <Select
              v-model="settings.recommendSource"
              :options="recommendSourceOptions"
              placeholder="选择推荐来源"
              size="small"
              @change="handleRecommendSourceChange"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import {
  ChevronRightIcon,
  MoveIcon,
  HomeIcon,
  TimeIcon,
  BookmarkIcon,
  StarIcon,
  LightbulbIcon,
} from "tdesign-icons-vue-next";
import { Select, Switch } from "tdesign-vue-next";

// 折叠状态
const isCollapsed = ref(false);

// 主页模块配置
const homeModules = ref([
  {
    key: "favorite-sites",
    name: "常用网页模块",
    icon: HomeIcon,
    visible: true,
  },
  {
    key: "watch-later",
    name: "稍后再看模块",
    icon: TimeIcon,
    visible: true,
  },
  {
    key: "recommended-reading",
    name: "推荐阅读模块",
    icon: LightbulbIcon,
    visible: true,
  },
  {
    key: "pinned-bookmarks",
    name: "置顶书签模块",
    icon: BookmarkIcon,
    visible: true,
  },
  {
    key: "smart-recommendations",
    name: "智能推荐模块",
    icon: StarIcon,
    visible: true,
  },
]);

// 设置数据
const settings = reactive({
  userRole: "programmer",
  recommendCount: 4,
  recommendSource: "ai",
});

// 用户角色选项
const userRoleOptions = [
  { label: "程序员", value: "programmer" },
  { label: "设计师", value: "designer" },
  { label: "产品经理", value: "product-manager" },
  { label: "学生", value: "student" },
  { label: "其他", value: "other" },
];

// 推荐数量选项
const recommendCountOptions = [
  { label: "4个", value: 4 },
  { label: "6个", value: 6 },
  { label: "8个", value: 8 },
];

// 推荐来源选项
const recommendSourceOptions = [
  { label: "AI推荐", value: "ai" },
  { label: "热门网站", value: "popular" },
  { label: "自定义", value: "custom" },
];

// 拖拽相关
let draggedIndex = -1;

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
  localStorage.setItem("settings-home-collapsed", isCollapsed.value.toString());
};

// 处理模块可见性变更
const handleModuleVisibilityChange = (moduleKey: string, visible: any) => {
  const module = homeModules.value.find((m) => m.key === moduleKey);
  if (module) {
    module.visible = visible;
    saveHomeSettings();
  }
};

// 处理用户角色变更
const handleUserRoleChange = (value: any) => {
  settings.userRole = value;
  saveHomeSettings();
};

// 处理推荐数量变更
const handleRecommendCountChange = (value: any) => {
  settings.recommendCount = value;
  saveHomeSettings();
};

// 处理推荐来源变更
const handleRecommendSourceChange = (value: any) => {
  settings.recommendSource = value;
  saveHomeSettings();
};

// 拖拽开始
const handleDragStart = (event: DragEvent, index: number) => {
  draggedIndex = index;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
  }
};

// 拖拽悬停
const handleDragOver = (event: DragEvent) => {
  event.preventDefault();
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = "move";
  }
};

// 拖拽放置
const handleDrop = (event: DragEvent, dropIndex: number) => {
  event.preventDefault();

  if (draggedIndex === -1 || draggedIndex === dropIndex) {
    return;
  }

  // 重新排序模块
  const draggedModule = homeModules.value[draggedIndex];
  homeModules.value.splice(draggedIndex, 1);
  homeModules.value.splice(dropIndex, 0, draggedModule);

  draggedIndex = -1;
  saveHomeSettings();
};

// 保存主页设置
const saveHomeSettings = () => {
  const homeSettings = {
    modules: homeModules.value,
    settings: settings,
  };
  localStorage.setItem("home-settings", JSON.stringify(homeSettings));
};

// 加载主页设置
const loadHomeSettings = () => {
  const saved = localStorage.getItem("home-settings");
  if (saved) {
    const parsed = JSON.parse(saved);
    if (parsed.modules) {
      homeModules.value = parsed.modules;
    }
    if (parsed.settings) {
      Object.assign(settings, parsed.settings);
    }
  }

  // 加载折叠状态
  const collapsed = localStorage.getItem("settings-home-collapsed");
  if (collapsed) {
    isCollapsed.value = collapsed === "true";
  }
};

// 暴露方法给父组件调用
defineExpose({
  expandModule: () => {
    isCollapsed.value = false;
  },
});

onMounted(() => {
  loadHomeSettings();
});
</script>

<style scoped lang="scss">
.settings-module {
  margin-bottom: var(--spacing-lg);
  background: var(--color-bg-primary);
  border-radius: var(--radius-large);
  border: 1px solid var(--color-border);
  overflow: hidden;
}

.module-header {
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border);
  cursor: pointer;
  transition: background-color var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);
  }
}

.module-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-primary);
}

.chevron-icon {
  font-size: 16px;
  color: var(--color-text-tertiary);
  transition: transform var(--transition-fast);

  &.expanded {
    transform: rotate(90deg);
  }
}

.module-content {
  padding: var(--spacing-lg);
}

.setting-section {
  margin-bottom: var(--spacing-xl);

  &:last-child {
    margin-bottom: 0;
  }
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-md);
}

.module-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.module-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md);
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  cursor: move;
  transition: all var(--transition-fast);

  &:hover {
    background: var(--color-bg-hover);
    border-color: var(--color-primary);
  }

  &.dragging {
    opacity: 0.5;
  }
}

.module-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex: 1;
}

.drag-handle {
  font-size: 16px;
  color: var(--color-text-tertiary);
  cursor: grab;

  &:active {
    cursor: grabbing;
  }
}

.module-icon {
  font-size: 18px;
  color: var(--color-primary);
}

.module-name {
  font-size: 14px;
  color: var(--color-text-primary);
}

.module-control {
  flex-shrink: 0;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md) 0;
  border-bottom: 1px solid var(--color-border-light);

  &:last-child {
    border-bottom: none;
  }
}

.setting-label {
  flex: 1;

  > span {
    font-size: 14px;
    font-weight: 500;
    color: var(--color-text-primary);
  }
}

.setting-control {
  flex-shrink: 0;
  margin-left: var(--spacing-md);
}
</style>
