<template>
  <Dialog
    v-model:visible="dialogVisible"
    header=""
    :width="420"
    :confirm-btn="null"
    :cancel-btn="null"
    :close-btn="false"
    :footer="false"
    dialogClassName="bookmark-dialog"
    @close="handleClose"
  >
    <div class="add-bookmark-dialog">
      <!-- 顶部栏 -->
      <div class="dialog-header">
        <button class="close-btn" @click="handleClose">
          <CloseIcon />
        </button>
        <h3 class="dialog-title">添加书签</h3>
        <button class="save-btn" :disabled="!canSave" @click="handleSave">
          <CheckIcon v-if="!saving" />
          <LoadingIcon v-else class="loading-icon" />
        </button>
      </div>

      <!-- 内容区域 -->
      <div class="dialog-content">
        <div class="dialog-content-item">
          <!-- 标题输入 - 可编辑 -->
          <div class="form-section">
            <Input
              v-model="formData.title"
              placeholder="标题"
              :borderless="true"
              class="title-input"
              @focus="isTitleFocused = true"
              @blur="isTitleFocused = false"
            />
          </div>

          <!-- 网址显示 - 只读，灰色小字 -->
          <div class="form-section url-section">
            <div class="url-display">
              <LinkIcon class="url-icon" />
              <span class="url-text">{{ formData.url }}</span>
            </div>
          </div>

          <!-- 分隔线 -->
          <div class="divider"></div>

          <!-- 标签和备注输入 -->
          <div class="form-section notes-section">
            <TagTextarea
              ref="tagTextareaRef"
              v-model="formData.tagNotes"
              placeholder="添加标签和备注...（#开头为标签）"
              :min-rows="5"
              :max-rows="12"
              @blur="handleInputBlur"
            />
          </div>
        </div>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { Dialog, Input, MessagePlugin } from "tdesign-vue-next";
import {
  CheckIcon,
  CloseIcon,
  LinkIcon,
  LoadingIcon,
} from "tdesign-icons-vue-next";
import TagTextarea from "./TagTextarea.vue";

interface BookmarkFormData {
  title: string;
  url: string;
  tagNotes: string;
  tags: string[];
  notes: string;
}

interface Props {
  visible: boolean;
  title?: string;
  url?: string;
}

interface Emits {
  (e: "update:visible", value: boolean): void;
  (e: "save", data: BookmarkFormData): void;
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: "",
  url: "",
});

const emit = defineEmits<Emits>();

const dialogVisible = ref(false);
const saving = ref(false);
const isTitleFocused = ref(false);
const tagTextareaRef = ref<InstanceType<typeof TagTextarea>>();

const formData = ref<BookmarkFormData>({
  title: "",
  url: "",
  tagNotes: "",
  tags: [],
  notes: "",
});

// 是否可以保存
const canSave = computed(() => {
  return formData.value.title.trim() !== "" && formData.value.url.trim() !== "";
});

// 监听visible变化
watch(
  () => props.visible,
  (newValue) => {
    dialogVisible.value = newValue;
    if (newValue) {
      // 打开弹窗时，初始化数据
      formData.value.title = props.title || "";
      formData.value.url = props.url || "";
      formData.value.tagNotes = "";
      formData.value.tags = [];
      formData.value.notes = "";
    }
  }
);

// 监听dialogVisible变化
watch(dialogVisible, (newValue) => {
  emit("update:visible", newValue);
});

// 解析标签和备注
const parseTagsAndNotes = (content: string) => {
  const parts = content.split(/\s+/).filter((part) => part.trim());
  const tags: string[] = [];
  const notes: string[] = [];

  parts.forEach((part) => {
    if (part.startsWith("#")) {
      tags.push(part);
    } else {
      notes.push(part);
    }
  });

  formData.value.tags = tags;
  formData.value.notes = notes.join(" ");
};

// 处理输入框失焦
const handleInputBlur = () => {
  parseTagsAndNotes(formData.value.tagNotes);
};

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false;
};

// 保存书签
const handleSave = async () => {
  if (!canSave.value) {
    MessagePlugin.warning("请填写标题和网址");
    return;
  }

  // 验证URL格式
  try {
    new URL(formData.value.url);
  } catch {
    MessagePlugin.error("请输入有效的网址");
    return;
  }

  // 保存前解析一次标签和备注
  parseTagsAndNotes(formData.value.tagNotes);

  saving.value = true;

  try {
    emit("save", {
      ...formData.value,
    });

    MessagePlugin.success("书签添加成功");
    handleClose();
  } catch (error) {
    console.error("保存书签失败:", error);
    MessagePlugin.error("保存失败，请重试");
  } finally {
    saving.value = false;
  }
};
</script>

<style lang="scss">
.bookmark-dialog.t-dialog {
  padding: 0;
  .t-dialog__body {
    padding: 0;
    border-radius: var(--radius-medium);
  }
}
</style>

<style scoped lang="scss">
// 覆盖 Dialog 默认样式
:deep(.t-dialog) {
  border-radius: 16px;
  overflow: hidden;
}

.add-bookmark-dialog {
  display: flex;
  flex-direction: column;
  background: var(--color-bg-primary);
}

// 顶部栏 - iOS 风格
.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-medium) var(--radius-medium) 0 0;
}

.dialog-title {
  flex: 1;
  text-align: center;
  font-size: 17px;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0;
}

.close-btn,
.save-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;

  svg {
    width: 20px;
    height: 20px;
  }

  &:hover {
    background: var(--color-bg-hover);
  }

  &:active {
    transform: scale(0.95);
  }
}

.close-btn {
  color: var(--color-text-secondary);
}

.save-btn {
  color: var(--color-primary);
  font-weight: 600;

  &:disabled {
    color: var(--color-text-disabled);
    cursor: not-allowed;
    opacity: 0.5;

    &:hover {
      background: transparent;
    }
  }
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

// 内容区域
.dialog-content {
  padding: 16px 20px 20px;
  background: var(--color-bg-secondary);
  &-item {
    padding: var(--spacing-md);
    border-radius: var(--radius-medium);
    background: var(--color-bg-primary);
  }
}

.form-section {
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
}

// 标题输入 - 大字体
.title-input {
  :deep(.t-input) {
    font-size: 18px;
    font-weight: 600;
    padding: 4px 0;
    color: var(--color-text-primary);

    &::placeholder {
      color: var(--color-text-placeholder);
      font-weight: 500;
    }
  }
}

// URL 显示区域
.url-section {
  margin-bottom: 12px;
}

.url-display {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
}

.url-icon {
  width: 16px;
  height: 16px;
  color: var(--color-text-tertiary);
  flex-shrink: 0;
}

.url-text {
  flex: 1;
  font-size: 13px;
  color: var(--color-text-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// 分隔线
.divider {
  height: 1px;
  background: var(--color-border);
  margin: 12px 0;
}

// 备注输入区域
.notes-section {
  margin-bottom: 8px;
}

// 提示文字 - Flomo 风格
.hint-text {
  font-size: 11px;
  color: var(--color-text-placeholder);
  text-align: center;
  padding: 4px 0;
  line-height: 1.4;
}
</style>
