import { Router } from 'express'
import { supabaseAdmin } from '../config/supabase.js'

const router = Router()


// ==========================================
// 1. SUBMIT A REVIEW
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

        // Check tourist role
        const { data: profile, error: profileError } =
            await supabaseAdmin
                .from('profiles')
                .select('role')
                .eq('id', authData.user.id)
                .maybeSingle()

        if (profileError || !profile) {
            return res.status(400).json({
                error: 'Tourist profile not found'
            })
        }

        if (profile.role !== 'tourist') {
            return res.status(403).json({
                error: 'Only tourists can submit reviews'
            })
        }

        const { booking_id, rating, comment } = req.body

        // Validate input
        if (!booking_id || rating === undefined) {
            return res.status(400).json({
                error: 'Booking ID and rating are required'
            })
        }

        const numericRating = Number(rating)

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                error: 'Rating must be between 1 and 5'
            })
        }

        if (comment !== undefined && comment !== null &&
            typeof comment !== 'string') {
            return res.status(400).json({
                error: 'Comment must be text'
            })
        }

        if (typeof comment === 'string' && comment.length > 1000) {
            return res.status(400).json({
                error: 'Comment cannot exceed 1000 characters'
            })
        }

        // Find the booking
        const { data: booking, error: bookingError } =
            await supabaseAdmin
                .from('bookings')
                .select('id, tourist_user_id, guide_id, booking_status')
                .eq('id', booking_id)
                .maybeSingle()

        if (bookingError) {
            return res.status(400).json({
                error: bookingError.message
            })
        }

        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            })
        }

        // Check booking ownership
        if (booking.tourist_user_id !== authData.user.id) {
            return res.status(403).json({
                error: 'You cannot review another tourist booking'
            })
        }

        // Only completed bookings can be reviewed
        if (booking.booking_status !== 'completed') {
            return res.status(400).json({
                error: 'Only completed bookings can be reviewed'
            })
        }

        // Insert review
        const { data: review, error: reviewError } =
            await supabaseAdmin
                .from('reviews')
                .insert([{
                    booking_id,
                    tourist_user_id: authData.user.id,
                    guide_id: booking.guide_id,
                    rating: numericRating,
                    comment: comment?.trim() || null
                }])
                .select()
                .single()

        if (reviewError) {
            return res.status(400).json({
                error: reviewError.message
            })
        }

        // Recalculate guide rating
        const { data: ratings, error: ratingsError } =
            await supabaseAdmin
                .from('reviews')
                .select('rating')
                .eq('guide_id', booking.guide_id)

        if (!ratingsError && ratings?.length) {
            const averageRating =
                ratings.reduce((sum, item) => sum + Number(item.rating), 0)
                / ratings.length

            await supabaseAdmin
                .from('guides')
                .update({
                    rating: Number(averageRating.toFixed(2)),
                    review_count: ratings.length
                })
                .eq('id', booking.guide_id)
        }

        res.status(201).json({
            message: 'Review submitted successfully',
            review
        })

    } catch (error) {
        console.error('Submit review error:', error)

        res.status(500).json({
            error: 'Internal server error'
        })
    }
})


// ==========================================
// 2. GET REVIEWS FOR A GUIDE
// ==========================================

router.get('/guide/:guideId', async (req, res) => {
    try {
        if (!supabaseAdmin) {
            return res.status(503).json({
                error: 'Database not configured'
            })
        }

        const { data: reviews, error } = await supabaseAdmin
            .from('reviews')
            .select(`
                id,
                tourist_user_id,
                rating,
                comment,
                created_at
            `)
            .eq('guide_id', req.params.guideId)
            .order('created_at', { ascending: false })

        if (error) {
            return res.status(400).json({
                error: error.message
            })
        }

        // Get tourist names
        let touristProfiles = []

        if (reviews.length > 0) {
            const touristIds = [
                ...new Set(reviews.map(review => review.tourist_user_id))
            ]

            const { data: profiles, error: profilesError } =
                await supabaseAdmin
                    .from('profiles')
                    .select('id, full_name')
                    .in('id', touristIds)

            if (profilesError) {
                return res.status(400).json({
                    error: profilesError.message
                })
            }

            touristProfiles = profiles || []
        }

        const result = reviews.map(review => ({
            ...review,
            tourist_name:
                touristProfiles.find(
                    profile => profile.id === review.tourist_user_id
                )?.full_name || 'Tourist'
        }))

        res.json({
            reviews: result
        })

    } catch (error) {
        console.error('Get reviews error:', error)

        res.status(500).json({
            error: 'Internal server error'
        })
    }
})


export default router