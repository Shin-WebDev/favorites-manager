/**
 * 常用网页状态管理
 * 管理用户自定义的快速访问网页
 */

import { defineStore } from 'pinia'
import { storage } from './storage'
import type { FavoriteItem } from './types'

export const useFavoriteStore = defineStore('favorite', {
  state: () => ({
    // 常用网页列表
    items: [] as FavoriteItem[],

    // 当前页面
    currentPage: 0,

    // 每页显示数量
    itemsPerPage: 8,

    // 加载状态
    isLoading: false,
  }),

  getters: {
    // 分页后的项目
    paginatedItems: (state) => {
      const start = state.currentPage * state.itemsPerPage
      const end = start + state.itemsPerPage
      return state.items.slice(start, end)
    },

    // 总页数
    totalPages: (state) => {
      return Math.ceil(state.items.length / state.itemsPerPage)
    },

    // 当前页的项目（按顺序）
    currentPageItems: (state) => {
      return state.paginatedItems.sort((a, b) => a.order - b.order)
    },

    // 按分类分组的项目
    itemsByCategory: (state) => {
      const grouped: { [key: string]: FavoriteItem[] } = {}
      state.items.forEach(item => {
        const category = item.category || '未分类'
        if (!grouped[category]) {
          grouped[category] = []
        }
        grouped[category].push(item)
      })
      return grouped
    },
  },

  actions: {
    /**
     * 加载常用网页数据
     */
    async loadItems() {
      this.isLoading = true
      try {
        this.items = await storage.getFavoriteItems()
      } catch (error) {
        console.error('加载常用网页数据失败:', error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    /**
     * 添加常用网页
     */
    async addItem(item: Omit<FavoriteItem, 'id' | 'createdAt' | 'updatedAt' | 'order'>) {
      try {
        const newItem: FavoriteItem = {
          ...item,
          id: this.generateId(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
          order: this.items.length,
        }

        await storage.addFavoriteItem(newItem)
        await this.loadItems()

        return newItem
      } catch (error) {
        console.error('添加常用网页失败:', error)
        throw error
      }
    },

    /**
     * 更新常用网页
     */
    async updateItem(id: string, updates: Partial<FavoriteItem>) {
      try {
        const index = this.items.findIndex(item => item.id === id)
        if (index !== -1) {
          this.items[index] = { ...this.items[index], ...updates, updatedAt: Date.now() }
          await storage.setFavoriteItems(this.items)
        }
      } catch (error) {
        console.error('更新常用网页失败:', error)
        throw error
      }
    },

    /**
     * 删除常用网页
     */
    async removeItem(id: string) {
      try {
        const index = this.items.findIndex(item => item.id === id)
        if (index !== -1) {
          this.items.splice(index, 1)
          // 重新排序
          this.items.forEach((item, idx) => {
            item.order = idx
          })
          await storage.setFavoriteItems(this.items)
        }
      } catch (error) {
        console.error('删除常用网页失败:', error)
        throw error
      }
    },

    /**
     * 更新项目顺序
     */
    async updateOrder(orderedIds: string[]) {
      try {
        await storage.updateFavoriteOrder(orderedIds)
        await this.loadItems()
      } catch (error) {
        console.error('更新顺序失败:', error)
        throw error
      }
    },

    /**
     * 拖拽排序
     */
    async dragSort(fromIndex: number, toIndex: number) {
      try {
        const items = [...this.items]
        const [movedItem] = items.splice(fromIndex, 1)
        items.splice(toIndex, 0, movedItem)

        // 更新顺序
        items.forEach((item, index) => {
          item.order = index
        })

        await storage.setFavoriteItems(items)
        await this.loadItems()
      } catch (error) {
        console.error('拖拽排序失败:', error)
        throw error
      }
    },

    /**
     * 设置当前页面
     */
    setCurrentPage(page: number) {
      if (page >= 0 && page < this.totalPages) {
        this.currentPage = page
      }
    },

    /**
     * 下一页
     */
    nextPage() {
      if (this.currentPage < this.totalPages - 1) {
        this.currentPage++
      }
    },

    /**
     * 上一页
     */
    prevPage() {
      if (this.currentPage > 0) {
        this.currentPage--
      }
    },

    /**
     * 设置每页显示数量
     */
    setItemsPerPage(count: number) {
      this.itemsPerPage = Math.max(1, count)
      this.currentPage = 0 // 重置到第一页
    },

    /**
     * 从当前页面添加
     */
    async addFromCurrentPage() {
      try {
        const currentPage = {
          title: document.title,
          url: window.location.href,
          favicon: this.getFaviconUrl(window.location.href),
        }

        // 检查是否已存在
        const exists = this.items.some(item => item.url === currentPage.url)
        if (exists) {
          throw new Error('该网页已存在于常用网页中')
        }

        await this.addItem({
          title: currentPage.title,
          url: currentPage.url,
          favicon: currentPage.favicon,
        })
      } catch (error) {
        console.error('从当前页面添加失败:', error)
        throw error
      }
    },

    /**
     * 从书签添加
     */
    async addFromBookmark(bookmark: { title: string; url: string; favicon?: string }) {
      try {
        // 检查是否已存在
        const exists = this.items.some(item => item.url === bookmark.url)
        if (exists) {
          throw new Error('该网页已存在于常用网页中')
        }

        await this.addItem({
          title: bookmark.title,
          url: bookmark.url,
          favicon: bookmark.favicon || this.getFaviconUrl(bookmark.url),
        })
      } catch (error) {
        console.error('从书签添加失败:', error)
        throw error
      }
    },

    /**
     * 批量添加
     */
    async batchAdd(items: Omit<FavoriteItem, 'id' | 'createdAt' | 'updatedAt' | 'order'>[]) {
      try {
        for (const item of items) {
          await this.addItem(item)
        }
      } catch (error) {
        console.error('批量添加失败:', error)
        throw error
      }
    },

    /**
     * 批量删除
     */
    async batchRemove(ids: string[]) {
      try {
        for (const id of ids) {
          await this.removeItem(id)
        }
      } catch (error) {
        console.error('批量删除失败:', error)
        throw error
      }
    },

    /**
     * 清空所有项目
     */
    async clearAll() {
      try {
        this.items = []
        await storage.setFavoriteItems([])
      } catch (error) {
        console.error('清空所有项目失败:', error)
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
