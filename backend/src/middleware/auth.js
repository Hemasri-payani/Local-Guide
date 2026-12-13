import { supabaseAdmin } from '../config/supabase.js'

export async function requireUser(req,res,next) {
  try {
    if (!supabaseAdmin) return res.status(503).json({error:'Supabase is not configured'})
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return res.status(401).json({error:'Sign in is required'})
    const { data, error } = await supabaseAdmin.auth.getUser(token)
    if (error || !data.user) return res.status(401).json({error:'Invalid or expired session'})
    req.user = data.user
    next()
  } catch { res.status(401).json({error:'Could not verify session'}) }
}
