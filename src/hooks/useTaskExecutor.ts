import { useEffect } from 'react'

/**
 * 监听来自主进程的 task:execute 事件，
 * 触发时自动 spawn Claude CLI 执行任务 prompt
 */
export function useTaskExecutor() {
  useEffect(() => {
    if (!window.api?.tasks) return

    const unsub = window.api.tasks.onExecute(
      async (data: { id: string; name: string; prompt: string }) => {
        try {
          // 以非交互模式执行 prompt
          await window.api.claude.send(data.prompt)
        } catch (e) {
          console.error(`Task "${data.name}" failed:`, e)
        }
      },
    )

    return unsub
  }, [])
}
