import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../lib/api'
import { MapPin, Clock3, ArrowLeft } from 'lucide-react'

export default function DestinationDetails() {
  const { id } = useParams()

  const [place, setPlace] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDestination() {
      try {
        const response = await api.get('/destinations')
        const destinations = response.data.destinations || []

        const selectedPlace = destinations.find(
          item => item.id === id
        )

        if (!selectedPlace) {
          setError('Destination not found.')
        } else {
          setPlace(selectedPlace)
        }
      } catch (err) {
        setError('Unable to load destination details.')
      } finally {
        setLoading(false)
      }
    }

    loadDestination()
  }, [id])

  if (loading) {
    return <main className="container page-section">Loading destination...</main>
  }

  if (error) {
    return (
      <main className="container page-section">
        <h2>{error}</h2>
        <Link to="/explore">Back to Explore</Link>
      </main>
    )
  }

  return (
    <main className="container page-section">

      <Link to="/explore">
        <ArrowLeft size={16} /> Back to Explore
      </Link>

      <div style={{ marginTop: '25px' }}>
        <img
          src={place.image_url}
          alt={place.name}
          style={{
            width: '100%',
            maxHeight: '450px',
            objectFit: 'cover',
            borderRadius: '16px'
          }}
        />

        <h1>{place.name}</h1>

        <p>
          <MapPin size={16} /> {place.city}, {place.state}, {place.country}
        </p>

        <p>{place.description}</p>

        <p>
          <Clock3 size={16} /> {place.estimated_duration}
        </p>

        <p>Category: {place.category}</p>
      </div>

    </main>
  )
}