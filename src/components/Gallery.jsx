import { useState } from 'react'
import './Gallery.css'

const photos = [
  {
    id: 1,
    src: 'hero.jpg',
    alt: 'Our home entrance',
    caption: 'The front of the house',
    span: 'tall',
  },
  {
    id: 2,
    src: 'front.JPG',
    alt: 'Priya\'s morning breakfast',
    caption: 'Breakfast every morning',
    span: 'normal',
  },
  {
    id: 3,
    src: 'lobby.JPG',
    alt: 'Courtyard garden',
    caption: 'Our courtyard',
    span: 'normal',
  },
  // {
  //   id: 4,
  //   src: 'ouside.JPG',
  //   alt: 'The Garden Room',
  //   caption: 'Garden Room',
  //   span: 'wide',
  // },
  {
    id: 5,
    src: 'room2.JPG',
    // alt: 'White Town lane near us',
    // caption: 'Rue Dumas at dawn',
    span: 'normal',
  },
  {
    id: 6,
    src: 'KK9A9779.JPG',
    alt: 'Rajan on cycle tour',
    // caption: 'Cycle tour with Rajan',
    span: 'normal',
  },
  {
    id: 7,
    src: 'roomside.JPG',
    alt: 'Pondicherry promenade',
    // caption: '1 min walk — the promenade',
    span: 'wide',
  },
]

export default function Gallery() {
  const [active, setActive] = useState(null)

  return (
    <section id="gallery" className="gallery">
      <div className="gallery__header container">
        <span className="section-label">Photos</span>
        <h2 className="section-title">
          See the <em>home</em>
        </h2>
        <div className="divider" />
        <p className="gallery__sub">Real photos — no staging, no professional lighting. Just the house as it is.</p>
      </div>

      <div className="gallery__grid container">
        {photos.map(photo => (
          <div
            key={photo.id}
            className={`gallery__item gallery__item--${photo.span}`}
            onClick={() => setActive(photo)}
          >
            <img src={photo.src} alt={photo.alt} loading="lazy" />
            <div className="gallery__caption">{photo.caption}</div>
          </div>
        ))}
      </div>

      {active && (
        <div className="gallery__lightbox" onClick={() => setActive(null)}>
          <button className="gallery__close" onClick={() => setActive(null)}>✕</button>
          <div className="lightbox__content" onClick={e => e.stopPropagation()}>
            <img src={active.src} alt={active.alt} />
            <p className="lightbox__caption">{active.caption}</p>
          </div>
        </div>
      )}
    </section>
  )
}
