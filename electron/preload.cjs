const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
  },
  claude: {
    spawn: (args) => ipcRenderer.invoke('claude:spawn', args),
    send: (message) => ipcRenderer.invoke('claude:send', message),
    newSession: () => ipcRenderer.invoke('claude:newSession'),
    kill: () => ipcRenderer.invoke('claude:kill'),
    onStdout: (cb) => {
      const listener = (_e, data) => cb(data)
      ipcRenderer.on('claude:stdout', listener)
      return () => ipcRenderer.removeListener('claude:stdout', listener)
    },
    onStderr: (cb) => {
      const listener = (_e, data) => cb(data)
      ipcRenderer.on('claude:stderr', listener)
      return () => ipcRenderer.removeListener('claude:stderr', listener)
    },
    onExit: (cb) => {
      const listener = (_e, code) => cb(code)
      ipcRenderer.on('claude:exit', listener)
      return () => ipcRenderer.removeListener('claude:exit', listener)
    },
  },
  sessions: {
    list: () => ipcRenderer.invoke('sessions:list'),
    get: (id) => ipcRenderer.invoke('sessions:get', id),
    save: (session) => ipcRenderer.invoke('sessions:save', session),
    delete: (id) => ipcRenderer.invoke('sessions:delete', id),
  },
  tasks: {
    list: () => ipcRenderer.invoke('tasks:list'),
    create: (task) => ipcRenderer.invoke('tasks:create', task),
    update: (id, patch) => ipcRenderer.invoke('tasks:update', id, patch),
    delete: (id) => ipcRenderer.invoke('tasks:delete', id),
    toggle: (id) => ipcRenderer.invoke('tasks:toggle', id),
    onExecute: (cb) => {
      const listener = (_e, data) => cb(data)
      ipcRenderer.on('task:execute', listener)
      return () => ipcRenderer.removeListener('task:execute', listener)
    },
  },
})
