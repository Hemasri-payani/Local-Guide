import { Router } from 'express'
import { supabaseAdmin } from '../config/supabase.js'

const router = Router()


// ==========================================
// 1. CREATE A NEW BOOKING
// ==========================================

router.post('/', async (req, res) => {
    try {
        if (!supabaseAdmin) {
            return res.status(503).json({
                error: 'Database not configured'
            })
        }

        // Verify login token
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Please log in first'
            })
        }

        const token = authHeader.split(' ')[1]

        const { data: authData, error: authError } =
            await supabaseAdmin.auth.getUser(token)

        if (authError || !authData.user) {
            return res.status(401).json({
                error: 'Invalid or expired session'
            })
        }

        const {
            guide_id,
            destination_id,
            pickup_location,
            booking_date,
            start_time,
            duration_hours,
            notes,
            total_amount
        } = req.body

        // Validate required fields
if (
    !guide_id ||
    !destination_id ||
    !pickup_location?.trim() ||
    !booking_date ||
    !start_time ||
    duration_hours === undefined ||
    total_amount === undefined
) {
    return res.status(400).json({
        error: 'Please provide all required booking details'
    })
}

// Validate duration
const duration = Number(duration_hours)

if (!Number.isInteger(duration) || duration < 1 || duration > 12) {
    return res.status(400).json({
        error: 'Duration must be between 1 and 12 hours'
    })
}

// Validate total amount
const amount = Number(total_amount)

if (!Number.isFinite(amount) || amount < 0) {
    return res.status(400).json({
        error: 'Please enter a valid booking amount'
    })
}

// Validate booking date
const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(booking_date)

if (!dateMatch) {
    return res.status(400).json({
        error: 'Please provide a valid booking date'
    })
}

const year = Number(dateMatch[1])
const month = Number(dateMatch[2])
const day = Number(dateMatch[3])

const selectedDate = new Date(Date.UTC(year, month - 1, day))

if (
    selectedDate.getUTCFullYear() !== year ||
    selectedDate.getUTCMonth() !== month - 1 ||
    selectedDate.getUTCDate() !== day
) {
    return res.status(400).json({
        error: 'Please provide a valid booking date'
    })
}
// Validate time format
if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(start_time)) {
    return res.status(400).json({
        error: 'Please provide a valid start time'
    })
}

        // Create booking using the logged-in user's ID
        const { data, error } = await supabaseAdmin
            .from('bookings')
            .insert([{
                tourist_user_id: authData.user.id,
                guide_id,
                destination_id,
                pickup_location,
                booking_date,
                start_time,
                duration_hours: duration,
                notes,
                total_amount: amount
            }])
            .select()
            .single()

        if (error) {
            return res.status(400).json({
                error: error.message
            })
        }

        res.status(201).json({
            message: 'Booking created successfully',
            booking: data
        })

    } catch (error) {
        console.error('Create booking error:', error)

        res.status(500).json({
            error: 'Internal server error'
        })
    }
})


// ==========================================
// 2. GET BOOKINGS FOR A TOURIST
// ==========================================

router.get('/tourist/:userId', async (req, res) => {
    try {
        if (!supabaseAdmin) {
            return res.status(503).json({
                error: 'Database not configured'
            })
        }

        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Please log in first'
            })
        }

        const token = authHeader.split(' ')[1]

        const { data: authData, error: authError } =
            await supabaseAdmin.auth.getUser(token)

        if (authError || !authData.user) {
            return res.status(401).json({
                error: 'Invalid or expired session'
            })
        }

        // Users can only access their own bookings
        if (authData.user.id !== req.params.userId) {
            return res.status(403).json({
                error: 'You are not allowed to access these bookings'
            })
        }

        const { data, error } = await supabaseAdmin
            .from('bookings')
            .select('*')
            .eq('tourist_user_id', authData.user.id)
            .order('created_at', { ascending: false })

        if (error) {
            return res.status(400).json({
                error: error.message
            })
        }

        res.json({ bookings: data })

    } catch (error) {
        console.error('Tourist bookings error:', error)

        res.status(500).json({
            error: 'Internal server error'
        })
    }
})


// ==========================================
// 3. GET BOOKINGS FOR LOGGED-IN TOURIST
// ==========================================

router.get('/mine', async (req, res) => {
    try {
        if (!supabaseAdmin) {
            return res.status(503).json({
                error: 'Database not configured'
            })
        }

        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Please log in first'
            })
        }

        const token = authHeader.split(' ')[1]

        const { data: authData, error: authError } =
            await supabaseAdmin.auth.getUser(token)

        if (authError || !authData.user) {
            return res.status(401).json({
                error: 'Invalid or expired session'
            })
        }

        const { data, error } = await supabaseAdmin
            .from('bookings')
            .select(`
                *,
                guides (
                    display_name,
                    city,
                    photo_url
                ),
                destinations (
                    name,
                    city
                )
            `)
            .eq('tourist_user_id', authData.user.id)
            .order('created_at', { ascending: false })

        if (error) {
            return res.status(400).json({
                error: error.message
            })
        }

        res.json({ bookings: data })

    } catch (error) {
        console.error('My bookings error:', error)

        res.status(500).json({
            error: 'Internal server error'
        })
    }
})


// ==========================================
// 4. GET BOOKINGS FOR LOGGED-IN GUIDE
// ==========================================

router.get('/guide/mine', async (req, res) => {
    try {
        if (!supabaseAdmin) {
            return res.status(503).json({
                error: 'Database not configured'
            })
        }

        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Please log in first'
            })
        }

        const token = authHeader.split(' ')[1]

        const { data: authData, error: authError } =
            await supabaseAdmin.auth.getUser(token)

        if (authError || !authData.user) {
            return res.status(401).json({
                error: 'Invalid or expired session'
            })
        }

        // Find guide linked to this account
        const { data: guide, error: guideError } = await supabaseAdmin
            .from('guides')
            .select('id, display_name, city')
            .eq('user_id', authData.user.id)
            .maybeSingle()

        if (guideError) {
            return res.status(400).json({
                error: guideError.message
            })
        }

        if (!guide) {
            return res.status(404).json({
                error: 'No guide profile found for this account'
            })
        }

        // Retrieve bookings assigned to this guide
        const { data: bookings, error: bookingError } =
            await supabaseAdmin
                .from('bookings')
                .select(`
                    *,
                    tourist:profiles!bookings_tourist_user_id_fkey (
                        full_name
                    ),
                    destination:destinations!bookings_destination_id_fkey (
                        name,
                        city
                    )
                `)
                .eq('guide_id', guide.id)
                .order('created_at', { ascending: false })

        if (bookingError) {
    console.error('Guide bookings error:', bookingError)

    return res.status(400).json({
        error: bookingError.message
    })
}

console.log('Guide ID:', guide.id)
console.log('Fetched bookings:', bookings)

        res.json({
            guide,
            bookings
        })

    } catch (error) {
        console.error('Guide dashboard error:', error)

        res.status(500).json({
            error: 'Internal server error'
        })
    }
})


// ==========================================
// 5. GET BOOKINGS FOR A SPECIFIC GUIDE
// ==========================================

router.get('/guide/:guideId', async (req, res) => {
    try {
        if (!supabaseAdmin) {
            return res.status(503).json({
                error: 'Database not configured'
            })
        }

        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Please log in first'
            })
        }

        const token = authHeader.split(' ')[1]

        const { data: authData, error: authError } =
            await supabaseAdmin.auth.getUser(token)

        if (authError || !authData.user) {
            return res.status(401).json({
                error: 'Invalid or expired session'
            })
        }

        // Find guide linked to the logged-in account
        const { data: guide, error: guideError } = await supabaseAdmin
            .from('guides')
            .select('id')
            .eq('user_id', authData.user.id)
            .maybeSingle()

        if (guideError) {
            return res.status(400).json({
                error: guideError.message
            })
        }

        if (!guide || guide.id !== req.params.guideId) {
            return res.status(403).json({
                error: 'You are not allowed to access these bookings'
            })
        }

        const { data, error } = await supabaseAdmin
            .from('bookings')
            .select('*')
            .eq('guide_id', guide.id)
            .order('created_at', { ascending: false })

        if (error) {
            return res.status(400).json({
                error: error.message
            })
        }

        res.json({ bookings: data })

    } catch (error) {
        console.error('Guide bookings error:', error)

        res.status(500).json({
            error: 'Internal server error'
        })
    }
})


// ==========================================
// 6. ACCEPT OR REJECT A BOOKING
// ==========================================

router.patch('/:id/status', async (req, res) => {
    try {
        if (!supabaseAdmin) {
            return res.status(503).json({
                error: 'Database not configured'
            })
        }

        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Please log in first'
            })
        }

        const token = authHeader.split(' ')[1]

        const { data: authData, error: authError } =
            await supabaseAdmin.auth.getUser(token)

        if (authError || !authData.user) {
            return res.status(401).json({
                error: 'Invalid or expired session'
            })
        }

        // Find guide linked to this account
        const { data: guide, error: guideError } = await supabaseAdmin
            .from('guides')
            .select('id')
            .eq('user_id', authData.user.id)
            .maybeSingle()

        if (guideError) {
            return res.status(400).json({
                error: guideError.message
            })
        }

        if (!guide) {
            return res.status(403).json({
                error: 'Guide profile not found'
            })
        }

        const { booking_status } = req.body

        if (!['accepted', 'rejected'].includes(booking_status)) {
            return res.status(400).json({
                error: 'Invalid booking status'
            })
        }

        // Only update pending bookings assigned to this guide
        const { data, error: bookingError } = await supabaseAdmin
            .from('bookings')
            .update({ booking_status })
            .eq('id', req.params.id)
            .eq('guide_id', guide.id)
            .eq('booking_status', 'pending')
            .select(`
                *,
                tourist:profiles!bookings_tourist_user_id_fkey (
                    full_name
                ),
                destination:destinations!bookings_destination_id_fkey (
                    name,
                    city
                )
            `)
            .maybeSingle()

        if (bookingError) {
            return res.status(400).json({
                error: bookingError.message
            })
        }

        if (!data) {
            return res.status(404).json({
                error: 'Pending booking not found for this guide'
            })
        }

        res.json({
            message: 'Booking status updated successfully',
            booking: data
        })

    } catch (error) {
        console.error('Booking status error:', error)

        res.status(500).json({
            error: 'Internal server error'
        })
    }
})
// PATCH /api/bookings/:id/complete
router.patch('/:id/complete', async (req, res) => {
    try {
        if (!supabaseAdmin) {
            return res.status(503).json({
                error: 'Database not configured'
            })
        }

        // Verify login
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Please log in first'
            })
        }

        const token = authHeader.split(' ')[1]

        const { data: authData, error: authError } =
            await supabaseAdmin.auth.getUser(token)

        if (authError || !authData.user) {
            return res.status(401).json({
                error: 'Invalid or expired session'
            })
        }

        // Find the guide linked to the logged-in account
        const { data: guide, error: guideError } =
            await supabaseAdmin
                .from('guides')
                .select('id')
                .eq('user_id', authData.user.id)
                .maybeSingle()

        if (guideError || !guide) {
            return res.status(403).json({
                error: 'Guide profile not found'
            })
        }

        // Complete only an accepted booking assigned to this guide
        const { data: booking, error: bookingError } =
            await supabaseAdmin
                .from('bookings')
                .update({
                    booking_status: 'completed'
                })
                .eq('id', req.params.id)
                .eq('guide_id', guide.id)
                .eq('booking_status', 'accepted')
                .select()
                .maybeSingle()

        if (bookingError) {
            return res.status(400).json({
                error: bookingError.message
            })
        }

        if (!booking) {
            return res.status(400).json({
                error: 'Booking not found or is not accepted'
            })
        }

        res.json({
            message: 'Booking marked as completed successfully',
            booking
        })

    } catch (error) {
        console.error('Complete booking error:', error)

        res.status(500).json({
            error: 'Internal server error'
        })
    }
})
// ==========================================
// 7. CANCEL A TOURIST BOOKING
// ==========================================

router.patch('/:id/cancel', async (req, res) => {
  try {
    if (!supabaseAdmin) {
      return res.status(503).json({
        error: 'Database not configured'
      })
    }

    // Verify login
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Please log in first'
      })
    }

    const token = authHeader.split(' ')[1]

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.getUser(token)

    if (authError || !authData.user) {
      return res.status(401).json({
        error: 'Invalid or expired session'
      })
    }

    // Cancel only bookings belonging to this tourist
    // Pending and accepted bookings can be cancelled
    const { data: booking, error: bookingError } =
      await supabaseAdmin
        .from('bookings')
        .update({
          booking_status: 'cancelled'
        })
        .eq('id', req.params.id)
        .eq('tourist_user_id', authData.user.id)
        .in('booking_status', ['pending', 'accepted'])
        .select()
        .maybeSingle()

    if (bookingError) {
      return res.status(400).json({
        error: bookingError.message
      })
    }

    if (!booking) {
      return res.status(400).json({
        error: 'Booking cannot be cancelled'
      })
    }

    res.json({
      message: 'Booking cancelled successfully',
      booking
    })

  } catch (error) {
    console.error('Cancel booking error:', error)

    res.status(500).json({
      error: 'Internal server error'
    })
  }
})
export default router