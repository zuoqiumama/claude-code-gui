import type { ReactNode } from 'react'

// --- Navigation ---
export type NavRoute = 'chat' | 'tasks' | 'skills' | 'knowledge'

// --- Agent State Machine ---
export type AgentActivity =
  | 'idle'
  | 'thinking'
  | 'coding'
  | 'reading'
  | 'searching'
  | 'coffee_break'
  | 'chatting'
  | 'restroom'
  | 'slacking'

export interface AgentState {
  id: string
  name: string
  activity: AgentActivity
  position: { x: number; y: number }
  parentId?: string
}

// --- Chat Session ---
export interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: string
  updatedAt: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
}

// --- Automated Task ---
export interface ScheduledTask {
  id: string
  name: string
  description: string
  cronExpression: string
  prompt: string
  enabled: boolean
  lastRun?: string
}

// --- Sidebar Props ---
export interface SidebarProps {
  currentRoute: NavRoute
  onRouteChange: (route: NavRoute) => void
  sessions: ChatSession[]
  onSessionSelect: (id: string) => void
  activeSessionId: string | null
  onNewChat: () => void
}

// --- Layout Slots ---
export interface LayoutSlots {
  sidebar: ReactNode
  main: ReactNode
}

// --- Window API (exposed via preload) ---
export interface WindowAPI {
  window: {
    minimize: () => Promise<void>
    maximize: () => Promise<void>
    close: () => Promise<void>
  }
  claude: {
    spawn: (args: string[]) => Promise<boolean>
    send: (message: string) => Promise<boolean>
    newSession: () => Promise<boolean>
    kill: () => Promise<boolean>
    onStdout: (cb: (data: string) => void) => () => void
    onStderr: (cb: (data: string) => void) => () => void
    onExit: (cb: (code: number | null) => void) => () => void
  }
  sessions: {
    list: () => Promise<Omit<ChatSession, 'messages'>[]>
    get: (id: string) => Promise<ChatSession | undefined>
    save: (session: ChatSession) => Promise<boolean>
    delete: (id: string) => Promise<boolean>
  }
  tasks: {
    list: () => Promise<ScheduledTask[]>
    create: (task: Omit<ScheduledTask, 'id' | 'lastRun'>) => Promise<ScheduledTask | null>
    update: (id: string, patch: Partial<ScheduledTask>) => Promise<boolean>
    delete: (id: string) => Promise<boolean>
    toggle: (id: string) => Promise<boolean>
    onExecute: (cb: (data: { id: string; name: string; prompt: string }) => void) => () => void
  }
}

declare global {
  interface Window {
    api: WindowAPI
  }
}
