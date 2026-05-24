import { Minus, Square, X, PanelLeft } from 'lucide-react'

export function TitleBar() {
  const handleMinimize = () => window.api?.window.minimize()
  const handleMaximize = () => window.api?.window.maximize()
  const handleClose = () => window.api?.window.close()

  return (
    <header
      className="flex items-center justify-between h-10 px-3 select-none shrink-0"
      style={{ WebkitAppRegion: 'drag' as string & {} }}
    >
      {/* 左侧: 可拖拽区域 + 品牌 */}
      <div className="flex items-center gap-2.5">
        <PanelLeft size={16} className="text-primary-500" />
        <span className="text-xs font-semibold text-[#212529] tracking-tight">
          Claude Code GUI
        </span>
      </div>

      {/* 右侧: 窗口控制按钮 (no-drag) */}
      <div
        className="flex items-center gap-1"
        style={{ WebkitAppRegion: 'no-drag' as string & {} }}
      >
        <WindowButton onClick={handleMinimize}>
          <Minus size={12} />
        </WindowButton>
        <WindowButton onClick={handleMaximize}>
          <Square size={10} />
        </WindowButton>
        <WindowButton onClick={handleClose} className="hover:bg-red-500 hover:text-white">
          <X size={12} />
        </WindowButton>
      </div>
    </header>
  )
}

function WindowButton({
  children,
  className = '',
  onClick,
}: {
  children: React.ReactNode
  className?: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`
        w-8 h-6 flex items-center justify-center rounded-md
        text-[#6C757D] hover:bg-[#e9ecef] hover:text-[#212529]
        transition-colors duration-150
        ${className}
      `}
    >
      {children}
    </button>
  )
}
