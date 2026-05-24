import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import electronRenderer from 'vite-plugin-electron-renderer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// 复制 preload.cjs 到 dist-electron 的 Vite 插件
function copyPreload() {
  let outDir = 'dist-electron'
  return {
    name: 'copy-preload',
    configResolved(config: any) {
      // 从 vite-plugin-electron 配置中读取 outDir
    },
    writeBundle() {
      const src = path.join(__dirname, 'electron', 'preload.cjs')
      const dest = path.join(__dirname, outDir, 'preload.cjs')
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, dest)
        console.log('  ✓ preload.cjs copied')
      }
    },
    buildStart() {
      const src = path.join(__dirname, 'electron', 'preload.cjs')
      const dest = path.join(__dirname, outDir, 'preload.cjs')
      if (fs.existsSync(src)) {
        fs.mkdirSync(path.dirname(dest), { recursive: true })
        fs.copyFileSync(src, dest)
      }
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        entry: 'electron/main.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: [
                'electron',
                'cron',
                'child_process',
                'path',
                'url',
                'fs',
              ],
            },
          },
          plugins: [copyPreload()],
        },
      },
    ]),
    electronRenderer(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@components': path.resolve(__dirname, 'src/components'),
      '@hooks': path.resolve(__dirname, 'src/hooks'),
      '@state': path.resolve(__dirname, 'src/state'),
      '@lib': path.resolve(__dirname, 'src/lib'),
      '@types': path.resolve(__dirname, 'src/types'),
    },
  },
})
