import { MapPin, Star, Languages, BadgeCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
export default function GuideCard({ guide }) {
  return <article className="guide-card">
    <img className="guide-avatar" src={guide.photo} alt={guide.name}/>
    <div className="guide-info">
      <div className="guide-name-row"><h3>{guide.name}</h3>{guide.verified && <BadgeCheck className="verified" size={17}/>}</div>
      <p className="muted"><MapPin size={14}/> {guide.city} · {guide.experience} years experience</p>
      <p className="guide-bio">{guide.bio}</p>
      <p className="muted"><Languages size={14}/> {guide.languages.join(', ')}</p>
      <div className="guide-bottom"><span className="rating"><Star size={15} fill="currentColor"/> {guide.rating} <small>({guide.reviews} reviews)</small></span><strong>₹{guide.price}<small>/hour</small></strong></div>
      <Link className="btn btn-outline full-btn" to={`/guides/${guide.id}`}>View profile</Link>
    </div>
  </article>
}
