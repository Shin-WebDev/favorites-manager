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
        :title="themeTitle"
        @click="toggleTheme"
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
  DesktopIcon,
  SunnyIcon,
  MoonIcon,
  SettingIcon,
} from "tdesign-icons-vue-next";
import { useTheme } from "../../composables/useTheme";

const router = useRouter();
const route = useRoute();
const { currentTheme, toggleTheme } = useTheme();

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

// 主题图标和标题
const themeIcon = computed(() => {
  switch (currentTheme.value) {
    case "light":
      return SunnyIcon;
    case "dark":
      return MoonIcon;
    default:
      return DesktopIcon;
  }
});

const themeTitle = computed(() => {
  switch (currentTheme.value) {
    case "light":
      return "浅色模式";
    case "dark":
      return "深色模式";
    default:
      return "跟随系统";
  }
});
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
