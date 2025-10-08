/**
 * 书签状态管理
 * 管理书签的导入、分类、搜索等功能
 */

import { defineStore } from 'pinia'
import { bookmarkService, storageService } from '@/services/chrome'
import type { BookmarkItem } from './types'

export const useBookmarkStore = defineStore('bookmark', {
  state: () => ({
    // 原始书签数据（来自浏览器）
    rawBookmarks: [] as BookmarkItem[],

    // 处理后的书签数据
    processedBookmarks: [] as BookmarkItem[],

    // 自定义书签数据（独立存储）
    customBookmarks: [] as BookmarkItem[],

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
    // 获取所有书签（扁平化）- 优先使用自定义书签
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
      // 优先返回自定义书签
      return flatten(state.customBookmarks.length > 0 ? state.customBookmarks : state.processedBookmarks)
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
        this.rawBookmarks = await this.processBookmarkTree(bookmarks[0]?.children || [])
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
    async processBookmarkTree(bookmarks: any[]): Promise<BookmarkItem[]> {
      const processed = await Promise.all(
        bookmarks.map(async (bookmark) => {
          // 从本地存储读取标签和备注
          const metaKey = `bookmark_meta_${bookmark.id}`
          const result = await storageService.get(metaKey)
          const meta = result[metaKey]

          return {
            id: bookmark.id,
            title: bookmark.title,
            url: bookmark.url || '',
            favicon: this.getFaviconUrl(bookmark.url),
            parentId: bookmark.parentId,
            children: bookmark.children ? await this.processBookmarkTree(bookmark.children) : undefined,
            tags: meta?.tags || [], // 从本地存储获取用户自定义标签
            notes: meta?.notes || '', // 从本地存储获取备注
            category: this.categorizeBookmark(bookmark.title, bookmark.url || ''),
            isPinned: false,
            visitCount: 0,
            lastVisited: 0,
            createdAt: bookmark.dateAdded || Date.now(),
            updatedAt: meta?.updatedAt || Date.now(),
          }
        })
      )

      return processed
    },

    /**
     * 提取标签（暂时保留方法，后续接入 AI 接口使用）
     * 目前只返回空数组，标签由用户手动添加
     */
    extractTags(_title: string, _url: string): string[] {
      // TODO: 接入 AI 接口自动生成标签
      return []
    },

    /**
     * 分类书签
     */
    categorizeBookmark(title: string, url: string): string {
      if (!url) return '其他' // 如果没有URL（文件夹），返回其他

      const titleLower = title ? title.toLowerCase() : ''
      const urlLower = url ? url.toLowerCase() : ''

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
        this.searchResults = await this.processBookmarkTree(results)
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
        // 创建书签到浏览器
        const newBookmark = await bookmarkService.create({
          title: bookmark.title!,
          url: bookmark.url!,
          parentId: bookmark.parentId,
        })

        // 保存标签和备注到本地存储
        if (bookmark.tags || bookmark.notes) {
          const metaKey = `bookmark_meta_${newBookmark.id}`
          await storageService.set({
            [metaKey]: {
              tags: bookmark.tags || [],
              notes: bookmark.notes || '',
              updatedAt: Date.now(),
            }
          })
        }

        // 重新导入书签以获取最新数据
        await this.importBookmarks()

        return newBookmark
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

    /**
     * 保存自定义书签（不创建浏览器书签）
     */
    async saveCustomBookmark(bookmark: BookmarkItem) {
      try {
        // 直接添加到当前状态（不重新加载）
        this.customBookmarks.push(bookmark)

        // 保存到本地存储
        await storageService.set({
          'custom_bookmarks': [...this.customBookmarks] // 创建副本保存
        })

        // 同时更新 processedBookmarks 以兼容旧逻辑
        this.processedBookmarks = [...this.customBookmarks]
        this.updateCategories()
      } catch (error) {
        console.error('保存自定义书签失败:', error)
        throw error
      }
    },

    /**
     * 加载自定义书签
     */
    async loadCustomBookmarks(): Promise<BookmarkItem[]> {
      try {
        const result = await storageService.get('custom_bookmarks')
        let bookmarks = result['custom_bookmarks'] || []

        // 修复：确保 tags 是数组而不是对象
        bookmarks = bookmarks.map((bookmark: any) => {
          // 如果 tags 是对象（从 Storage 读取时可能变成对象），转换为数组
          if (bookmark.tags && !Array.isArray(bookmark.tags)) {
            bookmark.tags = Object.values(bookmark.tags)
          }
          return bookmark
        })

        // 更新响应式状态
        this.customBookmarks = bookmarks
        this.processedBookmarks = bookmarks
        this.rawBookmarks = bookmarks
        this.updateCategories()

        return bookmarks
      } catch (error) {
        console.error('加载自定义书签失败:', error)
        return []
      }
    },

    /**
     * 保存所有书签（批量更新）
     */
    async saveAllBookmarks(bookmarks: BookmarkItem[]) {
      try {
        // 更新响应式状态
        this.customBookmarks = bookmarks
        this.processedBookmarks = bookmarks
        this.rawBookmarks = bookmarks

        // 保存到本地存储
        await storageService.set({
          'custom_bookmarks': [...bookmarks]
        })

        this.updateCategories()
      } catch (error) {
        console.error('保存书签失败:', error)
        throw error
      }
    },

    /**
     * 自动同步浏览器书签到自定义书签
     * 将 Chrome 书签的文件夹结构转换为标签格式
     */
    async autoSyncBookmarks() {
      try {
        console.log('🔄 开始自动同步浏览器书签...')

        // 获取 Chrome 书签树
        const bookmarkTree = await bookmarkService.getAll()
        console.log('📊 获取到的书签树:', bookmarkTree)

        const rootNode = bookmarkTree[0]
        console.log('📊 根节点:', rootNode)

        if (!rootNode || !rootNode.children) {
          console.log('📁 没有找到书签数据')
          return
        }

        console.log('📊 根节点子节点数量:', rootNode.children.length)
        console.log('📊 根节点子节点:', rootNode.children)

        // 解析书签树并转换为自定义书签
        const syncedBookmarks: BookmarkItem[] = []
        await this.parseBookmarkTree(rootNode.children, [], syncedBookmarks)

        console.log(`✅ 同步完成，共处理 ${syncedBookmarks.length} 个书签`)
        console.log('📊 同步的书签:', syncedBookmarks)

        // 获取现有的自定义书签
        const existingBookmarks = await this.loadCustomBookmarks()

        // 合并书签（避免重复）
        const mergedBookmarks = this.mergeBookmarks(existingBookmarks, syncedBookmarks)

        // 保存合并后的书签
        await this.saveAllBookmarks(mergedBookmarks)

        this.lastSyncTime = Date.now()

        return {
          synced: syncedBookmarks.length,
          total: mergedBookmarks.length
        }
      } catch (error) {
        console.error('❌ 自动同步书签失败:', error)
        throw error
      }
    },

    /**
     * 解析书签树结构，将文件夹路径转换为标签
     */
    async parseBookmarkTree(
      nodes: any[],
      parentPath: string[],
      result: BookmarkItem[]
    ) {
      console.log('🔍 解析节点:', nodes.length, '个节点, 父路径:', parentPath)

      for (const node of nodes) {
        console.log('🔍 处理节点:', node.title, '类型:', node.url ? '书签' : '文件夹')

        // 暂时不过滤系统文件夹，让用户可以手动删除
        // if (this.isSystemFolder(node.title)) {
        //   console.log('🚫 跳过系统文件夹:', node.title)
        //   continue
        // }

        if (node.url) {
          // 这是一个书签链接
          const tags = parentPath.length > 0 ? [`#${parentPath.join('/')}`] : []

          const bookmark: BookmarkItem = {
            id: `chrome_${node.id}`,
            title: node.title,
            url: node.url,
            tags: tags,
            notes: '',
            favicon: this.getFaviconUrl(node.url),
            category: this.categorizeBookmark(node.title, node.url),
            isPinned: false,
            visitCount: 0,
            lastVisited: 0,
            createdAt: node.dateAdded || Date.now(),
            updatedAt: Date.now(),
          }

          console.log('✅ 添加书签:', bookmark.title, '标签:', bookmark.tags)
          result.push(bookmark)
        } else if (node.children) {
          // 这是一个文件夹，递归处理
          console.log('📁 进入文件夹:', node.title, '子节点数:', node.children.length)
          const currentPath = [...parentPath, node.title]
          await this.parseBookmarkTree(node.children, currentPath, result)
        }
      }
    },

    /**
     * 判断是否为系统文件夹（需要过滤掉的）
     */
    isSystemFolder(folderName: string): boolean {
      const systemFolders = [
        '书签栏',
        'Bookmarks Bar',
        'Bookmark Bar',
        '其他书签',
        'Other Bookmarks',
        '移动设备书签',
        'Mobile Bookmarks',
        '书签管理器',
        'Bookmark Manager'
      ]

      return systemFolders.some(systemName =>
        folderName === systemName ||
        folderName.includes(systemName) ||
        systemName.includes(folderName)
      )
    },

    /**
     * 合并书签，避免重复
     */
    mergeBookmarks(existing: BookmarkItem[], synced: BookmarkItem[]): BookmarkItem[] {
      const existingMap = new Map<string, BookmarkItem>()

      // 建立现有书签的映射（按 URL 去重）
      existing.forEach(bookmark => {
        if (bookmark.url) {
          existingMap.set(bookmark.url, bookmark)
        }
      })

      // 合并同步的书签
      synced.forEach(bookmark => {
        if (bookmark.url && !existingMap.has(bookmark.url)) {
          existingMap.set(bookmark.url, bookmark)
        }
      })

      return Array.from(existingMap.values())
    },
  },
})
