import { useEffect, useRef, useCallback } from 'react'
import { GetDisplays, GetWindows, CaptureDisplayFrame, CaptureWindowFrame } from '../../wailsjs/go/main/App'
import { useAppStore } from '../store/appStore'

export default function PreviewArea() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const {
    captureMode, selectedDisplayId, selectedWindowId,
    setDisplays, setWindows
  } = useAppStore()
  const intervalRef = useRef<number | null>(null)

  const loadSources = useCallback(async () => {
    try {
      const displays = await GetDisplays()
      setDisplays(displays)
      if (displays.length > 0 && !useAppStore.getState().selectedDisplayId) {
        const primary = displays.find(d => d.isPrimary) || displays[0]
        useAppStore.getState().setSelectedDisplayId(primary.id)
      }
    } catch (e) {
      console.error('Failed to get displays:', e)
    }

    try {
      const windows = await GetWindows()
      setWindows(windows)
    } catch (e) {
      console.error('Failed to get windows:', e)
    }
  }, [setDisplays, setWindows])

  useEffect(() => {
    loadSources()
    const pollSources = setInterval(loadSources, 3000)
    return () => clearInterval(pollSources)
  }, [loadSources])

  useEffect(() => {
    if (intervalRef.current) {
      clearTimeout(intervalRef.current)
      intervalRef.current = null
    }

    const canvas = canvasRef.current
    if (!canvas) return

    const sourceId = captureMode === 'display' ? selectedDisplayId : selectedWindowId
    if (sourceId === null) return

    let running = true

    const capture = async () => {
      if (!running) return
      try {
        let frame: { data: string; width: number; height: number } | null = null
        if (captureMode === 'display') {
          frame = await CaptureDisplayFrame(sourceId)
        } else {
          frame = await CaptureWindowFrame(sourceId)
        }

        if (!frame || !frame.data || !running) return

        const img = new Image()
        img.onload = () => {
          if (!running) return
          const ctx = canvas.getContext('2d')
          if (!ctx) return
          canvas.width = frame!.width
          canvas.height = frame!.height
          ctx.drawImage(img, 0, 0)
        }
        img.src = `data:image/png;base64,${frame.data}`
      } catch (e) {
        console.error('Capture error:', e)
      }

      if (running) {
        intervalRef.current = window.setTimeout(capture, 1000 / 15)
      }
    }

    capture()

    return () => {
      running = false
      if (intervalRef.current) {
        clearTimeout(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [captureMode, selectedDisplayId, selectedWindowId])

  const sourceId = captureMode === 'display' ? selectedDisplayId : selectedWindowId

  return (
    <div className="flex-1 bg-bg-primary border border-border rounded-md m-3 mr-0 flex items-center justify-center relative overflow-hidden">
      {sourceId !== null ? (
        <canvas
          ref={canvasRef}
          className="max-w-full max-h-full object-contain"
        />
      ) : (
        <div className="flex flex-col items-center gap-3 text-text-muted">
          <div className="w-20 h-20 rounded-full border-2 border-border flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </div>
          <p className="text-sm font-medium">Select a display or window to preview</p>
          <p className="text-xs">Choose a source from the settings panel</p>
        </div>
      )}
    </div>
  )
}
