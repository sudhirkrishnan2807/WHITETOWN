import './Location.css'

const nearby = [
  { name: 'Bay of Bengal Promenade', dist: '1 min walk' },
  { name: 'Pondicherry Museum', dist: '5 min walk' },
  { name: 'Café des Arts', dist: '3 min walk' },
  { name: 'Sri Aurobindo Ashram', dist: '8 min walk' },
  { name: 'Auroville', dist: '12 km · 20 min drive' },
  { name: 'Pondicherry Airport', dist: '8 km · 15 min drive' },
]

export default function Location() {
  return (
    <section id="contact" className="location">
      <div className="location__inner">
        <div className="location__map">
          <iframe
            title="White Town Homestay location"
            src="https://maps.google.com/maps?q=No.44+Needarajapaiyar+Street,+Puducherry+605001&output=embed&z=17"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <div className="location__info container">
          <span className="section-label">Find Us</span>
          <h2 className="section-title">
            In the Heart of<br /><em>White Town</em>
          </h2>
          <div className="divider" />
          <address className="location__address">
           No.44, Needarajapaiyar Street, Puducherry, Central Pondicherry<br/>
830 m drive to French Colony, Pondicherry<br/>
Landmark: Opposite to Hotel De L'Orient, Near Old Bus Stand<br/>
PIN Code: 605001
          </address>

          <div className="location__nearby">
            <h4>Nearby Attractions</h4>
            <ul>
              {nearby.map(item => (
                <li key={item.name}>
                  <span className="nearby-name">{item.name}</span>
                  <span className="nearby-dist">{item.dist}</span>
                </li>
              ))}
            </ul>
          </div>

          <a
            href="https://maps.google.com/?q=No.44+Needarajapaiyar+Street,+Puducherry+605001"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline"
          >
            Get Directions →
          </a>
        </div>
      </div>
    </section>
  )
}
