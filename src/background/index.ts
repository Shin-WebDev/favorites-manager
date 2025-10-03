// Background Service Worker

console.log('书签管家 Background Service Worker 已启动')

// 监听插件图标点击事件，打开侧边栏
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.sidePanel.open({ tabId: tab.id })
  }
})

// 监听插件安装事件
chrome.runtime.onInstalled.addListener(() => {
  console.log('书签管家已安装')
})

// 监听来自其他上下文的消息
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log('收到消息:', message)
  sendResponse({ success: true })
  return true
})

