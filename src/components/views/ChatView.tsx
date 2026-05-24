import { useEffect, useRef, useCallback } from 'react'
import { SplitScreen } from '@components/layout/SplitScreen'
import { TerminalView } from '@components/terminal/TerminalView'
import { AgentOffice } from '@components/agent-office/AgentOffice'
import { useAgentMonitor, injectDemoAgents, useSessionManager, useTaskExecutor } from '@/hooks'
import { useAgentStore, useSessionStore } from '@/state/store'

export function ChatView() {
  const parserRef = useAgentMonitor()
  const agentCount = useAgentStore((s) => s.agents.length)
  const demoCleanup = useRef<(() => void) | null>(null)
  const termApiRef = useRef<{ write: (data: string) => void; clear: () => void } | null>(null)

  // 任务调度执行
  useTaskExecutor()

  // 会话管理
  const { startSession, loadSession, captureOutput, captureInput, setTermApi } =
    useSessionManager()

  // 终端就绪 → 自动开始新会话
  const handleTermReady = useCallback(
    (api: { write: (data: string) => void; clear: () => void }) => {
      termApiRef.current = api
      setTermApi(api)
      if (!useSessionStore.getState().activeSessionId) {
        startSession()
      }
    },
    [startSession, setTermApi],
  )

  // 终端输出 → 会话捕获
  const handleOutput = useCallback(
    (data: string) => {
      captureOutput(data)
    },
    [captureOutput],
  )

  // 用户输入 → 会话捕获
  const handleInput = useCallback(
    (text: string) => {
      captureInput(text)
    },
    [captureInput],
  )

  // Demo agents 切换
  const handleToggleDemo = () => {
    if (demoCleanup.current) {
      demoCleanup.current()
      demoCleanup.current = null
      useAgentStore.getState().setAgents([])
    } else {
      demoCleanup.current = injectDemoAgents()
    }
  }

  // 监听侧边栏会话选择
  useEffect(() => {
    const unsub = useSessionStore.subscribe((state, prev) => {
      // 新建对话 → 清屏
      if (!state.activeSessionId && prev.activeSessionId) {
        termApiRef.current?.clear()
      }
      // 加载历史会话
      if (state.activeSessionId && state.activeSessionId !== prev.activeSessionId) {
        loadSession(state.activeSessionId).catch(console.error)
      }
    })
    return unsub
  }, [loadSession])

  useEffect(() => {
    return () => demoCleanup.current?.()
  }, [])

  return (
    <div className="h-full flex flex-col text-left">
      <SplitScreen
        left={
          <TerminalView
            onToggleDemo={handleToggleDemo}
            demoActive={agentCount > 0 && agentCount < 10}
            onTermReady={handleTermReady}
            onOutput={handleOutput}
            onInput={handleInput}
          />
        }
        right={<AgentOffice />}
        defaultLeftRatio={60}
        minLeftRatio={30}
        maxLeftRatio={80}
      />
    </div>
  )
}
