import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { useNavStore, useSessionStore } from '@/state/store'
import { Sidebar } from './Sidebar'
import { TitleBar } from './TitleBar'

interface AppLayoutProps {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const { route, setRoute } = useNavStore()
  const { sessions, setSessions, activeSessionId, setActiveSession } = useSessionStore()

  useEffect(() => {
    window.api?.sessions.list().then(setSessions).catch(() => {})
  }, [])

  const handleNewChat = () => {
    window.api?.claude.newSession()
    setActiveSession(null)
    setRoute('chat')
  }

  return (
    <div className="flex flex-col h-full bg-surface-alt">
      {/* 自定义标题栏 (frameless window) */}
      <TitleBar />

      <div className="flex flex-1 overflow-hidden">
        {/* 左侧边栏 */}
        <Sidebar
          currentRoute={route}
          onRouteChange={setRoute}
          sessions={sessions}
          onSessionSelect={setActiveSession}
          activeSessionId={activeSessionId}
          onNewChat={handleNewChat}
        />

        {/* 右侧主工作区 */}
        <main className="flex-1 overflow-hidden p-4">
          <div className="h-full overflow-hidden rounded-card glass-card">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
