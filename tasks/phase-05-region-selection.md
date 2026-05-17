# Phase 5 — Region Selection

## Context
- **files**: `app.go`, `main.go`, new: `region_selector.go`, new: `frontend/src/components/RegionSelector.tsx`, `frontend/src/components/SettingsPanel.tsx`, `frontend/src/store/appStore.ts`
- Screen capture and recording work. Now allow user to select a sub-region of the screen instead of full display. Store has `cropRegion` (Rect | null) and `setCropRegion`.

## Goals
- [ ] Go backend: Create second frameless, transparent, always-on-top Wails window
- [ ] Capture screenshot of current screen as background for selector window
- [ ] Frontend: Drag-to-select rectangle with dashed border and resize handles
- [ ] Frontend: Dimension labels and pixel coordinates during selection
- [ ] Confirm (Enter) sends Rect back to main window, Cancel (Esc) discards
- [ ] Go backend: Apply crop region to frame capture
- [ ] Frontend: Crop region info display in Settings Panel ("Region: X,Y → X,Y (W×H)")
- [ ] Frontend: Clear Region button, manual X/Y/W/H input fields
- [ ] Verify: recorded output is only the cropped region at the correct dimensions

## Notes
- **Wails multi-window**: Use `github.com/wailsapp/wails/v2/pkg/application` to create a second window from Go. Register a separate page route for the region selector.
- **Second window config**: `Width: screenWidth, Height: screenHeight, Frameless: true, AlwaysOnTop: true, BackgroundColour: rgba(0,0,0,0.3), DisableResize: true`
- **Screenshot background**: Before opening selector, capture full screen as PNG. Send to frontend as base64 for background image. Apply dark semi-transparent overlay.
- **Selection interaction**: 
  - `onMouseDown` → start point
  - `onMouseMove` → draw selection rectangle (dashed border)
  - `onMouseUp` → finalize
  - Show dimension label `W×H` inside or near the rectangle
  - Show coordinate label `X, Y` at top-left
  - Corner/edge resize handles (8 total) appear after selection
- **Communication**: When done, emit event back to main window via Wails runtime events, or call a Go method that stores the Rect. Close selector window.
- **Crop application**: In the capture pipeline, if `cropRegion != nil`, only capture that sub-rect of the frame. Pass to FFmpeg with cropped dimensions.
- **Aspect ratio lock**: When an orientation preset is active, constrain selection to that aspect ratio during drag. Snap to nearest valid dimensions.

## Testing
- Click "Select Region" → fullscreen overlay opens with screenshot background
- Drag to create selection rectangle → dashed border, handles, dimension labels
- Press Escape → overlay closes, no region saved
- Press Enter → overlay closes, region info appears in Settings Panel
- Preview shows only cropped region
- Record 5 seconds → output file dimensions match crop region exactly
- Click "Clear Region" → returns to full screen
- Manual X/Y/W/H input → preview updates to that region
- With TikTok preset active → selection snaps to 9:16 aspect ratio

## Tools / Skills
- Wails multi-window API (`pkg/application`)
- Wails runtime events (`EventsEmit`, `EventsOn`)
- HTML5 Canvas for screenshot rendering
- React mouse events for drag interaction
- `CSS border-image` or SVG for dashed selection border

## Implementation
<!-- Update as you complete -->
