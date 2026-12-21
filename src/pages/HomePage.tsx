import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const products = [
  { name: 'Tailored Wool Coat', price: '$189.00', discount: '-20%', rating: '4.9', image: 'photo-1544923246-77307dd654cb' },
  { name: 'Silk Button Shirt', price: '$89.00', discount: '-15%', rating: '4.8', image: 'photo-1598033129183-c4f50c736f10' },
  { name: 'Structured Leather Tote', price: '$129.00', discount: '-25%', rating: '4.9', image: 'photo-1584917865442-de89df76afd3' },
  { name: 'Pleated Wool Trousers', price: '$110.00', discount: '-10%', rating: '4.7', image: 'photo-1594633312681-425c7b97ccd1' },
]

const buttonBase = 'inline-flex items-center justify-center border border-[#111] bg-[#111] px-5.5 text-[11px] font-medium text-white transition-colors hover:bg-white hover:text-[#111]'
const eyebrow = 'text-[9px] tracking-[1.7px] text-[#77736d]'

function HomePage() {
  return (
    <main className="mx-auto w-[min(100%-72px,1320px)] max-[720px]:w-[min(100%-36px,560px)]">
      <Navbar />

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
        <div className="grid grid-cols-4 gap-6 max-[720px]:grid-cols-2 max-[720px]:gap-x-3.5 max-[720px]:gap-y-7 max-[380px]:grid-cols-1">
          {products.map((product) => (
            <article className="group relative" key={product.name}>
              <div className="relative aspect-83/100 overflow-hidden bg-[#f0efec] max-[380px]:aspect-95/100">
                <img
                  className="block h-full w-full object-cover grayscale transition-transform duration-450 group-hover:scale-[1.035]"
                  src={`https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=760&q=85`}
                  alt={product.name}
                />
                <span className="absolute top-2.75 left-2.75 bg-[#d62828] px-1.75 py-1.25 text-[10px] text-white">{product.discount}</span>
                <button className="absolute right-3 bottom-3 z-10 h-8.5 w-8.5 cursor-pointer border-0 bg-white text-[22px] font-light" type="button" aria-label={`Add ${product.name} to bag`}>+</button>
              </div>
              <div className="pointer-events-none flex items-start justify-between gap-2 pt-3 pb-2.5 max-[720px]:flex-col max-[720px]:gap-1.25">
                <div>
                  <h3 className="mb-1.25 text-xs font-medium group-hover:underline group-hover:underline-offset-4">{product.name}</h3>
                  <p className="m-0 text-[10px] text-[#696761]"><span className="text-[#111]" aria-hidden="true">★</span> {product.rating}</p>
                </div>
                <span className="text-[11px] whitespace-nowrap">{product.price}</span>
              </div>
              <Link
                aria-label={`View ${product.name}`}
                className="absolute inset-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#111]"
                to="/product"
              />
              <Link className={`${buttonBase} relative z-10 min-h-9.25 w-full`} to="/product">Order</Link>
            </article>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  )
}

export default HomePage
