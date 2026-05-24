import { useEffect, useRef, useCallback } from 'react'
import { useSessionStore } from '@/state/store'
import type { ChatMessage } from '@/types'
import { sanitizeContent } from '@/lib/ansi'

export function useSessionManager() {
  const { activeSessionId, setActiveSession, setSessions } = useSessionStore()
  const termApiRef = useRef<{ write: (data: string) => void; clear: () => void } | null>(null)
  const sessionIdRef = useRef<string | null>(null)
  sessionIdRef.current = activeSessionId
  const messagesRef = useRef<ChatMessage[]>([])
  const sessionTitleRef = useRef('新对话')
  const autoSaveRef = useRef<ReturnType<typeof setInterval>>()

  const setTermApi = useCallback(
    (api: { write: (data: string) => void; clear: () => void }) => {
      termApiRef.current = api
    },
    [],
  )

  // 捕获 CLI 输出 — 合并且剥离 ANSI
  const captureOutput = useCallback((data: string) => {
    if (!sessionIdRef.current) return
    const cleaned = sanitizeContent(data)
    if (!cleaned) return

    const msgs = messagesRef.current
    const last = msgs[msgs.length - 1]
    if (last && last.role === 'assistant' && last.content.length < 50000) {
      last.content += cleaned
      last.timestamp = new Date().toISOString()
    } else {
      msgs.push({
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        content: cleaned,
        timestamp: new Date().toISOString(),
      })
    }
  }, [])

  // 捕获用户输入
  const captureInput = useCallback((text: string) => {
    let sid = sessionIdRef.current
    if (!sid) {
      sid = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      setActiveSession(sid)
      messagesRef.current = []
      sessionTitleRef.current = '新对话'
    }
    messagesRef.current.push({
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    })
    if (sessionTitleRef.current === '新对话' && text.length > 3) {
      sessionTitleRef.current = text.slice(0, 50)
    }
  }, [setActiveSession])

  // 开始新会话
  const startSession = useCallback(() => {
    const id = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    setActiveSession(id)
    messagesRef.current = []
    sessionTitleRef.current = '新对话'
  }, [])

  // 加载已有会话
  const loadSession = useCallback(async (id: string) => {
    try {
      const session = await window.api?.sessions.get(id)
      if (session) {
        setActiveSession(id)
        messagesRef.current = session.messages ?? []
        sessionTitleRef.current = session.title

        const api = termApiRef.current
        if (api) {
          api.clear()
          for (const msg of session.messages ?? []) {
            if (msg.role === 'assistant') {
              api.write(msg.content)
            } else {
              api.write(`\x1b[36m❯ ${msg.content}\x1b[0m\n`)
            }
          }
        }
      }
    } catch (e) {
      console.error('Failed to load session:', e)
    }
  }, [])

  // 保存当前会话
  const saveSession = useCallback(async () => {
    const sid = sessionIdRef.current
    if (!sid || messagesRef.current.length === 0) return
    try {
      await window.api?.sessions.save({
        id: sid,
        title: sessionTitleRef.current,
        messages: messagesRef.current,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      const list = await window.api?.sessions.list()
      if (list) setSessions(list)
    } catch (e) {
      console.error('Failed to save session:', e)
    }
  }, [])

  // 删除会话
  const deleteSession = useCallback(async (id: string) => {
    try {
      await window.api?.sessions.delete(id)
      const list = await window.api?.sessions.list()
      if (list) setSessions(list)
      if (sessionIdRef.current === id) setActiveSession(null)
    } catch (e) {
      console.error('Failed to delete session:', e)
    }
  }, [])

  // 自动保存
  useEffect(() => {
    if (activeSessionId) {
      autoSaveRef.current = setInterval(saveSession, 30000)
    }
    return () => {
      if (autoSaveRef.current) clearInterval(autoSaveRef.current)
    }
  }, [activeSessionId, saveSession])

  // 关闭前保存
  useEffect(() => {
    const handleBeforeUnload = () => saveSession()
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [saveSession])

  // 刷新列表
  useEffect(() => {
    window.api?.sessions.list().then(setSessions).catch(() => {})
  }, [])

  return {
    startSession,
    loadSession,
    deleteSession,
    captureOutput,
    captureInput,
    saveSession,
    setTermApi,
  }
}
