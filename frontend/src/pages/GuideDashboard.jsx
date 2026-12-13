import { useEffect, useState } from 'react'
import { api, getAuthHeaders } from '../lib/api'

export default function GuideDashboard() {
  const [bookings, setBookings] = useState([])
  const [guide, setGuide] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  // Load guide bookings
  async function loadBookings() {
    try {
      setLoading(true)

      const headers = await getAuthHeaders()

      if (!headers.Authorization) {
        setError('Please log in using your guide account.')
        return
      }

      const response = await api.get('/bookings/guide/mine', {
        headers
      })

      setGuide(response.data.guide)
      setBookings(response.data.bookings || [])
      setError('')

    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Unable to load guide bookings.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBookings()
  }, [])

  // Accept or reject booking
  async function updateBooking(bookingId, status) {
    try {
      setUpdatingId(bookingId)
      setMessage('')
      setError('')

      const headers = await getAuthHeaders()

      const response = await api.patch(
        `/bookings/${bookingId}/status`,
        {
          booking_status: status
        },
        {
          headers
        }
      )

      setBookings(previous =>
        previous.map(booking =>
          booking.id === bookingId
            ? { ...booking, ...response.data.booking }
            : booking
        )
      )

      setMessage(`Booking ${status} successfully!`)

    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Unable to update booking status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  // Mark accepted booking as completed
  async function completeBooking(bookingId) {
    try {
      setUpdatingId(bookingId)
      setMessage('')
      setError('')

      const headers = await getAuthHeaders()

      const response = await api.patch(
        `/bookings/${bookingId}/complete`,
        {},
        {
          headers
        }
      )

      setBookings(previous =>
        previous.map(booking =>
          booking.id === bookingId
            ? { ...booking, ...response.data.booking }
            : booking
        )
      )

      setMessage('Booking completed successfully!')

    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Unable to complete booking.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return (
      <main className="container page-section">
        Loading dashboard...
      </main>
    )
  }

  return (
    <main className="container page-section">

      {/* Dashboard heading */}
      <div className="page-intro">
        <div className="eyebrow">LOCAL GUIDE PORTAL</div>

        <h1>
          Guide <em>Dashboard</em>
        </h1>

        <p>
          Welcome {guide?.display_name || 'Guide'}!
          Manage your incoming booking requests.
        </p>
      </div>

      {error && (
        <p className="form-message">{error}</p>
      )}

      {message && (
        <p className="form-message">{message}</p>
      )}

      {/* Booking overview */}
      {!error && (
        <>
          <div className="form-card">
            <h3>Booking Overview</h3>

            <p>
              Total requests: {bookings.length}
            </p>

            <p>
              Pending: {
                bookings.filter(
                  b => b.booking_status === 'pending'
                ).length
              }
            </p>

            <p>
              Accepted: {
                bookings.filter(
                  b => b.booking_status === 'accepted'
                ).length
              }
            </p>

            <p>
              Rejected: {
                bookings.filter(
                  b => b.booking_status === 'rejected'
                ).length
              }
            </p>

            <p>
              Completed: {
                bookings.filter(
                  b => b.booking_status === 'completed'
                ).length
              }
            </p>
          </div>

          {/* Booking list */}
          <h2 className="page-section">
            Incoming Bookings
          </h2>

          {bookings.length === 0 ? (
            <div className="form-card">
              <h3>No booking requests yet</h3>

              <p className="muted">
                New tourist booking requests will appear here.
              </p>
            </div>
          ) : (
            <div className="booking-list">

              {bookings.map(booking => (
                <article
                  className="form-card"
                  key={booking.id}
                >

                  <h3>Booking Request</h3>

                  <p>
                    <strong>Booking ID:</strong>
                    {' '}{booking.id}
                  </p>

                  <p>
                    <strong>Tourist Name:</strong>
                    {' '}{booking.tourist?.full_name || 'Not available'}
                  </p>

                  <p>
                    <strong>Destination:</strong>
                    {' '}{booking.destination?.name || 'Not available'}
                  </p>

                  <p>
                    <strong>Destination City:</strong>
                    {' '}{booking.destination?.city || 'Not available'}
                  </p>

                  <p>
                    <strong>Pickup Location:</strong>
                    {' '}{booking.pickup_location}
                  </p>

                  <p>
                    <strong>Date:</strong>
                    {' '}{booking.booking_date}
                  </p>

                  <p>
                    <strong>Time:</strong>
                    {' '}{booking.start_time}
                  </p>

                  <p>
                    <strong>Duration:</strong>
                    {' '}{booking.duration_hours} hours
                  </p>

                  <p>
                    <strong>Amount:</strong>
                    {' '}₹{booking.total_amount}
                  </p>

                  <p>
                    <strong>Notes:</strong>
                    {' '}{booking.notes || 'No additional notes'}
                  </p>

                  <p>
                    <strong>Status:</strong>
                    {' '}{booking.booking_status}
                  </p>

                  {/* Accept and Reject buttons */}
                  {booking.booking_status === 'pending' && (
                    <div className="form-row">

                      <button
                        className="btn btn-green"
                        disabled={updatingId === booking.id}
                        onClick={() =>
                          updateBooking(booking.id, 'accepted')
                        }
                      >
                        {updatingId === booking.id
                          ? 'Updating...'
                          : 'Accept Booking'}
                      </button>

                      <button
                        className="btn btn-outline"
                        disabled={updatingId === booking.id}
                        onClick={() =>
                          updateBooking(booking.id, 'rejected')
                        }
                      >
                        Reject Booking
                      </button>

                    </div>
                  )}

                  {/* Mark as Completed button */}
                  {booking.booking_status === 'accepted' && (
                    <button
                      className="btn btn-green"
                      disabled={updatingId === booking.id}
                      onClick={() =>
                        completeBooking(booking.id)
                      }
                    >
                      {updatingId === booking.id
                        ? 'Updating...'
                        : 'Mark as Completed'}
                    </button>
                  )}

                  {/* Completed status */}
                  {booking.booking_status === 'completed' && (
                    <p>
                      Booking successfully completed.
                    </p>
                  )}

                </article>
              ))}

            </div>
          )}
        </>
      )}

    </main>
  )
}