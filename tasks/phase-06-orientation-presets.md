# Phase 6 — Orientation Presets

## Context
- **files**: `app.go`, new: `presets.go`, `frontend/src/components/SettingsPanel.tsx` (or new sub-component), `frontend/src/store/appStore.ts`
- Recording, webcam, and region selection work. Now add quick-select presets for target platforms. Store has `activePreset` and `setActivePreset`. Need preset data and UI.

## Goals
- [ ] Go backend: `GetOrientationPresets()` — return all built-in presets
- [ ] Go backend: `ApplyOrientationPreset()` — auto-crop to correct aspect ratio
- [ ] Go backend: `SetCustomOrientation()` — user-defined W×H
- [ ] Frontend: Scrollable card list showing presets with icon, name, resolution, AR badge
- [ ] Frontend: Selected card with accent border glow
- [ ] Frontend: Aspect ratio guide overlay (dashed outline) in preview
- [ ] Frontend: Custom preset input (W×H) with AR lock toggle
- [ ] Verify: TikTok preset → 9:16 output, YouTube preset → 16:9 output

## Notes
- **Presets data**: 9 presets defined in prompt.md (YouTube 1080p, YouTube 4K, TikTok, Instagram Reel/Post/Story, Twitter, LinkedIn, Custom)
- **Crop logic**: When preset applied, calculate the largest rectangle matching the preset's aspect ratio that fits within the screen/window/region. Center it. Set `cropRegion` accordingly.
- **Preview guide**: In the preview area, overlay a dashed outline showing what will be recorded (matches the crop region from preset).
- **AR lock**: When "custom" preset and AR lock is on, changing width auto-updates height to maintain ratio (and vice versa). Use existing `cropRegion` as base.
- **Preset card UI**: Each card is ~80px wide, stacked horizontally. Shows platform icon (emoji), name, resolution, aspect ratio chip. Selected card has `border-accent` ring.

## Testing
- Select "TikTok / Shorts" preset → crop region changes to 1080×1920 (or nearest fit)
- Preview shows 9:16 guide overlay
- Record → output file is 9:16 aspect ratio
- Select "YouTube 1080p" → crop changes to 1920×1080, 16:9
- Switch to "Custom" → enter 800×600 → crop region updates
- Toggle AR lock on → change width, height auto-updates
- Clear region then select preset → preset applies to full display bounds

## Tools / Skills
- Go: calculate centered crop rectangle from aspect ratio
- React: card component with selected state
- Tailwind: ring for selected state, flex overflow-x for scrollable cards
- Lucide: Lock/Unlock icons for AR toggle

## Implementation
<!-- Update as you complete -->
