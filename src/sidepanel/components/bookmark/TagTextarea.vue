<template>
  <div class="tag-textarea">
    <div class="editor-wrapper">
      <!-- 自定义 placeholder 滚动效果 -->
      <div v-if="showPlaceholder" class="placeholder-container">
        <div
          class="placeholder-slider"
          :class="{ 'is-animating': isAnimating }"
        >
          <div class="placeholder-item">
            {{ placeholders[currentPlaceholderIndex] }}
          </div>
          <div class="placeholder-item">
            {{ placeholders[nextPlaceholderIndex] }}
          </div>
        </div>
      </div>

      <!-- 可编辑内容区域 -->
      <div
        ref="editorRef"
        class="tag-editor"
        contenteditable="true"
        @input="handleInput"
        @blur="handleBlur"
        @focus="handleFocus"
        @keydown="handleKeydown"
        @compositionstart="handleCompositionStart"
        @compositionend="handleCompositionEnd"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, nextTick } from "vue";

interface Props {
  modelValue?: string;
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
}

interface Emits {
  (e: "update:modelValue", value: string): void;
  (e: "blur"): void;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: "",
  placeholder: "请输入内容",
  minRows: 3,
  maxRows: 8,
});

const emit = defineEmits<Emits>();

const editorRef = ref<HTMLDivElement>();
const isFocused = ref(false);
const isComposing = ref(false); // 是否正在使用输入法

// Placeholder 提示文字列表
const placeholders = [
  "添加标签和备注...",
  "#开头输入标签，支持 #开发/前端 设置子标签",
];
const currentPlaceholderIndex = ref(0);
const nextPlaceholderIndex = ref(1);
const isAnimating = ref(false);
const showPlaceholder = ref(true);
let placeholderTimer: ReturnType<typeof setInterval> | null = null;

// 获取纯文本内容
const getTextContent = (): string => {
  if (!editorRef.value) return "";
  return editorRef.value.innerText || "";
};

// 渲染带高亮的内容
const renderContent = (text: string) => {
  if (!editorRef.value) return;

  // 保存当前光标位置
  const selection = window.getSelection();
  let cursorPosition = 0;
  if (selection && selection.rangeCount > 0) {
    const range = selection.getRangeAt(0);
    cursorPosition = range.startOffset;
    const preCaretRange = range.cloneRange();
    preCaretRange.selectNodeContents(editorRef.value);
    preCaretRange.setEnd(range.endContainer, range.endOffset);
    cursorPosition = preCaretRange.toString().length;
  }

  // 解析并渲染内容
  const parts = text.split(/(\s+)/);
  let html = "";

  parts.forEach((part) => {
    if (part.match(/\s+/)) {
      // 保留空格和换行
      html += part.replace(/ /g, "&nbsp;").replace(/\n/g, "<br>");
    } else if (part.startsWith("#") && part.length > 1) {
      // 标签显示为蓝色
      html += `<span class="tag-highlight">${escapeHtml(part)}</span>`;
    } else if (part) {
      // 普通文本
      html += `<span class="text-normal">${escapeHtml(part)}</span>`;
    }
  });

  editorRef.value.innerHTML = html || "";

  // 恢复光标位置
  nextTick(() => {
    if (editorRef.value && cursorPosition > 0) {
      restoreCursor(editorRef.value, cursorPosition);
    }
  });
};

// HTML转义
const escapeHtml = (text: string): string => {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

// 恢复光标位置
const restoreCursor = (element: HTMLElement, position: number) => {
  const selection = window.getSelection();
  if (!selection) return;

  let currentPos = 0;
  let targetNode: Node | null = null;
  let targetOffset = 0;

  const findPosition = (node: Node): boolean => {
    if (node.nodeType === Node.TEXT_NODE) {
      const textLength = node.textContent?.length || 0;
      if (currentPos + textLength >= position) {
        targetNode = node;
        targetOffset = position - currentPos;
        return true;
      }
      currentPos += textLength;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      for (let i = 0; i < node.childNodes.length; i++) {
        if (findPosition(node.childNodes[i])) {
          return true;
        }
      }
    }
    return false;
  };

  findPosition(element);

  if (targetNode) {
    const range = document.createRange();
    range.setStart(targetNode, targetOffset);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  }
};

// 处理输入
const handleInput = () => {
  const text = getTextContent();
  emit("update:modelValue", text);

  // 有内容时隐藏 placeholder，清空时显示并重启轮播
  const isEmpty = !text || text.trim() === "";
  const wasEmpty = showPlaceholder.value;
  showPlaceholder.value = isEmpty;

  // 只在状态改变时才启动/停止轮播
  if (isEmpty && !wasEmpty) {
    // 从有内容变为空，重新开始轮播
    startPlaceholderRotation();
  } else if (!isEmpty && wasEmpty) {
    // 从空变为有内容，停止轮播
    stopPlaceholderRotation();
  }

  // 如果正在使用输入法，不进行实时渲染
  if (!isComposing.value) {
    renderContent(text);
  }
};

// 处理失焦
const handleBlur = () => {
  isFocused.value = false;
  emit("blur");
};

// 处理聚焦
const handleFocus = () => {
  isFocused.value = true;
};

// 执行一次 placeholder 切换动画
const performPlaceholderSwitch = () => {
  const text = getTextContent();

  if (!text || text.trim() === "") {
    // 触发动画
    isAnimating.value = true;

    // 500ms 后更新索引并重置动画
    setTimeout(() => {
      // 更新当前索引
      currentPlaceholderIndex.value =
        (currentPlaceholderIndex.value + 1) % placeholders.length;
      // 更新下一个索引
      nextPlaceholderIndex.value =
        (currentPlaceholderIndex.value + 1) % placeholders.length;
      // 重置动画状态，准备下次动画
      isAnimating.value = false;
    }, 500);
  }
};

// 启动 placeholder 轮播
const startPlaceholderRotation = () => {
  // 清除之前的定时器
  if (placeholderTimer) {
    clearInterval(placeholderTimer);
    placeholderTimer = null;
  }

  // 重置状态
  isAnimating.value = false;
  currentPlaceholderIndex.value = 0;
  nextPlaceholderIndex.value = 1;

  // 每 3 秒切换一次
  placeholderTimer = setInterval(() => {
    performPlaceholderSwitch();
  }, 3000);
};

// 停止 placeholder 轮播
const stopPlaceholderRotation = () => {
  if (placeholderTimer) {
    clearInterval(placeholderTimer);
    placeholderTimer = null;
  }
  // 重置为第一个提示
  currentPlaceholderIndex.value = 0;
  nextPlaceholderIndex.value = 1;
  isAnimating.value = false;
};

// 处理键盘事件
const handleKeydown = (e: KeyboardEvent) => {
  // 允许基本的编辑操作
  if (e.key === "Enter" && !e.shiftKey) {
    // 可以选择是否允许换行
    // e.preventDefault()
  }
};

// 处理输入法开始
const handleCompositionStart = () => {
  isComposing.value = true;
};

// 处理输入法结束
const handleCompositionEnd = () => {
  isComposing.value = false;
  // 输入法结束后，进行渲染
  const text = getTextContent();
  renderContent(text);
};

// 监听外部值变化
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue !== undefined && newValue !== getTextContent()) {
      renderContent(newValue);
    }

    // 更新 placeholder 显示状态
    const isEmpty = !newValue || newValue.trim() === "";
    showPlaceholder.value = isEmpty;

    // 如果内容为空，启动轮播；否则停止轮播
    if (isEmpty) {
      startPlaceholderRotation();
    } else {
      stopPlaceholderRotation();
    }
  },
  { immediate: true }
);

// 挂载后初始化
onMounted(() => {
  if (props.modelValue) {
    renderContent(props.modelValue);
  }
  // watch 会自动处理 placeholder 轮播的启动
});

// 组件卸载时清理定时器
onUnmounted(() => {
  stopPlaceholderRotation();
});

// 暴露方法
defineExpose({
  focus: () => editorRef.value?.focus(),
  blur: () => editorRef.value?.blur(),
});
</script>

<style scoped lang="scss">
.tag-textarea {
  width: 100%;
}

.editor-wrapper {
  position: relative;
  min-height: calc(1.5em * 6); // minRows
  max-height: calc(1.5em * 10); // maxRows
}

.tag-editor {
  position: relative;
  z-index: 2;
  min-height: calc(1.5em * 6); // minRows
  max-height: calc(1.5em * 10); // maxRows
  padding: 8px 0;
  border: none;
  border-radius: 0;
  background: transparent;
  font-size: 14px;
  line-height: 1.5;
  color: var(--color-text-primary);
  overflow-y: auto;
  overflow-x: hidden;
  word-wrap: break-word;
  white-space: pre-wrap;
  cursor: text;
  transition: all var(--transition-fast);
  outline: none;

  // 标签高亮样式
  :deep(.tag-highlight) {
    color: var(--color-primary);
    font-weight: 500;
  }

  // 普通文本样式
  :deep(.text-normal) {
    color: var(--color-text-primary);
  }
}

// Placeholder 容器
.placeholder-container {
  position: absolute;
  z-index: 1;
  top: 8px;
  left: 0;
  right: 0;
  height: 1.5em;
  overflow: hidden;
  pointer-events: none;
  color: var(--td-text-color-placeholder, #c0c4cc);
  opacity: 0.8;
}

// Placeholder 滑动器
.placeholder-slider {
  transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  transform: translateY(0);

  &.is-animating {
    transform: translateY(-1.5em);
  }
}

// Placeholder 单项
.placeholder-item {
  height: 1.5em;
  line-height: 1.5em;
  font-size: 14px;
}

// 滚动条样式
.tag-editor::-webkit-scrollbar {
  width: 6px;
}

.tag-editor::-webkit-scrollbar-track {
  background: transparent;
}

.tag-editor::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: 3px;

  &:hover {
    background: var(--color-text-placeholder);
  }
}
</style>
