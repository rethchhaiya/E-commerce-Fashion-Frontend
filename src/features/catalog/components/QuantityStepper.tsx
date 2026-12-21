import { Minus, Plus } from 'lucide-react'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
}

const stepButton =
  'grid h-full w-11 cursor-pointer place-items-center border-0 bg-transparent text-[#111] transition-colors hover:bg-[#f4f3f0] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#111] disabled:cursor-not-allowed disabled:text-[#c4c1bc] disabled:hover:bg-transparent'

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
}: QuantityStepperProps) {
  const canDecrease = value > min
  const canIncrease = value < max

  return (
    <div
      aria-label="Quantity"
      className="flex h-13 shrink-0 items-stretch border border-[#d5d3ce] bg-white"
      role="group"
    >
      <button
        aria-label="Decrease quantity"
        className={stepButton}
        disabled={!canDecrease}
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus aria-hidden="true" size={14} strokeWidth={1.7} />
      </button>
      <span
        aria-atomic="true"
        aria-live="polite"
        className="grid w-10 place-items-center text-[14px] tabular-nums text-[#111]"
      >
        {value}
      </span>
      <button
        aria-label="Increase quantity"
        className={stepButton}
        disabled={!canIncrease}
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus aria-hidden="true" size={14} strokeWidth={1.7} />
      </button>
    </div>
  )
}
