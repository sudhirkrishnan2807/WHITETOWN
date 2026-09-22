import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="container footer__grid">

          <div className="footer__brand">
            <div className="footer__logo">
              <span className="footer-logo-top">White Town</span>
              <span className="footer-logo-sub">Homestay · Pondicherry</span>
            </div>
            <p className="footer__tagline">
              A 100-year-old family home in the French Quarter of Pondicherry.
              Three generations, three guest rooms, and one very good breakfast.
            </p>
            <div className="footer__social">
              <a href="#" aria-label="Instagram" className="social-link">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2" y="2" width="20" height="20" rx="5"/>
                  <circle cx="12" cy="12" r="4"/>
                  <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
                </svg>
                Instagram
              </a>
              <a href="#" aria-label="Facebook" className="social-link">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
                Facebook
              </a>
            </div>
          </div>

          <div className="footer__col">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#home">Home</a></li>
              <li><a href="#about">Our Story</a></li>
              <li><a href="#rooms">Rooms</a></li>
              <li><a href="#amenities">What's Included</a></li>
              <li><a href="#gallery">Gallery</a></li>
              <li><a href="#booking">Book a Stay</a></li>
              <li><a href="#contact">Find Us</a></li>
              <li><Link to="/admin/login">Admin</Link></li>
            </ul>
          </div>

          <div className="footer__col">
            <h4>Get in Touch</h4>
            <ul>
              <li>
                <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer">
                  📱 +91 98765 43210 (WhatsApp)
                </a>
              </li>
              <li>
                <a href="mailto:priya@whitetownhomestay.com">
                  ✉️ priya@whitetownhomestay.com
                </a>
              </li>
              <li>🏠 No.44, Needarajapaiyar Street,</li>
              <li>Puducherry, Central Pondicherry</li>
              <li>830 m drive to French Colony, Pondicherry</li>
            </ul>

            <div className="footer__hours">
              <h4 style={{ marginTop: '24px' }}>Hours</h4>
              <ul>
               
                <li>Check-in: After 12:00 PM</li>
                <li>Check-out: Before 12:00 PM</li>
                {/* <li>Gate closes: 12:30 AM</li> */}
              </ul>
            </div>
          </div>

        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>© {new Date().getFullYear()} White Town Homestay, Pondicherry. All rights reserved.</p>
          <p>Made with love by the Rajan family 🏡</p>
        </div>
      </div>
    </footer>
  )
}
