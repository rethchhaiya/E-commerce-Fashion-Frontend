export interface ProductDetail {
  id: string
  name: string
  price: number
  compareAtPrice: number | null
  currency: string
  discountLabel: string | null
  rating: number
  reviewCount: number
  description: string
  image: string
  imageAlt: string
  sizes: string[]
  defaultSize: string
}

export const productDetail: ProductDetail = {
  id: 'tailored-wool-coat',
  name: 'Tailored Wool Coat',
  price: 240,
  compareAtPrice: 300,
  currency: 'USD',
  discountLabel: '-20%',
  rating: 4.9,
  reviewCount: 128,
  description: 'Structured double-breasted silhouette in 100% virgin wool. Dry clean only.',
  image: '/images/products/tailored-wool-coat.svg',
  imageAlt: 'Black tailored wool coat on a hanger against an off-white studio background',
  sizes: ['S', 'M', 'L', 'XL'],
  defaultSize: 'M',
}
