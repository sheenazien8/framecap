import { create } from 'zustand'

export type RecordingState = 'idle' | 'recording' | 'paused' | 'stopping'

export interface Display {
  id: number
  name: string
  width: number
  height: number
  isPrimary: boolean
}

export interface Window {
  id: number
  name: string
  width: number
  height: number
}

export interface WebcamConfig {
  webcamId: string
  overlayWidth: number
  overlayHeight: number
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'custom'
  opacity: number
  rounded: boolean
  borderColor: string
  borderWidth: number
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface OrientationPreset {
  id: string
  name: string
  platform: string
  width: number
  height: number
  aspectRatio: string
  icon: string
  color: string
}

export interface QualityConfig {
  resolution: string
  fps: number
  codec: string
  bitrate: number
  format: string
  crf: number
  preset: string
}

export interface AppState {
  recordingState: RecordingState
  elapsedSeconds: number
  fileSizeBytes: number
  displays: Display[]
  windows: Window[]
  selectedDisplayId: number | null
  selectedWindowId: number | null
  captureMode: 'display' | 'window'
  webcamEnabled: boolean
  webcamConfig: WebcamConfig
  cropRegion: Rect | null
  activePreset: OrientationPreset | null
  qualityConfig: QualityConfig

  setRecordingState: (state: RecordingState) => void
  setElapsedSeconds: (seconds: number) => void
  setFileSizeBytes: (bytes: number) => void
  setDisplays: (displays: Display[]) => void
  setWindows: (windows: Window[]) => void
  setSelectedDisplayId: (id: number | null) => void
  setSelectedWindowId: (id: number | null) => void
  setCaptureMode: (mode: 'display' | 'window') => void
  setWebcamEnabled: (enabled: boolean) => void
  setWebcamConfig: (config: Partial<WebcamConfig>) => void
  setCropRegion: (region: Rect | null) => void
  setActivePreset: (preset: OrientationPreset | null) => void
  setQualityConfig: (config: Partial<QualityConfig>) => void
}

const defaultQuality: QualityConfig = {
  resolution: '1080p',
  fps: 30,
  codec: 'h264',
  bitrate: 5000,
  format: 'mp4',
  crf: 23,
  preset: 'medium',
}

const defaultWebcam: WebcamConfig = {
  webcamId: '',
  overlayWidth: 320,
  overlayHeight: 240,
  position: 'top-right',
  opacity: 1,
  rounded: false,
  borderColor: '#5b6abf',
  borderWidth: 2,
}

export const useAppStore = create<AppState>((set) => ({
  recordingState: 'idle',
  elapsedSeconds: 0,
  fileSizeBytes: 0,
  displays: [],
  windows: [],
  selectedDisplayId: null,
  selectedWindowId: null,
  captureMode: 'display',
  webcamEnabled: false,
  webcamConfig: defaultWebcam,
  cropRegion: null,
  activePreset: null,
  qualityConfig: defaultQuality,

  setRecordingState: (state) => set({ recordingState: state }),
  setElapsedSeconds: (seconds) => set({ elapsedSeconds: seconds }),
  setFileSizeBytes: (bytes) => set({ fileSizeBytes: bytes }),
  setDisplays: (displays) => set({ displays }),
  setWindows: (windows) => set({ windows }),
  setSelectedDisplayId: (id) => set({ selectedDisplayId: id }),
  setSelectedWindowId: (id) => set({ selectedWindowId: id }),
  setCaptureMode: (mode) => set({ captureMode: mode }),
  setWebcamEnabled: (enabled) => set({ webcamEnabled: enabled }),
  setWebcamConfig: (config) => set((s) => ({ webcamConfig: { ...s.webcamConfig, ...config } })),
  setCropRegion: (region) => set({ cropRegion: region }),
  setActivePreset: (preset) => set({ activePreset: preset }),
  setQualityConfig: (config) => set((s) => ({ qualityConfig: { ...s.qualityConfig, ...config } })),
}))
