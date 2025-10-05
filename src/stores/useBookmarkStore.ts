/**
 * 书签状态管理
 * 管理书签的导入、分类、搜索等功能
 */

import { defineStore } from 'pinia'
import { bookmarkService } from '@/services/chrome'
import { storage } from './storage'
import type { BookmarkItem } from './types'

export const useBookmarkStore = defineStore('bookmark', {
  state: () => ({
    // 原始书签数据（来自浏览器）
    rawBookmarks: [] as BookmarkItem[],

    // 处理后的书签数据
    processedBookmarks: [] as BookmarkItem[],

    // 分类数据
    categories: [] as { name: string; count: number; icon: string }[],

    // 搜索状态
    searchQuery: '',
    searchResults: [] as BookmarkItem[],

    // 加载状态
    isLoading: false,
    lastSyncTime: 0,
  }),

  getters: {
    // 获取所有书签（扁平化）
    allBookmarks: (state) => {
      const flatten = (bookmarks: BookmarkItem[]): BookmarkItem[] => {
        return bookmarks.reduce((acc, bookmark) => {
          acc.push(bookmark)
          if (bookmark.children) {
            acc.push(...flatten(bookmark.children))
          }
          return acc
        }, [] as BookmarkItem[])
      }
      return flatten(state.processedBookmarks)
    },

    // 获取置顶书签
    pinnedBookmarks: (state) => {
      return state.processedBookmarks.filter(bookmark => bookmark.isPinned)
    },

    // 按分类获取书签
    bookmarksByCategory: (state) => {
      const grouped: { [key: string]: BookmarkItem[] } = {}
      state.processedBookmarks.forEach(bookmark => {
        const category = bookmark.category || '未分类'
        if (!grouped[category]) {
          grouped[category] = []
        }
        grouped[category].push(bookmark)
      })
      return grouped
    },

    // 搜索结果
    filteredBookmarks: (state) => {
      if (!state.searchQuery) return state.processedBookmarks
      return state.searchResults
    },
  },

  actions: {
    /**
     * 导入浏览器书签
     */
    async importBookmarks() {
      this.isLoading = true
      try {
        const bookmarks = await bookmarkService.getAll()
        this.rawBookmarks = this.processBookmarkTree(bookmarks[0]?.children || [])
        this.processedBookmarks = this.rawBookmarks
        this.lastSyncTime = Date.now()

        // 更新分类统计
        this.updateCategories()
      } catch (error) {
        console.error('导入书签失败:', error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    /**
     * 处理书签树结构
     */
    processBookmarkTree(bookmarks: any[]): BookmarkItem[] {
      return bookmarks.map(bookmark => ({
        id: bookmark.id,
        title: bookmark.title,
        url: bookmark.url || '',
        favicon: this.getFaviconUrl(bookmark.url),
        parentId: bookmark.parentId,
        children: bookmark.children ? this.processBookmarkTree(bookmark.children) : undefined,
        tags: this.extractTags(bookmark.title, bookmark.url),
        category: this.categorizeBookmark(bookmark.title, bookmark.url),
        isPinned: false,
        visitCount: 0,
        lastVisited: 0,
        createdAt: bookmark.dateAdded || Date.now(),
        updatedAt: Date.now(),
      }))
    },

    /**
     * 提取标签
     */
    extractTags(title: string, url: string): string[] {
      const tags: string[] = []

      // 基于URL的标签
      if (url.includes('github.com')) tags.push('开发工具')
      if (url.includes('stackoverflow.com')) tags.push('问答')
      if (url.includes('youtube.com')) tags.push('视频')
      if (url.includes('medium.com')) tags.push('文章')

      // 基于标题的标签
      const titleLower = title.toLowerCase()
      if (titleLower.includes('tutorial')) tags.push('教程')
      if (titleLower.includes('documentation')) tags.push('文档')
      if (titleLower.includes('api')) tags.push('API')

      return [...new Set(tags)]
    },

    /**
     * 分类书签
     */
    categorizeBookmark(title: string, url: string): string {
      const titleLower = title.toLowerCase()
      const urlLower = url.toLowerCase()

      // 开发工具
      if (urlLower.includes('github.com') ||
        urlLower.includes('stackoverflow.com') ||
        urlLower.includes('codepen.io') ||
        titleLower.includes('developer') ||
        titleLower.includes('programming')) {
        return '开发工具'
      }

      // 学习资源
      if (urlLower.includes('mdn.') ||
        urlLower.includes('w3schools.com') ||
        urlLower.includes('freecodecamp.org') ||
        titleLower.includes('learn') ||
        titleLower.includes('tutorial')) {
        return '学习资源'
      }

      // 娱乐
      if (urlLower.includes('youtube.com') ||
        urlLower.includes('netflix.com') ||
        urlLower.includes('bilibili.com') ||
        titleLower.includes('entertainment') ||
        titleLower.includes('fun')) {
        return '娱乐'
      }

      // 新闻资讯
      if (urlLower.includes('news') ||
        urlLower.includes('blog') ||
        titleLower.includes('news') ||
        titleLower.includes('blog')) {
        return '新闻资讯'
      }

      return '其他'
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
     * 更新分类统计
     */
    updateCategories() {
      const categoryMap = new Map<string, number>()

      this.allBookmarks.forEach(bookmark => {
        const category = bookmark.category || '未分类'
        categoryMap.set(category, (categoryMap.get(category) || 0) + 1)
      })

      this.categories = Array.from(categoryMap.entries()).map(([name, count]) => ({
        name,
        count,
        icon: this.getCategoryIcon(name),
      }))
    },

    /**
     * 获取分类图标
     */
    getCategoryIcon(category: string): string {
      const iconMap: { [key: string]: string } = {
        '开发工具': '💻',
        '学习资源': '📚',
        '娱乐': '🎮',
        '新闻资讯': '📰',
        '其他': '📁',
      }
      return iconMap[category] || '📁'
    },

    /**
     * 搜索书签
     */
    async searchBookmarks(query: string) {
      this.searchQuery = query

      if (!query.trim()) {
        this.searchResults = []
        return
      }

      try {
        const results = await bookmarkService.search(query)
        this.searchResults = this.processBookmarkTree(results)
      } catch (error) {
        console.error('搜索书签失败:', error)
        this.searchResults = []
      }
    },

    /**
     * 切换置顶状态
     */
    async togglePin(bookmarkId: string) {
      const bookmark = this.findBookmarkById(bookmarkId)
      if (bookmark) {
        bookmark.isPinned = !bookmark.isPinned
        bookmark.updatedAt = Date.now()
        this.updateCategories()
      }
    },

    /**
     * 根据ID查找书签
     */
    findBookmarkById(id: string): BookmarkItem | null {
      const findInTree = (bookmarks: BookmarkItem[]): BookmarkItem | null => {
        for (const bookmark of bookmarks) {
          if (bookmark.id === id) return bookmark
          if (bookmark.children) {
            const found = findInTree(bookmark.children)
            if (found) return found
          }
        }
        return null
      }
      return findInTree(this.processedBookmarks)
    },

    /**
     * 添加书签
     */
    async addBookmark(bookmark: Partial<BookmarkItem>) {
      try {
        const newBookmark = await bookmarkService.create({
          title: bookmark.title!,
          url: bookmark.url!,
          parentId: bookmark.parentId,
        })

        // 重新导入书签以获取最新数据
        await this.importBookmarks()
      } catch (error) {
        console.error('添加书签失败:', error)
        throw error
      }
    },

    /**
     * 删除书签
     */
    async removeBookmark(bookmarkId: string) {
      try {
        await bookmarkService.remove(bookmarkId)

        // 重新导入书签以获取最新数据
        await this.importBookmarks()
      } catch (error) {
        console.error('删除书签失败:', error)
        throw error
      }
    },

    /**
     * 清空搜索
     */
    clearSearch() {
      this.searchQuery = ''
      this.searchResults = []
    },
  },
})
