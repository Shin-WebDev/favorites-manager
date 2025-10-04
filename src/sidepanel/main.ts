import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { isWebMode, devLog } from '@/utils/env'
import { injectMockChrome } from '@/services/chrome/mock'
import { useTheme } from './composables/useTheme'

// 导入全局样式
import './styles/variables.scss'
import './styles/layout.scss'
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

app.use(router)

app.mount('#app')

// 初始化主题
const { initTheme } = useTheme()
initTheme()

