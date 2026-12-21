import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { fetchActiveProducts, fetchProductVariants } from '../features/catalog/api/products'
import { CATALOG_STALE_TIME_MS, PRODUCT_IMAGE_PLACEHOLDER } from '../features/catalog/constants'
import type { ProductVariant } from '../features/catalog/types/catalog'
import { getApiErrorMessage } from '../lib/api-error'
import { formatPrice } from '../lib/format-price'

const buttonBase = 'inline-flex items-center justify-center border border-[#111] bg-[#111] px-5.5 text-[11px] font-medium text-white transition-colors hover:bg-white hover:text-[#111]'
const eyebrow = 'text-[9px] tracking-[1.7px] text-[#77736d]'
const gridClass = 'grid grid-cols-4 gap-6 max-[720px]:grid-cols-2 max-[720px]:gap-x-3.5 max-[720px]:gap-y-7 max-[380px]:grid-cols-1'

function getPriceLabel(variants: ProductVariant[]) {
  if (variants.length === 0) return null
  const prices = variants.map((variant) => variant.price)
  const lowest = Math.min(...prices)
  return prices.length > 1 ? `From ${formatPrice(lowest)}` : formatPrice(lowest)
}

function HomePage() {
  const {
    data: products = [],
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['products', 'active'],
    staleTime: CATALOG_STALE_TIME_MS,
    queryFn: async () => {
      const [productList, variants] = await Promise.all([
        fetchActiveProducts(),
        fetchProductVariants(),
      ])

      return productList.map((product) => ({
        product,
        variants: variants.filter(
          (variant) => variant.productId === product.id && variant.isActive,
        ),
      }))
    },
  })

  return (
    <>
      <Navbar />
      <main className="mx-auto w-[min(100%-72px,1320px)] max-[720px]:w-[min(100%-36px,560px)]">

      <section
        className="grid grid-cols-[.85fr_1.15fr] items-center gap-[7%] pt-15.5 pb-23 max-[720px]:grid-cols-1 max-[720px]:gap-7 max-[720px]:pt-12.5 max-[720px]:pb-16"
        id="home"
      >
        <div className="pl-0.5">
          <p className={`${eyebrow} mb-4.25`}>THE NEW COLLECTION</p>
          <h1 className="mb-5.5 font-serif text-[clamp(42px,5vw,68px)] leading-[1.04] font-normal tracking-[-1.8px] max-[720px]:text-[49px]">
            Monochrome<br />Essentials
          </h1>
          <p className="mb-7 text-[13px] text-[#67645f]">Clean silhouettes crafted in white and black.</p>
          <a className={`${buttonBase} min-h-11 gap-6.25`} href="#products">Shop Collection <span aria-hidden="true">↗</span></a>
        </div>
        <div
          className="h-[clamp(290px,34vw,450px)] bg-[#e9e8e4] bg-[url('https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1500&q=90')] bg-cover bg-position-[center_42%] grayscale max-[720px]:h-75"
          role="img"
          aria-label="Model wearing a monochrome tailored outfit"
        />
      </section>

      <section className="pb-20.5" id="products">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className={`${eyebrow} mb-2`}>CURATED FOR YOU</p>
            <h2 className="font-serif text-[32px] leading-[1.2] font-normal tracking-[-0.4px] max-[720px]:text-[27px]">Featured Products</h2>
          </div>
          <a className="mb-0.75 border-b border-[#222] pb-1.25 text-[11px]" href="#products">View all <span aria-hidden="true">↗</span></a>
        </div>

        {isPending && (
          <div className={gridClass}>
            {[0, 1, 2, 3].map((item) => (
              <div className="animate-pulse" key={item}>
                <div className="aspect-83/100 bg-[#f0efec] max-[380px]:aspect-95/100" />
                <div className="mt-3 h-3 w-2/3 bg-[#eeece8]" />
                <div className="mt-2 h-2.5 w-1/3 bg-[#f0efec]" />
                <div className="mt-3 h-9.25 w-full bg-[#eeece8]" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="border border-[#e3e2de] px-6 py-10 text-center">
            <p className="text-[12px] text-[#67645f]">
              {getApiErrorMessage(error, 'Could not load products. Please try again.')}
            </p>
            <button className={`${buttonBase} mt-5 min-h-9.5 cursor-pointer px-6`} type="button" onClick={() => refetch()}>
              Try again
            </button>
          </div>
        )}

        {!isPending && !isError && products.length === 0 && (
          <p className="text-[12px] text-[#67645f]">No products available yet.</p>
        )}

        {!isPending && !isError && products.length > 0 && (
          <div className={gridClass}>
            {products.map(({ product, variants }) => {
              const price = getPriceLabel(variants)
              return (
                <article className="group relative" key={product.id}>
                  <div className="relative aspect-83/100 overflow-hidden bg-[#f0efec] max-[380px]:aspect-95/100">
                    <img
                      className="block h-full w-full object-cover transition-transform duration-450 group-hover:scale-[1.035]"
                      src={product.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER}
                      alt={product.name}
                    />
                    <button className="absolute right-3 bottom-3 z-10 h-8.5 w-8.5 cursor-pointer border-0 bg-white text-[22px] font-light" type="button" aria-label={`Add ${product.name} to bag`}>+</button>
                  </div>
                  <div className="pointer-events-none flex items-start justify-between gap-2 pt-3 pb-2.5 max-[720px]:flex-col max-[720px]:gap-1.25">
                    <h3 className="text-xs leading-[1.5] font-medium group-hover:underline group-hover:underline-offset-4">{product.name}</h3>
                    <span className="text-[11px] whitespace-nowrap">
                      {price ?? <span className="text-[#8f8c87]">No price yet</span>}
                    </span>
                  </div>
                  <Link
                    aria-label={`View ${product.name}`}
                    className="absolute inset-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#111]"
                    to={`/product/${product.id}`}
                  />
                  <Link className={`${buttonBase} relative z-10 min-h-9.25 w-full`} to={`/product/${product.id}`}>Order</Link>
                </article>
              )
            })}
          </div>
        )}
      </section>
      </main>
      <Footer />
    </>
  )
}

export default HomePage
