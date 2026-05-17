# Phase 8 — Hotkeys

## Context
- **files**: `app.go`, new: `hotkeys.go`, `frontend/src/components/ControlBar.tsx`, future: `frontend/src/components/SettingsModal.tsx`
- Recording, webcam, region, presets, quality all work. F9/F10/F11 hints are shown in ControlBar but non-functional. This phase makes them actually trigger recording actions, even when app is in background.

## Goals
- [ ] Go backend: Register global hotkeys (F9=Rec, F10=Pause, F11=Stop)
- [ ] Go backend: Hotkey config struct with customizable bindings
- [ ] Frontend: Hotkey hints in control bar and tooltips
- [ ] Frontend: Toast notification when hotkey triggers action
- [ ] Frontend: Hotkey configuration in Settings Modal
- [ ] Verify: hotkeys work even when app is not focused

## Notes
- **macOS global hotkeys**: Use Carbon Event Manager via CGo (`RegisterEventHotKey`). Requires `Carbon.framework`. Key codes: F9=101, F10=109, F11=103.
- **Alternative approach**: Use a Go library like `github.com/robotn/gohook` which works cross-platform. It registers low-level keyboard hooks.
- **Hotkey actions**: F9 toggles start/stop recording. F10 toggles pause/resume. F11 stops recording.
- **Customization**: Store hotkey bindings in a config. When changed, unregister old hotkey, register new one. Persist to a JSON config file.
- **Toast on trigger**: When hotkey fires, emit event to frontend which shows toast: "Recording started (F9)", "Recording paused (F10)", "Recording stopped — file.mp4 (320 MB)"
- **Conflict detection**: If user binds a hotkey already in use by another app, warn but allow.

## Testing
- Press F9 when app is focused → recording starts, toast appears
- Press F10 during recording → pauses, yellow indicator, toast
- Press F10 again → resumes, toast
- Press F11 → stops, file saved toast with file info
- Switch to another app (Chrome) → press F9 → recording starts in background, toast on return
- Open Settings → change F9 to F5 → F5 starts recording, F9 does nothing
- Restart app → custom hotkey config persists
- Invalid hotkey binding → validation error message

## Tools / Skills
- `github.com/robotn/gohook` or Carbon Event Manager via CGo
- Wails runtime events for frontend notification
- JSON config file for persistence
- React key listener component for "record new hotkey" UX

## Implementation
<!-- Update as you complete -->
