import { useState, type FormEvent } from 'react'
import type { ScheduledTask } from '@/types'
import { X } from 'lucide-react'

interface TaskFormProps {
  initial?: Partial<ScheduledTask>
  onSave: (task: Omit<ScheduledTask, 'id' | 'lastRun'>) => void
  onCancel: () => void
}

const CRON_PRESETS = [
  { label: '每小时', value: '0 * * * *' },
  { label: '每天 9:00', value: '0 9 * * *' },
  { label: '每天 18:00', value: '0 18 * * *' },
  { label: '每周一 9:00', value: '0 9 * * 1' },
  { label: '每 5 分钟', value: '*/5 * * * *' },
  { label: '每 30 分钟', value: '*/30 * * * *' },
]

export function TaskForm({ initial, onSave, onCancel }: TaskFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [cronExpression, setCronExpression] = useState(initial?.cronExpression ?? '0 9 * * *')
  const [prompt, setPrompt] = useState(initial?.prompt ?? '')
  const [enabled, setEnabled] = useState(initial?.enabled ?? true)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !prompt.trim()) return
    onSave({ name: name.trim(), description, cronExpression, prompt, enabled })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-[480px] bg-white rounded-card shadow-elevated p-6 space-y-4"
      >
        {/* 头部 */}
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#212529]">
            {initial?.id ? '编辑任务' : '新建任务'}
          </h2>
          <button type="button" onClick={onCancel} className="text-[#adb5bd] hover:text-[#6C757D]">
            <X size={18} />
          </button>
        </div>

        {/* 名称 */}
        <div>
          <label className="block text-xs font-semibold text-[#6C757D] mb-1">任务名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：每日代码审查"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-[8px] outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 transition-all"
            required
          />
        </div>

        {/* 描述 */}
        <div>
          <label className="block text-xs font-semibold text-[#6C757D] mb-1">描述</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="简要描述这个任务做什么"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-[8px] outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 transition-all"
          />
        </div>

        {/* Cron 表达式 */}
        <div>
          <label className="block text-xs font-semibold text-[#6C757D] mb-1">执行计划</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {CRON_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setCronExpression(preset.value)}
                className={`text-[10px] px-2 py-1 rounded-md transition-all ${
                  cronExpression === preset.value
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-[#6C757D] hover:bg-gray-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={cronExpression}
            onChange={(e) => setCronExpression(e.target.value)}
            placeholder="0 9 * * *"
            className="w-full px-3 py-2 text-sm font-mono border border-gray-200 rounded-[8px] outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 transition-all"
          />
        </div>

        {/* Prompt */}
        <div>
          <label className="block text-xs font-semibold text-[#6C757D] mb-1">指令 Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="输入要发送给 Claude Code 的指令…"
            rows={4}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-[8px] outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 transition-all resize-none"
            required
          />
        </div>

        {/* 启用开关 */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="w-4 h-4 rounded accent-primary-500"
          />
          <span className="text-sm text-[#6C757D]">立即启用</span>
        </label>

        {/* 按钮 */}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-[#6C757D] hover:text-[#212529] transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            className="btn-primary text-sm"
          >
            {initial?.id ? '保存修改' : '创建任务'}
          </button>
        </div>
      </form>
    </div>
  )
}
