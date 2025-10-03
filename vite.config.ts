import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { crx } from '@crxjs/vite-plugin'
import path from 'path'
import manifest from './manifest.json'

export default defineConfig(({ command, mode }) => {
  // 判断是否为插件构建模式
  const isExtensionMode = mode === 'extension'

  return {
    base: './',
    plugins: [
      vue(),
      // 只在插件模式下启用 crx 插件
      ...(isExtensionMode ? [crx({ manifest: manifest as any })] : []),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    // Web 开发模式：指定根目录为 src/sidepanel
    root: isExtensionMode ? undefined : 'src/sidepanel',
    build: {
      sourcemap: true,
      // 插件模式下的特殊配置
      ...(isExtensionMode ? {
        rollupOptions: {
          input: {
            sidepanel: path.resolve(__dirname, 'src/sidepanel/index.html'),
          },
        },
      } : {}),
    },
    server: {
      port: 5173,
      strictPort: true,
      hmr: {
        port: 5173,
      },
    },
  }
})

