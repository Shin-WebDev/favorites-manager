import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/Home.vue'),
    meta: {
      title: '主页',
      icon: 'home'
    }
  },
  {
    path: '/watch-later',
    name: 'watch-later',
    component: () => import('../views/WatchLater.vue'),
    meta: {
      title: '稍后再看',
      icon: 'clock'
    }
  },
  {
    path: '/bookmarks',
    name: 'bookmarks',
    component: () => import('../views/Bookmarks.vue'),
    meta: {
      title: '书签管理',
      icon: 'bookmark'
    }
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('../views/Settings.vue'),
    meta: {
      title: '设置',
      icon: 'setting'
    }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router

