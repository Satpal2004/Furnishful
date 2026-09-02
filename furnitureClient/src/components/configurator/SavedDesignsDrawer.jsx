import { useRef } from 'react'
import { X, Trash2, Upload } from 'lucide-react'
import { useConfiguratorStore } from '../../store/configuratorStore.js'

export default function SavedDesignsDrawer({ onClose }) {
  const savedDesigns = useConfiguratorStore((s) => s.savedDesigns)
  const loadDesign = useConfiguratorStore((s) => s.loadDesign)
  const deleteDesign = useConfiguratorStore((s) => s.deleteDesign)
  const importSelection = useConfiguratorStore((s) => s.importSelection)
  const fileInputRef = useRef()

  const handleImport = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const selection = JSON.parse(reader.result)
        importSelection(selection)
        onClose()
      } catch {
        alert('That file is not a valid configuration export.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close saved designs"
        onClick={onClose}
        className="absolute inset-0 bg-[#411900]/40"
      />
      <div className="relative flex h-full w-full max-w-sm flex-col overflow-y-auto border-l border-[#411900]/15 bg-[#f0ddbc] p-6">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm uppercase tracking-[0.2em]">Saved Designs</p>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={18} strokeWidth={1.4} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mb-6 flex w-full items-center justify-center gap-2 border border-dashed border-[#411900]/30 px-4 py-3 text-[10px] uppercase tracking-[0.2em] hover:bg-[#411900]/5"
        >
          <Upload size={14} strokeWidth={1.4} /> Import configuration JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={handleImport}
        />

        {savedDesigns.length === 0 && (
          <p className="text-sm text-[#411900]/50">
            No saved designs yet. Configure a sofa and click "Save Design".
          </p>
        )}

        <div className="space-y-2">
          {savedDesigns.map((d) => (
            <div key={d.id} className="flex items-center justify-between bg-[#411900]/5 px-4 py-3">
              <button
                type="button"
                onClick={() => {
                  loadDesign(d.id)
                  onClose()
                }}
                className="text-left"
              >
                <p className="text-sm">{d.name}</p>
                <p className="text-[10px] text-[#411900]/45">
                  {new Date(d.createdAt).toLocaleDateString()}
                </p>
              </button>
              <button
                type="button"
                onClick={() => deleteDesign(d.id)}
                aria-label={`Delete ${d.name}`}
                className="text-[#411900]/40 hover:text-red-700"
              >
                <Trash2 size={15} strokeWidth={1.4} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
