export default function CategorySection({ title, options, selectedId, onSelect }) {
  return (
    <div>
      <p className="mb-3 text-[9px] uppercase tracking-[0.25em] text-[#411900]/40">{title}</p>
      <div className="space-y-1">
        {options.map((opt) => {
          const active = opt.id === selectedId
          const extra = opt.price ?? opt.priceModifier ?? 0
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(opt.id)}
              aria-pressed={active}
              className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors ${
                active
                  ? 'bg-[#411900] text-[#f0ddbc]'
                  : 'bg-[#411900]/5 text-[#411900]/75 hover:bg-[#411900]/10'
              }`}
            >
              <span>{opt.name}</span>
              {extra > 0 && (
                <span className="text-xs opacity-70">+₹{extra.toLocaleString('en-IN')}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
