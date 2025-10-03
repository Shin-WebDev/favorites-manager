/**
 * Chrome API Mock（简化版）
 * 仅用于 Web 开发模式，提供基础的 Mock 数据
 */

// 简单的 Mock 数据
const mockBookmarkData = [
  { id: '1', title: 'GitHub', url: 'https://github.com' },
  { id: '2', title: 'Vue.js', url: 'https://vuejs.org' },
]

/**
 * Mock Chrome API
 */
export const mockChrome = {
  bookmarks: {
    getTree: () => Promise.resolve([{ id: '0', children: mockBookmarkData }]),
    search: (query: string) => {
      console.log('[Mock] bookmarks.search:', query)
      return Promise.resolve(mockBookmarkData)
    },
    create: (bookmark: any) => {
      console.log('[Mock] bookmarks.create:', bookmark)
      return Promise.resolve({ id: Date.now().toString(), ...bookmark })
    },
  },

  storage: {
    local: {
      get: (keys: any) => {
        console.log('[Mock] storage.local.get:', keys)
        return Promise.resolve({})
      },
      set: (items: any) => {
        console.log('[Mock] storage.local.set:', items)
        return Promise.resolve()
      },
    },
    sync: {
      get: (keys: any) => Promise.resolve({}),
      set: (items: any) => Promise.resolve(),
    },
  },

  tabs: {
    query: (queryInfo: any) => {
      console.log('[Mock] tabs.query:', queryInfo)
      return Promise.resolve([{
        id: 1,
        url: 'http://localhost:5173',
        title: '开发模式',
      }])
    },
    create: (props: any) => {
      console.log('[Mock] tabs.create:', props)
      if (props.url) window.open(props.url, '_blank')
      return Promise.resolve({ id: Date.now() })
    },
  },

  runtime: {
    sendMessage: (message: any) => {
      console.log('[Mock] runtime.sendMessage:', message)
      return Promise.resolve({ success: true })
    },
    id: 'mock-extension-id',
  },
}

/**
 * 注入 Mock Chrome API 到全局
 */
export function injectMockChrome() {
  if (typeof chrome === 'undefined') {
    ; (window as any).chrome = mockChrome
    console.log('🚀 Mock Chrome API 已注入')
  }
}

