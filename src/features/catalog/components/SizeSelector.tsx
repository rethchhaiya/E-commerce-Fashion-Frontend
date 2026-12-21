export interface SizeOption {
  id: number
  label: string
  disabled?: boolean
}

interface SizeSelectorProps {
  options: SizeOption[]
  selectedId: number | null
  onSelect: (id: number) => void
}

export default function SizeSelector({ options, selectedId, onSelect }: SizeSelectorProps) {
  return (
    <fieldset className="border-0 p-0">
      <legend className="mb-3.5 p-0 text-[12px] font-medium tracking-[0.03em] text-[#2b2a28]">
        Size
      </legend>
      {options.length === 0 ? (
        <p className="text-[12px] text-[#77736d]">No options available yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {options.map((option) => {
            const isSelected = option.id === selectedId
            return (
              <button
                aria-pressed={isSelected}
                className={`inline-flex h-12 min-w-12 cursor-pointer items-center justify-center border px-3.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111] ${
                  isSelected
                    ? 'border-[#111] bg-[#111] text-white'
                    : 'border-[#d5d3ce] bg-white text-[#222] hover:border-[#111]'
                } disabled:cursor-not-allowed disabled:border-[#e7e5e1] disabled:bg-[#f7f6f4] disabled:text-[#b1aea9] disabled:line-through disabled:hover:border-[#e7e5e1]`}
                disabled={option.disabled}
                key={option.id}
                type="button"
                onClick={() => onSelect(option.id)}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      )}
    </fieldset>
  )
}
