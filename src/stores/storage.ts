/**
 * 统一存储服务
 * 封装 Chrome Storage API，提供类型安全的数据存储
 */

import { storageService } from '@/services/chrome'
import { STORAGE_KEYS, STORAGE_CONFIG, type UserSettings } from './types'

/**
 * 存储服务类
 */
export class StorageService {
  /**
   * 获取用户设置
   */
  async getUserSettings(): Promise<UserSettings> {
    const result = await storageService.get(STORAGE_KEYS.USER_SETTINGS)
    return result[STORAGE_KEYS.USER_SETTINGS] || this.getDefaultSettings()
  }

  /**
   * 保存用户设置
   */
  async setUserSettings(settings: Partial<UserSettings>): Promise<void> {
    const currentSettings = await this.getUserSettings()
    const newSettings = { ...currentSettings, ...settings }
    await storageService.set({ [STORAGE_KEYS.USER_SETTINGS]: newSettings })
  }

  /**
   * 获取默认设置
   */
  private getDefaultSettings(): UserSettings {
    return {
      theme: 'auto',
      language: 'zh-CN',
      userRole: 'developer',
      enableAI: true,
      enableProgressTracking: true,
      enableRecommendations: true,
      autoSync: true,
      maxWatchLaterItems: STORAGE_CONFIG.MAX_WATCH_LATER_ITEMS,
      maxFavoritesPerPage: 8,
    }
  }

  /**
   * 获取稍后再看项目
   */
  async getWatchLaterItems(): Promise<any[]> {
    const result = await storageService.get(STORAGE_KEYS.WATCH_LATER_ITEMS)
    return result[STORAGE_KEYS.WATCH_LATER_ITEMS] || []
  }

  /**
   * 保存稍后再看项目
   */
  async setWatchLaterItems(items: any[]): Promise<void> {
    await storageService.set({ [STORAGE_KEYS.WATCH_LATER_ITEMS]: items })
  }

  /**
   * 添加稍后再看项目
   */
  async addWatchLaterItem(item: any): Promise<void> {
    const items = await this.getWatchLaterItems()
    const newItem = {
      ...item,
      id: item.id || this.generateId(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    items.unshift(newItem)

    // 限制数量
    const maxItems = (await this.getUserSettings()).maxWatchLaterItems
    if (items.length > maxItems) {
      items.splice(maxItems)
    }

    await this.setWatchLaterItems(items)
  }

  /**
   * 更新稍后再看项目
   */
  async updateWatchLaterItem(id: string, updates: Partial<any>): Promise<void> {
    const items = await this.getWatchLaterItems()
    const index = items.findIndex(item => item.id === id)
    if (index !== -1) {
      items[index] = { ...items[index], ...updates, updatedAt: Date.now() }
      await this.setWatchLaterItems(items)
    }
  }

  /**
   * 删除稍后再看项目
   */
  async removeWatchLaterItem(id: string): Promise<void> {
    const items = await this.getWatchLaterItems()
    const filteredItems = items.filter(item => item.id !== id)
    await this.setWatchLaterItems(filteredItems)
  }

  /**
   * 获取常用网页
   */
  async getFavoriteItems(): Promise<any[]> {
    const result = await storageService.get(STORAGE_KEYS.FAVORITE_ITEMS)
    return result[STORAGE_KEYS.FAVORITE_ITEMS] || []
  }

  /**
   * 保存常用网页
   */
  async setFavoriteItems(items: any[]): Promise<void> {
    await storageService.set({ [STORAGE_KEYS.FAVORITE_ITEMS]: items })
  }

  /**
   * 添加常用网页
   */
  async addFavoriteItem(item: any): Promise<void> {
    const items = await this.getFavoriteItems()
    const newItem = {
      ...item,
      id: item.id || this.generateId(),
      order: items.length,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    items.push(newItem)
    await this.setFavoriteItems(items)
  }

  /**
   * 更新常用网页顺序
   */
  async updateFavoriteOrder(orderedIds: string[]): Promise<void> {
    const items = await this.getFavoriteItems()
    const reorderedItems = orderedIds.map((id, index) => {
      const item = items.find(item => item.id === id)
      return item ? { ...item, order: index, updatedAt: Date.now() } : null
    }).filter(Boolean)

    await this.setFavoriteItems(reorderedItems)
  }

  /**
   * 获取智能推荐项目
   */
  async getRecommendationItems(): Promise<any[]> {
    const result = await storageService.get(STORAGE_KEYS.RECOMMENDATION_ITEMS)
    return result[STORAGE_KEYS.RECOMMENDATION_ITEMS] || []
  }

  /**
   * 保存智能推荐项目
   */
  async setRecommendationItems(items: any[]): Promise<void> {
    await storageService.set({ [STORAGE_KEYS.RECOMMENDATION_ITEMS]: items })
  }

  /**
   * 获取推荐文章
   */
  async getArticleItems(): Promise<any[]> {
    const result = await storageService.get(STORAGE_KEYS.ARTICLE_ITEMS)
    return result[STORAGE_KEYS.ARTICLE_ITEMS] || []
  }

  /**
   * 保存推荐文章
   */
  async setArticleItems(items: any[]): Promise<void> {
    await storageService.set({ [STORAGE_KEYS.ARTICLE_ITEMS]: items })
  }

  /**
   * 获取阅读进度
   */
  async getReadingProgress(url: string): Promise<number> {
    const result = await storageService.get(STORAGE_KEYS.READING_PROGRESS)
    const progress = result[STORAGE_KEYS.READING_PROGRESS] || {}
    return progress[url] || 0
  }

  /**
   * 保存阅读进度
   */
  async setReadingProgress(url: string, progress: number): Promise<void> {
    const result = await storageService.get(STORAGE_KEYS.READING_PROGRESS)
    const progressData = result[STORAGE_KEYS.READING_PROGRESS] || {}
    progressData[url] = Math.max(0, Math.min(100, progress))
    await storageService.set({ [STORAGE_KEYS.READING_PROGRESS]: progressData })
  }

  /**
   * 清理过期缓存
   */
  async cleanExpiredCache(): Promise<void> {
    const now = Date.now()
    const cacheVersion = await storageService.get(STORAGE_KEYS.CACHE_VERSION)

    // 检查版本更新
    if (cacheVersion[STORAGE_KEYS.CACHE_VERSION] !== STORAGE_CONFIG.CURRENT_VERSION) {
      await this.clearAllData()
      await storageService.set({ [STORAGE_KEYS.CACHE_VERSION]: STORAGE_CONFIG.CURRENT_VERSION })
      return
    }

    // 清理过期的推荐缓存
    const lastSync = await storageService.get(STORAGE_KEYS.LAST_SYNC_TIME)
    if (now - (lastSync[STORAGE_KEYS.LAST_SYNC_TIME] || 0) > STORAGE_CONFIG.RECOMMENDATION_CACHE_DURATION) {
      await storageService.remove([STORAGE_KEYS.RECOMMENDATION_CACHE, STORAGE_KEYS.ARTICLE_CACHE])
      await storageService.set({ [STORAGE_KEYS.LAST_SYNC_TIME]: now })
    }
  }

  /**
   * 清空所有数据
   */
  async clearAllData(): Promise<void> {
    const keys = Object.values(STORAGE_KEYS)
    await storageService.remove(keys)
  }

  /**
   * 导出数据
   */
  async exportData(): Promise<any> {
    const data = await storageService.get()
    return {
      version: STORAGE_CONFIG.CURRENT_VERSION,
      exportTime: Date.now(),
      data,
    }
  }

  /**
   * 导入数据
   */
  async importData(importedData: any): Promise<void> {
    if (importedData.version !== STORAGE_CONFIG.CURRENT_VERSION) {
      throw new Error('数据版本不兼容')
    }

    await storageService.set(importedData.data)
  }

  /**
   * 生成唯一ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
}

// 导出单例实例
export const storage = new StorageService()
