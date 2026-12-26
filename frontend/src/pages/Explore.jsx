import { useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Search } from 'lucide-react'
import DestinationCard from '../components/DestinationCard'
import { api } from '../lib/api'

export default function Explore() {
  const [destinations, setDestinations] = useState([])
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function fetchDestinations() {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/destinations')

        if (active) {
          setDestinations(response.data.destinations || [])
        }
      } catch (err) {
        console.error('Destination API Error:', err)

        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            'Unable to load destinations'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchDestinations()

    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    return destinations.filter(place => {
      const matchesCategory =
        category === 'All' ||
        place.category?.toLowerCase() === category.toLowerCase()

      const searchableText =
        `${place.name || ''} ${place.city || ''} ${place.state || ''}`

      const matchesSearch =
        searchableText.toLowerCase().includes(q.toLowerCase().trim())

      return matchesCategory && matchesSearch
    })
  }, [destinations, q, category])

  return (
    <>
      <Helmet>
        <title>Explore Tourist Destinations in India | LocalGuide</title>

        <meta
          name="description"
          content="Explore beautiful tourist destinations across India. Discover historical places, cultural attractions and natural wonders with LocalGuide."
        />

        <link
          rel="canonical"
          href="https://local-guide-drab.vercel.app/explore"
        />
      </Helmet>

      <main className="container page-section">

        <div className="page-intro">
          <div className="eyebrow">THE WORLD IS WAITING</div>

          <h1>
            Find a place to <em>fall for.</em>
          </h1>

          <p>
            Discover meaningful destinations, historical landmarks
            and unforgettable travel experiences across India.
          </p>
        </div>

        <div className="filter-bar">

          <div className="input-with-icon">
            <Search size={18} />

            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search places, cities or states"
              aria-label="Search destinations"
            />
          </div>

          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            aria-label="Filter by destination category"
          >
            <option value="All">All Categories</option>
            <option value="Heritage">Heritage</option>
            <option value="History">History</option>
            <option value="Nature">Nature</option>
            <option value="Culture">Culture</option>
          </select>

        </div>

        {loading && (
          <p className="empty">Loading destinations...</p>
        )}

        {error && !loading && (
          <p className="empty">
            Unable to load destinations: {error}. Please try again later.
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="destination-grid">

              {filtered.map(place => (
                <DestinationCard
                  key={place.id}
                  place={place}
                />
              ))}

            </div>

            {!filtered.length && (
              <p className="empty">
                No destinations match your search.
              </p>
            )}
          </>
        )}

      </main>
    </>
  )
}