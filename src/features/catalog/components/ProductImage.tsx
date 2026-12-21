interface ProductImageProps {
  src: string
  alt: string
  discountLabel?: string | null
}

export default function ProductImage({ src, alt, discountLabel }: ProductImageProps) {
  return (
    <div className="relative aspect-3/4 w-full overflow-hidden bg-[#f1f0ec]">
      <img
        className="block h-full w-full object-cover"
        src={src}
        alt={alt}
        decoding="async"
      />
      {discountLabel && (
        <span className="absolute top-4 left-4 bg-[#d62828] px-2.5 py-1.5 text-[11px] leading-none tracking-[0.04em] text-white">
          {discountLabel}
        </span>
      )}
    </div>
  )
}
