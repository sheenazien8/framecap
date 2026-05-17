# Phase 2 — Screen Capture

## Context
- **files**: `capture_darwin.go`, `capture_other.go`, `frontend/src/components/PreviewArea.tsx`, `frontend/src/components/SettingsPanel.tsx`, `frontend/src/store/appStore.ts`
- Foundation is built. Zustand store has display/window types and setters ready. SettingsPanel has dropdowns wired. PreviewArea is a static placeholder. No actual capture implemented yet.
- **Capture target**: macOS first (arm64). Windows/Linux later in Phase 10.

## Goals
- [x] Go backend: `GetDisplays()` — enumerate monitors via platform-specific API
- [x] Go backend: `GetWindows()` — enumerate capturable windows
- [x] Go backend: screen frame capture (macOS: CGWindowListCreateImage / CGDisplayCreateImage)
- [x] Frontend: Display selector dropdown in Settings Panel
- [x] Frontend: Window selector dropdown in Settings Panel
- [x] Frontend: Render captured frames in preview `<canvas>` element
- [x] Stream frames from Go to frontend at configured FPS
- [x] Handle display disconnection gracefully

## Notes
- **macOS approach**: Used `dlsym` to load `CGDisplayCreateImage` and `CGWindowListCreateImage` at runtime, bypassing the macOS 15.0 SDK deprecation/unavailable markers. These functions still exist in the framework binary.
- **Frame format**: BGRA from CG, converted to Go `image.NRGBA`, encoded as PNG base64 for frontend transport.
- **Streaming**: Frontend polls via `setTimeout` at ~15fps. Each frame is a full PNG base64 roundtrip — adequate for preview but will be optimized in Phase 3 recording pipeline.
- **Source auto-refresh**: Display/window lists are polled every 3 seconds to detect connect/disconnect.
- **Auto-select primary**: On startup, primary display is auto-selected so preview shows immediately.

## Testing
- Run `wails dev` — display dropdown shows all connected monitors with resolutions
- Window dropdown shows open application windows
- Selecting a display shows live preview in the canvas
- Selecting a window shows only that window's content
- Unplug/replug external monitor — dropdown updates, no crash
- Preview FPS roughly matches configured FPS (check visually, not too janky)

## Tools / Skills
- CGo + CoreGraphics via `dlsym` (runtime dynamic loading)
- `image/png` for encoding frames to base64
- `encoding/base64` for transfer to frontend
- HTML5 `<canvas>` for rendering frames in preview
- `setTimeout`-based poll loop at ~15fps

## Implementation
- Created `capture_darwin.go` with `dlsym`-based loading of deprecated CG functions
- Implemented `GetDisplays()` via `CGGetActiveDisplayList` + `CGDisplayBounds` + `CGMainDisplayID`
- Implemented `GetWindows()` via `CGWindowListCopyWindowInfo` with layer/name filtering
- Implemented `CaptureDisplayFrame(displayID)` via `CGDisplayCreateImage` → bitmap context → PNG
- Implemented `CaptureWindowFrame(windowID)` via `CGWindowListCreateImage` → same pipeline
- Created `capture_other.go` with stub implementations for non-macOS platforms
- Updated `PreviewArea.tsx` with canvas rendering, auto-source selection, and 15fps capture loop
- Updated `SettingsPanel.tsx` with `useEffect` to load displays/windows on mount
- Updated `appStore.ts` to use `number` IDs (matching Go uint32)
- Regenerated Wails bindings via `wails generate module`
- Verified: Go compiles, TypeScript type-checks, Vite production build succeeds
