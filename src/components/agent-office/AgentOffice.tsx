import { useAgentStore } from '@/state/store'
import { OfficeScene } from './OfficeScene'
import { useMemo } from 'react'

/**
 * 智能体办公室 — 核心可视化组件
 *
 * 根据 zustand 中的 AgentState[] 渲染 isometric 场景。
 * Agent 状态驱动动画：
 *   coding    → 工位敲代码
 *   thinking  → 工位思考（漂浮问号）
 *   idle      → 咖啡 / 聊天 / 摸鱼 / 厕所
 *   coffee_break → 咖啡机旁
 *   chatting  → 两个 Agent 在休息区
 *   slacking  → 工位上玩像素小游戏
 */
export function AgentOffice() {
  const agents = useAgentStore((s) => s.agents)

  // 如果没有 agent 数据，显示默认办公室空场景
  const hasAgents = agents.length > 0

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 头部 */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-100 shrink-0">
        <span className="text-xs font-semibold text-[#212529] uppercase tracking-wider">
          Agent Office
        </span>
        <span className="text-[10px] text-[#adb5bd] ml-auto">
          {hasAgents ? `${agents.length} 智能体在线` : '等待连接…'}
        </span>
      </div>

      {/* 3D Isometric 场景 */}
      <div className="flex-1 overflow-hidden relative bg-[#FAFBFC]">
        <OfficeScene agents={agents} />

        {/* 底部状态栏 */}
        <div className="absolute bottom-3 left-3 right-3 flex gap-2 flex-wrap">
          {agents.slice(0, 5).map((agent) => (
            <AgentStatusBadge key={agent.id} agent={agent} />
          ))}
          {agents.length > 5 && (
            <span className="text-[10px] text-[#adb5bd] self-center">
              +{agents.length - 5} more
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

/** 底部小徽章: 显示每个 Agent 的状态 */
function AgentStatusBadge({ agent }: { agent: { id: string; name: string; activity: string } }) {
  const colorMap: Record<string, string> = {
    coding: 'bg-green-100 text-green-700',
    thinking: 'bg-blue-100 text-blue-700',
    reading: 'bg-indigo-100 text-indigo-700',
    searching: 'bg-purple-100 text-purple-700',
    coffee_break: 'bg-orange-100 text-orange-700',
    chatting: 'bg-pink-100 text-pink-700',
    slacking: 'bg-red-100 text-red-700',
    idle: 'bg-gray-100 text-gray-600',
    restroom: 'bg-gray-100 text-gray-600',
  }

  const labelMap: Record<string, string> = {
    coding: '敲代码',
    thinking: '思考中',
    reading: '读文档',
    searching: '搜索中',
    coffee_break: '喝咖啡',
    chatting: '闲聊中',
    slacking: '摸鱼',
    idle: '空闲',
    restroom: '洗手间',
  }

  return (
    <span
      className={`
        inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium
        ${colorMap[agent.activity] ?? 'bg-gray-100 text-gray-600'}
      `}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-50" />
      {agent.name}: {labelMap[agent.activity] ?? agent.activity}
    </span>
  )
}
