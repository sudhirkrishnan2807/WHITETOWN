import './Rooms.css'

const rooms = [
  {
    id: 1,
    value: 'couple',
    name: 'The Couple Room',
    price: '₹2,000',
    guests: '2 Guests',
    bed: '1 Bed',
    img: 'room1.JPG',
    features: ['1 Double Bed', 'Private Bath', 'AC + Fan', 'Free WiFi', 'Breakfast Included'],
    desc: 'A cosy, comfortable room for two — whitewashed walls, terracotta floors and natural light. Perfect for couples or solo travellers wanting a peaceful retreat in the heart of White Town.',
    note: 'Ideal for couples & solo travellers',
  },
  {
    id: 2,
    value: 'family',
    name: 'The Family Room',
    price: '₹2,500',
    guests: '5 Guests',
    bed: '2 Beds',
    img: 'room2.JPG',
    features: ['2 Beds', 'Fits up to 5 Guests', 'Private Bath', 'AC + Fan', 'Free WiFi', 'Breakfast Included'],
    desc: 'Our spacious family room with two beds — plenty of room for the whole family or a group of friends. A comfortable, welcoming space with everything you need to feel right at home.',
    note: 'Sleeps up to 5 guests',
  },
]

export default function Rooms({ onBook }) {
  return (
    <section id="rooms" className="rooms">
      <div className="container">
        <div className="rooms__header">
          <span className="section-label">Where You'll Sleep</span>
          <h2 className="section-title">
            2 rooms, one <em>warm home</em>
          </h2>
          <div className="divider" />
          <p className="rooms__subtitle">
            Whether it's just the two of you or the whole family, we have a room ready.
            Both rooms share the same courtyard, the same breakfast table, and the same warm hospitality.
          </p>
        </div>

        <div className="rooms__list">
          {rooms.map(room => (
            <div key={room.id} className="room-card">
              <div className="room-card__img-wrap">
                <img src={room.img} alt={room.name} className="room-card__img" loading="lazy" />
              </div>
              <div className="room-card__body">
                <div className="room-card__top">
                  <div>
                    <p className="room-card__bed">{room.bed} · {room.guests}</p>
                    <h3 className="room-card__name">{room.name}</h3>
                    {room.note && <p className="room-card__note">✦ {room.note}</p>}
                  </div>
                  <div className="room-card__price">
                    <span className="price-num">{room.price}</span>
                    <span className="price-night">/ night</span>
                  </div>
                </div>
                <p className="room-card__desc">{room.desc}</p>
                <ul className="room-card__features">
                  {room.features.map(f => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="room-card__btn"
                  onClick={() => onBook(room.value)}
                >
                  Book This Room
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="rooms__note">
          <span className="rooms__note-icon">ℹ️</span>
          <p>All rooms include a <strong>home-cooked South Indian breakfast</strong> each morning.
          Check-in from 2pm · Check-out by 11am · Minimum stay: 2 nights.</p>
        </div>
      </div>
    </section>
  )
}
