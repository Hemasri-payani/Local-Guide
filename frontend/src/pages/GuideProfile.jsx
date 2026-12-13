import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  BadgeCheck,
  Star,
  Languages,
  MapPin,
  CalendarDays
} from 'lucide-react'

import { getAuthHeaders } from '../lib/api'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function GuideProfile() {
  const { id } = useParams()

  const [guide, setGuide] = useState(null)
  const [reviews, setReviews] = useState([])
  const [completedBookings, setCompletedBookings] = useState([])

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [selectedBooking, setSelectedBooking] = useState('')

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Load guide, reviews and completed bookings
  useEffect(() => {
    const fetchData = async () => {
      try {
        const guideResponse = await fetch(`${API_URL}/guides/${id}`)

        if (!guideResponse.ok) {
          throw new Error('Guide profile not found')
        }

        const guideData = await guideResponse.json()
        setGuide(guideData.guide)

        // Fetch reviews
        const reviewResponse = await fetch(
          `${API_URL}/reviews/guide/${id}`
        )

        if (!reviewResponse.ok) {
          throw new Error('Unable to load reviews')
        }

        const reviewData = await reviewResponse.json()
        setReviews(reviewData.reviews || [])

        // Fetch tourist bookings
        try {
          const headers = await getAuthHeaders()

          const bookingResponse = await fetch(
            `${API_URL}/bookings/mine`,
            { headers }
          )

          if (bookingResponse.ok) {
            const bookingData = await bookingResponse.json()

            const completed = (bookingData.bookings || []).filter(
              booking =>
                booking.guide_id === id &&
                booking.booking_status === 'completed'
            )

            setCompletedBookings(completed)
          }
        } catch (bookingError) {
          console.log('Unable to load bookings:', bookingError)
        }

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  // Submit a review
  const handleReviewSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')

    if (!selectedBooking) {
      setError('Please select a completed booking.')
      return
    }

    try {
      setSubmitting(true)

      const headers = await getAuthHeaders()

      const response = await fetch(`${API_URL}/reviews`, {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          booking_id: selectedBooking,
          rating: Number(rating),
          comment
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to submit review')
      }

      setMessage('Your review was submitted successfully!')
      setComment('')
      setRating(5)
      setSelectedBooking('')

      // Refresh reviews
      const reviewResponse = await fetch(
        `${API_URL}/reviews/guide/${id}`
      )

      if (reviewResponse.ok) {
        const reviewData = await reviewResponse.json()
        setReviews(reviewData.reviews || [])
      }

      // Refresh guide rating
      const guideResponse = await fetch(`${API_URL}/guides/${id}`)

      if (guideResponse.ok) {
        const guideData = await guideResponse.json()
        setGuide(guideData.guide)
      }

      setCompletedBookings(previous =>
        previous.filter(booking => booking.id !== selectedBooking)
      )

    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main className="container page-section">
        <p>Loading guide profile...</p>
      </main>
    )
  }

  if (error && !guide) {
    return (
      <main className="container page-section">
        <p>{error}</p>

        <Link to="/guides" className="back-link">
          ← Back to guides
        </Link>
      </main>
    )
  }

  if (!guide) return null

  return (
    <main className="container page-section">

      <Link to="/guides" className="back-link">
        ← Back to guides
      </Link>

      {/* GUIDE PROFILE */}

      <div className="profile-card">

        <img
          src={guide.photo_url || 'https://via.placeholder.com/400'}
          alt={guide.display_name}
        />

        <div className="profile-info">

          <div className="eyebrow">
            LOCAL GUIDE PROFILE
          </div>

          <h1>
            {guide.display_name}

            {guide.is_verified && (
              <BadgeCheck className="verified" size={23} />
            )}
          </h1>

          <p className="muted">
            <MapPin size={15} />
            {guide.city} · {guide.years_experience} years experience
          </p>

          <p className="rating">
            <Star size={16} fill="currentColor" />
            {guide.rating || 0}
            <small> ({guide.review_count || 0} reviews)</small>
          </p>

          <p>
            {guide.bio || 'No biography available.'}
          </p>

          <p className="muted">
            <Languages size={16} />
            {(guide.languages || []).join(' · ')}
          </p>

          <div className="profile-price">
            ₹{guide.hourly_rate}
            <small> / hour</small>
          </div>

          <Link
            to={`/book/${guide.id}`}
            className="btn btn-green"
          >
            Request a booking
            <CalendarDays size={17} />
          </Link>

        </div>
      </div>


      {/* WRITE A REVIEW */}

      <section className="reviews-section">

        <h2>Write a Review</h2>

        {completedBookings.length > 0 ? (

          <form onSubmit={handleReviewSubmit}>

            <label>
              Select Completed Booking
            </label>

            <select
              value={selectedBooking}
              onChange={(e) => setSelectedBooking(e.target.value)}
              required
            >
              <option value="">Select a booking</option>

              {completedBookings.map(booking => (
                <option key={booking.id} value={booking.id}>
                  Booking on {booking.booking_date}
                </option>
              ))}

            </select>

            <label>
              Your Rating
            </label>

            <div className="review-stars">

              {[1, 2, 3, 4, 5].map(number => (
                <Star
                  key={number}
                  size={28}
                  fill={number <= rating ? 'currentColor' : 'none'}
                  color={number <= rating ? '#f59e0b' : '#999'}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setRating(number)}
                />
              ))}

            </div>

            <label>
              Your Feedback
            </label>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this guide..."
              rows="4"
              maxLength="1000"
            />

            <button
              type="submit"
              className="btn btn-green"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>

          </form>

        ) : (

          <p>
            You can write a review after completing a booking
            with this guide.
          </p>

        )}

        {message && (
          <p style={{ color: 'green' }}>
            {message}
          </p>
        )}

        {error && (
          <p style={{ color: 'red' }}>
            {error}
          </p>
        )}

      </section>


      {/* DISPLAY EXISTING REVIEWS */}

      <section className="reviews-section">

        <h2>Tourist Reviews ({reviews.length})</h2>

        {reviews.length === 0 ? (

          <p>No reviews yet. Be the first to share your experience!</p>

        ) : (

          reviews.map(review => (

            <article
              key={review.id}
              className="review-card"
              style={{
                padding: '16px',
                marginBottom: '15px',
                border: '1px solid #ddd',
                borderRadius: '10px'
              }}
            >

              <h3>{review.tourist_name}</h3>

              <div className="review-stars">

                {[1, 2, 3, 4, 5].map(number => (

                  <Star
                    key={number}
                    size={17}
                    fill={
                      number <= review.rating
                        ? '#f59e0b'
                        : 'none'
                    }
                    color="#f59e0b"
                  />

                ))}

              </div>

              <p>
                {review.comment || 'No written feedback.'}
              </p>

              <small>
                {new Date(review.created_at).toLocaleDateString()}
              </small>

            </article>

          ))

        )}

      </section>

    </main>
  )
}