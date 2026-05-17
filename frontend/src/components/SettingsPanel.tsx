import { useEffect } from 'react'
import { Monitor, MonitorPlay, Video, MonitorUp } from 'lucide-react'
import { GetDisplays, GetWindows } from '../../wailsjs/go/main/App'
import { useAppStore } from '../store/appStore'

export default function SettingsPanel() {
  const { captureMode, setCaptureMode, selectedDisplayId, displays, selectedWindowId, windows, setDisplays, setWindows } = useAppStore()

  useEffect(() => {
    GetDisplays().then(d => setDisplays(d)).catch(console.error)
    GetWindows().then(w => setWindows(w)).catch(console.error)
  }, [setDisplays, setWindows])

  return (
    <div className="w-72 bg-bg-secondary border-l border-border flex flex-col overflow-y-auto">
      <div className="p-4 border-b border-border">
        <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Source</h3>

        <div className="flex bg-bg-tertiary rounded-md p-0.5 mb-3">
          <button
            onClick={() => setCaptureMode('display')}
            className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors ${
              captureMode === 'display'
                ? 'bg-accent text-white'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Monitor size={14} className="inline mr-1" />
            Display
          </button>
          <button
            onClick={() => setCaptureMode('window')}
            className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors ${
              captureMode === 'window'
                ? 'bg-accent text-white'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <MonitorPlay size={14} className="inline mr-1" />
            Window
          </button>
        </div>

        {captureMode === 'display' ? (
          <div>
            <label className="text-[11px] text-text-muted font-medium block mb-1.5">Display</label>
            <select
              value={selectedDisplayId ?? ''}
              onChange={(e) => useAppStore.getState().setSelectedDisplayId(e.target.value ? Number(e.target.value) : null)}
              className="w-full bg-bg-tertiary border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent"
            >
              <option value="">Select a display...</option>
              {displays.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.width}×{d.height}){d.isPrimary ? ' — Primary' : ''}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label className="text-[11px] text-text-muted font-medium block mb-1.5">Window</label>
            <select
              value={selectedWindowId ?? ''}
              onChange={(e) => useAppStore.getState().setSelectedWindowId(e.target.value ? Number(e.target.value) : null)}
              className="w-full bg-bg-tertiary border border-border rounded-md px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent"
            >
              <option value="">Select a window...</option>
              {windows.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.width}×{w.height})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-border">
          <label className="flex items-center justify-between cursor-pointer">
            <div className="flex items-center gap-2">
              <Video size={14} className="text-text-muted" />
              <span className="text-[11px] text-text-muted font-medium">Webcam Overlay</span>
            </div>
            <div className="w-8 h-4 bg-bg-tertiary rounded-full relative">
              <div className="w-3 h-3 bg-text-muted rounded-full absolute top-0.5 left-0.5 transition-all" />
            </div>
          </label>
        </div>
      </div>

      <div className="p-4 border-b border-border">
        <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Crop / Region</h3>
        <button className="w-full flex items-center gap-2 px-3 py-1.5 bg-bg-tertiary border border-border rounded-md text-xs text-text-secondary hover:bg-bg-hover hover:text-text-primary transition-colors">
          <MonitorUp size={14} />
          Select Region
        </button>
        <div className="flex gap-2 mt-2">
          <input
            type="number"
            placeholder="W"
            className="flex-1 bg-bg-tertiary border border-border rounded-md px-2 py-1 text-xs text-text-primary focus:outline-none focus:border-accent"
          />
          <span className="text-text-muted text-xs flex items-center">×</span>
          <input
            type="number"
            placeholder="H"
            className="flex-1 bg-bg-tertiary border border-border rounded-md px-2 py-1 text-xs text-text-primary focus:outline-none focus:border-accent"
          />
        </div>
      </div>
    </div>
  )
}
