import TitleBar from './components/TitleBar'
import PreviewArea from './components/PreviewArea'
import SettingsPanel from './components/SettingsPanel'
import ControlBar from './components/ControlBar'

export default function App() {
  return (
    <div className="h-full flex flex-col bg-bg-primary">
      <TitleBar />
      <div className="flex-1 flex min-h-0">
        <PreviewArea />
        <SettingsPanel />
      </div>
      <ControlBar />
    </div>
  )
}
