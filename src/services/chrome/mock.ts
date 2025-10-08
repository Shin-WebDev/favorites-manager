/**
 * Chrome API Mock（简化版）
 * 仅用于 Web 开发模式，提供基础的 Mock 数据
 */

// 模拟真实的书签树结构
const mockBookmarkData = [
  { id: '1', title: 'GitHub', url: 'https://github.com' },
  { id: '2', title: 'Vue.js', url: 'https://vuejs.org' },
  {
    id: '3',
    title: '工作',
    children: [
      {
        id: '4',
        title: '前端',
        children: [
          { id: '5', title: 'React', url: 'https://reactjs.org' },
          { id: '6', title: 'Vue', url: 'https://vuejs.org' },
          { id: '7', title: 'Angular', url: 'https://angular.io' }
        ]
      },
      {
        id: '8',
        title: '后端',
        children: [
          { id: '9', title: 'Node.js', url: 'https://nodejs.org' },
          { id: '10', title: 'Python', url: 'https://python.org' }
        ]
      }
    ]
  },
  {
    id: '11',
    title: '学习',
    children: [
      { id: '12', title: 'MDN', url: 'https://developer.mozilla.org' },
      { id: '13', title: 'Stack Overflow', url: 'https://stackoverflow.com' }
    ]
  },
  // 系统文件夹 - 应该被过滤掉
  {
    id: '14',
    title: '书签栏',
    children: [
      { id: '15', title: '常用网站', url: 'https://example.com' }
    ]
  },
  {
    id: '16',
    title: '其他书签',
    children: [
      { id: '17', title: '临时书签', url: 'https://temp.com' }
    ]
  }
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

