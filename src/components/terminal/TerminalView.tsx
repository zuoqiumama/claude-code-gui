import { useEffect, useRef, useCallback, useState } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { WebLinksAddon } from '@xterm/addon-web-links'
import { ChatInput } from './ChatInput'
import '@xterm/xterm/css/xterm.css'

type Status = 'idle' | 'busy'

interface TerminalViewProps {
  onToggleDemo?: () => void
  demoActive?: boolean
  onTermReady?: (api: { write: (data: string) => void; clear: () => void }) => void
  onOutput?: (data: string) => void
  onInput?: (text: string) => void
}

export function TerminalView({
  onToggleDemo, demoActive, onTermReady, onOutput, onInput,
}: TerminalViewProps) {
  const termRef = useRef<HTMLDivElement>(null)
  const terminal = useRef<Terminal | null>(null)
  const fitAddon = useRef<FitAddon | null>(null)
  const termCleanup = useRef<(() => void)[]>([])
  const [status, setStatus] = useState<Status>('idle')

  const isElectron = Boolean(window.api?.claude)

  const termWrite = useCallback((data: string) => {
    terminal.current?.write(data)
  }, [])

  const initTerminal = useCallback(() => {
    if (!termRef.current || terminal.current) return

    const t = new Terminal({
      cursorBlink: true,
      cursorStyle: 'bar',
      fontSize: 14,
      fontFamily: "'Cascadia Code', 'JetBrains Mono', 'Fira Code', 'Consolas', 'Courier New', monospace",
      theme: {
        background: '#FFFFFF',
        foreground: '#212529',
        cursor: '#007BFF',
        selectionBackground: '#007BFF20',
        black: '#6C757D',
        red: '#DC3545',
        green: '#28A745',
        yellow: '#FFC107',
        blue: '#007BFF',
        magenta: '#6F42C1',
        cyan: '#17A2B8',
        white: '#F8F9FA',
        brightBlack: '#ADB5BD',
        brightRed: '#E35D6A',
        brightGreen: '#5DD28A',
        brightYellow: '#FFDA6A',
        brightBlue: '#4D94FF',
        brightMagenta: '#A98EDA',
        brightCyan: '#6EDFF6',
        brightWhite: '#FFFFFF',
      },
      cols: 80,
      rows: 30,
      convertEol: true,
      allowProposedApi: true,
      smoothScrollDuration: 80,
      disableStdin: true,
      rendererType: 'canvas',
    })

    const fit = new FitAddon()
    fitAddon.current = fit
    t.loadAddon(fit)
    t.loadAddon(new WebLinksAddon())

    t.open(termRef.current)
    fit.fit()
    terminal.current = t

    t.writeln('\x1b[1mClaude Code GUI\x1b[0m')

    if (!isElectron) {
      t.writeln('')
      t.writeln('\x1b[41m\x1b[37m ⚠ 浏览器模式 — 无法连接 Claude CLI \x1b[0m')
      t.writeln('\x1b[33m请在桌面找 Electron 独立窗口，不要用浏览器打开此页面\x1b[0m')
      t.writeln('')
    } else {
      t.writeln('\x1b[2m输入消息后按 Enter 发送至 Claude Code\x1b[0m\n')
    }

    onTermReady?.({ write: termWrite, clear: () => t.clear() })

    if (window.api?.claude) {
      const unsubStdout = window.api.claude.onStdout((data: string) => {
        t.write(data)
        onOutput?.(data)
      })
      const unsubStderr = window.api.claude.onStderr((data: string) => {
        t.write(data)
        onOutput?.(data)
      })
      const unsubExit = window.api.claude.onExit((_code) => {
        setStatus('idle')
      })
      termCleanup.current = [unsubStdout, unsubStderr, unsubExit]
    }

    const ro = new ResizeObserver(() => fit.fit())
    if (termRef.current) ro.observe(termRef.current)

    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const id = requestAnimationFrame(initTerminal)
    return () => {
      cancelAnimationFrame(id)
      termCleanup.current.forEach((fn) => fn())
      terminal.current?.dispose()
    }
  }, [])

  // 发送消息 → spawn claude -p "message"
  const handleSend = useCallback((text: string) => {
    if (!text.trim() || !window.api?.claude) return

    setStatus('busy')
    onInput?.(text)
    window.api.claude.send(text)
  }, [onInput])

  return (
    <div className="flex flex-col h-full bg-white">
      {!isElectron && (
        <div className="shrink-0 bg-red-50 border-b border-red-100 px-4 py-1.5 text-[11px] text-red-600 font-medium text-center">
          浏览器模式 — 请查看桌面上的 Electron 原生窗口
        </div>
      )}

      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-100 shrink-0">
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
        </div>

        <span className="text-xs text-[#6C757D] font-medium">claude code</span>

        {isElectron && (
          <span className="flex items-center gap-1 ml-2">
            <span className={`w-1.5 h-1.5 rounded-full ${status === 'busy' ? 'bg-green-400 animate-pulse' : 'bg-gray-300'}`} />
            <span className="text-[10px] text-[#adb5bd]">
              {status === 'busy' ? '处理中' : '就绪'}
            </span>
          </span>
        )}

        <div className="ml-auto flex gap-1">
          <button
            onClick={onToggleDemo}
            className="text-[10px] px-2 py-0.5 rounded-md bg-orange-50 text-orange-500 hover:bg-orange-100 transition-colors font-medium"
          >
            {demoActive ? 'STOP DEMO' : 'DEMO'}
          </button>
        </div>
      </div>

      <div ref={termRef} className="flex-1 overflow-hidden text-left" />

      <ChatInput onSend={handleSend} disabled={status === 'busy' || !isElectron} />
    </div>
  )
}
