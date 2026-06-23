import './HouseRules.css'

const mustRead = [
  'Primary guest must be at least 18 years of age',
  'Groups with only male guests are allowed',
  'Pets are not allowed',
  'Smoking within the premises is not allowed',
  'Alcohol consumption is not allowed within the property',
  'Does not allow private parties or events',
  'Guests must not invite outside visitors into the room during their stay',
]

const categories = [
  {
    icon: '👤',
    title: 'Guest Profile',
    items: [
      'Unmarried couples are allowed',
      'Groups with only male guests are allowed',
    ],
  },
  {
    icon: '🪪',
    title: 'ID Proof Accepted',
    items: [
      'Passport',
      'Aadhaar Card',
      'Govt. Issued ID',
      'Driving Licence',
      'Local IDs are not accepted',
    ],
  },
  {
    icon: '🚭',
    title: 'Smoking & Alcohol',
    items: [
      'Smoking within the premises is strictly not allowed',
      'Alcohol consumption is not allowed on property',
    ],
  },
  {
    icon: '♿',
    title: 'Accessibility',
    items: [
      'This property is not wheelchair accessible — please make arrangements accordingly',
    ],
  },
  {
    icon: '🐾',
    title: 'Pets',
    items: [
      'Pets are not allowed',
      'There are no pets living on the property',
    ],
  },
  {
    icon: '🔑',
    title: 'Check-in',
    items: [
      'Self check-in via Smart Door is not available',
      'Please coordinate arrival time with the property manager',
    ],
  },
]

export default function HouseRules() {
  return (
    <section id="rules" className="house-rules">
      <div className="container">

        <div className="house-rules__header">
          <span className="section-label">Before You Book</span>
          <h2 className="section-title">
            House <em>Rules</em>
          </h2>
          <div className="divider" />
          <p className="house-rules__sub">
            Please read these rules carefully before making a reservation. By booking, you agree to follow them.
          </p>
        </div>

        {/* Must-read banner */}
        <div className="must-read">
          <div className="must-read__heading">
            <span className="must-read__icon">⚠️</span>
            <h3>Must Read</h3>
          </div>
          <ul className="must-read__list">
            {mustRead.map(rule => (
              <li key={rule}>
                <span className="rule-check">✕</span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Detailed categories */}
        <div className="house-rules__grid">
          {categories.map(cat => (
            <div key={cat.title} className="rule-cat">
              <div className="rule-cat__heading">
                <span>{cat.icon}</span>
                <h4>{cat.title}</h4>
              </div>
              <ul className="rule-cat__list">
                {cat.items.map(item => (
                  <li key={item}>
                    <span className="rule-dot" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
