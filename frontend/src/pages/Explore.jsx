import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import DestinationCard from '../components/DestinationCard'

const API_URL= 'http://localhost:5000/api'

export default function Explore() {
  const [destinations, setDestinations] = useState([])
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch destinations from backend
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/destinations`)

        if (!response.ok) {
          throw new Error('Unable to fetch destinations')
        }

        const result = await response.json()

        setDestinations(result.destinations || [])

      } catch (err) {
        console.error('Destination API Error:', err)
        setError(err.message || 'Something went wrong')
      } finally {
        setLoading(false)
      }
    }

    fetchDestinations()
  }, [])

  // Search and category filtering
  const filtered = useMemo(() => {
    return destinations.filter(place => {
      const matchesCategory =
        category === 'All' || place.category === category

      const matchesSearch =
        `${place.name} ${place.city}`
          .toLowerCase()
          .includes(q.toLowerCase())

      return matchesCategory && matchesSearch
    })
  }, [destinations, q, category])

  return (
    <main className="container page-section">

      <div className="page-intro">
        <div className="eyebrow">THE WORLD IS WAITING</div>

        <h1>
          Find a place to <em>fall for.</em>
        </h1>

        <p>
          Discover meaningful places and experiences across India.
        </p>
      </div>

      <div className="filter-bar">

        <div className="input-with-icon">
          <Search size={18} />

          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search places or cities"
          />
        </div>

        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          <option>All</option>
          <option>Heritage</option>
          <option>History</option>
          <option>Nature</option>
          <option>Culture</option>
        </select>

      </div>

      {/* Loading */}
      {loading && (
        <p className="empty">Loading destinations...</p>
      )}

      {/* Error */}
      {error && (
        <p className="empty">
          {error}. Please try again later.
        </p>
      )}

      {/* Destination cards */}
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
  )
}