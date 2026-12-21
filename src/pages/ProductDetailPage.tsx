import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Footer from '../features/catalog/components/Footer'
import Header from '../features/catalog/components/Header'
import ProductImage from '../features/catalog/components/ProductImage'
import ProductInfo from '../features/catalog/components/ProductInfo'
import {
  fetchProduct,
  fetchProductReviews,
  fetchProductVariants,
} from '../features/catalog/api/products'
import {
  CATALOG_STALE_TIME_MS,
  PRODUCT_IMAGE_PLACEHOLDER,
} from '../features/catalog/constants'
import { getApiErrorMessage } from '../lib/api-error'

const sectionClass =
  'grid grid-cols-[42%_1fr] items-start gap-x-[6.5%] pb-22 max-[820px]:grid-cols-1 max-[820px]:gap-y-9 max-[720px]:pb-16'

function ProductDetailSkeleton() {
  return (
    <section aria-label="Loading product" className={sectionClass}>
      <div className="aspect-3/4 w-full animate-pulse bg-[#f1f0ec]" />
      <div className="animate-pulse pt-2">
        <div className="h-11 w-4/5 bg-[#f0efec]" />
        <div className="mt-5 h-3.5 w-36 bg-[#f4f3f0]" />
        <div className="mt-7 h-6 w-24 bg-[#f0efec]" />
        <div className="mt-6 h-3.5 w-full max-w-110 bg-[#f4f3f0]" />
        <div className="mt-2 h-3.5 w-2/3 max-w-80 bg-[#f4f3f0]" />
        <div className="mt-10 h-3.5 w-10 bg-[#f0efec]" />
        <div className="mt-4 flex gap-2.5">
          {[0, 1, 2, 3].map((item) => (
            <div className="h-12 w-12 bg-[#f4f3f0]" key={item} />
          ))}
        </div>
        <div className="mt-9 flex gap-3">
          <div className="h-13 w-32.5 bg-[#f4f3f0]" />
          <div className="h-13 flex-1 bg-[#e8e6e2]" />
        </div>
      </div>
    </section>
  )
}

export default function ProductDetailPage() {
  const { productId } = useParams()
  const id = Number(productId)
  const validId = Number.isInteger(id) && id > 0

  const detailQuery = useQuery({
    queryKey: ['product-detail', id],
    enabled: validId,
    retry: false,
    staleTime: CATALOG_STALE_TIME_MS,
    queryFn: async () => {
      const product = await fetchProduct(id)

      if (!product.isActive) {
        return { product, variants: [], reviews: [], isUnavailable: true }
      }

      const [allVariants, reviews] = await Promise.all([
        fetchProductVariants(),
        fetchProductReviews(id),
      ])

      return {
        product,
        variants: allVariants.filter((variant) => variant.productId === id && variant.isActive),
        reviews,
        isUnavailable: false,
      }
    },
  })

  const isPending = validId && detailQuery.isPending
  const isError = !validId || detailQuery.isError
  const errorMessage = validId
    ? getApiErrorMessage(detailQuery.error, 'Unable to load this product. Please try again.')
    : 'Product not found.'

  return (
    <div className="flex min-h-screen justify-center bg-white text-[#141414]">
      <div className="flex min-h-screen w-[min(100%-72px,1320px)] flex-col max-[720px]:w-[min(100%-36px,560px)]">
        <Header />

        <main className="flex-1">
          <div className="pt-7 pb-7 max-[720px]:pt-5 max-[720px]:pb-6">
            <a
              className="inline-flex items-center gap-2 rounded-none text-[12px] text-[#54524e] transition-colors hover:text-[#111] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]"
              href="/#products"
            >
              <ArrowLeft aria-hidden="true" size={14} strokeWidth={1.6} />
              Back to Products
            </a>
          </div>

          {isPending && <ProductDetailSkeleton />}

          {isError && (
            <div className="border border-[#e3e2de] px-6 py-14 text-center">
              <p className="text-[13px] text-[#67645f]">{errorMessage}</p>
              {validId && (
                <button
                  className="mt-5 inline-flex min-h-10 cursor-pointer items-center border border-[#111] bg-[#111] px-6 text-[12px] text-white transition-colors hover:bg-white hover:text-[#111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]"
                  type="button"
                  onClick={() => detailQuery.refetch()}
                >
                  Try again
                </button>
              )}
            </div>
          )}

          {detailQuery.data?.isUnavailable && (
            <div className="border border-[#e3e2de] px-6 py-14 text-center">
              <p className="text-[13px] text-[#67645f]">This product is no longer available.</p>
            </div>
          )}

          {detailQuery.data && !detailQuery.data.isUnavailable && !isError && (
            <section className={sectionClass}>
              <ProductImage
                alt={detailQuery.data.product.name}
                discountLabel={null}
                src={detailQuery.data.product.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER}
              />
              <ProductInfo
                product={detailQuery.data.product}
                reviews={detailQuery.data.reviews}
                variants={detailQuery.data.variants}
              />
            </section>
          )}
        </main>

        <Footer />
      </div>
    </div>
  )
}
