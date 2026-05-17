import { Minus, Square, X } from 'lucide-react'
import { Quit, WindowMinimise, WindowToggleMaximise } from '../../wailsjs/runtime/runtime'

export default function TitleBar() {
  return (
    <div
      className="h-9 bg-bg-secondary border-b border-border flex items-center justify-between px-3 select-none"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <div className="flex items-center gap-2 text-xs text-text-secondary font-medium">
        <span className="w-4 h-4 rounded-sm bg-accent flex items-center justify-center">
          <span className="text-[8px] text-white font-bold">C</span>
        </span>
        CapRec
      </div>
      <div className="flex items-center" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        <button
          onClick={() => WindowMinimise()}
          className="w-9 h-9 flex items-center justify-center hover:bg-bg-hover text-text-secondary hover:text-text-primary transition-colors"
        >
          <Minus size={14} />
        </button>
        <button
          onClick={() => WindowToggleMaximise()}
          className="w-9 h-9 flex items-center justify-center hover:bg-bg-hover text-text-secondary hover:text-text-primary transition-colors"
        >
          <Square size={12} />
        </button>
        <button
          onClick={() => Quit()}
          className="w-9 h-9 flex items-center justify-center hover:bg-danger text-text-secondary hover:text-white transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
