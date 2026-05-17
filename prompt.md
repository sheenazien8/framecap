# OBS-Like Screen Recorder Using Wails

---

## 🎯 Project Overview

Build a lightweight, modern OBS-style screen recording desktop application using **Wails (Go + Web Frontend)**. The app focuses **only on screen capture/recording features** — no streaming, no scenes, no audio mixer complexity. Think of it as a **minimalist OBS** with a polished, dark-themed UI that feels professional but is simple to use.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Go (Wails v2) |
| Frontend | React + TypeScript + Tailwind CSS |
| Desktop Integration | Wails v2 |
| Screen Capture | Go side — use `go-vncdriver` or CGo bindings to OS-native screen capture APIs (Windows: DirectX Desktop Duplication, macOS: CGWindowListCreateImage, Linux: X11/XDG) |
| Webcam | OS-native via Go (Windows: MediaFoundation, macOS: AVFoundation) — expose as MJPEG stream to frontend |
| Video Encoding | FFmpeg (via `goffmpeg` or direct CLI pipe from Go) |
| Region Selection | Canvas overlay rendered as a **transparent always-on-top Wails window** |
| State Management | Zustand (frontend) |
| Icons | Lucide React |

---

## 🎨 UI Design System

### Color Palette (OBS-Inspired Dark Theme)
```
--bg-primary:       #1e1e2e   (main background)
--bg-secondary:     #2a2a3c   (panels, cards)
--bg-tertiary:      #353548   (inputs, dropdowns)
--bg-hover:         #3f3f5a   (hover states)
--accent:           #5b6abf   (primary accent — muted indigo)
--accent-hover:     #6b7acf
--accent-active:    #7b8adf
--danger:           #e74c3c   (stop recording)
--success:          #2ecc71   (recording active indicator)
--warning:          #f39c12   (warnings)
--text-primary:     #e0e0e8   (main text)
--text-secondary:   #a0a0b8   (secondary/muted text)
--text-muted:       #6c6c85   (disabled/hints)
--border:           #3a3a50   (borders)
--recording-pulse:  #e74c3c   (animated pulse when recording)
```

### Typography
```
Font Family: "Inter", system-ui, -apple-system, sans-serif
Headings:    600 weight
Body:        400 weight
Monospace:   "JetBrains Mono" (for timer, stats, shortcuts)
```

### Design Principles
- **Dense but breathable** — like OBS, information-dense panels but with modern spacing
- **No rounded-card-overuse** — use subtle `border-radius: 6-8px`, not bubbly
- **Flat with depth** — no heavy shadows, just 1px borders and subtle bg differences
- **Status-driven color** — recording = red accents, idle = neutral, ready = green

---

## 📐 Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  TITLE BAR  [App Name] [─] [□] [×]                             │
├────────────────────────────────┬────────────────────────────────┤
│                                │  SETTINGS PANEL (Right)       │
│                                │  ┌──────────────────────────┐  │
│   PREVIEW AREA                 │  │ 📹 Source Configuration   │  │
│   (Live preview of what's      │  │   - Display Capture       │  │
│    being recorded)              │  │   - Window Capture        │  │
│                                │  │   - Webcam Overlay        │  │
│                                │  ├──────────────────────────┤  │
│                                │  │ ✂️ Crop / Region         │  │
│                                │  │   [Select Region] button  │  │
│                                │  │   W: 1920  H: 1080       │  │
│                                │  ├──────────────────────────┤  │
│   Webcam PIP (draggable,      │  │ 📐 Orientation Preset    │  │
│   resizable corner overlay)   │  │   ○ YouTube (16:9)       │  │
│                                │  │   ○ TikTok/Shorts (9:16) │  │
│                                │  │   ○ Instagram (1:1)      │  │
│                                │  │   ○ Twitter (16:9)       │  │
│                                │  │   ○ Custom (W×H)         │  │
│                                │  ├──────────────────────────┤  │
│                                │  │ 🎬 Quality              │  │
│                                │  │   Resolution: [1080p ▾]   │  │
│                                │  │   FPS: [30 ▾]            │  │
│                                │  │   Codec: [H.264 ▾]       │  │
│                                │  │   Bitrate: [8000] kbps   │  │
│                                │  │   Format: [MP4 ▾]        │  │
│                                │  └──────────────────────────┘  │
├────────────────────────────────┴────────────────────────────────┤
│  CONTROL BAR                                                     │
│  [● START RECORDING]  [⏸ PAUSE]  [⏹ STOP]  Timer: 00:12:34     │
│  Hotkeys: F9=Rec  F10=Pause  F11=Stop  |  📁 Open Output Folder  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🧩 Feature Specifications

### 1. 🖥️ Screen Recording (Display Capture)

**Description:** Capture the entire screen or a specific display.

**Go Backend Functions:**
```go
// Get available displays
func (a *App) GetDisplays() []Display {
    // Return list of monitors with: ID, Name, Resolution, IsPrimary
}

// Start full display capture
func (a *App) StartDisplayCapture(displayID string, config CaptureConfig) error

// Stop capture
func (a *App) StopCapture() error

type Display struct {
    ID        string `json:"id"`
    Name      string `json:"name"`
    Width     int    `json:"width"`
    Height    int    `json:"height"`
    IsPrimary bool   `json:"isPrimary"`
}

type CaptureConfig struct {
    DisplayID  string `json:"displayId"`
    WindowID   string `json:"windowId"`   // for window capture mode
    CropRegion *Rect  `json:"cropRegion"`  // nil = full screen
    FPS        int    `json:"fps"`
    Quality    string `json:"quality"`    // "low","medium","high","custom"
}
```

**Frontend UI:**
- Dropdown listing all detected displays (e.g., "Monitor 1: 1920×1080 (Primary)")
- Dropdown listing all capturable windows (e.g., "Chrome — GitHub", "VS Code — main.go")
- Live preview rendered in a `<canvas>` or `<video>` element in the preview area
- Toggle between **Display Capture** and **Window Capture** via radio/tab

---

### 2. 👤 Human Recording (Webcam / Facecam Overlay)

**Description:** Record from webcam and display it as a Picture-in-Picture overlay on the screen recording.

**Go Backend Functions:**
```go
// List available webcams
func (a *App) GetWebcams() []Webcam {
    // Return list of webcams with: ID, Name, Resolution
}

// Start webcam stream — returns MJPEG frames via channel
func (a *App) StartWebcam(webcamID string) error

// Stop webcam
func (a *App) StopWebcam() error

// Get webcam frame as base64 (polled from frontend)
func (a *App) GetWebcamFrame() string // base64 encoded JPEG

type Webcam struct {
    ID         string `json:"id"`
    Name       string `json:"name"`
    Width      int    `json:"width"`
    Height     int    `json:"height"`
}

type WebcamConfig struct {
    WebcamID     string `json:"webcamId"`
    OverlayWidth int    `json:"overlayWidth"`   // e.g., 320
    OverlayHeight int   `json:"overlayHeight"`  // e.g., 240
    Position     string `json:"position"`       // "top-left","top-right","bottom-left","bottom-right","custom"
    Opacity      float64 `json:"opacity"`       // 0.0 - 1.0
    Rounded      bool    `json:"rounded"`       // circular mask
    BorderColor  string `json:"borderColor"`
    BorderWidth  int     `json:"borderWidth"`
}
```

**Frontend UI:**
- **Source panel toggle:** "Webcam Overlay" with on/off switch
- **Webcam selector dropdown** listing detected webcams
- **Position picker:** visual 4-corner grid (click to place PIP) or "Custom" for drag
- **Size slider:** overlay size from 10% to 40% of frame width
- **Shape toggle:** Rectangle / Circle (rounded mask)
- **Opacity slider:** 50% to 100%
- **Border toggle + color picker**
- The webcam PIP in the preview area must be **draggable** and **resizable** by mouse
- When recording, the Go compositor burns the webcam overlay at the configured position

---

### 3. ✂️ Cropped Screen Record (Region Selection)

**Description:** Instead of capturing the full screen, select a specific rectangular region.

**Go Backend Functions:**
```go
// Launch region selector overlay (transparent fullscreen window)
func (a *App) StartRegionSelector() error

// Called when user finishes selecting region from frontend
func (a *App) SetCropRegion(rect Rect) error

// Get current crop region
func (a *App) GetCropRegion() *Rect

type Rect struct {
    X      int `json:"x"`
    Y      int `json:"y"`
    Width  int `json:"width"`
    Height int `json:"height"`
}
```

**Implementation Details:**
- When user clicks **"Select Region"**, open a **second Wails window** that is:
  - **Fullscreen**, **borderless**, **transparent** background (`rgba(0,0,0,0.3)`)
  - **Always on top**
  - Shows a screenshot of the current screen as background
  - Dark overlay with a **lighter selection rectangle** the user drags to define
- The selection rectangle shows:
  - **Dashed border** with resize handles at corners and edges
  - **Dimension labels**: `1920 × 1080` near the selection
  - **Pixel coordinates**: `X: 120, Y: 340`
- On confirm (Enter or click ✓ button), send the `Rect` back to main window
- The preview area updates to show only the cropped region
- The crop region adapts when an **orientation preset** is active (see below)

**Frontend UI:**
- Button: **"✂️ Select Region"** — launches the overlay selector
- Below the button, display current region info:
  ```
  Region: 120,340 → 2040,1420 (1920×1080)
  ```
- **Clear Region** button to reset to full screen
- Optional manual input fields for X, Y, W, H

---

### 4. 📐 Shortcut Orientation Presets

**Description:** Quick-select aspect ratio/resolution presets optimized for target platforms.

**Go Backend Functions:**
```go
func (a *App) GetOrientationPresets() []OrientationPreset

func (a *App) ApplyOrientationPreset(presetID string) error

func (a *App) SetCustomOrientation(width int, height int) error

type OrientationPreset struct {
    ID          string `json:"id"`
    Name        string `json:"name"`
    Platform    string `json:"platform"`   // "youtube","tiktok","instagram","twitter","custom"
    Width       int    `json:"width"`
    Height      int    `json:"height"`
    AspectRatio string `json:"aspectRatio"` // "16:9","9:16","1:1","4:5"
    Icon        string `json:"icon"`        // emoji or icon key
    Color       string `json:"color"`      // brand color for visual flair
}
```

**Built-in Presets:**

| ID | Name | Platform | Resolution | Aspect Ratio | Icon | Color |
|----|------|----------|------------|--------------|------|-------|
| `youtube-1080` | YouTube 1080p | YouTube | 1920×1080 | 16:9 | ▶️ | `#FF0000` |
| `youtube-4k` | YouTube 4K | YouTube | 3840×2160 | 16:9 | ▶️ | `#FF0000` |
| `tiktok` | TikTok / Shorts | TikTok | 1080×1920 | 9:16 | 🎵 | `#000000` |
| `instagram-reel` | Instagram Reel | Instagram | 1080×1920 | 9:16 | 📸 | `#E1306C` |
| `instagram-post` | Instagram Post | Instagram | 1080×1080 | 1:1 | 📸 | `#E1306C` |
| `instagram-story` | Instagram Story | Instagram | 1080×1920 | 9:16 | 📸 | `#E1306C` |
| `twitter` | Twitter / X | Twitter | 1920×1080 | 16:9 | 𝕏 | `#1DA1F2` |
| `linkedin` | LinkedIn | LinkedIn | 1920×1080 | 16:9 | 💼 | `#0A66C2` |
| `custom` | Custom | Custom | user-defined | — | ⚙️ | `#5b6abf` |

**Frontend UI:**
- Display as a **scrollable horizontal card list** or **radio group** with visual cards
- Each card shows: **platform icon**, **name**, **resolution**, **aspect ratio badge**
- Selected card has **accent border glow**
- When a preset is selected:
  - If using **full screen capture**, auto-crop to the nearest matching region centered on screen
  - If using **region selector**, snap the selection to the correct aspect ratio
  - Show a **preview guide overlay** in the preview area (dashed outline matching the preset AR)
- **Custom preset:** shows two input fields (Width × Height) with an aspect ratio lock toggle 🔒

---

### 5. 🎬 Quality Options

**Description:** Fine-grained control over output video quality.

**Go Backend Functions:**
```go
type QualityConfig struct {
    Resolution string `json:"resolution"` // "4k","1080p","720p","480p","custom"
    FPS        int    `json:"fps"`         // 24, 30, 60
    Codec      string `json:"codec"`      // "h264","h265","vp9","av1"
    Bitrate    int    `json:"bitrate"`    // in kbps
    Format     string `json:"format"`     // "mp4","mkv","webm","mov"
    CRF        int    `json:"crf"`        // constant rate factor (0-51, lower=better)
    Preset     string `json:"preset"`    // "ultrafast","fast","medium","slow"
}

func (a *App) GetQualityPresets() []QualityPreset
func (a *App) ApplyQualityPreset(presetID string) error
func (a *App) SetCustomQuality(config QualityConfig) error
func (a *App) EstimateFileSize(durationSeconds int) string // "≈ 250 MB"
```

**Quick Quality Presets:**

| Preset | Resolution | FPS | Codec | Bitrate | Format |
|--------|-----------|-----|-------|---------|--------|
| Low | 720p | 30 | H.264 | 2500 kbps | MP4 |
| Medium | 1080p | 30 | H.264 | 5000 kbps | MP4 |
| High | 1080p | 60 | H.264 | 8000 kbps | MP4 |
| Ultra | 4K | 60 | H.265 | 20000 kbps | MP4 |
| Lossless | Source | 60 | H.265 | CRF 0 | MKV |

**Frontend UI:**
- **Quick select row**: `Low | Medium | High | Ultra | Custom` as toggle buttons
- Below that, **advanced accordion** (collapsed by default) with:
  - **Resolution dropdown**: 480p / 720p / 1080p / 1440p / 4K / Match Source
  - **FPS dropdown**: 24 / 30 / 60 / 120 / Match Source
  - **Codec dropdown**: H.264 (compatibility) / H.265 (efficiency) / AV1 (next-gen) / VP9 (web)
  - **Bitrate input** with slider (range: 1000–50000 kbps), shows estimated file size
  - **CRF input** with slider (0–51), show quality label: `0=Lossless, 23=Default, 51=Worst`
  - **Encoding preset dropdown**: Ultrafast / Fast / Medium / Slow (show tooltip: slower = better compression)
  - **Format dropdown**: MP4 (recommended) / MKV (fallback on crash) / WebM / MOV
- **Live file size estimate**: "At 8000 kbps, 10 min ≈ 600 MB"
- **Hardware acceleration indicator**: Show if GPU encoding is available (NVENC / VideoToolbox / VAAPI)

---

## 🎮 Control Bar (Bottom)

### Recording Controls
```
┌─────────────────────────────────────────────────────────────────────┐
│ [● REC]  [⏸ PAUSE]  [⏹ STOP]  │ ⏱ 00:12:34  │ 📁 2.4 GB  │ Open Folder │
│ Hotkeys: F9=Rec  F10=Pause  F11=Stop                              │
└─────────────────────────────────────────────────────────────────────┘
```

**States:**
| State | REC Button | PAUSE Button | STOP Button | Timer | Indicator |
|-------|-----------|-------------|-------------|-------|-----------|
| Idle | Green `● Start Recording` | Disabled | Disabled | `00:00:00` | Gray dot |
| Recording | Hidden / Red pulse | `⏸ Pause` enabled | `⏹ Stop` enabled | Running | Red pulsing dot |
| Paused | `▶ Resume` | Hidden | `⏹ Stop` enabled | Frozen | Yellow dot |
| Stopping | Disabled | Disabled | Disabled | Frozen | Yellow blink |

**Timer format:** `HH:MM:SS` using monospace font

**Additional controls:**
- **File size counter**: live-updating estimated file size
- **Open Output Folder** button: opens file manager to the save directory
- **Output path setting**: configurable save location

### Global Hotkeys (Go Backend)
```go
func (a *App) RegisterHotkeys(config HotkeyConfig) error

type HotkeyConfig struct {
    StartRecording string `json:"startRecording"` // default: "F9"
    PauseRecording string `json:"pauseRecording"` // default: "F10"
    StopRecording  string `json:"stopRecording"`  // default: "F11"
    MuteMicrophone string `json:"muteMicrophone"` // default: "F12"
}
```

- Hotkeys should be **configurable** in settings
- Show hotkey hints in tooltips and control bar
- When a hotkey is triggered, show a **brief toast notification** in the app

---

## 📁 Output & File Management

```go
type OutputConfig struct {
    SavePath     string `json:"savePath"`     // default: ~/Videos/CapRec
    FileNameTemplate string `json:"fileNameTemplate"` // default: "recording_{timestamp}"
    AutoCreateFolder  bool   `json:"autoCreateFolder"` // organize by date
}

func (a *App) GetRecordings() []Recording
func (a *App) OpenOutputFolder() error
func (a *App) OpenFile(filePath string) error // open in system player

type Recording struct {
    ID        string `json:"id"`
    FileName  string `json:"fileName"`
    FilePath  string `json:"filePath"`
    FileSize  int64  `json:"fileSize"`
    Duration  int    `json:"duration"`
    Resolution string `json:"resolution"`
    CreatedAt string `json:"createdAt"`
    Thumbnail string `json:"thumbnail"` // base64
}
```

---

## 🖼️ Preview Area Details

- **Live preview** of what will be recorded (screen + webcam overlay)
- **Aspect ratio guide overlay**: when an orientation preset is active, show the recording boundary as a dashed outline
- **Webcam PIP**: rendered as an overlay in the preview, draggable and resizable
- **Crop region indicator**: when cropped, show the crop boundaries
- **Right-click context menu** on preview: Reset Position / Toggle Webcam / Screenshot
- **Double-click** on preview to toggle fullscreen preview

---

## ⚙️ Settings Modal (Accessible via gear icon)

| Section | Options |
|---------|---------|
| General | Theme (Dark/Light), Language, Auto-start, Minimize to tray |
| Output | Save path, filename template, auto-create date folders |
| Hotkeys | Customize all hotkey bindings with key listener |
| Webcam | Default webcam, default position, default size, mirror toggle |
| Performance | Hardware encoding toggle, capture method (auto/DXGI/X11), process priority |
| About | Version, check updates, licenses |

---

## 🔔 Toast Notification System

```typescript
type Toast = {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number; // ms, default 3000
};
```

Show toasts for:
- ✅ Recording started
- ⏸ Recording paused/resumed
- ⏹ Recording stopped — show filename + file size
- ⚠️ Storage space low
- ❌ Capture failed (display disconnected, etc.)
- 🎯 Hotkey triggered

---

## 🎬 Recording Pipeline (Go Backend Architecture)

```
┌─────────────────────────────────────────────────────────┐
│                    RECORDING PIPELINE                     │
│                                                          │
│  ┌──────────┐    ┌──────────┐    ┌───────────┐          │
│  │ Screen   │───▶│ Compositor│───▶│ Encoder   │───▶ File │
│  │ Capture  │    │          │    │ (FFmpeg)  │          │
│  └──────────┘    │ - Crop   │    └───────────┘          │
│                  │ - Overlay│                            │
│  ┌──────────┐    │   Webcam │                            │
│  │ Webcam   │───▶│   PIP    │                            │
│  └──────────┘    └──────────┘                            │
│                                                          │
│  Compositor logic:                                       │
│  1. Capture screen frame (cropped if region set)         │
│  2. If webcam enabled, decode webcam frame               │
│  3. Composite webcam frame onto screen frame             │
│     at configured position/size/opacity                  │
│  4. If orientation preset active, scale/crop to match    │
│  5. Feed composited frame to FFmpeg encoder              │
│  6. FFmpeg writes to output file                         │
└─────────────────────────────────────────────────────────┘
```

---

## 📦 Frontend Component Tree

```
<App>
├── <TitleBar />                        // Custom window controls
├── <MainLayout>
│   ├── <PreviewArea>
│   │   ├── <ScreenPreview />           // Canvas/Video of screen
│   │   ├── <WebcamOverlay />           // Draggable PIP
│   │   ├── <CropOverlay />             // Dashed crop boundary
│   │   └── <AspectRatioGuide />        // Preset guide overlay
│   │
│   └── <SettingsPanel>
│       ├── <SourceConfig>
│       │   ├── <DisplaySelector />
│       │   ├── <WindowSelector />
│       │   └── <WebcamToggle />
│       │
│       ├── <CropSection>
│       │   ├── <RegionSelectorButton />
│       │   ├── <RegionInfo />
│       │   └── <ManualRegionInput />
│       │
│       ├── <OrientationPresets>
│       │   ├── <PresetCard /> × N
│       │   └── <CustomOrientationInput />
│       │
│       └── <QualitySection>
│           ├── <QuickQualitySelect />
│           └── <AdvancedQuality>
│               ├── <ResolutionSelect />
│               ├── <FPSSelect />
│               ├── <CodecSelect />
│               ├── <BitrateSlider />
│               ├── <CRFSlider />
│               ├── <PresetSelect />
│               ├── <FormatSelect />
│               └── <FileSizeEstimate />
│
├── <ControlBar>
│   ├── <RecordButton />
│   ├── <PauseButton />
│   ├── <StopButton />
│   ├── <Timer />
│   ├── <FileSizeCounter />
│   ├── <HotkeyHints />
│   └── <OpenFolderButton />
│
├── <RegionSelectorOverlay />          // Separate window
├── <SettingsModal />
├── <ToastContainer />
└── <StatusBar />                       // Optional: encoding info, GPU usage
```

---

## 🔧 Wails-Specific Implementation Notes

### Window Configuration (main.go)
```go
err := wails.Run(&options.App{
    Title:     "CapRec — Screen Recorder",
    Width:     1200,
    Height:    750,
    MinWidth:  900,
    MinHeight: 600,
    Frameless: true,       // custom title bar
    StartHidden: false,
    // Enable transparent window for region selector
    // Use separate window for region overlay
    OnStartup:  func(ctx context) { app.startup(ctx) },
    OnShutdown: func() { app.cleanup() }, // stop captures, kill ffmpeg
    AssetServer: &assetserver.Options{
        Assets: frontendDist,
    },
    Bind: []interface{}{
        app,
    },
})
```

### Region Selector as Separate Window
```go
// In Go, create a second Wails window for the region selector
// This window must be:
// - Fullscreen
// - Borderless  
// - Semi-transparent
// - Always on top
// - Takes a screenshot as background
// - Returns selected Rect on close
```

### Frontend-Go Binding Pattern
```typescript
// Frontend calls Go methods via Wails bindings
import { GetDisplays, StartDisplayCapture, StopCapture } from '../wailsjs/go/main'

// Example:
const displays = await GetDisplays()
await StartDisplayCapture(selectedDisplay.id, captureConfig)
```

---

## 🚀 Implementation Order

| Phase | Tasks |
|-------|-------|
| **1. Foundation** | Wails project setup, custom title bar, dark theme, layout skeleton |
| **2. Screen Capture** | Go screen capture implementation, display listing, preview rendering |
| **3. Recording** | FFmpeg pipe integration, start/stop/pause, timer, file output |
| **4. Webcam** | Webcam listing, capture, PIP overlay in preview, compositing in Go |
| **5. Region Selection** | Transparent overlay window, drag selection, crop application |
| **6. Orientation Presets** | Preset data, UI cards, auto-crop to aspect ratio, guide overlay |
| **7. Quality Options** | Quality presets, advanced settings, FFmpeg param mapping, file size estimate |
| **8. Hotkeys** | Global hotkey registration, configurable bindings, toast on trigger |
| **9. Polish** | Animations, error handling, settings modal, file management, status bar |
| **10. Cross-platform** | Test on Windows/macOS/Linux, platform-specific capture backends |

---

## ✅ Acceptance Criteria

1. **Screen recording works** — can select a display/window and record it to MP4
2. **Webcam PIP works** — webcam appears as overlay, is visible in preview AND in output file
3. **Region crop works** — can select a sub-region and only that region is recorded
4. **Orientation presets work** — selecting TikTok preset records in 9:16, YouTube in 16:9
5. **Quality options work** — changing quality actually affects output file size and quality
6. **Timer is accurate** — matches the actual recording duration
7. **Hotkeys work globally** — even when app is not focused
8. **No crashes on stop** — file is properly finalized and playable
9. **Preview matches output** — what you see in preview = what's in the recording
10. **App feels snappy** — preview has minimal lag, UI interactions are instant

