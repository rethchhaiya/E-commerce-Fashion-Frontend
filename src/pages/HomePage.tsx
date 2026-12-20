import './HomePage.css'

const products = [
  { name: 'Tailored Wool Coat', price: '$189.00', discount: '-20%', rating: '4.9', image: 'photo-1544923246-77307dd654cb' },
  { name: 'Silk Button Shirt', price: '$89.00', discount: '-15%', rating: '4.8', image: 'photo-1598033129183-c4f50c736f10' },
  { name: 'Structured Leather Tote', price: '$129.00', discount: '-25%', rating: '4.9', image: 'photo-1584917865442-de89df76afd3' },
  { name: 'Pleated Wool Trousers', price: '$110.00', discount: '-10%', rating: '4.7', image: 'photo-1594633312681-425c7b97ccd1' },
]

function App() {
  return (
    <main className="storefront">
      <header className="site-header">
        <a className="wordmark" href="#home">Fashion</a>
        <nav aria-label="Main navigation">
          <a className="active" href="#home">Home</a>
          <a href="#products">Product</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="header-actions">
          <button aria-label="Search" className="icon-button"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="5.8"/><path d="m15.2 15.2 4 4"/></svg></button>
          <button aria-label="Shopping bag" className="icon-button"><svg viewBox="0 0 24 24"><path d="M5.5 8h13l1 12h-15l1-12Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg></button>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <p className="eyebrow">THE NEW COLLECTION</p>
          <h1>Monochrome<br />Essentials</h1>
          <p className="hero-description">Clean silhouettes crafted in white and black.</p>
          <a className="button button-dark" href="#products">Shop Collection <span aria-hidden="true">↗</span></a>
        </div>
        <div className="hero-image" role="img" aria-label="Model wearing a monochrome tailored outfit" />
      </section>

      <section className="featured" id="products">
        <div className="section-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Featured Products</h2></div><a href="#products" className="view-all">View all <span aria-hidden="true">↗</span></a></div>
        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.name}>
              <div className="product-image-wrap">
                <img className="product-image" src={`https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=760&q=85`} alt={product.name} />
                <span className="discount">{product.discount}</span>
                <button className="quick-add" aria-label={`Add ${product.name} to bag`}>+</button>
              </div>
              <div className="product-meta"><div><h3>{product.name}</h3><p className="rating"><span aria-hidden="true">★</span> {product.rating}</p></div><span className="price">{product.price}</span></div>
              <a className="button product-order" href="#contact">Order</a>
            </article>
          ))}
        </div>
      </section>
      <footer id="contact"><span>FASHION — CONSIDERED STYLE</span><a href="mailto:hello@fashion.example">Get in touch ↗</a></footer>
    </main>
  )
}

export default App
