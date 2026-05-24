import { motion } from 'framer-motion'
import type { AgentState, AgentActivity } from '@/types'

interface AgentAvatarProps {
  agent: AgentState
}

/**
 * 单个智能体卡通形象
 * 根据 activity 切换动画和表情
 *
 * 形象: 可爱的小马/小狗风格 — 圆润的卡通头像 + 简洁身体
 */
export function AgentAvatar({ agent }: AgentAvatarProps) {
  const anim = getAnimation(agent.activity)

  return (
    <g>
      {/* 身体 */}
      <motion.rect
        x="-12"
        y="-8"
        width="24"
        height="18"
        rx="6"
        fill={agentColor(agent.id)}
        animate={anim.body}
      />

      {/* 头部 */}
      <motion.circle
        cx="0"
        cy="-14"
        r="8"
        fill={agentColor(agent.id)}
        animate={anim.head}
      />

      {/* 眼睛 x2 */}
      <motion.circle cx="-3" cy="-16" r="1.5" fill="white" animate={anim.eyes} />
      <motion.circle cx="3" cy="-16" r="1.5" fill="white" animate={anim.eyes} />

      {/* 瞳孔 */}
      <circle cx="-2.5" cy="-16" r="0.8" fill="#212529" />
      <circle cx="3.5" cy="-16" r="0.8" fill="#212529" />

      {/* 嘴巴 (根据状态) */}
      <path
        d={getMouth(agent.activity)}
        stroke="#212529"
        strokeWidth="0.6"
        fill="none"
        strokeLinecap="round"
      />

      {/* 耳朵/角 */}
      <polygon points="-4,-22 -2,-28 0,-22" fill={agentColor(agent.id)} />
      <polygon points="0,-22 2,-28 4,-22" fill={agentColor(agent.id)} />

      {/* 名字标签 */}
      <text
        x="0"
        y="16"
        textAnchor="middle"
        fontSize="6"
        fill="#6C757D"
        fontWeight="500"
      >
        {agent.name}
      </text>

      {/* 状态指示器 */}
      <ActivityIndicator activity={agent.activity} />
    </g>
  )
}

/** 顶部的状态小图标 */
function ActivityIndicator({ activity }: { activity: AgentActivity }) {
  switch (activity) {
    case 'coding':
      return (
        <motion.g
          animate={{ y: [-1, 1, -1] }}
          transition={{ repeat: Infinity, duration: 0.4 }}
        >
          <text x="10" y="-22" fontSize="7" textAnchor="middle">
            {'</>'}
          </text>
        </motion.g>
      )
    case 'thinking':
      return (
        <motion.g
          animate={{ y: [-2, -4, -2], opacity: [1, 0.6, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
        >
          <text x="10" y="-22" fontSize="7" textAnchor="middle">
            ?
          </text>
        </motion.g>
      )
    case 'coffee_break':
      return (
        <motion.g
          animate={{ y: [-3, -6], opacity: [1, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <text x="10" y="-22" fontSize="7" textAnchor="middle">
            ☕
          </text>
        </motion.g>
      )
    case 'slacking':
      return (
        <text x="10" y="-22" fontSize="7" textAnchor="middle">
          🎮
        </text>
      )
    case 'chatting':
      return (
        <text x="10" y="-22" fontSize="7" textAnchor="middle">
          💬
        </text>
      )
    case 'restroom':
      return (
        <text x="10" y="-22" fontSize="7" textAnchor="middle">
          🚪
        </text>
      )
    default:
      return (
        <text x="10" y="-22" fontSize="7" textAnchor="middle">
          💤
        </text>
      )
  }
}

// --- 动画预设 ---
function getAnimation(activity: AgentActivity) {
  switch (activity) {
    case 'coding':
      return {
        body: { rotate: [0, -1, 0, 1, 0], y: [0, -1, 0] },
        head: { rotate: [0, -1, 1, -1, 0] },
        eyes: { scaleY: [1, 0.3, 1] },
      }
    case 'thinking':
      return {
        body: { y: 0, rotate: 0 },
        head: { rotate: [0, 2, 0, -2, 0] },
        eyes: { scaleY: 1 },
      }
    case 'coffee_break':
      return {
        body: { rotate: [0, -0.5, 0, 0.5, 0] },
        head: { rotate: [0, -1, 0] },
        eyes: { scaleY: [1, 1.2, 1] },
      }
    case 'slacking':
      return {
        body: { y: [0, -2, 0], rotate: 0 },
        head: { rotate: 0 },
        eyes: { scaleY: 1 },
      }
    default:
      return {
        body: { y: [0, -0.5, 0] },
        head: { rotate: 0 },
        eyes: { scaleY: 1 },
      }
  }
}

function getMouth(activity: AgentActivity): string {
  switch (activity) {
    case 'coding':
      return 'M-2,-12 Q0,-11 2,-12' // 专注
    case 'coffee_break':
      return 'M-2,-12 Q0,-10 2,-12' // 微笑
    case 'slacking':
      return 'M-2,-12 Q0,-10 2,-12' // 开心
    case 'chatting':
      return 'M-2,-12 Q0,-10 2,-12' // 说话中
    default:
      return 'M-1.5,-12 Q0,-12.5 1.5,-12' // 平静
  }
}

/** 根据 agent id 生成一致的颜色 */
function agentColor(id: string): string {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
    '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
    '#BB8FCE', '#85C1E9',
  ]
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) & 0xffffffff
  }
  return colors[Math.abs(hash) % colors.length]
}
