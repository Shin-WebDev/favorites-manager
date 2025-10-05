<template>
  <div id="settings-module-watchlater" class="settings-module">
    <!-- 模块标题 -->
    <div class="module-header" @click="toggleCollapse">
      <div class="module-title">
        <ChevronRightIcon
          :class="['chevron-icon', { expanded: !isCollapsed }]"
        />
        <span>稍后再看</span>
      </div>
    </div>

    <!-- 模块内容 -->
    <div v-show="!isCollapsed" class="module-content">
      <!-- 待定状态 -->
      <div class="pending-state">
        <div class="pending-icon">
          <TimeIcon />
        </div>
        <div class="pending-title">功能开发中</div>
        <div class="pending-desc">稍后再看设置功能正在开发中，敬请期待</div>
        <div class="pending-features">
          <div class="feature-item">
            <CheckIcon class="feature-icon" />
            <span>自动添加设置</span>
          </div>
          <div class="feature-item">
            <CheckIcon class="feature-icon" />
            <span>进度跟踪设置</span>
          </div>
          <div class="feature-item">
            <CheckIcon class="feature-icon" />
            <span>显示设置</span>
          </div>
          <div class="feature-item">
            <CheckIcon class="feature-icon" />
            <span>清理设置</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { ChevronRightIcon, TimeIcon, CheckIcon } from "tdesign-icons-vue-next";

// 折叠状态
const isCollapsed = ref(false);

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
  localStorage.setItem(
    "settings-watchlater-collapsed",
    isCollapsed.value.toString()
  );
};

// 加载折叠状态
const loadCollapseState = () => {
  const collapsed = localStorage.getItem("settings-watchlater-collapsed");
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
  loadCollapseState();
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

.pending-state {
  text-align: center;
  padding: var(--spacing-xl) var(--spacing-lg);
}

.pending-icon {
  font-size: 48px;
  color: var(--color-text-tertiary);
  margin-bottom: var(--spacing-md);
}

.pending-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-sm);
}

.pending-desc {
  font-size: 14px;
  color: var(--color-text-tertiary);
  margin-bottom: var(--spacing-lg);
  line-height: 1.5;
}

.pending-features {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  max-width: 300px;
  margin: 0 auto;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-medium);
  font-size: 14px;
  color: var(--color-text-secondary);
}

.feature-icon {
  font-size: 16px;
  color: var(--color-success);
  flex-shrink: 0;
}
</style>
