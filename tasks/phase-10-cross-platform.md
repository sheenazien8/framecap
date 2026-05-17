# Phase 10 — Cross-Platform Testing

## Context
- **files**: all project files
- App is feature-complete on macOS. This phase ensures it builds and runs correctly on Windows and Linux. Platform-specific capture backends need verification. Final acceptance criteria review.

## Goals
- [ ] Test on macOS: all features work, VideoToolbox HW encoding
- [ ] Test on Windows: DirectX Desktop Duplication capture, NVENC
- [ ] Test on Linux: X11/XDG capture, VAAPI
- [ ] Platform-specific build configurations
- [ ] Final acceptance criteria checklist

## Notes
- **Windows capture**: Use DirectX Desktop Duplication API (`IDXGIOutputDuplication`). Requires CGo + Windows SDK. Alternatively, use `gdi32` bitmap capture as fallback (slower but simpler). Windows build requires CGO_ENABLED=1 + MinGW.
- **Linux capture**: Use X11 `XGetImage` or XDG `PipeWire`/`xdg-desktop-portal`. PipeWire is preferred for Wayland. X11 is simpler fallback.
- **Build matrix**: 
  - macOS: `GOOS=darwin GOARCH=amd64/arm64`
  - Windows: `GOOS=windows GOARCH=amd64`
  - Linux: `GOOS=linux GOARCH=amd64`
- **Platform-specific FFmpeg flags**: 
  - macOS: `-c:v h264_videotoolbox` (hardware)
  - Windows: `-c:v h264_nvenc` (hardware) or `-c:v libx264` (software)
  - Linux: `-c:v h264_vaapi` (hardware) or `-c:v libx264` (software)
- **Icons**: Need proper `.icns` (macOS), `.ico` (Windows), and `.png` (Linux) icons.
- **Build output**: `wails build` produces platform-native executables (`.app` bundle on macOS, `.exe` on Windows, binary on Linux).

## Testing

### Acceptance Criteria
1. ✅ Screen recording works — can select a display/window and record it to MP4
2. ✅ Webcam PIP works — webcam appears as overlay, visible in preview AND output file
3. ✅ Region crop works — can select a sub-region and only that region is recorded
4. ✅ Orientation presets work — TikTok preset records in 9:16, YouTube in 16:9
5. ✅ Quality options work — changing quality affects output file size and quality
6. ✅ Timer is accurate — matches actual recording duration
7. ✅ Hotkeys work globally — even when app is not focused
8. ✅ No crashes on stop — file is properly finalized and playable
9. ✅ Preview matches output — what you see in preview = what's in the recording
10. ✅ App feels snappy — preview has minimal lag, UI interactions are instant

### Per-Platform Checklist
For each OS, test:
- [ ] App installs and launches
- [ ] Display/window enumeration
- [ ] Screen capture preview
- [ ] Recording to file with default settings
- [ ] Webcam detection and PIP overlay
- [ ] Region selection overlay
- [ ] Orientation presets
- [ ] Quality presets
- [ ] Hotkeys (global, background)
- [ ] Settings modal
- [ ] Toast notifications
- [ ] Hardware encoding detection
- [ ] Graceful shutdown

## Tools / Skills
- GitHub Actions / CI for cross-platform builds
- Virtual machines or real hardware for testing
- `wails build -platform` for multi-platform builds
- Platform-specific SDKs (Windows SDK, X11 dev libs)

## Implementation
<!-- Update as you complete -->
