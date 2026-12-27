import { Router } from 'express'
import { supabaseAdmin } from '../config/supabase.js'

const router = Router()

// GET all active guides
router.get('/', async (req, res) => {
  try {
    if (!supabaseAdmin) {
      return res.status(503).json({
        error: 'Database not configured'
      })
    }

    const { city, language, max_price } = req.query

    let query = supabaseAdmin
      .from('guides')
      .select(`
        id,
        user_id,
        display_name,
        bio,
        city,
        languages,
        years_experience,
        hourly_rate,
        rating,
        review_count,
        photo_url,
        is_verified
      `)
      .eq('is_active', true)

    if (city) {
      query = query.ilike('city', `%${city}%`)
    }

    if (language) {
      query = query.contains('languages', [language])
    }

    if (max_price) {
      query = query.lte('hourly_rate', Number(max_price))
    }

    const { data, error } = await query.order(
      'rating',
      { ascending: false }
    )

    if (error) {
      console.error('Guides fetch error:', error.message)

      return res.status(400).json({
        error: error.message
      })
    }

    res.json({ guides: data })

  } catch (error) {
    console.error('Guides API error:', error)

    res.status(500).json({
      error: 'Unable to fetch guides'
    })
  }
})


// GET individual guide by ID
router.get('/:id', async (req, res) => {
  try {
    if (!supabaseAdmin) {
      return res.status(503).json({
        error: 'Database not configured'
      })
    }

    const { data, error } = await supabaseAdmin
      .from('guides')
      .select(`
        id,
        user_id,
        display_name,
        bio,
        city,
        languages,
        years_experience,
        hourly_rate,
        rating,
        review_count,
        photo_url,
        is_verified
      `)
      .eq('id', req.params.id)
      .single()

    if (error) {
      return res.status(404).json({
        error: 'Guide not found'
      })
    }

    res.json({ guide: data })

  } catch (error) {
    res.status(500).json({
      error: 'Unable to fetch guide'
    })
  }
})

export default router