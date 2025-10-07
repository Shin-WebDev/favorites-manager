/**
 * Store 统一导出
 */

import { createPinia } from 'pinia'

// 创建 Pinia 实例
export const pinia = createPinia()

export { useBookmarkStore } from './useBookmarkStore'
export { useWatchLaterStore } from './useWatchLaterStore'
export { useFavoriteStore } from './useFavoriteStore'
export { storage } from './storage'
export * from './types'
