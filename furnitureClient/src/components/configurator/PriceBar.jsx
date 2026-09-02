import { useMemo, useState } from 'react'
import { Save, Download, ShoppingCart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useConfiguratorStore } from '../../store/configuratorStore.js'
import { calculatePrice } from '../../utils/calculatePrice.js'
import { validateConfiguration } from '../../utils/validateConfiguration.js'
import { useAuth } from '../../context/useAuth.js'

export default function PriceBar() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  // Select each primitive individually — never return a freshly-built object
  // from inside a zustand selector. Zustand compares the selector's return
  // value by reference on every store check; a selector like
  // `(s) => s.getSelection()` returns a new object every single call (even
  // when nothing actually changed), which React's useSyncExternalStore reads
  // as "this store never settles" and spirals into "Maximum update depth
  // exceeded". Building the object locally with useMemo, from stable
  // primitive fields, fixes it.
  const sizeId = useConfiguratorStore((s) => s.sizeId)
  const armId = useConfiguratorStore((s) => s.armId)
  const backId = useConfiguratorStore((s) => s.backId)
  const legId = useConfiguratorStore((s) => s.legId)
  const woodId = useConfiguratorStore((s) => s.woodId)
  const upholsteryId = useConfiguratorStore((s) => s.upholsteryId)
  const dimensions = useConfiguratorStore((s) => s.dimensions)
  const saveDesign = useConfiguratorStore((s) => s.saveDesign)
  const [justSaved, setJustSaved] = useState(false)

  const selection = useMemo(
    () => ({ sizeId, armId, backId, legId, woodId, upholsteryId }),
    [sizeId, armId, backId, legId, woodId, upholsteryId],
  )

  const { total, currency } = calculatePrice(selection)
  const { valid } = validateConfiguration(selection)

  const requireAuthentication = (action) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    action()
  }

  const handleSave = () => {
    saveDesign(`Sofa · ${new Date().toLocaleDateString()}`)
    setJustSaved(true)
    setTimeout(() => setJustSaved(false), 1800)
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(selection, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sofa-configuration.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleAddToCart = () => {
    // TODO: wire this up to your existing cart. The pattern from the
    // roadmap is: POST the current `selection` to
    // /api/configurator/configurations (validates + prices server-side),
    // then POST the returned configuration id to your existing
    // /api/cart endpoint. See README.md "Wiring the frontend to the
    // backend" and backend/controllers/configuratorController.js.
    console.log('Add to cart with selection:', selection)
  }

  return (
    <div className="sticky bottom-0 flex flex-col items-start justify-between gap-3 border-t border-[#411900]/15 bg-[#f0ddbc]/95 px-6 py-4 backdrop-blur sm:flex-row sm:items-center md:px-10">
      <div>
        {dimensions && (
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#411900]/45">
            W {dimensions.widthCm} × H {dimensions.heightCm} × D {dimensions.depthCm} cm
          </p>
        )}
        <p className="mt-1 text-2xl font-light">
          {currency}
          {total.toLocaleString('en-IN')}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => requireAuthentication(handleExport)}
          className="flex items-center gap-2 border border-[#411900]/25 px-4 py-3 text-[10px] uppercase tracking-[0.2em] transition-colors hover:bg-[#411900] hover:text-[#f0ddbc]"
        >
          <Download size={14} strokeWidth={1.4} /> Export
        </button>
        <button
          type="button"
          onClick={() => requireAuthentication(handleSave)}
          className="flex items-center gap-2 border border-[#411900]/25 px-4 py-3 text-[10px] uppercase tracking-[0.2em] transition-colors hover:bg-[#411900] hover:text-[#f0ddbc]"
        >
          <Save size={14} strokeWidth={1.4} /> {justSaved ? 'Saved!' : 'Save Design'}
        </button>
        <button
          type="button"
          onClick={() => requireAuthentication(handleAddToCart)}
          disabled={!valid}
          className="flex items-center gap-2 bg-[#411900] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-[#f0ddbc] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ShoppingCart size={14} strokeWidth={1.4} /> Add to Cart
        </button>
      </div>
    </div>
  )
}
