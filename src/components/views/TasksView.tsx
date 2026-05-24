import { useEffect, useState, useCallback } from 'react'
import { useTaskStore } from '@/state/store'
import type { ScheduledTask } from '@/types'
import { TaskForm } from '@components/tasks/TaskForm'
import { Plus, Clock, ToggleLeft, ToggleRight, Edit3, Trash2, Play } from 'lucide-react'

export function TasksView() {
  const tasks = useTaskStore((s) => s.tasks)
  const setTasks = useTaskStore((s) => s.setTasks)
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Partial<ScheduledTask> | undefined>()

  // 加载任务列表
  useEffect(() => {
    window.api?.tasks.list().then(setTasks).catch(() => {})
  }, [])

  // 创建任务
  const handleCreate = useCallback(async (taskData: Omit<ScheduledTask, 'id' | 'lastRun'>) => {
    try {
      const created = await window.api?.tasks.create(taskData)
      if (created) {
        const list = await window.api?.tasks.list()
        if (list) setTasks(list)
      }
    } catch (e) {
      console.error('Failed to create task:', e)
    }
    setShowForm(false)
    setEditingTask(undefined)
  }, [])

  // 切换启用状态
  const handleToggle = useCallback(async (id: string) => {
    try {
      await window.api?.tasks.toggle(id)
      const list = await window.api?.tasks.list()
      if (list) setTasks(list)
    } catch (e) {
      console.error('Failed to toggle task:', e)
    }
  }, [])

  // 删除
  const handleDelete = useCallback(async (id: string) => {
    try {
      await window.api?.tasks.delete(id)
      const list = await window.api?.tasks.list()
      if (list) setTasks(list)
    } catch (e) {
      console.error('Failed to delete task:', e)
    }
  }, [])

  // 手动触发执行
  const handleRun = useCallback(async (task: ScheduledTask) => {
    if (window.api?.claude) {
      await window.api.claude.spawn(['-p', task.prompt])
    }
  }, [])

  return (
    <div className="flex flex-col h-full p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-lg font-bold text-[#212529]">自动任务</h1>
        <button
          onClick={() => { setEditingTask(undefined); setShowForm(true) }}
          className="btn-primary text-xs"
        >
          <Plus size={14} />
          新建任务
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center">
            <Clock size={24} className="text-[#adb5bd]" />
          </div>
          <p className="text-sm text-[#adb5bd]">暂无自动任务</p>
          <button
            onClick={() => setShowForm(true)}
            className="text-xs text-primary-500 hover:text-primary-600 font-medium"
          >
            创建第一个任务
          </button>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={() => handleToggle(task.id)}
              onEdit={() => { setEditingTask(task); setShowForm(true) }}
              onDelete={() => handleDelete(task.id)}
              onRun={() => handleRun(task)}
            />
          ))}
        </div>
      )}

      {/* 新建/编辑 弹窗 */}
      {showForm && (
        <TaskForm
          initial={editingTask}
          onSave={handleCreate}
          onCancel={() => { setShowForm(false); setEditingTask(undefined) }}
        />
      )}
    </div>
  )
}

function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  onRun,
}: {
  task: ScheduledTask
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
  onRun: () => void
}) {
  return (
    <div className="group flex items-center gap-4 p-4 rounded-card bg-white border border-gray-100 shadow-card hover:shadow-elevated transition-all">
      {/* 开关 */}
      <button onClick={onToggle} className="shrink-0">
        {task.enabled ? (
          <ToggleRight size={20} className="text-primary-500" />
        ) : (
          <ToggleLeft size={20} className="text-[#adb5bd]" />
        )}
      </button>

      {/* 内容 */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-[#212529] truncate">{task.name}</h3>
        {task.description && (
          <p className="text-xs text-[#6C757D] mt-0.5 truncate">{task.description}</p>
        )}
        <div className="flex items-center gap-3 mt-1.5">
          <span className="inline-flex items-center gap-1 text-[10px] text-[#adb5bd]">
            <Clock size={10} />
            {task.cronExpression}
          </span>
          {task.lastRun && (
            <span className="text-[10px] text-[#adb5bd]">
              上次: {new Date(task.lastRun).toLocaleString('zh-CN')}
            </span>
          )}
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          onClick={onRun}
          className="p-1.5 rounded-md text-[#adb5bd] hover:text-primary-500 hover:bg-primary-50 transition-all"
          title="立即执行"
        >
          <Play size={14} />
        </button>
        <button
          onClick={onEdit}
          className="p-1.5 rounded-md text-[#adb5bd] hover:text-[#6C757D] hover:bg-gray-100 transition-all"
          title="编辑"
        >
          <Edit3 size={14} />
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 rounded-md text-[#adb5bd] hover:text-red-500 hover:bg-red-50 transition-all"
          title="删除"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}
