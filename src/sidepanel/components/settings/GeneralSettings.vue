<template>
  <div id="settings-module-general" class="settings-module">
    <!-- 模块标题 -->
    <div class="module-header" @click="toggleCollapse">
      <div class="module-title">
        <ChevronRightIcon
          :class="['chevron-icon', { expanded: !isCollapsed }]"
        />
        <span>通用</span>
      </div>
    </div>

    <!-- 模块内容 -->
    <div v-show="!isCollapsed" class="module-content">
      <!-- 主题模式 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>主题模式</span>
        </div>
        <div class="setting-control">
          <Select
            v-model="settings.theme"
            :options="themeOptions"
            placeholder="选择主题模式"
            size="small"
            @change="handleThemeChange"
          />
        </div>
      </div>

      <!-- 语言设置 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>语言设置</span>
        </div>
        <div class="setting-control">
          <Select
            v-model="settings.language"
            :options="languageOptions"
            placeholder="选择语言"
            size="small"
            @change="handleLanguageChange"
          />
        </div>
      </div>

      <!-- 数据同步 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>数据同步</span>
          <span class="setting-desc">启用云端同步设置和数据</span>
        </div>
        <div class="setting-control">
          <Switch v-model="settings.syncEnabled" @change="handleSyncChange" />
        </div>
      </div>

      <!-- 隐私设置 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>隐私设置</span>
          <span class="setting-desc">允许收集匿名使用数据以改进产品</span>
        </div>
        <div class="setting-control">
          <Switch
            v-model="settings.privacyEnabled"
            @change="handlePrivacyChange"
          />
        </div>
      </div>

      <!-- 快捷键设置 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>快捷键设置</span>
        </div>
        <div class="setting-control">
          <Button variant="outline" size="small" @click="openShortcutSettings">
            配置快捷键
          </Button>
        </div>
      </div>

      <!-- 插件版本 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>插件版本</span>
        </div>
        <div class="setting-control">
          <span class="version-text">{{ version }}</span>
        </div>
      </div>

      <!-- 关于我们 -->
      <div class="setting-item">
        <div class="setting-label">
          <span>关于我们</span>
        </div>
        <div class="setting-control">
          <Button variant="outline" size="small" @click="openAboutPage">
            查看详情
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { ChevronRightIcon } from "tdesign-icons-vue-next";
import { Select, Switch, Button } from "tdesign-vue-next";
import { useTheme } from "../../composables/useTheme";

const { currentTheme, setTheme } = useTheme();

// 折叠状态
const isCollapsed = ref(false);

// 设置数据
const settings = reactive({
  theme: currentTheme.value,
  language: "zh-CN",
  syncEnabled: false,
  privacyEnabled: false,
});

// 版本信息
const version = ref("1.0.0");

// 主题选项
const themeOptions = [
  { label: "浅色模式", value: "light" },
  { label: "深色模式", value: "dark" },
  { label: "跟随系统", value: "auto" },
];

// 语言选项
const languageOptions = [
  { label: "中文", value: "zh-CN" },
  { label: "English", value: "en-US" },
];

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
  // 保存折叠状态到本地存储
  localStorage.setItem(
    "settings-general-collapsed",
    isCollapsed.value.toString()
  );
};

// 处理主题变更
const handleThemeChange = (value: any) => {
  setTheme(value as "light" | "dark" | "auto");
  saveSettings();
};

// 处理语言变更
const handleLanguageChange = (value: any) => {
  settings.language = value;
  saveSettings();
};

// 处理同步设置变更
const handleSyncChange = (value: any) => {
  settings.syncEnabled = value;
  saveSettings();
};

// 处理隐私设置变更
const handlePrivacyChange = (value: any) => {
  settings.privacyEnabled = value;
  saveSettings();
};

// 打开快捷键设置
const openShortcutSettings = () => {
  // TODO: 实现快捷键设置弹窗
  console.log("打开快捷键设置");
};

// 打开关于页面
const openAboutPage = () => {
  // TODO: 实现关于页面
  console.log("打开关于页面");
};

// 保存设置
const saveSettings = () => {
  localStorage.setItem("general-settings", JSON.stringify(settings));
};

// 加载设置
const loadSettings = () => {
  const saved = localStorage.getItem("general-settings");
  if (saved) {
    const parsed = JSON.parse(saved);
    Object.assign(settings, parsed);
  }

  // 加载折叠状态
  const collapsed = localStorage.getItem("settings-general-collapsed");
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
  loadSettings();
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

.version-text {
  font-size: 12px;
  color: var(--color-text-tertiary);
  font-family: monospace;
}
</style>
