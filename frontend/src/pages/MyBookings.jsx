import { useEffect, useState } from 'react'
import { api, getAuthHeaders } from '../lib/api'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadBookings() {
      try {
        const headers = await getAuthHeaders()

        if (!headers.Authorization) {
          setError('Please log in to view your bookings.')
          return
        }

        const response = await api.get('/bookings/mine', { headers })

        setBookings(response.data.bookings || [])
      } catch (err) {
        setError(
          err.response?.data?.error || 'Unable to load your bookings.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadBookings()
  }, [])

  if (loading) {
    return <main className="container page-section">Loading your bookings...</main>
  }

  return (
    <main className="container page-section">
      <div className="page-intro">
        <div className="eyebrow">YOUR TRAVEL EXPERIENCES</div>
        <h1>My <em>Bookings</em></h1>
        <p>Track your guide booking requests and their status.</p>
      </div>

      {error && <p className="form-message">{error}</p>}

      {!error && bookings.length === 0 && (
        <div className="form-card">
          <h3>No bookings yet</h3>
          <p className="muted">
            Your booking requests will appear here.
          </p>
        </div>
      )}

      <div className="booking-list">
        {bookings.map(booking => (
          <article className="form-card" key={booking.id}>
            <h3>{booking.destinations?.name || 'Destination'}</h3>

            <p>
              <strong>Guide:</strong>{' '}
              {booking.guides?.display_name || 'Guide'}
            </p>

            <p>
              <strong>City:</strong>{' '}
              {booking.destinations?.city || booking.guides?.city || '—'}
            </p>

            <p>
              <strong>Date:</strong> {booking.booking_date}
            </p>

            <p>
              <strong>Start time:</strong> {booking.start_time}
            </p>

            <p>
              <strong>Duration:</strong> {booking.duration_hours} hours
            </p>

            <p>
              <strong>Total amount:</strong> ₹{booking.total_amount}
            </p>

            <p>
              <strong>Booking status:</strong>{' '}
              <span className="rating">{booking.booking_status}</span>
            </p>

            <p>
              <strong>Payment status:</strong> {booking.payment_status}
            </p>

            <small className="muted">Booking ID: {booking.id}</small>
          </article>
        ))}
      </div>
    </main>
  )
}
