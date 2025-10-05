<template>
  <div class="settings-container">
    <!-- 设置面板标题 -->
    <div class="settings-header">
      <h2 class="settings-title">设置</h2>
    </div>

    <!-- 设置模块列表 -->
    <div class="settings-modules">
      <!-- 通用设置模块 -->
      <GeneralSettings ref="generalSettingsRef" />

      <!-- 主页设置模块 -->
      <HomeSettings ref="homeSettingsRef" />

      <!-- 稍后再看设置模块 -->
      <WatchLaterSettings ref="watchLaterSettingsRef" />

      <!-- 书签管理设置模块 -->
      <BookmarkSettings ref="bookmarkSettingsRef" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import GeneralSettings from "../components/settings/GeneralSettings.vue";
import HomeSettings from "../components/settings/HomeSettings.vue";
import WatchLaterSettings from "../components/settings/WatchLaterSettings.vue";
import BookmarkSettings from "../components/settings/BookmarkSettings.vue";

const route = useRoute();

// 组件引用
const generalSettingsRef = ref();
const homeSettingsRef = ref();
const watchLaterSettingsRef = ref();
const bookmarkSettingsRef = ref();

// 处理URL参数跳转到指定设置模块
onMounted(() => {
  const targetModule = route.query.module as string;
  if (targetModule) {
    // 延迟执行，确保组件已渲染
    setTimeout(() => {
      scrollToModule(targetModule);
    }, 100);
  }
});

const scrollToModule = (moduleName: string) => {
  // 先展开对应的模块
  let targetRef = null;
  switch (moduleName) {
    case "general":
      targetRef = generalSettingsRef.value;
      break;
    case "home":
      targetRef = homeSettingsRef.value;
      break;
    case "watchlater":
      targetRef = watchLaterSettingsRef.value;
      break;
    case "bookmark":
      targetRef = bookmarkSettingsRef.value;
      break;
  }

  if (targetRef && targetRef.expandModule) {
    targetRef.expandModule();
  }

  // 滚动到模块位置
  setTimeout(() => {
    const element = document.getElementById(`settings-module-${moduleName}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      // 添加高亮效果
      element.classList.add("highlight");
      setTimeout(() => {
        element.classList.remove("highlight");
      }, 2000);
    }
  }, 300);
};
</script>

<style scoped lang="scss">
.settings-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--color-bg-primary);
}

.settings-header {
  padding: var(--spacing-lg) var(--spacing-lg) var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg-primary);
  position: sticky;
  top: 0;
  z-index: 10;
}

.settings-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0;
}

.settings-modules {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-md) 0;
}

// 高亮效果
:deep(.highlight) {
  animation: highlight 2s ease-in-out;
}

@keyframes highlight {
  0% {
    background-color: var(--color-primary-light);
  }
  100% {
    background-color: transparent;
  }
}
</style>
