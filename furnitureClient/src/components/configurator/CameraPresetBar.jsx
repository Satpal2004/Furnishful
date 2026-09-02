import { Move3d } from 'lucide-react'

const BUTTONS = [
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'top', label: 'Top' },
  { id: 'iso', label: 'Iso' },
]

export default function CameraPresetBar({ onSelect }) {
  return (
    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 border border-[#411900]/15 bg-[#f0ddbc]/90 px-2 py-2 backdrop-blur">
      {BUTTONS.map((b) => (
        <button
          key={b.id}
          type="button"
          onClick={() => onSelect(b.id)}
          className="px-3 py-2 text-[10px] uppercase tracking-[0.15em] text-[#411900]/70 transition-colors hover:bg-[#411900] hover:text-[#f0ddbc]"
        >
          {b.label}
        </button>
      ))}
      <div className="ml-1 hidden items-center gap-1 border-l border-[#411900]/15 pl-2 text-[9px] uppercase tracking-[0.15em] text-[#411900]/40 sm:flex">
        <Move3d size={13} strokeWidth={1.4} />
        drag = rotate · scroll = zoom
      </div>
    </div>
  )
}
