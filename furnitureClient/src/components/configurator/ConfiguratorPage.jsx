import { useState } from 'react'
import Viewport3D from './Viewport3D.jsx'
import ControlPanel from './ControlPanel.jsx'
import PriceBar from './PriceBar.jsx'
import SavedDesignsDrawer from './SavedDesignsDrawer.jsx'

export default function ConfiguratorPage() {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f0ddbc] text-[#411900]">
      {/* <header className="flex items-center justify-between border-b border-[#411900]/10 px-6 py-6 md:px-10">
        <div>
          <p className="text-xl font-light tracking-[-0.03em]">furniture.</p>
          <p className="mt-1 text-[9px] uppercase tracking-[0.25em] text-[#411900]/45">
            Custom Configurator — Arco Modular Sofa
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="border border-[#411900]/25 px-4 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors hover:bg-[#411900] hover:text-[#f0ddbc]"
        >
          Saved Designs
        </button>
      </header> */}

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row mt-15">
        <div className="h-[52vh] shrink-0 lg:h-auto lg:w-2/3 xl:w-3/4">
          <Viewport3D />
        </div>
        <div className="min-h-0 flex-1 border-t border-[#411900]/10 lg:w-1/3 lg:border-l lg:border-t-0 xl:w-1/4">
          <ControlPanel />
        </div>
      </div>

      <PriceBar />

      {drawerOpen && <SavedDesignsDrawer onClose={() => setDrawerOpen(false)} />}
    </div>
  )
}
