/**
 * Chrome API 服务层
 * 自动根据环境切换真实 API 或 Mock API
 */

import { isExtension } from '@/utils/env'

/**
 * 书签服务
 */
export const bookmarkService = {
  async getAll() {
    if (isExtension()) {
      return chrome.bookmarks.getTree()
    }
    // Web 模式会使用 Mock（已在 main.ts 注入）
    return chrome.bookmarks.getTree()
  },

  async search(query: string) {
    return chrome.bookmarks.search(query)
  },

  async create(bookmark: chrome.bookmarks.BookmarkCreateArg) {
    return chrome.bookmarks.create(bookmark)
  },

  async update(id: string, changes: chrome.bookmarks.BookmarkChangesArg) {
    return chrome.bookmarks.update(id, changes)
  },

  async remove(id: string) {
    return chrome.bookmarks.remove(id)
  },
}

/**
 * 存储服务
 */
export const storageService = {
  async get(keys?: string | string[]) {
    return chrome.storage.local.get(keys)
  },

  async set(items: { [key: string]: any }) {
    return chrome.storage.local.set(items)
  },

  async remove(keys: string | string[]) {
    return chrome.storage.local.remove(keys)
  },
}

/**
 * 标签页服务
 */
export const tabService = {
  async getCurrent() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    return tab
  },

  async create(url: string) {
    return chrome.tabs.create({ url })
  },
}

