import { Router } from 'express'
import { supabaseAdmin } from '../config/supabase.js'
const router = Router()
router.get('/', async (req,res)=>{
  if (!supabaseAdmin) return res.status(503).json({error:'Database not configured'})
  const { city, category, q } = req.query
  let query = supabaseAdmin.from('destinations').select('*').eq('is_active',true).order('name')
  if (city) query = query.ilike('city', `%${city}%`)
  if (category) query = query.eq('category', category)
  if (q) query = query.ilike('name', `%${q}%`)
  const {data,error}=await query
  if(error) return res.status(400).json({error:error.message})
  res.json({destinations:data})
})
router.get('/:id', async (req,res)=>{
  const {data,error}=await supabaseAdmin.from('destinations').select('*').eq('id',req.params.id).single()
  if(error) return res.status(404).json({error:'Destination not found'})
  res.json({destination:data})
})
export default router
