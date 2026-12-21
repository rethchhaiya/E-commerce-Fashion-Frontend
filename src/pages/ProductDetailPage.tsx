import { ArrowLeft } from 'lucide-react'
import Footer from '../features/catalog/components/Footer'
import Header from '../features/catalog/components/Header'
import ProductImage from '../features/catalog/components/ProductImage'
import ProductInfo from '../features/catalog/components/ProductInfo'
import { productDetail } from '../features/catalog/data/product'

export default function ProductDetailPage() {
  const product = productDetail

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

          <section className="grid grid-cols-[47%_1fr] items-start gap-x-[6.5%] pb-22 max-[820px]:grid-cols-1 max-[820px]:gap-y-9 max-[720px]:pb-16">
            <ProductImage
              alt={product.imageAlt}
              discountLabel={product.discountLabel}
              src={product.image}
            />
            <ProductInfo product={product} />
          </section>
        </main>

        <Footer />
      </div>
    </div>
  )
}
