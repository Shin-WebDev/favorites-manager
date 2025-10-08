import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { pinia } from '@/stores'
import { useBookmarkStore } from '@/stores/useBookmarkStore'
import { isWebMode, devLog } from '@/utils/env'
import { injectMockChrome } from '@/services/chrome/mock'
import { useTheme } from './hooks/useTheme'

// 导入 TDesign
import TDesign from 'tdesign-vue-next'
import 'tdesign-vue-next/es/style/index.css'

// 导入全局样式
import './styles/variables.scss'
import './styles/layout.scss'
import './styles/tdesign-theme.scss'
import './style.scss'

// Web 开发模式：注入 Mock Chrome API
if (isWebMode) {
  injectMockChrome()
  devLog('🌐 Web 开发模式启动')
  devLog('💡 Chrome API 使用 Mock 数据')
} else {
  devLog('🔌 插件模式启动')
}

const app = createApp(App)

// 配置 TDesign 主题
app.use(TDesign, {
  // 使用自定义主题配置
  theme: {
    // 主色调
    brandColor: 'var(--color-primary)',
    // 成功色
    successColor: 'var(--color-success)',
    // 警告色
    warningColor: 'var(--color-warning)',
    // 错误色
    errorColor: 'var(--color-error)',
  }
})

// 安装 Pinia
app.use(pinia)

app.use(router)

app.mount('#app')

// 初始化主题
const { initTheme } = useTheme()
initTheme()

// 启动时自动同步书签 - 暂时禁用
// const initAutoSync = async () => {
//   try {
//     // 检查自动导入设置
//     const settings = localStorage.getItem('bookmark-settings')
//     if (settings) {
//       const parsed = JSON.parse(settings)
//       if (parsed.autoImport) {
//         devLog('🔄 检测到自动导入设置，开始同步书签...')
        
//         const bookmarkStore = useBookmarkStore()
//         const result = await bookmarkStore.autoSyncBookmarks()
        
//         if (result) {
//           devLog(`✅ 自动同步完成：新增 ${result.synced} 个书签，总计 ${result.total} 个书签`)
//         }
//       }
//     }
//   } catch (error) {
//     console.error('❌ 自动同步失败:', error)
//   }
// }

// 延迟执行自动同步，确保应用完全初始化 - 暂时禁用
// setTimeout(initAutoSync, 1000)

