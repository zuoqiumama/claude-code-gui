import fs from 'fs'
import path from 'path'
import { app } from 'electron'

interface ChatSession {
  id: string
  title: string
  messages: string
  createdAt: string
  updatedAt: string
}

export class SessionStore {
  private filePath: string
  private cache: Map<string, ChatSession> = new Map()

  constructor() {
    const dir = path.join(app.getPath('userData'), 'data')
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    this.filePath = path.join(dir, 'sessions.json')
    this.load()
  }

  private load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'))
        for (const s of data) {
          this.cache.set(s.id, s)
        }
      }
    } catch { /* ignore corrupt file */ }
  }

  private save() {
    const data = Array.from(this.cache.values())
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8')
  }

  list(): Omit<ChatSession, 'messages'>[] {
    return Array.from(this.cache.values())
      .map(({ messages: _, ...rest }) => rest)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }

  get(id: string): ChatSession | undefined {
    return this.cache.get(id)
  }

  store(session: ChatSession): boolean {
    this.cache.set(session.id, session)
    this.save()
    return true
  }

  delete(id: string): boolean {
    const ok = this.cache.delete(id)
    if (ok) this.save()
    return ok
  }
}
