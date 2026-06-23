import './Amenities.css'

const popularAmenities = [
  { icon: '📶', label: 'Wi-Fi' },
  { icon: '🅿️', label: 'Parking' },
  { icon: '❄️', label: 'Air Conditioning', note: 'Room controlled' },
]

const categories = [
  {
    title: 'Room Amenities',
    items: [
      { icon: '🧹', label: 'Housekeeping' },
      { icon: '🚿', label: 'Bathroom' },
      { icon: '💧', label: 'Mineral Water' },
      { icon: '🔌', label: 'Charging Points' },
      { icon: '🛏️', label: 'Hypoallergenic Bedding' },
      { icon: '🗄️', label: 'Closet' },
      { icon: '🪑', label: 'Chair' },
      { icon: '🟫', label: 'Centre Table' },
      { icon: '🪟', label: 'Blackout Curtains' },
      { icon: '🫖', label: 'Kettle' },
      { icon: '🧣', label: 'Woollen Blanket' },
      { icon: '📺', label: 'TV', note: 'Cable · Flat Screen · LCD' },
      { icon: '🚰', label: 'Hot & Cold Water' },
      { icon: '🧴', label: 'Toiletries', note: 'Shampoo · Soap' },
      { icon: '📰', label: 'Newspaper' },
      { icon: '🌀', label: 'Ceiling Fan' },
      { icon: '🔋', label: 'Power Backup' },
    ],
  },
  {
    title: 'Bathroom',
    items: [
      { icon: '🪞', label: 'Shaving Mirror' },
      { icon: '🚽', label: 'Western Toilet Seat' },
    ],
  },
  {
    title: 'Safety & Security',
    items: [
      { icon: '📷', label: 'CCTV Cameras' },
    ],
  },
  {
    title: 'Common Area',
    items: [
      { icon: '🏠', label: 'Reception' },
      { icon: '🛎️', label: 'Room Service' },
    ],
  },
]

export default function Amenities() {
  return (
    <section id="amenities" className="amenities">
      <div className="container">

        <div className="amenities__header">
          <span className="section-label">What's Included</span>
          <h2 className="section-title">
            Villa <em>Amenities</em>
          </h2>
          <div className="divider" />
          <p className="amenities__sub">
            Everything you need for a comfortable stay — all included in your room.
          </p>
        </div>

        {/* Popular highlights */}
        <div className="amenities__popular">
          {popularAmenities.map(item => (
            <div key={item.label} className="popular-card">
              <span className="popular-card__icon">{item.icon}</span>
              <span className="popular-card__label">{item.label}</span>
              {item.note && <span className="popular-card__note">{item.note}</span>}
            </div>
          ))}
        </div>

        {/* Full amenity categories */}
        <div className="amenities__categories">
          {categories.map(cat => (
            <div key={cat.title} className="amenity-cat">
              <h3 className="amenity-cat__title">{cat.title}</h3>
              <ul className="amenity-cat__list">
                {cat.items.map(item => (
                  <li key={item.label} className="amenity-item">
                    <span className="amenity-item__icon">{item.icon}</span>
                    <span className="amenity-item__label">{item.label}</span>
                    {item.note && <span className="amenity-item__note">{item.note}</span>}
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
