import { Router } from 'express'
import { supabaseAdmin } from '../config/supabase.js'
const router = Router()
router.get('/:id', async (req, res) => {
  if (!supabaseAdmin) {
    return res.status(503).json({
      error: 'Database not configured'
    })
  }

  const { data, error } = await supabaseAdmin
    .from('guides')
    .select(`
      id,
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
})
export default router
