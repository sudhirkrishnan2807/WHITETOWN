import './About.css'

export default function About() {
  return (
    <section id="about" className="about">
      <div className="about__inner container">

        <div className="about__text">
          <span className="section-label">Our villa </span>
          <h2 className="section-title">
            A family home<br />open to <em>the world</em>
          </h2>
          <div className="divider" />
          <p className="about__desc">
          Say hello to your host, Arun. He has been hosting since 2017. Arun is a people person and loves lending an ear to others. In his free time, he enjoys travelling, listening to music, reading, photography and cycling. To pursue his passion of starting a personal business, Arun decided to become a host and work towards providing a great stay experience. He is an entrepreneur. Now, Arun enjoys being a full-time host and loves ensuring a memorable stay experience. Interaction With Guests: Although Arun does not stay at the property, he has employed a manager to take care of guest needs.
          </p>
          <p className="about__desc">
            The villa is managed by a dedicated on-site manager who is always available to help
            with anything you need — from local recommendations to arranging transport.
            Arun stays closely connected and reachable throughout your stay.
          </p>

          <div className="about__hosts">
            <div className="host-card">
              <img
                src="/Arunimage.jpg"
                alt="Arun – your host"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80&auto=format&fit=crop&crop=face' }}
              />
              <div>
                <strong>Arun — Your Host</strong>
                <span>Hosting since 2017 · Entrepreneur · Traveller · Photographer</span>
                <span className="host-note">Managed by an on-site manager for your daily needs</span>
              </div>
            </div>
          </div>

          <a href="#booking" className="btn-primary">Book a Room</a>
        </div>

        <div className="about__images">
          <div className="about__img-main">
            <img
              src="lobby.JPG"
              alt="Our home's courtyard"
            />
            <div className="img-caption">Our courtyard — the heart of the house</div>
          </div>
          <div className="about__img-row">
            <div className="about__img-small">
              <img
                src="outside.JPG"
                alt="Home-cooked breakfast"
              />
              {/* <div className="img-caption">Morning breakfast</div> */}
            </div>
            <div className="about__img-small">
              <img
                src="front.JPG"
                alt="Pondicherry street"
              />
              <div className="img-caption">Our lane at sunrise</div>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
