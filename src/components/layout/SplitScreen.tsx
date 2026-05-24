import { type ReactNode, useCallback, useRef, useState, useEffect } from 'react'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import { GripVertical } from 'lucide-react'

interface SplitScreenProps {
  left: ReactNode
  right: ReactNode
  defaultLeftRatio?: number
  minLeftRatio?: number
  maxLeftRatio?: number
}

/**
 * 分屏容器 — 左侧终端 + 右侧智能体办公室
 * 使用 react-resizable-panels 实现可拖拽调整大小
 */
export function SplitScreen({
  left,
  right,
  defaultLeftRatio = 60,
  minLeftRatio = 30,
  maxLeftRatio = 80,
}: SplitScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={containerRef} className="flex-1 overflow-hidden flex">
      <PanelGroup direction="horizontal" className="gap-0">
        {/* 左侧: 终端对话区 */}
        <Panel
          defaultSize={defaultLeftRatio}
          minSize={minLeftRatio}
          maxSize={maxLeftRatio}
          className="flex flex-col"
        >
          <div className="flex-1 overflow-hidden rounded-l-card">
            {left}
          </div>
        </Panel>

        {/* 拖拽手柄 */}
        <PanelResizeHandle className="w-2 hover:w-2 group relative flex items-center justify-center transition-all duration-75">
          <div className="absolute inset-y-2 w-[2px] rounded-full bg-gray-200 group-hover:bg-primary-500 group-active:bg-primary-500 transition-colors" />
          <div className="w-5 h-8 rounded-full bg-white shadow-sm border border-gray-200 opacity-0 group-hover:opacity-100 flex items-center justify-center z-10">
            <GripVertical size={12} className="text-gray-400" />
          </div>
        </PanelResizeHandle>

        {/* 右侧: 智能体办公室 */}
        <Panel defaultSize={100 - defaultLeftRatio} minSize={20} className="flex flex-col">
          <div className="flex-1 overflow-hidden rounded-r-card">
            {right}
          </div>
        </Panel>
      </PanelGroup>
    </div>
  )
}
