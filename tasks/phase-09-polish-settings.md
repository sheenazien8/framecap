# Phase 9 — Polish & Settings

## Context
- **files**: `app.go`, `frontend/src/App.tsx`, new: `frontend/src/components/SettingsModal.tsx`, `frontend/src/components/ToastContainer.tsx`, `frontend/src/components/StatusBar.tsx`
- All core features work (capture, recording, webcam, region, presets, quality, hotkeys). This phase adds the settings modal, toast system, context menus, fullscreen toggle, status bar, animations, and error handling.

## Goals
- [ ] Settings Modal: General (theme, language, auto-start, minimize to tray)
- [ ] Settings Modal: Output (save path, filename template, date folders)
- [ ] Settings Modal: Hotkeys customization
- [ ] Settings Modal: Webcam defaults
- [ ] Settings Modal: Performance (HW encoding, capture method, process priority)
- [ ] Settings Modal: About (version, updates, licenses)
- [ ] Toast notification system for all state changes
- [ ] Right-click context menu on preview
- [ ] Double-click preview to toggle fullscreen
- [ ] Open Output Folder button in control bar
- [ ] Status bar with encoding info
- [ ] Animations and transitions (button states, toast enter/exit)
- [ ] Error handling: low disk space warning, capture failure, FFmpeg crash recovery

## Notes
- **Settings modal**: Full-screen overlay with backdrop blur. Tabbed navigation (General | Output | Hotkeys | Webcam | Performance | About). Use a gear icon in title bar to open.
- **General settings**: Theme toggle (dark/light — but only dark for v1), language (English only for v1), auto-start recording on launch, minimize to system tray.
- **Output settings**: Save path with folder picker, filename template with variables `{date}`, `{time}`, `{index}`, auto-create date folders toggle.
- **Hotkey settings**: List of actions (Start/Pause/Stop) with current binding. Click to "record" new binding (press desired key combo).
- **Webcam defaults**: Default webcam device, default position, default size, mirror toggle.
- **Performance**: Hardware encoding on/off toggle, capture method (auto/DXGI/X11/CG), process priority.
- **About**: App version, check for updates link, open-source licenses.
- **Toast system**: 
  - Types: success (green), error (red), warning (yellow), info (blue)
  - Positioned top-right, stacked
  - Auto-dismiss after 3-5 seconds
  - Entrance: slide in from right + fade
  - Exit: slide out to right + fade
  - Max 5 visible, queue rest
- **Context menu**: Right-click on preview → Reset Webcam Position, Toggle Webcam, Take Screenshot, Reset Region.
- **Fullscreen preview**: On double-click, preview area expands to fill entire app window (hides settings panel). Double-click again or press Esc to return.
- **Status bar**: Bottom strip showing current encoding FPS, dropped frames, GPU usage (if available), output path.
- **Error handling**:
  - Low disk space: Check before recording, show warning if < 1GB free
  - Capture failure: If display disconnects during recording, pause and show error
  - FFmpeg crash: Detect via exit code, show error toast, clean up partial file

## Testing
- Click gear icon → settings modal opens with all tabs
- Change save path → future recordings go there
- Customize hotkey → new binding works
- All toast scenarios: start rec, pause, resume, stop, error, warning
- Right-click preview → context menu appears, actions work
- Double-click preview → fullscreen preview, double-click again → restores
- Open Output Folder → file manager opens to recordings directory
- Fill disk to < 1GB → warning toast when trying to record
- Kill FFmpeg process during recording → error toast, app recovers
- Status bar shows FPS/codec during recording

## Tools / Skills
- React portal for modal
- CSS animations/transitions for toasts
- `os.Stat` for disk space check
- Wails `runtime.BrowserOpenURL` for links
- Wails `runtime.WindowSetSize` / `WindowCenter` for fullscreen toggle
- System tray: Wails tray API

## Implementation
<!-- Update as you complete -->
