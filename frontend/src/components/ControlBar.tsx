import { Circle, Pause, Square, FolderOpen } from 'lucide-react'
import { useAppStore } from '../store/appStore'

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const mb = bytes / (1024 * 1024)
  if (mb >= 1000) return `${(mb / 1024).toFixed(1)} GB`
  return `${mb.toFixed(1)} MB`
}

export default function ControlBar() {
  const { recordingState, elapsedSeconds, fileSizeBytes } = useAppStore()

  const isIdle = recordingState === 'idle'
  const isRecording = recordingState === 'recording'
  const isPaused = recordingState === 'paused'

  return (
    <div className="h-14 bg-bg-secondary border-t border-border flex items-center px-4 gap-3">
      <button
        className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${
          isIdle
            ? 'bg-success hover:bg-success/90 text-white'
            : isRecording
            ? 'hidden'
            : 'bg-accent hover:bg-accent-hover text-white'
        }`}
      >
        <Circle size={14} fill="currentColor" />
        {isIdle ? 'Start Recording' : 'Resume'}
      </button>

      {isRecording && (
        <button className="w-9 h-9 flex items-center justify-center rounded-md bg-danger hover:bg-danger/90 text-white transition-colors">
          <Circle size={16} fill="currentColor" className="animate-pulse" />
        </button>
      )}

      <button
        disabled={isIdle}
        className={`w-8 h-8 flex items-center justify-center rounded-md transition-colors ${
          isIdle
            ? 'text-text-muted cursor-not-allowed'
            : isPaused
            ? 'hidden'
            : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
        }`}
      >
        <Pause size={16} />
      </button>

      <button
        disabled={isIdle}
        className={`w-8 h-8 flex items-center justify-center rounded-md transition-colors ${
          isIdle
            ? 'text-text-muted cursor-not-allowed'
            : 'text-text-secondary hover:bg-bg-hover hover:text-white'
        }`}
      >
        <Square size={16} fill="currentColor" />
      </button>

      <div className="w-px h-5 bg-border mx-1" />

      <div className="flex items-center gap-1.5">
        <span className={`w-2 h-2 rounded-full ${isRecording ? 'bg-danger animate-pulse' : isPaused ? 'bg-warning' : 'bg-text-muted'}`} />
        <span className="text-sm font-mono text-text-primary tabular-nums">
          {formatTime(elapsedSeconds)}
        </span>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-text-secondary ml-2">
        <span className="text-text-muted">|</span>
        <span className="font-mono">{formatSize(fileSizeBytes)}</span>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-2 text-[11px] text-text-muted">
        <kbd className="px-1.5 py-0.5 bg-bg-tertiary border border-border rounded text-[10px] font-mono">F9</kbd>
        <span>Rec</span>
        <kbd className="px-1.5 py-0.5 bg-bg-tertiary border border-border rounded text-[10px] font-mono">F10</kbd>
        <span>Pause</span>
        <kbd className="px-1.5 py-0.5 bg-bg-tertiary border border-border rounded text-[10px] font-mono">F11</kbd>
        <span>Stop</span>
      </div>

      <div className="w-px h-5 bg-border mx-1" />

      <button className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary transition-colors">
        <FolderOpen size={14} />
        Open Folder
      </button>
    </div>
  )
}
