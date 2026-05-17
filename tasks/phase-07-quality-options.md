# Phase 7 — Quality Options

## Context
- **files**: `app.go`, new: `quality.go`, `frontend/src/components/SettingsPanel.tsx` (or new sub-component), `frontend/src/store/appStore.ts`
- Recording pipeline works with basic FFmpeg params. Phase 7 makes quality fully configurable. Store has `qualityConfig` with all fields and `setQualityConfig`.

## Goals
- [ ] Go backend: `GetQualityPresets()` — Low/Medium/High/Ultra/Lossless presets
- [ ] Go backend: `ApplyQualityPreset()` / `SetCustomQuality()` — map to FFmpeg params
- [ ] Go backend: `EstimateFileSize()` — approximate output size
- [ ] Frontend: Quick select row (Low | Medium | High | Ultra | Custom) as toggle buttons
- [ ] Frontend: Advanced accordion (collapsed by default) with all quality controls
- [ ] Frontend: Resolution dropdown, FPS dropdown, Codec dropdown, Bitrate slider
- [ ] Frontend: CRF slider with quality labels, Encoding preset dropdown, Format dropdown
- [ ] Frontend: Live file size estimate text
- [ ] Frontend: Hardware acceleration indicator (NVENC/VideoToolbox/VAAPI)
- [ ] Verify: Low vs Ultra preset produces noticeably different file sizes and quality

## Notes
- **Quality presets** (from spec):
  - Low: 720p, 30fps, H.264, 2500kbps, MP4
  - Medium: 1080p, 30fps, H.264, 5000kbps, MP4
  - High: 1080p, 60fps, H.264, 8000kbps, MP4
  - Ultra: 4K, 60fps, H.265, 20000kbps, MP4
  - Lossless: Source res, 60fps, H.265, CRF 0, MKV
- **FFmpeg param mapping**: 
  - Resolution → `-s WxH` (or `-vf scale=W:H`)
  - FPS → `-r fps`
  - Codec → `-c:v codec` (h264→libx264, h265→libx265, vp9→libvpx-vp9, av1→libaom-av1)
  - Bitrate → `-b:v bitratek`
  - CRF → `-crf value` (for codecs that support it)
  - Preset → `-preset value` (ultrafast/fast/medium/slow)
  - Format → file extension
- **File size estimation**: `(bitrate_bps * duration_seconds) / 8` gives bytes. Add ~10% overhead for container. Show formatted: "≈ 250 MB for 10 min"
- **Hardware encoding detection**: Check for `--encoders` in FFmpeg output. macOS: `h264_videotoolbox`, `hevc_videotoolbox`. Windows: `h264_nvenc`. Linux: `h264_vaapi`. Show green check or gray "unavailable" in UI.
- **"Match Source" option**: For resolution/fps, detect source display resolution/fps and use that.

## Testing
- Select "Low" → quality config updates, FFmpeg starts with 720p/2500kbps params
- Select "Ultra" → 4K/20000kbps/H.265 params
- File size estimate updates when bitrate changes
- Record 10s with Low → file is small, visible quality difference
- Record 10s with Ultra → file is larger, higher quality
- Toggle advanced accordion → all controls visible and interactive
- Bitrate slider: drag → value updates, file size estimate recalculates
- CRF slider: 0 shows "Lossless" label, 51 shows "Worst" label
- Codec dropdown: selecting H.265 changes format dropdown to MP4/MKV
- Hardware encoding indicator: shows "VideoToolbox" on macOS

## Tools / Skills
- FFmpeg encoder flags per codec
- `os/exec` to check FFmpeg encoder availability
- React controlled inputs (sliders, dropdowns)
- Math for file size estimation
- CSS transitions for accordion open/close

## Implementation
<!-- Update as you complete -->
