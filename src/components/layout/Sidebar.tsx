import { useNavStore } from '@/state/store'
import type { SidebarProps } from '@/types'
import {
  MessageSquarePlus,
  Bot,
  Store,
  Library,
  Settings,
  User,
  MessageSquare,
  Clock,
} from 'lucide-react'
import { useEffect, useState } from 'react'

type NavItem = {
  route: SidebarProps['currentRoute']
  label: string
  icon: typeof MessageSquarePlus
  highlight?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { route: 'chat' as const, label: '新建对话', icon: MessageSquarePlus, highlight: true },
  { route: 'tasks' as const, label: '自动任务', icon: Bot },
  { route: 'skills' as const, label: '技能广场', icon: Store },
  { route: 'knowledge' as const, label: '本地知识库', icon: Library },
]

export function Sidebar({
  currentRoute,
  onRouteChange,
  sessions,
  onSessionSelect,
  activeSessionId,
  onNewChat,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  if (collapsed) {
    return (
      <aside className="flex flex-col items-center w-14 shrink-0 py-3 gap-3 border-r border-gray-100 bg-white">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.route}
            onClick={() => {
              onRouteChange(item.route)
              setCollapsed(false)
            }}
            className={`
              w-10 h-10 flex items-center justify-center rounded-[10px] transition-all duration-150
              ${currentRoute === item.route
                ? 'bg-primary-50 text-primary-500 shadow-sm'
                : 'text-[#6C757D] hover:bg-surface-hover'
              }
            `}
            title={item.label}
          >
            <item.icon size={20} />
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={() => setCollapsed(false)}
          className="w-10 h-10 flex items-center justify-center text-[#6C757D] hover:text-[#212529] transition-colors"
        >
          <MessageSquare size={20} />
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex flex-col w-64 shrink-0 bg-white border-r border-gray-100">
      {/* Logo 区域 */}
      <div className="flex items-center gap-2.5 px-4 py-5">
        <div className="w-8 h-8 rounded-[10px] bg-primary-500 flex items-center justify-center shadow-sm">
          <Bot size={18} className="text-white" />
        </div>
        <span className="text-base font-bold text-[#212529] tracking-tight">
          Claude Code GUI
        </span>
      </div>

      {/* 导航项 */}
      <nav className="px-3 space-y-0.5">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.route}
            onClick={() => item.route === 'chat' ? onNewChat() : onRouteChange(item.route)}
            className={`
              w-full sidebar-item
              ${currentRoute === item.route ? 'sidebar-item-active' : ''}
              ${item.highlight ? 'text-primary-500 font-semibold' : ''}
            `}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}
      </nav>

      {/* 分隔 */}
      <div className="mx-4 my-3 border-t border-gray-100" />

      {/* 对话历史 */}
      <div className="flex-1 overflow-y-auto px-3">
        <p className="px-3 mb-2 text-[11px] font-semibold text-[#adb5bd] uppercase tracking-wider">
          对话历史
        </p>
        {sessions.length === 0 ? (
          <p className="px-3 text-xs text-[#adb5bd]">暂无历史对话</p>
        ) : (
          sessions.map((s) => (
            <button
              key={s.id}
              onClick={() => onSessionSelect(s.id)}
              className={`
                w-full flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-sm
                transition-all duration-150 text-left
                ${activeSessionId === s.id
                  ? 'bg-primary-50 text-primary-500'
                  : 'text-[#6C757D] hover:bg-surface-hover'
                }
              `}
            >
              <Clock size={14} className="shrink-0" />
              <span className="truncate">{s.title}</span>
            </button>
          ))
        )}
      </div>

      {/* 底部用户区 */}
      <div className="px-4 py-3 border-t border-gray-100 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
          <User size={16} className="text-[#6C757D]" />
        </div>
        <span className="text-sm font-medium text-[#212529]">用户</span>
        <button className="ml-auto text-[#adb5bd] hover:text-[#6C757D] transition-colors">
          <Settings size={16} />
        </button>
      </div>
    </aside>
  )
}
