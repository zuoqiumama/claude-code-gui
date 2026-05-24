import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
  },
  claude: {
    spawn: (args: string[]) => ipcRenderer.invoke('claude:spawn', args),
    write: (input: string) => ipcRenderer.invoke('claude:write', input),
    resize: (cols: number, rows: number) => ipcRenderer.invoke('claude:resize', cols, rows),
    kill: () => ipcRenderer.invoke('claude:kill'),
    onStdout: (cb: (data: string) => void) => {
      const listener = (_e: unknown, data: string) => cb(data)
      ipcRenderer.on('claude:stdout', listener)
      return () => ipcRenderer.removeListener('claude:stdout', listener)
    },
    onStderr: (cb: (data: string) => void) => {
      const listener = (_e: unknown, data: string) => cb(data)
      ipcRenderer.on('claude:stderr', listener)
      return () => ipcRenderer.removeListener('claude:stderr', listener)
    },
    onExit: (cb: (code: number | null) => void) => {
      const listener = (_e: unknown, code: number | null) => cb(code)
      ipcRenderer.on('claude:exit', listener)
      return () => ipcRenderer.removeListener('claude:exit', listener)
    },
  },
  sessions: {
    list: () => ipcRenderer.invoke('sessions:list'),
    get: (id: string) => ipcRenderer.invoke('sessions:get', id),
    save: (session: unknown) => ipcRenderer.invoke('sessions:save', session),
    delete: (id: string) => ipcRenderer.invoke('sessions:delete', id),
  },
  tasks: {
    list: () => ipcRenderer.invoke('tasks:list'),
    create: (task: unknown) => ipcRenderer.invoke('tasks:create', task),
    update: (id: string, patch: unknown) => ipcRenderer.invoke('tasks:update', id, patch),
    delete: (id: string) => ipcRenderer.invoke('tasks:delete', id),
    toggle: (id: string) => ipcRenderer.invoke('tasks:toggle', id),
    onExecute: (cb: (data: { id: string; name: string; prompt: string }) => void) => {
      const listener = (_e: unknown, data: { id: string; name: string; prompt: string }) => cb(data)
      ipcRenderer.on('task:execute', listener)
      return () => ipcRenderer.removeListener('task:execute', listener)
    },
  },
})
