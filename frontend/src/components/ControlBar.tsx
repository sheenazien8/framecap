import { useEffect, useState } from 'react'
import { Circle, Pause, Square, FolderOpen, AlertTriangle } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { StartRecording, StopRecording, PauseRecording, ResumeRecording, OpenRecordingsFolder } from '../../wailsjs/go/main/App'
import { EventsOn } from '../../wailsjs/runtime/runtime'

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
  const {
    recordingState, elapsedSeconds, fileSizeBytes,
    captureMode, selectedDisplayId, selectedWindowId,
    qualityConfig,
    setRecordingState, setElapsedSeconds, setFileSizeBytes,
    displays, windows,
  } = useAppStore()

  const [ffmpegMissing, setFfmpegMissing] = useState(false)

  useEffect(() => {
    EventsOn('ffmpeg-status', (available: boolean) => {
      setFfmpegMissing(!available)
    })

    EventsOn('recording-state', (state: string) => {
      setRecordingState(state as 'idle' | 'recording' | 'paused' | 'stopping')
    })

    EventsOn('timer', (seconds: number) => {
      setElapsedSeconds(seconds)
    })

    EventsOn('file-size', (bytes: number) => {
      setFileSizeBytes(bytes)
    })

    EventsOn('recording-saved', (path: string) => {
      console.log('Recording saved:', path)
    })

    EventsOn('recording-stats', (stats: any) => {
      console.log('Recording stats:', JSON.stringify(stats, null, 2))
    })

    EventsOn('recording-error', (err: string) => {
      console.error('Recording error (FFmpeg stderr):\n', err)
      setRecordingState('idle')
    })
  }, [])

  const getSourceDimensions = () => {
    if (captureMode === 'display') {
      const d = displays.find(d => d.id === selectedDisplayId)
      if (d) return { width: d.width, height: d.height }
    } else {
      const w = windows.find(w => w.id === selectedWindowId)
      if (w) return { width: w.width, height: w.height }
    }
    return { width: 0, height: 0 }
  }

  const handleStartRecording = async () => {
    try {
      const { width, height } = getSourceDimensions()
      const config = {
        captureMode,
        displayId: selectedDisplayId ?? 0,
        windowId: selectedWindowId ?? 0,
        width,
        height,
        fps: qualityConfig.fps,
        codec: qualityConfig.codec === 'h264' ? 'libx264' : qualityConfig.codec === 'h265' ? 'libx265' : 'libx264',
        bitrate: qualityConfig.bitrate,
        preset: qualityConfig.preset,
      }

      setRecordingState('recording')
      await StartRecording(config)
    } catch (e) {
      console.error('Start recording failed:', e)
      setRecordingState('idle')
    }
  }

  const handleStopRecording = async () => {
    try {
      setRecordingState('stopping')
      await StopRecording()
    } catch (e) {
      console.error('Stop recording failed:', e)
      setRecordingState('idle')
    }
  }

  const handlePause = async () => {
    try {
      await PauseRecording()
      setRecordingState('paused')
    } catch (e) {
      console.error('Pause failed:', e)
    }
  }

  const handleResume = async () => {
    try {
      await ResumeRecording()
      setRecordingState('recording')
    } catch (e) {
      console.error('Resume failed:', e)
    }
  }

  const handleOpenFolder = () => {
    OpenRecordingsFolder()
  }

  const isIdle = recordingState === 'idle'
  const isRecording = recordingState === 'recording'
  const isPaused = recordingState === 'paused'
  const isStopping = recordingState === 'stopping'

  const sourceId = captureMode === 'display' ? selectedDisplayId : selectedWindowId
  const canRecord = sourceId !== null && !ffmpegMissing

  return (
    <div className="h-14 bg-bg-secondary border-t border-border flex items-center px-4 gap-3">
      {ffmpegMissing && (
        <div className="flex items-center gap-1.5 text-warning text-xs">
          <AlertTriangle size={14} />
          <span>FFmpeg not found</span>
        </div>
      )}

      <button
        disabled={!canRecord}
        onClick={() => {
          if (isIdle) handleStartRecording()
          else if (isPaused) handleResume()
        }}
        className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
          isIdle
            ? 'bg-success hover:bg-success/90 text-white'
            : isRecording || isStopping
            ? 'hidden'
            : 'bg-accent hover:bg-accent-hover text-white'
        }`}
      >
        <Circle size={14} fill="currentColor" />
        {isIdle ? 'Start Recording' : 'Resume'}
      </button>

      {isRecording && (
        <button
          onClick={handleStopRecording}
          className="w-9 h-9 flex items-center justify-center rounded-md bg-danger hover:bg-danger/90 text-white transition-colors"
        >
          <Circle size={16} fill="currentColor" className="animate-pulse" />
        </button>
      )}

      <button
        disabled={isIdle || isStopping}
        onClick={isPaused ? handleResume : handlePause}
        className={`w-8 h-8 flex items-center justify-center rounded-md transition-colors ${
          isIdle || isStopping
            ? 'text-text-muted cursor-not-allowed'
            : isPaused
            ? 'hidden'
            : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
        }`}
      >
        <Pause size={16} />
      </button>

      <button
        disabled={isIdle || isStopping}
        onClick={handleStopRecording}
        className={`w-8 h-8 flex items-center justify-center rounded-md transition-colors ${
          isIdle || isStopping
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

      <button
        onClick={handleOpenFolder}
        className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary transition-colors"
      >
        <FolderOpen size={14} />
        Open Folder
      </button>
    </div>
  )
}
