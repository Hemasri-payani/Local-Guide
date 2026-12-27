import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../lib/api'
import { MapPin, Clock3, ArrowLeft, Star } from 'lucide-react'

export default function DestinationDetails() {
  const { id } = useParams()

  const [place, setPlace] = useState(null)
  const [guides, setGuides] = useState([])
  const [loading, setLoading] = useState(true)
  const [guidesLoading, setGuidesLoading] = useState(false)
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
  return
}

setPlace(selectedPlace)

        setGuidesLoading(true)

        try {
          const guideResponse = await api.get('/guides', {
            params: { city: selectedPlace.city }
          })

          setGuides(guideResponse.data.guides || [])
        } catch (guideError) {
          console.error('Unable to load guides:', guideError)
        } finally {
          setGuidesLoading(false)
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

      <section style={{ marginTop: '45px' }}>

        <h2>Local Guides in {place.city}</h2>

        <p>Discover guides who can help you explore this destination.</p>

        {guidesLoading && <p>Loading local guides...</p>}

        {!guidesLoading && guides.length === 0 && (
          <p>No local guides are currently available in this city.</p>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '20px',
            marginTop: '20px'
          }}
        >

          {guides.map(guide => (
            <article
              key={guide.id}
              style={{
                padding: '20px',
                border: '1px solid #ddd',
                borderRadius: '12px'
              }}
            >

              {guide.photo_url && (
                <img
                  src={guide.photo_url}
                  alt={guide.display_name}
                  style={{
                    width: '75px',
                    height: '75px',
                    objectFit: 'cover',
                    borderRadius: '50%'
                  }}
                />
              )}

              <h3>{guide.display_name}</h3>

              <p>{guide.bio}</p>

              <p>
                <MapPin size={14} /> {guide.city}
              </p>

              <p>
                Experience: {guide.years_experience} years
              </p>

              <p>
                Languages: {guide.languages?.join(', ')}
              </p>

              <p>
                <Star size={14} /> {guide.rating || 'New'} 
                {' '}({guide.review_count || 0} reviews)
              </p>

              <p>₹{guide.hourly_rate} / hour</p>

              <Link to={`/guides/${guide.id}`}>
                View Guide Profile
              </Link>

            </article>
          ))}

        </div>

      </section>

    </main>
  )
}