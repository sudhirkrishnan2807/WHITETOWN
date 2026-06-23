import './Hero.css'

export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero__bg">
        <img
          src="/hero.jpg"
          alt="White Town Villa Homestay – Pondicherry"
          className="hero__img"
        />
        <div className="hero__overlay" />
      </div>

      <div className="hero__content">
        <span className="section-label">Family Homestay · White Town, Pondicherry</span>
        <h1 className="hero__title">
          Stay with us,<br />
          Live like a <em>local</em>
        </h1>
        <p className="hero__sub">
          A 100-year-old French colonial home in the heart of Pondicherry's<br />
          White Town — run by our family, opened to yours.
        </p>
        <div className="hero__actions">
          <a href="#booking" className="btn-primary">Check Availability</a>
          <a href="#about" className="btn-outline-white">Meet the Family</a>
        </div>
      </div>

      <div className="hero__scroll">
        <span>Scroll</span>
        <div className="hero__scroll-line" />
      </div>

      <div className="hero__badges">
        <div className="hero__badge">
          <span className="badge-icon">🏡</span>
          <span className="badge-text">Private Home</span>
        </div>
        <div className="hero__badge">
          <span className="badge-icon">🍳</span>
          <span className="badge-text">Home-cooked Meals</span>
        </div>
        <div className="hero__badge">
          <span className="badge-icon">🚶</span>
          <span className="badge-text">1 min to Beach</span>
        </div>
        <div className="hero__badge">
          <span className="badge-icon">⭐</span>
          <span className="badge-text">4.9 on Google</span>
        </div>
      </div>
    </section>
  )
}
