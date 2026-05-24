import { useNavStore } from '@/state/store'
import { AppLayout } from '@components/layout/AppLayout'
import { ChatView } from '@components/views/ChatView'
import { TasksView } from '@components/views/TasksView'
import { SkillsView } from '@components/views/SkillsView'
import { KnowledgeView } from '@components/views/KnowledgeView'

function Router() {
  const route = useNavStore((s) => s.route)

  switch (route) {
    case 'tasks':
      return <TasksView />
    case 'skills':
      return <SkillsView />
    case 'knowledge':
      return <KnowledgeView />
    default:
      return <ChatView />
  }
}

export default function App() {
  return (
    <AppLayout>
      <Router />
    </AppLayout>
  )
}
