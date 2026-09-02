export default function SwatchSection({ title, options, selectedId, onSelect }) {
  return (
    <div>
      <p className="mb-3 text-[9px] uppercase tracking-[0.25em] text-[#411900]/40">{title}</p>
      <div className="flex flex-wrap gap-3">
        {options.map((opt) => {
          const active = opt.id === selectedId
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(opt.id)}
              aria-pressed={active}
              title={opt.name}
              className="group flex flex-col items-center gap-1.5"
            >
              <span
                className={`h-9 w-9 rounded-full border-2 transition-all ${
                  active
                    ? 'scale-110 border-[#411900]'
                    : 'border-transparent group-hover:border-[#411900]/30'
                }`}
                style={{ backgroundColor: opt.color }}
              />
              <span className="max-w-[4.5rem] text-center text-[9px] uppercase leading-tight tracking-wider text-[#411900]/55">
                {opt.name}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
