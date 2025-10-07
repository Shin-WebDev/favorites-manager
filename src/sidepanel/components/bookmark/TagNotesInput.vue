<template>
  <div class="tag-notes-input">
    <div class="input-wrapper" @click="focusInput">
      <div class="content-display">
        <!-- 显示已输入的标签和文本 -->
        <span
          v-for="(item, index) in parsedContent"
          :key="index"
          :class="['content-item', { 'is-tag': item.type === 'tag' }]"
        >
          {{ item.text }}
        </span>
        <!-- 当前正在输入的内容 -->
        <span v-if="currentInput" :class="['content-item', { 'is-tag': isCurrentTag }]">
          {{ currentInput }}
        </span>
        <!-- 光标 -->
        <span class="cursor" v-if="isFocused"></span>
      </div>
      <!-- 隐藏的输入框用于接收输入 -->
      <input
        ref="inputRef"
        v-model="currentInput"
        type="text"
        class="hidden-input"
        :placeholder="placeholder"
        @focus="handleFocus"
        @blur="handleBlur"
        @keydown="handleKeydown"
        @input="handleInput"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface ContentItem {
  type: 'tag' | 'text'
  text: string
}

interface Props {
  modelValue?: string
  placeholder?: string
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'tagsChange', tags: string[]): void
  (e: 'notesChange', notes: string): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '添加标签（#开头）或备注',
})

const emit = defineEmits<Emits>()

const inputRef = ref<HTMLInputElement>()
const isFocused = ref(false)
const currentInput = ref('')
const parsedContent = ref<ContentItem[]>([])

// 当前输入是否为标签
const isCurrentTag = computed(() => {
  return currentInput.value.startsWith('#')
})

// 解析内容为标签和文本数组
const parseContent = (content: string): ContentItem[] => {
  if (!content) return []

  const items: ContentItem[] = []
  const parts = content.split(' ')

  parts.forEach((part) => {
    if (part.trim()) {
      items.push({
        type: part.startsWith('#') ? 'tag' : 'text',
        text: part + ' ',
      })
    }
  })

  return items
}

// 获取所有标签
const getAllTags = (): string[] => {
  const tags: string[] = []
  
  // 从已解析的内容中获取标签
  parsedContent.value.forEach((item) => {
    if (item.type === 'tag') {
      tags.push(item.text.trim())
    }
  })

  // 如果当前输入是标签，也加入
  if (isCurrentTag.value && currentInput.value.trim()) {
    tags.push(currentInput.value.trim())
  }

  return tags
}

// 获取所有备注文本
const getAllNotes = (): string => {
  const notes: string[] = []
  
  parsedContent.value.forEach((item) => {
    if (item.type === 'text') {
      notes.push(item.text.trim())
    }
  })

  if (!isCurrentTag.value && currentInput.value.trim()) {
    notes.push(currentInput.value.trim())
  }

  return notes.join(' ')
}

// 聚焦输入框
const focusInput = () => {
  inputRef.value?.focus()
}

const handleFocus = () => {
  isFocused.value = true
}

const handleBlur = () => {
  isFocused.value = false
  
  // 失焦时，如果有未完成的输入，添加到parsedContent
  if (currentInput.value.trim()) {
    parsedContent.value.push({
      type: isCurrentTag.value ? 'tag' : 'text',
      text: currentInput.value.trim() + ' ',
    })
    currentInput.value = ''
    emitChanges()
  }
}

const handleInput = () => {
  // 实时更新
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === ' ') {
    // 空格键，完成当前输入
    if (currentInput.value.trim()) {
      parsedContent.value.push({
        type: isCurrentTag.value ? 'tag' : 'text',
        text: currentInput.value.trim() + ' ',
      })
      currentInput.value = ''
      emitChanges()
    }
    e.preventDefault()
  } else if (e.key === 'Backspace' && !currentInput.value) {
    // 删除键，且当前输入为空，删除最后一个项
    if (parsedContent.value.length > 0) {
      parsedContent.value.pop()
      emitChanges()
    }
    e.preventDefault()
  } else if (e.key === 'Enter') {
    // 回车键，完成输入
    if (currentInput.value.trim()) {
      parsedContent.value.push({
        type: isCurrentTag.value ? 'tag' : 'text',
        text: currentInput.value.trim() + ' ',
      })
      currentInput.value = ''
      emitChanges()
    }
    e.preventDefault()
  }
}

// 触发变更事件
const emitChanges = () => {
  const fullContent = parsedContent.value.map((item) => item.text).join('') + currentInput.value
  emit('update:modelValue', fullContent)
  
  const tags = getAllTags()
  const notes = getAllNotes()
  
  emit('tagsChange', tags)
  emit('notesChange', notes)
}

// 监听外部值变化
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue !== undefined) {
      parsedContent.value = parseContent(newValue)
    }
  },
  { immediate: true }
)

// 暴露方法给父组件
defineExpose({
  focus: focusInput,
  getTags: getAllTags,
  getNotes: getAllNotes,
})
</script>

<style scoped lang="scss">
.tag-notes-input {
  width: 100%;
}

.input-wrapper {
  min-height: 40px;
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  background: var(--color-bg-primary);
  cursor: text;
  transition: all var(--transition-fast);

  &:hover {
    border-color: var(--color-primary);
  }

  &:focus-within {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(0, 82, 217, 0.1);
  }
}

.content-display {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  min-height: 24px;
  font-size: 14px;
  line-height: 24px;
}

.content-item {
  color: var(--color-text-primary);
  white-space: pre;

  &.is-tag {
    color: var(--color-primary);
    font-weight: 500;
  }
}

.cursor {
  display: inline-block;
  width: 1px;
  height: 20px;
  background: var(--color-text-primary);
  animation: blink 1s infinite;
  margin-left: 2px;
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }
  51%,
  100% {
    opacity: 0;
  }
}

.hidden-input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  width: 0;
  height: 0;
}
</style>

