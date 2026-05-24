import type { AgentState, AgentActivity } from '@/types'

/**
 * Claude Code 输出解析器 — 纯事件驱动，无模拟
 *
 * 检测 Claude Code 输出中的 subagent 活动：
 * 1. JSON tool_use 块中 name="Agent" → agent 生成
 * 2. JSON tool_result 块 → agent 完成
 * 3. 文本中的 activity 关键词 → 推断活动类型
 */

// Claude Code JSON 事件匹配
const RE_TOOL_USE = /\b(?:tool_use|Tool\s*Use)\b/i
const RE_AGENT_TOOL = /"name"\s*:\s*"Agent"/i
const RE_DESCRIPTION = /"description"\s*:\s*"([^"]+)"/i
const RE_TOOL_RESULT = /\b(?:tool_result|Tool\s*Result)\b/i
const RE_TOOL_ID = /"tool_use_id"\s*:\s*"([^"]+)"/i

// Activity 关键词映射
const ACTIVITY_MAP: [RegExp, AgentActivity][] = [
  [/(?:code|implement|write|refactor|fix|build|patch|create)/i, 'coding'],
  [/(?:think|analyze|reason|plan|design|evaluate|assess)/i, 'thinking'],
  [/(?:read|review|inspect|check|audit|verify|examine)/i, 'reading'],
  [/(?:search|find|lookup|research|explore|grep|locate)/i, 'searching'],
  [/(?:test|run|execute|debug)/i, 'coding'],
]

const NAME_POOL = [
  'Alpha', 'Bravo', 'Cody', 'Delta', 'Echo',
  'Finn', 'Gale', 'Hank', 'Iris', 'Jazz',
]
let nameIdx = 0

function nextName(): string {
  return NAME_POOL[nameIdx++ % NAME_POOL.length]
}

export class AgentParser {
  private buffer = ''
  private agents = new Map<string, AgentState>()
  private onUpdate: (agents: AgentState[]) => void
  private spawnTimestamps = new Map<string, number>()

  // 用 tool_use_id 追踪 agent，用于 tool_result 时移除
  private toolIdToAgent = new Map<string, string>()

  constructor(onUpdate: (agents: AgentState[]) => void) {
    this.onUpdate = onUpdate
  }

  feed(text: string): void {
    this.buffer += text
    const lines = this.buffer.split('\n')
    this.buffer = lines.pop() ?? ''

    for (const line of lines) {
      this.ingest(line.trim())
    }
  }

  private ingest(line: string): void {
    if (!line) return

    // 检测 Agent tool_use
    if (RE_TOOL_USE.test(line) && RE_AGENT_TOOL.test(line)) {
      this.handleSpawn(line)
      return
    }

    // 检测 tool_result
    if (RE_TOOL_RESULT.test(line)) {
      this.handleResult(line)
      return
    }

    // 通用活动检测（从任意输出行推断 activity 变化）
    this.updateActivityFromLine(line)
  }

  private handleSpawn(line: string): void {
    const descMatch = RE_DESCRIPTION.exec(line)
    const description = descMatch?.[1] ?? 'task'
    const activity = inferActivity(description)

    const toolIdMatch = /"id"\s*:\s*"([^"]+)"/i.exec(line)
    const toolId = toolIdMatch?.[1]

    const id = `agent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const name = nextName()

    this.agents.set(id, {
      id,
      name,
      activity,
      position: { x: 0, y: 0 },
    })
    this.spawnTimestamps.set(id, Date.now())

    if (toolId) {
      this.toolIdToAgent.set(toolId, id)
    }

    this.emit()
  }

  private handleResult(line: string): void {
    const toolIdMatch = RE_TOOL_ID.exec(line)
    if (!toolIdMatch) return

    const toolId = toolIdMatch[1]
    const agentId = this.toolIdToAgent.get(toolId)
    if (!agentId) return

    const agent = this.agents.get(agentId)
    if (!agent) return

    // agent 完成任务 → 标记 idle
    agent.activity = 'idle'
    this.emit()
    this.toolIdToAgent.delete(toolId)
  }

  private updateActivityFromLine(line: string): void {
    if (this.agents.size === 0) return

    // 检查是否匹配 activity 关键词
    const activity = inferActivity(line)
    if (activity === 'thinking') return // 太泛，跳过

    // 更新最近生成的 agent
    let mostRecent: { id: string; ts: number } | null = null
    for (const [id, ts] of this.spawnTimestamps) {
      if (!mostRecent || ts > mostRecent.ts) {
        mostRecent = { id, ts }
      }
    }

    if (mostRecent) {
      const agent = this.agents.get(mostRecent.id)
      if (agent && agent.activity !== activity) {
        agent.activity = activity
        this.emit()
      }
    }
  }

  // --- 手动控制 ---
  injectAgent(agent: AgentState): void {
    this.agents.set(agent.id, agent)
    this.spawnTimestamps.set(agent.id, Date.now())
    this.emit()
  }

  removeAgent(id: string): void {
    this.agents.delete(id)
    this.spawnTimestamps.delete(id)
    this.emit()
  }

  clear(): void {
    this.agents.clear()
    this.spawnTimestamps.clear()
    this.toolIdToAgent.clear()
    this.emit()
  }

  get agentsList(): AgentState[] {
    return Array.from(this.agents.values())
  }

  private emit(): void {
    this.onUpdate(this.agentsList)
  }
}

function inferActivity(text: string): AgentActivity {
  for (const [re, activity] of ACTIVITY_MAP) {
    if (re.test(text)) return activity
  }
  return 'thinking'
}
