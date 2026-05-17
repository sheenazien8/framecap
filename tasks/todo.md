# CapRec — OBS-Like Screen Recorder (Wails v2)

## Context
- **Project root**: `/Users/sheenazien8/Documents/Code/my-project/camera-screen-record`
- **Prompt file**: `prompt.md` — full specification
- **Tech stack**: Wails v2 (Go backend), React + TypeScript + Tailwind CSS (frontend)
- **Environment**: macOS arm64, Go 1.25.4, Node v22.12.0, Wails CLI v2.11.0

## Goals
Build a fully functional screen recording desktop app with:
1. Display & window capture with live preview
2. Webcam Picture-in-Picture overlay (draggable, resizable)
3. Region/crop selection via transparent overlay window
4. Orientation presets (YouTube 16:9, TikTok 9:16, Instagram 1:1, etc.)
5. Quality options (resolution, FPS, codec, bitrate, CRF)
6. Global hotkeys (F9/F10/F11)
7. Control bar with timer, file size counter
8. Toast notification system
9. Settings modal
10. Dark theme OBS-inspired UI

## Phases

| # | Phase | File | Status |
|---|-------|------|--------|
| 1 | Foundation | [phase-01-foundation.md](./phase-01-foundation.md) | ✅ Done |
| 2 | Screen Capture | [phase-02-screen-capture.md](./phase-02-screen-capture.md) | ✅ Done |
| 3 | Recording Pipeline | [phase-03-recording-pipeline.md](./phase-03-recording-pipeline.md) | ⬜ Todo |
| 4 | Webcam PIP | [phase-04-webcam-pip.md](./phase-04-webcam-pip.md) | ⬜ Todo |
| 5 | Region Selection | [phase-05-region-selection.md](./phase-05-region-selection.md) | ⬜ Todo |
| 6 | Orientation Presets | [phase-06-orientation-presets.md](./phase-06-orientation-presets.md) | ⬜ Todo |
| 7 | Quality Options | [phase-07-quality-options.md](./phase-07-quality-options.md) | ⬜ Todo |
| 8 | Hotkeys | [phase-08-hotkeys.md](./phase-08-hotkeys.md) | ⬜ Todo |
| 9 | Polish & Settings | [phase-09-polish-settings.md](./phase-09-polish-settings.md) | ⬜ Todo |
| 10 | Cross-Platform Testing | [phase-10-cross-platform.md](./phase-10-cross-platform.md) | ⬜ Todo |

## Shared Notes
- **Memory**: Raw 1080p RGBA frame = ~8MB. At 60fps that's 480MB/s. Use `sync.Pool` for frame buffers.
- **File naming**: Default `recording_YYYY-MM-DD_HH-MM-SS.mp4`
- **Testing**: Manual testing via `wails dev`. Unit tests for Go capture logic and frontend store transitions.

## Tools / Skills
- Wails CLI, Go stdlib (`os/exec`, `image`), CGo (CGWindow, AVFoundation)
- FFmpeg for video encoding, React + Tailwind, Zustand + Lucide
