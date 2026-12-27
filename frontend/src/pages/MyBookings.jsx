import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, getAuthHeaders } from '../lib/api'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)
  const [message, setMessage] = useState('')

  async function loadBookings() {
    try {
      setLoading(true)
      setError('')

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

  useEffect(() => {
    loadBookings()
  }, [])

  async function cancelBooking(bookingId) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    )

    if (!confirmed) return

    try {
      setCancellingId(bookingId)
      setMessage('')
      setError('')

      const headers = await getAuthHeaders()

      const response = await api.patch(
        `/bookings/${bookingId}/cancel`,
        {},
        { headers }
      )

      setBookings(previous =>
        previous.map(booking =>
          booking.id === bookingId
            ? response.data.booking
            : booking
        )
      )

      setMessage('Booking cancelled successfully.')
    } catch (err) {
      setError(
        err.response?.data?.error || 'Unable to cancel booking.'
      )
    } finally {
      setCancellingId(null)
    }
  }

  function getStatusClass(status) {
    return `booking-status ${status}`
  }

  if (loading) {
    return (
      <main className="container page-section">
        Loading your bookings...
      </main>
    )
  }

  return (
    <main className="container page-section">

      <div className="page-intro">
        <div className="eyebrow">YOUR TRAVEL EXPERIENCES</div>
        <h1>My <em>Bookings</em></h1>
        <p>Track your guide booking requests and their status.</p>
      </div>

      {error && <p className="form-message">{error}</p>}
      {message && <p className="form-message">{message}</p>}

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

            <h3>
              {booking.destinations?.name || 'Destination'}
            </h3>

            <p>
              <strong>Guide:</strong>{' '}
              {booking.guides?.display_name || 'Guide'}
            </p>

            <p>
              <strong>City:</strong>{' '}
              {booking.destinations?.city ||
                booking.guides?.city || '—'}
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
              <span className={getStatusClass(booking.booking_status)}>
                {booking.booking_status.toUpperCase()}
              </span>
            </p>

            <p>
              <strong>Payment status:</strong>{' '}
              {booking.payment_status}
            </p>

            {['pending', 'accepted'].includes(
              booking.booking_status
            ) && (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={cancellingId === booking.id}
                onClick={() => cancelBooking(booking.id)}
              >
                {cancellingId === booking.id
                  ? 'Cancelling...'
                  : 'Cancel Booking'}
              </button>
            )}

            {booking.booking_status === 'completed' && (
              <Link
                to={`/guides/${booking.guide_id}`}
                className="btn btn-primary"
              >
                Review Guide
              </Link>
            )}

            <small className="muted">
              Booking ID: {booking.id}
            </small>

          </article>

        ))}

      </div>

    </main>
  )
}