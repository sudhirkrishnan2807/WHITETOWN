import { useState } from 'react'
import './Testimonials.css'

const reviews = [
  {
    id: 1,
    name: 'Sophie Laurent',
    origin: 'Paris, France',
    stayed: 'Stayed 5 nights · Garden Room',
    stars: 5,
    text: "This is how travel should feel. Priya's breakfast alone is worth the trip to Pondicherry. We sat at the courtyard table every morning talking with the family and other guests. Rajan took us on a cycle tour through alleys we'd never have found alone. Stayed 3 nights and extended to 5. Can't imagine staying anywhere else in Pondi.",
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&q=80&auto=format&fit=crop&crop=face',
    platform: 'Google',
  },
  {
    id: 2,
    name: 'Arjun & Sneha Mehta',
    origin: 'Bengaluru, India',
    stayed: 'Stayed 3 nights · Balcony Room',
    stars: 5,
    text: "We've done a lot of homestays and this is genuinely one of the best. The balcony room is small but perfectly comfortable — the balcony itself is the best feature. Woke up to chai and street sounds every morning. The family are incredibly warm without being intrusive. The house has so much character.",
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&q=80&auto=format&fit=crop&crop=face',
    platform: 'Airbnb',
  },
  {
    id: 3,
    name: 'Emma Bailey',
    origin: 'London, UK',
    stayed: 'Stayed 4 nights · Family Room',
    stars: 5,
    text: "Travelling with my mum and we booked the family room — perfect size for two. Priya is an absolute gem, she gave us her own family recipes and helped my mum call the doctor when she wasn't feeling well. The location is unbeatable — ten steps from the main promenade. Felt completely safe and completely at home.",
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&q=80&auto=format&fit=crop&crop=face',
    platform: 'Google',
  },
]

export default function Testimonials() {
  const [current, setCurrent] = useState(0)
  const r = reviews[current]

  return (
    <section className="testimonials">
      <div className="container">
        <div className="testimonials__inner">
          <div className="testimonials__header">
            <span className="section-label">Guest Reviews</span>
            <h2 className="section-title">
              What our guests <em>say</em>
            </h2>
            <div className="divider" />
            <div className="testimonials__score">
              <span className="score-num">4.9</span>
              <div className="score-details">
                <div className="stars">★★★★★</div>
                <span>Based on 148 reviews on<br />Google & Airbnb</span>
              </div>
            </div>
          </div>

          <div className="testimonials__content">
            <div className="testimonials__card">
              <div className="card-top">
                <img src={r.avatar} alt={r.name} className="author__avatar" />
                <div>
                  <div className="author__name">{r.name}</div>
                  <div className="author__origin">{r.origin}</div>
                  <div className="author__stayed">{r.stayed}</div>
                </div>
                <div className="card-platform">{r.platform}</div>
              </div>
              <div className="card-stars">{'★'.repeat(r.stars)}</div>
              <blockquote className="testimonials__quote">"{r.text}"</blockquote>
            </div>

            <div className="testimonials__nav">
              {reviews.map((rev, i) => (
                <button
                  key={rev.id}
                  className={`t-nav-btn ${i === current ? 't-nav-btn--active' : ''}`}
                  onClick={() => setCurrent(i)}
                >
                  <img src={rev.avatar} alt={rev.name} />
                  <div>
                    <strong>{rev.name}</strong>
                    <span>{rev.stayed}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
