# Phase 1 — Foundation

## Context
- **files**: `wails.json`, `main.go`, `app.go`, `frontend/` (index.html, src/, package.json, tailwind.config.js)
- Project scaffolded with Wails v2 `react-ts` template. Bare Go app with `Greet()` function, default Vite + React setup, Nunito font. No Tailwind, no state management, no layout structure.
- **Environment**: macOS arm64, Go 1.25.4, Node v22.12.0, Wails CLI v2.11.0

## Goals
- [ ] Scaffold Wails project with React+TS+Tailwind template
- [ ] Configure `wails.json` with app name "CapRec", frameless window, min size 900×600
- [ ] Set up Tailwind CSS with the OBS-inspired dark theme color palette as CSS custom properties
- [ ] Install dependencies: zustand, lucide-react
- [ ] Create custom frameless title bar component with window controls (minimize/maximize/close)
- [ ] Build main layout skeleton: Preview Area (left) + Settings Panel (right) + Control Bar (bottom)
- [ ] Implement dark theme in `index.html` and `style.css`
- [ ] Configure Inter and JetBrains Mono fonts
- [ ] Verify app runs with `wails dev` — shows skeleton UI

## Notes
- Window should be frameless with custom title bar using `--webview-allow-drag` semantics
- Color palette must match the spec exactly: `--bg-primary: #1e1e2e`, etc.
- Zustand store should be comprehensive enough to support all future phases without major refactors
- Use `wailsjs/runtime` for window controls (Minimise, ToggleMaximise, Quit)
- Title bar: 9px height, bg-secondary background, drag region

## Testing
- `go build -o /dev/null` — Go compiles
- `npm run build` — Frontend builds with Vite
- `wails dev` — App launches, skeleton UI visible, title bar buttons work

## Tools / Skills
- Wails CLI (`wails init`, `wails dev`)
- npm (`npm install zustand lucide-react`)
- Tailwind CSS v3 with PostCSS + Autoprefixer
- Lucide React for icons
- Zustand for state management

## Implementation
- Scaffolded Wails project with `react-ts` template
- Updated `wails.json`: name="CapRec", outputfilename="CapRec", version info
- Updated `main.go`: Title "CapRec — Screen Recorder", 1200×750, min 900×600, frameless, dark appearance (macOS), proper platform options
- Updated `app.go`: stripped to bare struct with `startup()` and `shutdown(ctx)` 
- Created `tailwind.config.js` with full OBS dark palette
- Created `postcss.config.js`
- Updated `index.html`: Inter + JetBrains Mono via Google Fonts
- Replaced `style.css` with Tailwind directives + CSS variables + scrollbar styling
- Created `src/store/appStore.ts` — full Zustand store with all types (Display, Window, WebcamConfig, Rect, OrientationPreset, QualityConfig, RecordingState)
- Created `src/components/TitleBar.tsx` — draggable bar, app icon "C", window controls via Wails runtime
- Created `src/components/PreviewArea.tsx` — placeholder with monitor icon and help text
- Created `src/components/SettingsPanel.tsx` — display/window toggle, source dropdowns, webcam toggle stub, crop region inputs
- Created `src/components/ControlBar.tsx` — record/pause/stop buttons, timer (HH:MM:SS), file size counter, F9/F10/F11 hotkey hints, open folder button
- Updated `src/App.tsx` — layout: TitleBar → flex row (PreviewArea + SettingsPanel) → ControlBar
- Removed `src/App.css` (obsolete)
- Verified: Go compiles, TypeScript type-checks, Vite builds successfully
