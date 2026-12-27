import { useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Search } from 'lucide-react'
import DestinationCard from '../components/DestinationCard'
import { api } from '../lib/api'

export default function Explore() {
  const [destinations, setDestinations] = useState([])
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('All')
  const [state, setState] = useState('All')
  const [city, setCity] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchDestinations() {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/destinations')
        setDestinations(response.data.destinations || [])
      } catch (err) {
  console.error('Destination API Error:', err)

  setError(
    err.response?.data?.message ||
    err.message ||
    'Unknown API error'
  )
} finally {
        setLoading(false)
      }
    }

    fetchDestinations()
  }, [])

  const states = useMemo(() => {
    return [...new Set(
      destinations.map(place => place.state).filter(Boolean)
    )].sort()
  }, [destinations])

  const cities = useMemo(() => {
    return [...new Set(
      destinations
        .filter(place => state === 'All' || place.state === state)
        .map(place => place.city)
        .filter(Boolean)
    )].sort()
  }, [destinations, state])

  const filtered = useMemo(() => {
    return destinations.filter(place => {
      const matchesSearch =
        `${place.name} ${place.city} ${place.state}`
          .toLowerCase()
          .includes(q.toLowerCase().trim())

      const matchesCategory =
        category === 'All' || place.category === category

      const matchesState =
        state === 'All' || place.state === state

      const matchesCity =
        city === 'All' || place.city === city

      return (
        matchesSearch &&
        matchesCategory &&
        matchesState &&
        matchesCity
      )
    })
  }, [destinations, q, category, state, city])

  function resetFilters() {
    setQ('')
    setCategory('All')
    setState('All')
    setCity('All')
  }

  return (
    <>
      <Helmet>
        <title>Explore Tourist Destinations in India | LocalGuide</title>
        <meta
          name="description"
          content="Discover tourist destinations across India. Search by state, city and category with LocalGuide."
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
              placeholder="Search destinations, cities or states"
            />
          </div>

          <select
            value={state}
            onChange={e => {
              setState(e.target.value)
              setCity('All')
            }}
          >
            <option value="All">All States and UTs</option>
            {states.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={city}
            onChange={e => setCity(e.target.value)}
          >
            <option value="All">All Cities</option>
            {cities.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Heritage">Heritage</option>
            <option value="History">History</option>
            <option value="Nature">Nature</option>
            <option value="Culture">Culture</option>
          </select>

        </div>

        <div style={{ margin: '20px 0' }}>
          <span>{filtered.length} destinations found</span>

          <button
            onClick={resetFilters}
            style={{ marginLeft: '15px', cursor: 'pointer' }}
          >
            Clear filters
          </button>
        </div>

        {loading && (
          <p className="empty">Loading destinations...</p>
        )}

        {error && !loading && (
          <p className="empty">{error}</p>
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

            {filtered.length === 0 && (
              <p className="empty">
                No destinations found. Try changing your filters.
              </p>
            )}
          </>
        )}

      </main>
    </>
  )
}