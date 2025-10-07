/**
 * 数据存储类型定义
 */

// 基础数据类型
export interface BaseItem {
  id: string
  title: string
  url: string
  favicon?: string
  createdAt: number
  updatedAt: number
}

// 书签类型（扩展浏览器原生书签）
export interface BookmarkItem extends BaseItem {
  parentId?: string
  children?: BookmarkItem[]
  tags: string[] // 标签数组，如 ["#开发/前端", "#Vue", "#待读"]
  notes?: string // 备注信息
  category?: string
  isPinned?: boolean // 书签是否置顶
  visitCount?: number
  lastVisited?: number
}

// 标签类型
export interface TagItem {
  id: string
  name: string // 标签名称，如 "#开发/前端"
  fullPath: string // 完整路径，如 "#开发/前端"
  displayName: string // 显示名称，如 "前端"
  parentPath?: string // 父标签路径，如 "#开发"
  level: number // 层级，0为根标签
  isPinned: boolean // 是否置顶
  count: number // 书签数量
  color?: string // 标签颜色
  icon?: string // 标签图标
  createdAt: number
  updatedAt: number
}

// 稍后再看项目
export interface WatchLaterItem extends BaseItem {
  progress: number // 0-100
  status: 'unread' | 'reading' | 'completed' | 'abandoned'
  addedAt: number
  lastReadAt?: number
  estimatedReadTime?: number // 预估阅读时间（分钟）
  notes?: string
}

// 常用网页
export interface FavoriteItem extends BaseItem {
  order: number
  category?: string
  isCustomIcon?: boolean
}

// 智能推荐项目
export interface RecommendationItem extends BaseItem {
  category: string
  reason: string // 推荐理由
  confidence: number // 推荐置信度 0-1
  source: 'ai' | 'popular' | 'trending'
}

// 推荐文章
export interface ArticleItem extends BaseItem {
  description: string
  author?: string
  publishDate?: number
  readTime?: number
  tags: string[]
  source: string
}

// 用户设置
export interface UserSettings {
  theme: 'light' | 'dark' | 'auto'
  language: 'zh-CN' | 'en-US'
  userRole: 'developer' | 'designer' | 'product' | 'marketing' | 'other'
  enableAI: boolean
  enableProgressTracking: boolean
  enableRecommendations: boolean
  autoSync: boolean
  maxWatchLaterItems: number
  maxFavoritesPerPage: number
}

// 存储键名常量
export const STORAGE_KEYS = {
  // 用户设置
  USER_SETTINGS: 'user_settings',

  // 稍后再看
  WATCH_LATER_ITEMS: 'watch_later_items',
  WATCH_LATER_ORDER: 'watch_later_order',

  // 常用网页
  FAVORITE_ITEMS: 'favorite_items',
  FAVORITE_ORDER: 'favorite_order',

  // 智能推荐
  RECOMMENDATION_ITEMS: 'recommendation_items',
  RECOMMENDATION_CACHE: 'recommendation_cache',

  // 推荐文章
  ARTICLE_ITEMS: 'article_items',
  ARTICLE_CACHE: 'article_cache',

  // 阅读进度
  READING_PROGRESS: 'reading_progress',

  // 缓存数据
  CACHE_VERSION: 'cache_version',
  LAST_SYNC_TIME: 'last_sync_time',
} as const

// 存储配置
export const STORAGE_CONFIG = {
  // 存储限制
  MAX_WATCH_LATER_ITEMS: 100,
  MAX_FAVORITE_ITEMS: 50,
  MAX_RECOMMENDATION_ITEMS: 20,
  MAX_ARTICLE_ITEMS: 30,

  // 缓存时间（毫秒）
  CACHE_DURATION: 24 * 60 * 60 * 1000, // 24小时
  RECOMMENDATION_CACHE_DURATION: 7 * 24 * 60 * 60 * 1000, // 7天

  // 版本控制
  CURRENT_VERSION: '1.0.0',
} as const
