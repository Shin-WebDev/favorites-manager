/**
 * 环境检测工具
 */

/**
 * 检测是否在 Chrome 插件环境中运行
 */
export const isExtension = (): boolean => {
  return (
    typeof chrome !== 'undefined' &&
    !!chrome.runtime &&
    !!chrome.runtime.id
  )
}

/**
 * 检测是否在开发环境
 */
export const isDevelopment = import.meta.env.DEV

/**
 * 检测是否在 Web 开发模式（localhost）
 */
export const isWebMode = isDevelopment && !isExtension()

/**
 * 获取当前运行环境名称
 */
export const getEnvironment = (): 'extension' | 'web' | 'production' => {
  if (isExtension()) {
    return isDevelopment ? 'extension' : 'production'
  }
  return 'web'
}

/**
 * 开发环境日志
 */
export const devLog = (...args: any[]) => {
  if (isDevelopment) {
    const env = getEnvironment()
    const prefix = env === 'web' ? '🌐 [Web]' : '🔌 [Extension]'
    console.log(prefix, ...args)
  }
}

/**
 * 开发环境警告
 */
export const devWarn = (...args: any[]) => {
  if (isDevelopment) {
    const env = getEnvironment()
    const prefix = env === 'web' ? '⚠️ [Web]' : '⚠️ [Extension]'
    console.warn(prefix, ...args)
  }
}

