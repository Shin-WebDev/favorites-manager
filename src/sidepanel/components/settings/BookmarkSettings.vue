<template>
  <div id="settings-module-bookmark" class="settings-module">
    <!-- 模块标题 -->
    <div class="module-header" @click="toggleCollapse">
      <div class="module-title">
        <ChevronRightIcon
          :class="['chevron-icon', { expanded: !isCollapsed }]"
        />
        <span>书签管理</span>
      </div>
    </div>

    <!-- 模块内容 -->
    <div v-show="!isCollapsed" class="module-content">
      <!-- 自动导入浏览器书签 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>自动导入浏览器书签</span>
          <span class="setting-desc">自动同步浏览器原生书签到插件中</span>
        </div>
        <div class="setting-control">
          <Switch
            v-model="settings.autoImport"
            @change="handleAutoImportChange"
          />
        </div>
      </div>

      <!-- 导入频率 -->
      <div v-if="settings.autoImport" class="setting-item">
        <div class="setting-label">
          <span>导入频率</span>
        </div>
        <div class="setting-control">
          <Select
            v-model="settings.importFrequency"
            :options="importFrequencyOptions"
            placeholder="选择导入频率"
            size="small"
            @change="handleImportFrequencyChange"
          />
        </div>
      </div>

      <!-- 手动导入按钮 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>手动导入</span>
          <span class="setting-desc">立即从浏览器导入所有书签</span>
        </div>
        <div class="setting-control">
          <Button
            variant="outline"
            size="small"
            :loading="isImporting"
            @click="handleManualImport"
          >
            {{ isImporting ? "导入中..." : "立即导入" }}
          </Button>
        </div>
      </div>

      <!-- 导出书签 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>导出书签</span>
          <span class="setting-desc">将插件中的书签导出为HTML文件</span>
        </div>
        <div class="setting-control">
          <Button
            variant="outline"
            size="small"
            :loading="isExporting"
            @click="handleExport"
          >
            {{ isExporting ? "导出中..." : "导出书签" }}
          </Button>
        </div>
      </div>

      <!-- 书签统计信息 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>书签统计</span>
          <span class="setting-desc">当前插件中的书签数量统计</span>
        </div>
        <div class="setting-control">
          <div class="bookmark-stats">
            <div class="stat-item">
              <span class="stat-label">总数</span>
              <span class="stat-value">{{ bookmarkStats.total }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">文件夹</span>
              <span class="stat-value">{{ bookmarkStats.folders }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">链接</span>
              <span class="stat-value">{{ bookmarkStats.links }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 清理设置 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>清理设置</span>
          <span class="setting-desc">清理无效或重复的书签</span>
        </div>
        <div class="setting-control">
          <Button variant="outline" size="small" @click="handleCleanup">
            清理书签
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { ChevronRightIcon } from "tdesign-icons-vue-next";
import { Switch, Select, Button, MessagePlugin } from "tdesign-vue-next";

// 折叠状态
const isCollapsed = ref(false);

// 加载状态
const isImporting = ref(false);
const isExporting = ref(false);

// 设置数据
const settings = reactive({
  autoImport: true,
  importFrequency: "startup",
});

// 书签统计
const bookmarkStats = reactive({
  total: 0,
  folders: 0,
  links: 0,
});

// 导入频率选项
const importFrequencyOptions = [
  { label: "每次启动", value: "startup" },
  { label: "每天", value: "daily" },
  { label: "每周", value: "weekly" },
  { label: "手动", value: "manual" },
];

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
  localStorage.setItem(
    "settings-bookmark-collapsed",
    isCollapsed.value.toString()
  );
};

// 处理自动导入变更
const handleAutoImportChange = (value: any) => {
  settings.autoImport = value;
  saveBookmarkSettings();

  if (value) {
    MessagePlugin.success("已启用自动导入书签");
  } else {
    MessagePlugin.info("已禁用自动导入书签");
  }
};

// 处理导入频率变更
const handleImportFrequencyChange = (value: any) => {
  settings.importFrequency = value;
  saveBookmarkSettings();
  MessagePlugin.success(`导入频率已设置为：${getFrequencyLabel(value)}`);
};

// 获取频率标签
const getFrequencyLabel = (value: string) => {
  const option = importFrequencyOptions.find((opt) => opt.value === value);
  return option ? option.label : value;
};

// 处理手动导入
const handleManualImport = async () => {
  isImporting.value = true;

  try {
    // TODO: 实现实际的书签导入逻辑
    await new Promise((resolve) => setTimeout(resolve, 2000)); // 模拟导入过程

    // 更新统计信息
    updateBookmarkStats();

    MessagePlugin.success("书签导入成功");
  } catch (error) {
    MessagePlugin.error("书签导入失败");
    console.error("Import error:", error);
  } finally {
    isImporting.value = false;
  }
};

// 处理导出
const handleExport = async () => {
  isExporting.value = true;

  try {
    // TODO: 实现实际的书签导出逻辑
    await new Promise((resolve) => setTimeout(resolve, 1500)); // 模拟导出过程

    MessagePlugin.success("书签导出成功");
  } catch (error) {
    MessagePlugin.error("书签导出失败");
    console.error("Export error:", error);
  } finally {
    isExporting.value = false;
  }
};

// 处理清理
const handleCleanup = () => {
  // TODO: 实现书签清理逻辑
  MessagePlugin.info("书签清理功能开发中");
};

// 更新书签统计
const updateBookmarkStats = () => {
  // TODO: 从实际数据源获取统计信息
  bookmarkStats.total = 156;
  bookmarkStats.folders = 12;
  bookmarkStats.links = 144;
};

// 保存书签设置
const saveBookmarkSettings = () => {
  localStorage.setItem("bookmark-settings", JSON.stringify(settings));
};

// 加载书签设置
const loadBookmarkSettings = () => {
  const saved = localStorage.getItem("bookmark-settings");
  if (saved) {
    const parsed = JSON.parse(saved);
    Object.assign(settings, parsed);
  }

  // 加载折叠状态
  const collapsed = localStorage.getItem("settings-bookmark-collapsed");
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
  loadBookmarkSettings();
  updateBookmarkStats();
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
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);

  > span:first-child {
    font-size: 14px;
    font-weight: 500;
    color: var(--color-text-primary);
  }
}

.setting-desc {
  font-size: 12px;
  color: var(--color-text-tertiary);
}

.setting-control {
  flex-shrink: 0;
  margin-left: var(--spacing-md);
}

.bookmark-stats {
  display: flex;
  gap: var(--spacing-lg);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
}

.stat-label {
  font-size: 12px;
  color: var(--color-text-tertiary);
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-primary);
}
</style>
