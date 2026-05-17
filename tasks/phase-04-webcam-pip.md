# Phase 4 — Webcam PIP

## Context
- **files**: `app.go`, new: `webcam.go`, `frontend/src/components/SettingsPanel.tsx`, `frontend/src/components/PreviewArea.tsx`, `frontend/src/store/appStore.ts`
- Recording pipeline works (Phase 3). Now add webcam as Picture-in-Picture overlay. Zustand store already has `webcamConfig` and `webcamEnabled`. SettingsPanel has a disabled toggle placeholder.

## Goals
- [ ] Go backend: `GetWebcams()` — enumerate webcams (macOS: AVFoundation)
- [ ] Go backend: Webcam frame capture as JPEG bytes
- [ ] Go backend: Stream webcam frames to frontend
- [ ] Frontend: Webcam toggle in Settings Panel
- [ ] Frontend: Draggable + resizable PIP overlay in preview area
- [ ] Frontend: Position picker (4-corner grid + custom drag)
- [ ] Frontend: Size slider, opacity slider, shape toggle (rect/circle), border options
- [ ] Go backend: Compositor — burn webcam frame onto screen frame at configured position/size
- [ ] Verify: PIP visible in both preview AND output recording

## Notes
- **macOS webcam**: Use AVFoundation via CGo. `AVCaptureDevice.devicesWithMediaType(AVMediaTypeVideo)` to list. Create `AVCaptureSession`, add `AVCaptureVideoDataOutput` with a callback that delivers `CMSampleBuffer`. Convert to `CGImage` → encode as JPEG for transport.
- **Frame transport**: Webcam frames are smaller (320×240 typical). Send as base64 JPEG via the same mechanism as screen frames, or as a separate `GetWebcamFrame()` method. Frontend polls both.
- **Preview PIP**: Render webcam frame on top of screen preview canvas using a second `<canvas>`, `<img>`, or CSS overlay. Make it draggable (use `onMouseDown` + `onMouseMove` to reposition) and resizable (corner handle).
- **Compositor**: In the Go recording pipeline, after capturing screen frame, decode webcam JPEG, scale to configured size, and draw onto screen frame at configured position using `image/draw` or similar. Then feed composited frame to FFmpeg.
- **Position presets**: "top-left" maps to (16, 16), "top-right" to (screenW - webcamW - 16, 16), etc. "custom" uses stored x/y from drag.
- **Mirror toggle**: Users expect webcam to be mirrored. Flip horizontally in compositor.
- **Webcam disconnected during recording**: Handle gracefully — stop overlaying, show warning toast, don't crash.

## Testing
- Click "Webcam Overlay" toggle → webcam appears in preview
- Drag webcam PIP to different position → smooth, no flickering
- Resize webcam with corner handle → maintains aspect ratio
- Change opacity slider → webcam transparency changes in preview
- Toggle circle/rectangle shape → border-radius changes
- Start recording with webcam → output file has webcam burned in at correct position/size
- Unplug webcam during preview → error toast, PIP disappears, no crash
- Multiple webcams → dropdown shows all, switching works

## Tools / Skills
- AVFoundation via CGo (`AVCaptureDevice`, `AVCaptureSession`, `AVCaptureVideoDataOutput`)
- CoreGraphics for frame conversion (`CVPixelBuffer` → `CGImage` → JPEG)
- `image/draw` for compositing
- `image/jpeg` for encoding/decoding
- HTML5 drag events for PIP positioning

## Implementation
<!-- Update as you complete -->
