import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import { spawn, ChildProcess } from 'child_process'
import { SessionStore } from './services/session-store'
import { TaskScheduler } from './services/task-scheduler'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let mainWindow: BrowserWindow | null = null
let claudeProcess: ChildProcess | null = null
const sessionStore = new SessionStore()
let taskScheduler: TaskScheduler | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#F8F9FA',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

function send(chan: string, data: unknown) {
  mainWindow?.webContents.send(chan, data)
}

// --- IPC: Window ---
ipcMain.handle('window:minimize', () => mainWindow?.minimize())
ipcMain.handle('window:maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize()
  else mainWindow?.maximize()
})
ipcMain.handle('window:close', () => mainWindow?.close())

// --- IPC: Claude CLI ---
// 每次用户消息 → 独立 spawn claude -p "message" [--name <id> | --resume <id>]
// 不使用交互式 REPL (需要 PTY)，采用 one-shot 模式 + 唯一会话命名保证隔离

let hasPriorConversation = false
let currentSessionName: string | null = null

function generateSessionName(): string {
  return `gui-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

ipcMain.handle('claude:spawn', (_event, args: string[]) => {
  cleanupProcess()

  claudeProcess = spawn('claude', args, {
    env: { ...process.env, TERM: 'xterm-256color', FORCE_COLOR: '1' },
    stdio: ['pipe', 'pipe', 'pipe'],
    shell: true,
  })

  claudeProcess.stdout?.on('data', (data: Buffer) => {
    send('claude:stdout', data.toString())
  })

  claudeProcess.stderr?.on('data', (data: Buffer) => {
    send('claude:stderr', data.toString())
  })

  claudeProcess.on('close', (code) => {
    send('claude:exit', code)
    claudeProcess = null
  })

  claudeProcess.on('error', (err) => {
    send('claude:stderr', `\x1b[31mClaude CLI 启动失败: ${err.message}\x1b[0m\n`)
    claudeProcess = null
  })

  return true
})

/** 发送单条消息：新会话 → --name <id>，续接 → --resume <id> */
ipcMain.handle('claude:send', (_event, message: string) => {
  cleanupProcess()

  if (!currentSessionName) {
    currentSessionName = generateSessionName()
  }

  const args = ['-p', message]
  if (hasPriorConversation) {
    args.push('--resume', currentSessionName)
  } else {
    args.push('--name', currentSessionName)
  }

  send('claude:stdout', `\x1b[36m❯ ${message}\x1b[0m\n`)

  claudeProcess = spawn('claude', args, {
    env: { ...process.env, TERM: 'xterm-256color', FORCE_COLOR: '1' },
    stdio: ['pipe', 'pipe', 'pipe'],
    shell: true,
  })

  claudeProcess.stdout?.on('data', (data: Buffer) => {
    send('claude:stdout', data.toString())
  })

  claudeProcess.stderr?.on('data', (data: Buffer) => {
    send('claude:stderr', data.toString())
  })

  claudeProcess.on('close', (code) => {
    hasPriorConversation = true
    send('claude:exit', code)
    claudeProcess = null
  })

  claudeProcess.on('error', (err) => {
    send('claude:stderr', `\x1b[31m启动失败: ${err.message}\x1b[0m\n`)
    claudeProcess = null
  })

  return true
})

function cleanupProcess() {
  if (claudeProcess) {
    claudeProcess.kill()
    claudeProcess = null
  }
}

ipcMain.handle('claude:newSession', () => {
  cleanupProcess()
  hasPriorConversation = false
  currentSessionName = null
  return true
})

ipcMain.handle('claude:kill', () => {
  cleanupProcess()
  return true
})

// --- IPC: Sessions ---
ipcMain.handle('sessions:list', () => sessionStore.list())
ipcMain.handle('sessions:get', (_e, id: string) => sessionStore.get(id))
ipcMain.handle('sessions:save', (_e, session: any) => sessionStore.store(session))
ipcMain.handle('sessions:delete', (_e, id: string) => sessionStore.delete(id))

// --- IPC: Tasks ---
ipcMain.handle('tasks:list', () => taskScheduler?.list() ?? [])
ipcMain.handle('tasks:create', (_e, task: any) => taskScheduler?.create(task) ?? null)
ipcMain.handle('tasks:update', (_e, id: string, patch: any) => taskScheduler?.update(id, patch) ?? false)
ipcMain.handle('tasks:delete', (_e, id: string) => taskScheduler?.delete(id) ?? false)
ipcMain.handle('tasks:toggle', (_e, id: string) => taskScheduler?.toggle(id) ?? false)

app.whenReady().then(() => {
  taskScheduler = new TaskScheduler()
  createWindow()
})
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
app.on('activate', () => {
  if (!mainWindow) createWindow()
})
app.on('before-quit', () => {
  claudeProcess?.kill()
})
