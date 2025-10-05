/**
 * 稍后再看状态管理
 * 管理阅读进度、状态跟踪等功能
 */

import { defineStore } from 'pinia'
import { storage } from './storage'
import type { WatchLaterItem } from './types'

export const useWatchLaterStore = defineStore('watchLater', {
  state: () => ({
    // 稍后再看列表
    items: [] as WatchLaterItem[],

    // 当前筛选状态
    currentFilter: 'all' as 'all' | 'unread' | 'reading' | 'completed',

    // 搜索查询
    searchQuery: '',

    // 加载状态
    isLoading: false,
  }),

  getters: {
    // 根据状态筛选项目
    filteredItems: (state) => {
      let filtered = state.items

      // 按状态筛选
      if (state.currentFilter !== 'all') {
        filtered = filtered.filter(item => item.status === state.currentFilter)
      }

      // 按搜索查询筛选
      if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase()
        filtered = filtered.filter(item =>
          item.title.toLowerCase().includes(query) ||
          item.url.toLowerCase().includes(query) ||
          (item.notes && item.notes.toLowerCase().includes(query))
        )
      }

      return filtered.sort((a, b) => b.addedAt - a.addedAt)
    },

    // 统计信息
    stats: (state) => {
      const total = state.items.length
      const unread = state.items.filter(item => item.status === 'unread').length
      const reading = state.items.filter(item => item.status === 'reading').length
      const completed = state.items.filter(item => item.status === 'completed').length

      return {
        total,
        unread,
        reading,
        completed,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      }
    },

    // 最近添加的项目
    recentItems: (state) => {
      return state.items
        .sort((a, b) => b.addedAt - a.addedAt)
        .slice(0, 5)
    },
  },

  actions: {
    /**
     * 加载稍后再看数据
     */
    async loadItems() {
      this.isLoading = true
      try {
        this.items = await storage.getWatchLaterItems()
      } catch (error) {
        console.error('加载稍后再看数据失败:', error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    /**
     * 添加项目到稍后再看
     */
    async addItem(item: Omit<WatchLaterItem, 'id' | 'createdAt' | 'updatedAt' | 'addedAt'>) {
      try {
        const newItem: WatchLaterItem = {
          ...item,
          id: this.generateId(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
          addedAt: Date.now(),
          status: item.status || 'unread',
          progress: item.progress || 0,
        }

        await storage.addWatchLaterItem(newItem)
        await this.loadItems()

        return newItem
      } catch (error) {
        console.error('添加稍后再看项目失败:', error)
        throw error
      }
    },

    /**
     * 更新项目
     */
    async updateItem(id: string, updates: Partial<WatchLaterItem>) {
      try {
        await storage.updateWatchLaterItem(id, updates)
        await this.loadItems()
      } catch (error) {
        console.error('更新稍后再看项目失败:', error)
        throw error
      }
    },

    /**
     * 删除项目
     */
    async removeItem(id: string) {
      try {
        await storage.removeWatchLaterItem(id)
        await this.loadItems()
      } catch (error) {
        console.error('删除稍后再看项目失败:', error)
        throw error
      }
    },

    /**
     * 更新阅读进度
     */
    async updateProgress(id: string, progress: number) {
      try {
        await this.updateItem(id, {
          progress: Math.max(0, Math.min(100, progress)),
          status: progress >= 100 ? 'completed' : 'reading',
          lastReadAt: Date.now(),
        })
      } catch (error) {
        console.error('更新阅读进度失败:', error)
        throw error
      }
    },

    /**
     * 标记为已完成
     */
    async markAsCompleted(id: string) {
      try {
        await this.updateItem(id, {
          status: 'completed',
          progress: 100,
          lastReadAt: Date.now(),
        })
      } catch (error) {
        console.error('标记完成失败:', error)
        throw error
      }
    },

    /**
     * 标记为已放弃
     */
    async markAsAbandoned(id: string) {
      try {
        await this.updateItem(id, {
          status: 'abandoned',
        })
      } catch (error) {
        console.error('标记放弃失败:', error)
        throw error
      }
    },

    /**
     * 设置筛选状态
     */
    setFilter(filter: 'all' | 'unread' | 'reading' | 'completed') {
      this.currentFilter = filter
    },

    /**
     * 设置搜索查询
     */
    setSearchQuery(query: string) {
      this.searchQuery = query
    },

    /**
     * 清空搜索
     */
    clearSearch() {
      this.searchQuery = ''
    },

    /**
     * 批量操作
     */
    async batchUpdate(ids: string[], updates: Partial<WatchLaterItem>) {
      try {
        for (const id of ids) {
          await storage.updateWatchLaterItem(id, updates)
        }
        await this.loadItems()
      } catch (error) {
        console.error('批量更新失败:', error)
        throw error
      }
    },

    /**
     * 批量删除
     */
    async batchRemove(ids: string[]) {
      try {
        for (const id of ids) {
          await storage.removeWatchLaterItem(id)
        }
        await this.loadItems()
      } catch (error) {
        console.error('批量删除失败:', error)
        throw error
      }
    },

    /**
     * 清空已完成项目
     */
    async clearCompleted() {
      try {
        const completedIds = this.items
          .filter(item => item.status === 'completed')
          .map(item => item.id)

        await this.batchRemove(completedIds)
      } catch (error) {
        console.error('清空已完成项目失败:', error)
        throw error
      }
    },

    /**
     * 从当前页面添加
     */
    async addFromCurrentPage() {
      try {
        // 这里需要与 content script 通信获取当前页面信息
        // 暂时使用模拟数据
        const currentPage = {
          title: document.title,
          url: window.location.href,
          favicon: this.getFaviconUrl(window.location.href),
        }

        // 检查是否已存在
        const exists = this.items.some(item => item.url === currentPage.url)
        if (exists) {
          throw new Error('该项目已存在于稍后再看列表中')
        }

        await this.addItem({
          title: currentPage.title,
          url: currentPage.url,
          favicon: currentPage.favicon,
          progress: 0,
          status: 'unread',
        })
      } catch (error) {
        console.error('从当前页面添加失败:', error)
        throw error
      }
    },

    /**
     * 获取网站图标URL
     */
    getFaviconUrl(url: string): string {
      if (!url) return ''
      try {
        const domain = new URL(url).hostname
        return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
      } catch {
        return ''
      }
    },

    /**
     * 生成唯一ID
     */
    generateId(): string {
      return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    },
  },
})
