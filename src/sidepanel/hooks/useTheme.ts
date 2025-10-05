import { ref, watch, onMounted } from 'vue'

export type Theme = 'light' | 'dark' | 'auto'

const THEME_STORAGE_KEY = 'bookmark-butler-theme'

// 全局主题状态
const currentTheme = ref<Theme>('auto')
const isDark = ref(false)

export function useTheme() {
  // 检测系统主题
  const getSystemTheme = (): 'light' | 'dark' => {
    if (typeof window === 'undefined') return 'light'
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }

  // 应用主题到 DOM
  const applyTheme = (theme: Theme) => {
    let actualTheme: 'light' | 'dark'

    if (theme === 'auto') {
      actualTheme = getSystemTheme()
    } else {
      actualTheme = theme
    }

    isDark.value = actualTheme === 'dark'

    if (actualTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark')
      document.documentElement.setAttribute('theme-mode', 'dark')
    } else {
      document.documentElement.removeAttribute('data-theme')
      document.documentElement.setAttribute('theme-mode', 'light')
    }
  }

  // 设置主题
  const setTheme = async (theme: Theme) => {
    currentTheme.value = theme
    applyTheme(theme)

    // 保存到 Chrome Storage
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.set({ [THEME_STORAGE_KEY]: theme })
      } else {
        // Web 模式使用 localStorage
        localStorage.setItem(THEME_STORAGE_KEY, theme)
      }
    } catch (error) {
      console.error('保存主题失败:', error)
    }
  }

  // 切换主题
  const toggleTheme = () => {
    const themes: Theme[] = ['light', 'dark', 'auto']
    const currentIndex = themes.indexOf(currentTheme.value)
    const nextTheme = themes[(currentIndex + 1) % themes.length]
    setTheme(nextTheme)
  }

  // 初始化主题
  const initTheme = async () => {
    try {
      let savedTheme: Theme | null = null

      // 从 Chrome Storage 读取
      if (typeof chrome !== 'undefined' && chrome.storage) {
        const result = await chrome.storage.local.get(THEME_STORAGE_KEY)
        savedTheme = result[THEME_STORAGE_KEY] as Theme
      } else {
        // Web 模式从 localStorage 读取
        savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as Theme
      }

      const theme = savedTheme || 'auto'
      currentTheme.value = theme
      applyTheme(theme)
    } catch (error) {
      console.error('读取主题失败:', error)
      applyTheme('auto')
    }
  }

  // 监听系统主题变化
  const watchSystemTheme = () => {
    if (typeof window === 'undefined') return

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      if (currentTheme.value === 'auto') {
        applyTheme('auto')
      }
    }

    mediaQuery.addEventListener('change', handler)

    return () => {
      mediaQuery.removeEventListener('change', handler)
    }
  }

  onMounted(() => {
    initTheme()
    watchSystemTheme()
  })

  return {
    currentTheme,
    isDark,
    setTheme,
    toggleTheme,
    initTheme
  }
}

