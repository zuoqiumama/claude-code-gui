import { motion, AnimatePresence } from 'framer-motion'
import type { AgentState } from '@/types'
import { AgentAvatar } from './AgentAvatar'
import { useMemo } from 'react'

interface OfficeSceneProps {
  agents: AgentState[]
}

/**
 * Isometric 办公室场景 — SVG 渲染
 *
 * 场景布局 (isometric grid):
 *   ┌──────────┬──────────────┐
 *   │ 咖啡机区  │   工位 1-2   │
 *   │  休息区   │   工位 3-4   │
 *   │  跑步机   │   工位 5-6   │
 *   │  洗手间   │              │
 *   └──────────┴──────────────┘
 */

// 预定义的各区域坐标 (在 isometric 网格中)
const ZONES = {
  desks: [
    { x: 380, y: 120, label: '工位 1' },
    { x: 520, y: 120, label: '工位 2' },
    { x: 380, y: 240, label: '工位 3' },
    { x: 520, y: 240, label: '工位 4' },
    { x: 380, y: 360, label: '工位 5' },
    { x: 520, y: 360, label: '工位 6' },
  ],
  coffee: { x: 80, y: 100 },
  lounge: { x: 60, y: 280 },
  treadmill: { x: 100, y: 420 },
  restroom: { x: 120, y: 520 },
}

// 根据 activity 决定 agent 当前位置
function getAgentPosition(agent: AgentState, index: number): { x: number; y: number } {
  switch (agent.activity) {
    case 'coding':
    case 'thinking':
    case 'reading':
    case 'searching':
    case 'slacking':
      // 在工位上
      return ZONES.desks[index % ZONES.desks.length]
    case 'coffee_break':
      return ZONES.coffee
    case 'chatting':
      return { x: ZONES.lounge.x + (index % 2) * 40, y: ZONES.lounge.y }
    case 'restroom':
      return ZONES.restroom
    default:
      return ZONES.desks[index % ZONES.desks.length]
  }
}

export function OfficeScene({ agents }: OfficeSceneProps) {
  return (
    <svg
      viewBox="0 0 720 620"
      className="w-full h-full"
      style={{ minHeight: 500 }}
    >
      {/* 背景渐变 */}
      <defs>
        <linearGradient id="floorGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f1f3f5" />
          <stop offset="100%" stopColor="#e9ecef" />
        </linearGradient>
        <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f8f9fa" />
        </linearGradient>
      </defs>

      {/* 地板 (isometric 菱形) */}
      <polygon
        points="360,20 700,200 360,580 20,200"
        fill="url(#floorGrad)"
        stroke="#dee2e6"
        strokeWidth="1"
      />

      {/* 网格线 */}
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={`grid-v-${i}`}
          x1={80 + i * 70}
          y1={80 - i * 35}
          x2={80 + i * 70}
          y2={480 - i * 35}
          stroke="#e9ecef"
          strokeWidth="0.5"
        />
      ))}

      {/* --- 区域渲染 --- */}

      {/* 咖啡机 */}
      <g transform="translate(60, 90)">
        <rect x="0" y="0" width="60" height="80" rx="8" fill="white" stroke="#dee2e6" strokeWidth="1" />
        <text x="30" y="45" textAnchor="middle" fontSize="10" fill="#adb5bd" fontWeight="500">
          ☕ 咖啡机
        </text>
        {/* 咖啡机本体 */}
        <rect x="15" y="50" width="30" height="22" rx="4" fill="#e9ecef" stroke="#ced4da" strokeWidth="1" />
        <circle cx="30" cy="67" r="4" fill="#6C757D" />
      </g>

      {/* 休息区 */}
      <g transform="translate(40, 260)">
        <rect x="0" y="0" width="70" height="90" rx="8" fill="white" stroke="#dee2e6" strokeWidth="1" />
        <text x="35" y="50" textAnchor="middle" fontSize="10" fill="#adb5bd" fontWeight="500">
          休息区
        </text>
        {/* 沙发图标 */}
        <rect x="12" y="58" width="46" height="14" rx="5" fill="#e9ecef" />
        <rect x="10" y="65" width="18" height="16" rx="3" fill="#f1f3f5" />
        <rect x="42" y="65" width="18" height="16" rx="3" fill="#f1f3f5" />
        {/* 绿植 */}
        <circle cx="62" cy="72" r="6" fill="#d8f5d0" />
      </g>

      {/* 跑步机 */}
      <g transform="translate(75, 410)">
        <rect x="0" y="0" width="70" height="60" rx="8" fill="white" stroke="#dee2e6" strokeWidth="1" />
        <text x="35" y="35" textAnchor="middle" fontSize="10" fill="#adb5bd" fontWeight="500">
          跑步机
        </text>
        <rect x="15" y="42" width="40" height="8" rx="3" fill="#e9ecef" />
      </g>

      {/* 洗手间 */}
      <g transform="translate(95, 510)">
        <rect x="0" y="0" width="60" height="50" rx="8" fill="white" stroke="#dee2e6" strokeWidth="1" />
        <text x="30" y="30" textAnchor="middle" fontSize="10" fill="#adb5bd" fontWeight="500">
          🚻
        </text>
      </g>

      {/* --- 工位 --- */}
      {ZONES.desks.map((desk, i) => (
        <g key={`desk-${i}`} transform={`translate(${desk.x - 45}, ${desk.y - 25})`}>
          {/* 桌面 */}
          <rect x="0" y="0" width="90" height="55" rx="8" fill="white" stroke="#dee2e6" strokeWidth="1" />
          {/* 显示器 */}
          <rect x="25" y="8" width="40" height="24" rx="4" fill="#212529" />
          <rect x="28" y="11" width="34" height="18" rx="2" fill="#343a40" />
          {/* 屏幕上的 Claude logo (小蓝点) */}
          <circle cx="45" cy="20" r="3" fill="#007BFF" />
          {/* 键盘 */}
          <rect x="20" y="36" width="50" height="8" rx="2" fill="#e9ecef" />
          <text x="45" y="52" textAnchor="middle" fontSize="8" fill="#adb5bd">
            {desk.label}
          </text>
        </g>
      ))}

      {/* --- Agents --- */}
      <AnimatePresence>
        {agents.map((agent, i) => {
          const pos = getAgentPosition(agent, i)
          const isCluster = agent.activity === 'chatting' && i > 0
          const cx = isCluster
            ? getAgentPosition(agents[i - 1], i - 1).x + 18
            : pos.x
          const cy = isCluster ? pos.y - 8 : pos.y

          return (
            <motion.g
              key={agent.id}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1, x: cx, y: cy }}
              exit={{ opacity: 0, scale: 0.3 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            >
              <AgentAvatar agent={agent} />
            </motion.g>
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
