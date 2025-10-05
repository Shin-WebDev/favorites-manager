<template>
  <nav class="side-nav">
    <div class="nav-items">
      <div
        v-for="item in navItems"
        :key="item.path"
        :class="['nav-item', { active: isActive(item.path) }]"
        :title="item.title"
        @click="navigateTo(item.path)"
      >
        <component :is="item.icon" class="nav-icon" />
      </div>
    </div>

    <!-- 底部功能区 -->
    <div class="nav-bottom">
      <!-- 主题切换 -->
      <div
        class="nav-item sub-nav-item"
        :class="{ disabled: isAutoTheme }"
        :title="themeTitle"
        @click="handleThemeClick"
      >
        <component :is="themeIcon" class="nav-icon" />
      </div>

      <!-- 用户头像 -->
      <div class="nav-item avatar-item sub-nav-item" title="个人中心">
        <UserIcon class="nav-icon" />
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import {
  HomeIcon,
  TimeIcon,
  BookmarkIcon,
  UserIcon,
  SunnyIcon,
  MoonIcon,
  SettingIcon,
} from "tdesign-icons-vue-next";
import { useTheme } from "../../hooks/useTheme";

const router = useRouter();
const route = useRoute();
const { currentTheme, setTheme } = useTheme();

const navItems = [
  {
    path: "/",
    title: "主页",
    icon: HomeIcon,
  },
  {
    path: "/watch-later",
    title: "稍后再看",
    icon: TimeIcon,
  },
  {
    path: "/bookmarks",
    title: "书签管理",
    icon: BookmarkIcon,
  },
  {
    path: "/settings",
    title: "设置",
    icon: SettingIcon,
  },
];

const isActive = (path: string) => {
  return route.path === path;
};

const navigateTo = (path: string) => {
  router.push(path);
};

// 主题图标和标题 - 只显示当前实际的主题模式
const themeIcon = computed(() => {
  // 获取实际的主题模式（如果设置为auto，则获取系统主题）
  const actualTheme = getActualTheme();
  return actualTheme === "dark" ? MoonIcon : SunnyIcon;
});

const themeTitle = computed(() => {
  // 获取实际的主题模式
  const actualTheme = getActualTheme();
  if (isAutoTheme.value) {
    return `跟随系统 (当前: ${actualTheme === "dark" ? "深色" : "浅色"})`;
  }
  return actualTheme === "dark" ? "深色模式" : "浅色模式";
});

// 检查是否为自动主题模式
const isAutoTheme = computed(() => {
  return currentTheme.value === "auto";
});

// 获取实际的主题模式
const getActualTheme = () => {
  if (currentTheme.value === "auto") {
    // 检测系统主题
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return currentTheme.value;
};

// 自定义主题切换逻辑 - 只在light和dark之间切换
const toggleTheme = () => {
  const actualTheme = getActualTheme();
  const newTheme = actualTheme === "dark" ? "light" : "dark";
  setTheme(newTheme);
};

// 处理主题点击事件
const handleThemeClick = () => {
  // 如果是自动主题模式，则跳转到设置页面
  if (isAutoTheme.value) {
    router.push({
      path: "/settings",
      query: { module: "general" },
    });
  } else {
    // 否则正常切换主题
    toggleTheme();
  }
};
</script>

<style scoped lang="scss">
.side-nav {
  width: var(--nav-width);
  min-width: var(--nav-width);
  height: 100%;
  background: var(--color-bg-secondary);
  border-left: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--spacing-md) 0;
  flex-shrink: 0;
}

.nav-items {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  width: 100%;
  align-items: center;
}

.nav-bottom {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  width: 100%;
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--color-border);
  margin-top: var(--spacing-md);
}

.nav-item {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: all var(--transition-fast);
  border-radius: var(--radius-medium);
  margin: 0 var(--spacing-xs);
  border-radius: 50%;

  :deep(.nav-icon) {
    font-size: 20px;
    color: var(--color-text-tertiary);
    transition: color var(--transition-fast);
  }

  &:hover {
    background: var(--color-bg-hover);

    :deep(.nav-icon) {
      color: var(--color-primary);
    }
  }

  &.active {
    :deep(.nav-icon) {
      color: var(--color-primary);
    }
  }

  &.avatar-item {
    margin-top: var(--spacing-xs);
  }

  &.disabled {
    opacity: 0.6;
    cursor: not-allowed;

    &:hover {
      background: transparent;

      :deep(.nav-icon) {
        color: var(--color-text-tertiary);
      }
    }
  }
}

.sub-nav-item {
  width: 20px;
  height: 20px;
}

// 确保图标在暗夜模式下正确显示
[data-theme="dark"] .side-nav {
  .nav-item {
    :deep(.nav-icon) {
      color: var(--color-text-tertiary);
    }

    &:hover {
      :deep(.nav-icon) {
        color: var(--color-primary);
      }
    }

    &.active {
      :deep(.nav-icon) {
        color: var(--color-primary);
      }
    }

    &.avatar-item {
      :deep(.nav-icon) {
        color: var(--color-primary);
      }
    }
  }
}
</style>
