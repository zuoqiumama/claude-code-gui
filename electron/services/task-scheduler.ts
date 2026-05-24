import fs from 'fs'
import path from 'path'
import { app, BrowserWindow } from 'electron'
import { CronJob } from 'cron'

interface ScheduledTask {
  id: string
  name: string
  description: string
  cronExpression: string
  prompt: string
  enabled: boolean
  lastRun?: string
  createdAt: string
}

export class TaskScheduler {
  private filePath: string
  private cache = new Map<string, ScheduledTask>()
  private jobs = new Map<string, CronJob>()

  constructor() {
    const dir = path.join(app.getPath('userData'), 'data')
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    this.filePath = path.join(dir, 'tasks.json')
    this.load()
    this.scheduleAll()
  }

  private load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'))
        for (const t of data) this.cache.set(t.id, t)
      }
    } catch { /* ignore */ }
  }

  private persist() {
    fs.writeFileSync(this.filePath, JSON.stringify(Array.from(this.cache.values()), null, 2), 'utf-8')
  }

  private scheduleAll() {
    for (const t of this.cache.values()) {
      if (t.enabled) this.schedule(t)
    }
  }

  private schedule(task: ScheduledTask) {
    try {
      const job = new CronJob(task.cronExpression, () => this.execute(task), null, true)
      this.jobs.set(task.id, job)
    } catch { /* invalid cron */ }
  }

  private execute(task: ScheduledTask) {
    const win = BrowserWindow.getAllWindows()[0]
    if (!win) return
    task.lastRun = new Date().toISOString()
    this.persist()
    win.webContents.send('task:execute', { id: task.id, name: task.name, prompt: task.prompt })
  }

  list(): ScheduledTask[] {
    return Array.from(this.cache.values())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  create(task: Omit<ScheduledTask, 'id' | 'createdAt' | 'lastRun'>): ScheduledTask {
    const id = `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const created: ScheduledTask = {
      ...task,
      id,
      createdAt: new Date().toISOString(),
    }
    this.cache.set(id, created)
    this.persist()
    if (created.enabled) this.schedule(created)
    return created
  }

  update(id: string, patch: Partial<ScheduledTask>): boolean {
    const existing = this.cache.get(id)
    if (!existing) return false
    const updated = { ...existing, ...patch }
    this.cache.set(id, updated)
    this.persist()

    this.jobs.get(id)?.stop()
    this.jobs.delete(id)
    if (updated.enabled) this.schedule(updated)
    return true
  }

  delete(id: string): boolean {
    this.jobs.get(id)?.stop()
    this.jobs.delete(id)
    const ok = this.cache.delete(id)
    if (ok) this.persist()
    return ok
  }

  toggle(id: string): boolean {
    const task = this.cache.get(id)
    if (!task) return false
    return this.update(id, { enabled: !task.enabled })
  }
}
