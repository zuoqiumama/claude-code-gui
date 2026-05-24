import { useEffect, useRef } from 'react'
import { useAgentStore } from '@/state/store'
import { AgentParser } from '@/lib/agent-parser'
import type { AgentState } from '@/types'

/**
 * 连接 AgentParser → zustand store
 * 监听真实 CLI stdout 并喂入 parser
 */
export function useAgentMonitor() {
  const setAgents = useAgentStore((s) => s.setAgents)
  const parser = useRef<AgentParser | null>(null)
  const cleanupRef = useRef<(() => void)[]>([])

  useEffect(() => {
    parser.current = new AgentParser((agents: AgentState[]) => {
      setAgents(agents)
    })

    if (window.api?.claude) {
      const unsub = window.api.claude.onStdout((data: string) => {
        parser.current?.feed(data)
      })
      cleanupRef.current.push(unsub)
    }

    return () => {
      parser.current?.clear()
      cleanupRef.current.forEach((fn) => fn())
    }
  }, [])

  return parser
}

/**
 * Demo 模式 —— 注入模拟 agent 数据用于 UI 预览
 * 仅在开发时手动触发，与真实 parser 完全独立
 */
export function injectDemoAgents(): () => void {
  const { setAgents, updateAgent } = useAgentStore.getState()
  const activities: AgentState['activity'][] = [
    'coding', 'thinking', 'reading', 'searching',
    'coffee_break', 'chatting', 'slacking', 'idle', 'restroom',
  ]

  const demos: AgentState[] = [
    { id: 'demo-1', name: 'Alpha', activity: 'coding', position: { x: 0, y: 0 } },
    { id: 'demo-2', name: 'Bravo', activity: 'thinking', position: { x: 0, y: 0 } },
    { id: 'demo-3', name: 'Cody', activity: 'coffee_break', position: { x: 0, y: 0 } },
    { id: 'demo-4', name: 'Delta', activity: 'searching', position: { x: 0, y: 0 } },
    { id: 'demo-5', name: 'Echo', activity: 'slacking', position: { x: 0, y: 0 } },
  ]
  setAgents(demos)

  const interval = setInterval(() => {
    const id = demos[Math.floor(Math.random() * demos.length)].id
    const activity = activities[Math.floor(Math.random() * activities.length)]
    updateAgent(id, { activity })
  }, 4000)

  return () => {
    clearInterval(interval)
    setAgents([])
  }
}
