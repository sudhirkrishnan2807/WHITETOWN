import { useEffect, useState } from 'react'
import './Rooms.css'
import { fetchRooms } from '../lib/api'
import { formatINR } from '../lib/format'

export default function Rooms({ onBook }) {
  const [rooms, setRooms] = useState([])

  useEffect(() => {
    fetchRooms()
      .then(data => setRooms(data.map(r => ({
        id: r.id,
        value: r.slug,
        name: r.name,
        price: formatINR(r.pricePerNight),
        guests: `${r.maxGuests} Guests`,
        bed: r.beds,
        img: r.images?.[0],
        features: r.features,
        desc: r.description,
      }))))
      .catch(() => {})
  }, [])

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
