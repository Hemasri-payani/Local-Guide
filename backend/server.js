import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'

import { supabaseAdmin } from './src/config/supabase.js'
import destinationRoutes from './src/routes/destinations.js'
import guideRoutes from './src/routes/guides.js'
import bookingRoutes from './src/routes/bookings.js'
import reviewRoutes from './src/routes/reviews.js'

const app = express()

app.use(helmet())

// Allowed frontend origins
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.FRONTEND_ORIGIN
].filter(Boolean)

// CORS configuration
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true)
        } else {
            callback(new Error('Not allowed by CORS'))
        }
    }
}))

app.use(express.json({ limit: '1mb' }))

app.use('/api', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300
}))

// Health check
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'LocalGuide API'
    })
})

// Home route
app.get('/', (_req, res) => {
    res.send('Welcome to LocalGuide API!')
})

// Database health check
app.get('/api/db-health', async (_req, res) => {
    try {
        if (!supabaseAdmin) {
            return res.status(503).json({
                status: 'error',
                message: 'Supabase configuration missing'
            })
        }

        const { data, error } = await supabaseAdmin
            .from('destinations')
            .select('id, name, city')
            .limit(5)

        if (error) {
            console.error('Supabase Error:', error.message)

            return res.status(500).json({
                status: 'error',
                message: error.message
            })
        }

        res.json({
            status: 'success',
            message: 'Supabase database connected successfully!',
            destinations: data
        })

    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        })
    }
})

// API routes
app.use('/api/destinations', destinationRoutes)
app.use('/api/guides', guideRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/reviews', reviewRoutes)

// Error handler
app.use((err, _req, res, _next) => {
    console.error(err)
    res.status(500).json({
        error: 'Internal server error'
    })
})

// Start server
const PORT = process.env.PORT || 5000

if (!supabaseAdmin) {
    console.warn('Supabase environment is not configured.')
}

app.listen(PORT, '0.0.0.0', () => {
    console.log(`LocalGuide API running on port ${PORT}`)
})