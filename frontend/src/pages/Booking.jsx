import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, getAuthHeaders } from '../lib/api'

export default function Booking() {
  const { id } = useParams()

  const [guide, setGuide] = useState(null)
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const [form, setForm] = useState({
    destination_id: '',
    booking_date: '',
    start_time: '10:00',
    duration_hours: '2',
    pickup_location: '',
    notes: ''
  })

  useEffect(() => {
    async function loadData() {
      try {
        const [guideResponse, destinationResponse] = await Promise.all([
          api.get(`/guides/${id}`),
          api.get('/destinations')
        ])

        setGuide(guideResponse.data.guide)

        const destinationList = destinationResponse.data.destinations || []
        setDestinations(destinationList)

        if (destinationList.length > 0) {
          setForm(previous => ({
            ...previous,
            destination_id: destinationList[0].id
          }))
        }
      } catch (error) {
        setMessage(
          error.response?.data?.error || 'Unable to load booking details.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [id])

  const update = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  function getLocalDate() {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setMessage('')

    try {
      const headers = await getAuthHeaders()

      if (!headers.Authorization) {
        setMessage('Please log in before requesting a booking.')
        return
      }

      const totalAmount =
        Number(guide.hourly_rate) * Number(form.duration_hours)

      const response = await api.post(
        '/bookings',
        {
          ...form,
          guide_id: guide.id,
          duration_hours: Number(form.duration_hours),
          total_amount: totalAmount
        },
        { headers }
      )

      setMessage(
        `Booking request created successfully! Booking ID: ${response.data.booking.id}`
      )
    } catch (error) {
      setMessage(
        error.response?.data?.error ||
        'Booking failed. Please check your details and try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return <main className="container page-section">Loading booking details...</main>
  }

  if (!guide) {
    return <main className="container page-section">Guide not found. {message}</main>
  }

  return (
    <main className="container page-section narrow">
      <div className="page-intro">
        <div className="eyebrow">MAKE IT YOUR EXPERIENCE</div>
        <h1>Request a <em>booking.</em></h1>
        <p>Choose your destination and preferred time with {guide.display_name}.</p>
      </div>

      <form className="form-card" onSubmit={submit}>
        <label>
          Destination
          <select
            name="destination_id"
            value={form.destination_id}
            onChange={update}
            required
          >
            {destinations.map(destination => (
              <option key={destination.id} value={destination.id}>
                {destination.name} — {destination.city}
              </option>
            ))}
          </select>
        </label>

        <label>
          Pickup / meeting location
          <input
            required
            name="pickup_location"
            value={form.pickup_location}
            onChange={update}
            placeholder="Enter a meeting point"
          />
        </label>

        <div className="form-row">
          <label>
            Date
            <input
              required
              type="date"
              min={getLocalDate()}
              name="booking_date"
              value={form.booking_date}
              onChange={update}
            />
          </label>

          <label>
            Start time
            <input
              required
              type="time"
              name="start_time"
              value={form.start_time}
              onChange={update}
            />
          </label>
        </div>

        <label>
          Duration
          <select
            name="duration_hours"
            value={form.duration_hours}
            onChange={update}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(hour => (
              <option key={hour} value={hour}>
                {hour} {hour === 1 ? 'hour' : 'hours'}
              </option>
            ))}
          </select>
        </label>

        <label>
          Additional notes
          <textarea
            name="notes"
            value={form.notes}
            onChange={update}
            placeholder="Tell the guide about your interests (optional)"
          />
        </label>

        <div className="total-row">
          <span>Estimated guide fee</span>
          <strong>
            ₹{Number(guide.hourly_rate) * Number(form.duration_hours)}
          </strong>
        </div>

        <button
          className="btn btn-green full-btn"
          disabled={busy || destinations.length === 0}
        >
          {busy ? 'Submitting...' : 'Send booking request'}
        </button>

        {message && <p className="form-message">{message}</p>}

        <small className="muted">
          This sends a booking request. Payment is not collected in this MVP.
        </small>
      </form>
    </main>
  )
}