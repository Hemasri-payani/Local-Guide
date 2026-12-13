import { useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal, MapPin } from 'lucide-react'
import GuideCard from '../components/GuideCard'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function Guides() {
  const [guides, setGuides] = useState([])
  const [q, setQ] = useState('')
  const [max, setMax] = useState('2000')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchGuides = async () => {
      try {
        const response = await fetch(`${API_URL}/guides`)

        if (!response.ok) {
          throw new Error('Unable to fetch guides')
        }

        const data = await response.json()

        // Convert database field names into GuideCard field names
        const formattedGuides = (data.guides || []).map(guide => ({
          id: guide.id,
          name: guide.display_name,
          city: guide.city,
          languages: guide.languages || [],
          experience: guide.years_experience || 0,
          rating: guide.rating || 0,
          reviews: guide.review_count || 0,
          price: guide.hourly_rate || 0,
          verified: guide.is_verified,
          bio: guide.bio || '',
          photo: guide.photo_url || 'https://via.placeholder.com/400'
        }))

        setGuides(formattedGuides)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchGuides()
  }, [])

  const filtered = useMemo(() => {
    return guides.filter(guide =>
      `${guide.name} ${guide.city} ${guide.languages.join(' ')}`
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      guide.price <= Number(max)
    )
  }, [guides, q, max])

  return (
    <main className="container page-section">

      <div className="page-intro">
        <div className="eyebrow">GOOD COMPANY MAKES A GREAT TRIP</div>
        <h1>Find your <em>local expert.</em></h1>
        <p>Meet trusted guides who bring a destination to life.</p>
      </div>

      <div className="guide-search">
        <div className="input-with-icon">
          <Search size={18} />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search by name, city or language"
          />
        </div>

        <label>
          <SlidersHorizontal size={17} />
          Max hourly price

          <select value={max} onChange={e => setMax(e.target.value)}>
            <option value="600">₹600</option>
            <option value="800">₹800</option>
            <option value="1000">₹1,000</option>
            <option value="2000">Any price</option>
          </select>
        </label>
      </div>

      <div className="guide-layout">
        <div>

          {loading && <p>Loading guides...</p>}

          {error && <p className="empty">{error}</p>}

          {!loading && !error && (
            <>
              <div className="results-label">
                {filtered.length} local guides found
              </div>

              <div className="guide-list">
                {filtered.map(guide => (
                  <GuideCard key={guide.id} guide={guide} />
                ))}
              </div>

              {filtered.length === 0 && (
                <p className="empty">
                  No active guides found. Please check back later.
                </p>
              )}
            </>
          )}

        </div>

        <aside className="map-placeholder">
          <div className="map-card">
            <MapPin size={30} />
            <h3>Explore guides on the map</h3>
            <p>
              Map-based guide discovery will appear here when Google Maps is configured.
            </p>
            <span>MAP INTEGRATION READY</span>
          </div>
        </aside>
      </div>

    </main>
  )
}