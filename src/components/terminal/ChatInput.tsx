import { useState, useRef, type KeyboardEvent } from 'react'
import { Send, Paperclip, Mic } from 'lucide-react'

interface ChatInputProps {
  onSend: (text: string) => void
  disabled?: boolean
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="shrink-0 px-4 pb-4 pt-2 bg-white">
      <div
        className={`
          flex items-center gap-2 px-3 py-2 rounded-[10px] border transition-all duration-200
          ${disabled
            ? 'border-gray-100 bg-gray-50'
            : 'border-gray-200 bg-white focus-within:border-primary-500 focus-within:shadow-[0_0_0_3px_rgba(0,123,255,0.15)]'
          }
        `}
      >
        {/* 附件按钮 */}
        <button className="text-[#adb5bd] hover:text-[#6C757D] transition-colors p-1 shrink-0" title="附件">
          <Paperclip size={16} />
        </button>

        {/* 输入框 */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="输入消息… (Enter 发送)"
          className="flex-1 bg-transparent text-sm text-[#212529] placeholder-[#adb5bd] outline-none border-none min-w-0"
        />

        {/* 语音按钮 */}
        <button className="text-[#adb5bd] hover:text-[#6C757D] transition-colors p-1 shrink-0" title="语音输入">
          <Mic size={16} />
        </button>

        {/* 发送按钮 */}
        <button
          onClick={handleSend}
          disabled={!value.trim() || disabled}
          className="p-1.5 rounded-md bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all shrink-0"
        >
          <Send size={14} />
        </button>
      </div>
    </div>
  )
}
