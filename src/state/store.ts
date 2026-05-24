import { create } from 'zustand'
import type { NavRoute, AgentState, ChatSession, ScheduledTask } from '@/types'

// --- Navigation ---
interface NavStore {
  route: NavRoute
  setRoute: (r: NavRoute) => void
}
export const useNavStore = create<NavStore>((set) => ({
  route: 'chat',
  setRoute: (route) => set({ route }),
}))

// --- Agent Office ---
interface AgentStore {
  agents: AgentState[]
  setAgents: (agents: AgentState[]) => void
  updateAgent: (id: string, patch: Partial<AgentState>) => void
}
export const useAgentStore = create<AgentStore>((set) => ({
  agents: [],
  setAgents: (agents) => set({ agents }),
  updateAgent: (id, patch) =>
    set((s) => ({
      agents: s.agents.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    })),
}))

// --- Sessions ---
interface SessionStore {
  sessions: Omit<ChatSession, 'messages'>[]
  activeSessionId: string | null
  setSessions: (s: Omit<ChatSession, 'messages'>[]) => void
  setActiveSession: (id: string | null) => void
}
export const useSessionStore = create<SessionStore>((set) => ({
  sessions: [],
  activeSessionId: null,
  setSessions: (sessions) => set({ sessions }),
  setActiveSession: (activeSessionId) => set({ activeSessionId }),
}))

// --- Tasks ---
interface TaskStore {
  tasks: ScheduledTask[]
  setTasks: (t: ScheduledTask[]) => void
  toggleTask: (id: string) => void
}
export const useTaskStore = create<TaskStore>((set) => ({
  tasks: [],
  setTasks: (tasks) => set({ tasks }),
  toggleTask: (id) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t)),
    })),
}))
