import { MapPin, Clock3, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function DestinationCard({ place }) {
  return (
    <Link
      to={`/destination/${place.id}`}
      className="destination-card"
      style={{ textDecoration: 'none', color: 'inherit' }}
    >
      <div className="destination-image">
        <img
          src={place.image_url || 'https://placehold.co/600x400?text=Destination'}
          alt={place.name}
        />

        <span className="image-tag">
          {place.category || 'Explore'}
        </span>
      </div>

      <div className="card-content">
        <div className="card-title-row">
          <h3>{place.name}</h3>
          <ArrowUpRight size={18} />
        </div>

        <p className="muted">
          <MapPin size={14} /> {place.city}, {place.state}
        </p>

        <p className="card-description">
          {place.description || 'Discover this beautiful destination.'}
        </p>

        <div className="card-meta">
          <span>
            <Clock3 size={14} />
            {place.estimated_duration || 'Duration varies'}
          </span>

          <span className="text-green">
            Explore place ↗
          </span>
        </div>
      </div>
    </Link>
  )
}