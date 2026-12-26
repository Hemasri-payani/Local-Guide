import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  Search,
  MapPin,
  CalendarDays,
  ShieldCheck,
  Heart,
  Compass,
  ArrowRight,
  Sparkles
} from 'lucide-react'

import { guides } from '../data/demo'
import DestinationCard from '../components/DestinationCard'
import GuideCard from '../components/GuideCard'
import { api } from '../lib/api'

export default function Home() {
  const [where, setWhere] = useState('Hyderabad')
  const [interest, setInterest] = useState('Heritage & culture')

  const [destinations, setDestinations] = useState([])
  const [loadingDestinations, setLoadingDestinations] = useState(true)

  useEffect(() => {
    async function loadDestinations() {
      try {
        const response = await api.get('/destinations')
        setDestinations(response.data.destinations || [])
      } catch (error) {
        console.error('Unable to load homepage destinations:', error)
      } finally {
        setLoadingDestinations(false)
      }
    }

    loadDestinations()
  }, [])

  return (
    <>
    <Helmet>
  <title>LocalGuide – Discover Destinations & Book Local Guides</title>

  <meta
    name="description"
    content="Discover amazing destinations, explore tourist attractions and book trusted local tour guides with LocalGuide. Experience travel like a local."
  />

  <meta
    name="keywords"
    content="LocalGuide, local tour guides, tourism platform, travel guide booking, tourist destinations in India"
  />

  <link
    rel="canonical"
    href="https://local-guide-drab.vercel.app/"
  />
</Helmet>
      <section className="hero">
        <div className="hero-overlay"></div>

        <div className="container hero-inner">
          <div className="eyebrow light">
            <Sparkles size={15} /> TRAVEL DEEPER. EXPERIENCE MORE.
          </div>

          <h1>
            See the world through<br />
            <em>local eyes.</em>
          </h1>

          <p className="hero-copy">
            Meet passionate local guides, discover places beyond the usual
            route, and make every journey personal.
          </p>

          <div className="search-panel">
            <label>
              <MapPin size={18} />
              <span>
                <small>YOUR DESTINATION</small>
                <input
                  value={where}
                  onChange={e => setWhere(e.target.value)}
                  placeholder="Where are you going?"
                />
              </span>
            </label>

            <label>
              <Compass size={18} />
              <span>
                <small>YOUR INTEREST</small>
                <select
                  value={interest}
                  onChange={e => setInterest(e.target.value)}
                >
                  <option>Heritage & culture</option>
                  <option>Food experiences</option>
                  <option>Nature & outdoors</option>
                  <option>Hidden gems</option>
                </select>
              </span>
            </label>

            <label>
              <CalendarDays size={18} />
              <span>
                <small>WHEN</small>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                />
              </span>
            </label>

            <Link
              className="btn btn-green search-btn"
              to={`/guides?city=${encodeURIComponent(where)}`}
            >
              <Search size={17} /> Find a guide
            </Link>
          </div>

          <div className="hero-note">
            <ShieldCheck size={16} />
            Thoughtful experiences with local people you can trust
          </div>
        </div>
      </section>

      <section className="container trust-row">
        <div>
          <strong>Local knowledge</strong>
          <span>Go beyond guidebooks</span>
        </div>
        <div>
          <strong>People-first travel</strong>
          <span>Meet your local expert</span>
        </div>
        <div>
          <strong>Made for you</strong>
          <span>Trips shaped around you</span>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div>
            <div className="eyebrow">FIND YOUR NEXT STORY</div>
            <h2>
              Places worth <em>exploring.</em>
            </h2>
            <p>
              From iconic landmarks to neighbourhood favourites.
            </p>
          </div>

          <Link className="text-link" to="/explore">
            Explore all places <ArrowRight size={17} />
          </Link>
        </div>

        {loadingDestinations ? (
          <p className="empty">Loading destinations...</p>
        ) : destinations.length > 0 ? (
          <div className="destination-grid">
            {destinations.slice(0, 3).map(place => (
              <DestinationCard
                key={place.id}
                place={place}
              />
            ))}
          </div>
        ) : (
          <p className="empty">No destinations available.</p>
        )}
      </section>

      <section className="section soft-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">YOUR CITY, THEIR EXPERTISE</div>
              <h2>
                Meet the people who <em>know it best.</em>
              </h2>
              <p>
                Friendly local experts make the difference between seeing
                a place and understanding it.
              </p>
            </div>

            <Link className="text-link" to="/guides">
              Meet all guides <ArrowRight size={17} />
            </Link>
          </div>

          <div className="guide-grid">
            {guides.slice(0, 2).map(guide => (
              <GuideCard
                key={guide.id}
                guide={guide}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section container how-section" id="how-it-works">
        <div className="how-copy">
          <div className="eyebrow">SIMPLE FROM START TO FINISH</div>

          <h2>
            Your next adventure,<br />
            <em>made personal.</em>
          </h2>

          <p>
            Booking a local experience should feel effortless. Find a place,
            choose your guide, and let the good stories begin.
          </p>

          <Link to="/explore" className="btn btn-dark">
            Start exploring <ArrowRight size={17} />
          </Link>
        </div>

        <div className="steps">
          <div className="step">
            <b>01</b>
            <div>
              <h3>Choose where to go</h3>
              <p>
                Search destinations and discover experiences that match
                your interests.
              </p>
            </div>
          </div>

          <div className="step">
            <b>02</b>
            <div>
              <h3>Find your local guide</h3>
              <p>
                Compare local experts by language, experience, rating and price.
              </p>
            </div>
          </div>

          <div className="step">
            <b>03</b>
            <div>
              <h3>Book your experience</h3>
              <p>
                Send a request, confirm the details and enjoy your time exploring.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta container">
        <div>
          <div className="eyebrow light">KNOW YOUR CITY BY HEART?</div>

          <h2>
            Turn your local knowledge<br />
            into someone’s best memory.
          </h2>

          <p>
            Welcome travellers to your favourite places and earn by sharing
            what you love.
          </p>

          <Link to="/register?role=guide" className="btn btn-light">
            Become a local guide <ArrowRight size={17} />
          </Link>
        </div>

        <Heart className="cta-icon" size={130} />
      </section>
    </>
  )
}