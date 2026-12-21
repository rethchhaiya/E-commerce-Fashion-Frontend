interface SizeSelectorProps {
  sizes: string[]
  selected: string
  onSelect: (size: string) => void
}

export default function SizeSelector({ sizes, selected, onSelect }: SizeSelectorProps) {
  return (
    <fieldset className="border-0 p-0">
      <legend className="mb-3.5 p-0 text-[12px] font-medium tracking-[0.03em] text-[#2b2a28]">
        Size
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {sizes.map((size) => {
          const isSelected = size === selected
          return (
            <button
              aria-pressed={isSelected}
              className={`grid h-12 w-12 cursor-pointer place-items-center border text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111] ${
                isSelected
                  ? 'border-[#111] bg-[#111] text-white'
                  : 'border-[#d5d3ce] bg-white text-[#222] hover:border-[#111]'
              }`}
              key={size}
              type="button"
              onClick={() => onSelect(size)}
            >
              {size}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
