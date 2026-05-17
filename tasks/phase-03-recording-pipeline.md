# Phase 3 — Recording Pipeline

## Context
- **files**: `app.go`, new: `recorder.go`, `frontend/src/components/ControlBar.tsx`, `frontend/src/store/appStore.ts`
- Phase 2 delivers live frames to preview canvas. This phase pipes those frames through FFmpeg to produce actual video files. ControlBar buttons are UI-only right now — need to wire them to Go backend recording start/stop.

## Goals
- [x] Go backend: FFmpeg integration — pipe raw frames to FFmpeg stdin
- [x] Go backend: Start/Stop/Pause recording with proper cleanup on shutdown
- [x] Go backend: Timer tracking (accurate wall-clock vs recorded duration)
- [x] Frontend: Record button (green idle → red pulsing when recording)
- [x] Frontend: Pause/Resume button
- [x] Frontend: Stop button with file finalization
- [x] Frontend: Timer display `HH:MM:SS` in monospace
- [x] Frontend: Live file size counter
- [ ] Verify: recorded MP4 file is playable, duration matches timer

## Notes
- **FFmpeg command**: `ffmpeg -y -f rawvideo -pix_fmt bgra -s WxH -r FPS -i - -c:v CODEC -b:v BITRATE -preset PRESET output.mp4`
  - `-y`: overwrite output
  - `-f rawvideo`: input format
  - `-pix_fmt bgra`: pixel format from screen capture
  - `-s WxH`: frame dimensions
  - `-r FPS`: frame rate
  - `-i -`: read from stdin
  - Rest is encoding params from quality config
- **Go implementation**: Use `exec.Command("ffmpeg", args...)`. Get stdin pipe via `cmd.StdinPipe()`. Write raw BGRA bytes per frame. On stop, close stdin, wait for FFmpeg to finish (`cmd.Wait()`).
- **Pause**: Don't pause FFmpeg itself — just stop feeding frames. Timer pauses. On resume, continue feeding. Timestamps will have a gap but that's fine; FFmpeg handles it.
- **Timer**: Start a goroutine with `time.Ticker(1s)` during recording. Track elapsed with `atomic.Int64`. Expose `GetElapsedSeconds()` for frontend polling.
- **File size**: Poll `os.Stat(outputPath)` periodically, expose via `GetFileSize()`.
- **Output path**: Default `~/Videos/CapRec/recording_YYYY-MM-DD_HH-MM-SS.mp4`. Make configurable via store.
- **Shutdown handling**: In `app.shutdown()`, stop any active recording gracefully.
- **FFmpeg availability**: Check for FFmpeg on startup, show error in UI if missing.

## Testing
- Click "Start Recording" → record 5 seconds → "Stop"
- Verify output MP4 exists, is playable, duration ≈ 5 seconds
- Timer in control bar matches wall clock (±1s)
- File size counter increases during recording
- Pause recording → timer stops → resume → timer continues
- Force quit app while recording → file is finalized/corrupted gracefully (no crash)
- No FFmpeg installed → app shows clear error message

## Tools / Skills
- `os/exec` for FFmpeg subprocess
- `sync/atomic` for thread-safe timer
- `time.Ticker` for polling
- `os.Stat` for file size
- Wails `runtime.EventsEmit` for pushing timer/size to frontend

## Implementation
- [x] `recorder.go` — FFmpeg subprocess management, BGRA frame piping, timer, file size polling
- [x] `app.go` — integrated recorder, capture loop, FFmpeg check on startup, graceful shutdown
- [x] `capture_darwin.go` — added `captureRawFrame()` returning raw BGRA bytes
- [x] `capture_other.go` — stub for non-darwin builds
- [x] `ControlBar.tsx` — wired all buttons to Go backend, Wails event listeners for timer/size/state
- [x] `frontend/wailsjs/go/*` — regenerated bindings with new methods
