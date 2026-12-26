import { Routes, Route, Link } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Guides from './pages/Guides'
import GuideProfile from './pages/GuideProfile'
import Booking from './pages/Booking'
import Auth from './pages/Auth'
import MyBookings from './pages/MyBookings'
import GuideDashboard from './pages/GuideDashboard'
import ProtectedRoute from './components/ProtectedRoute'
import DestinationDetails from './pages/DestinationDetails'

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Link to="/" className="brand brand-footer">
            ◈ local<span>guide</span>
          </Link>
          <p>Travel with curiosity. Discover with locals.</p>
        </div>

        <div>
          <b>Discover</b>
          <Link to="/explore">Destinations</Link>
          <Link to="/guides">Local guides</Link>
        </div>

        <div>
          <b>Join us</b>
          <Link to="/register?role=guide">Become a guide</Link>
          <Link to="/register">Create account</Link>
        </div>

        <small>
          © {new Date().getFullYear()} LocalGuide. Built for meaningful travel.
        </small>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/destination/:id" element={<DestinationDetails />} />
        <Route path="/guides" element={<Guides />} />
        <Route path="/guides/:id" element={<GuideProfile />} />
        <Route path="/book/:id" element={<Booking />} />
        <Route
  path="/my-bookings"
  element={
    <ProtectedRoute allowedRoles={['tourist']}>
      <MyBookings />
    </ProtectedRoute>
  }
/>
        <Route
  path="/guide-dashboard"
  element={
    <ProtectedRoute allowedRoles={['guide']}>
      <GuideDashboard />
    </ProtectedRoute>
  }
/>
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />

        <Route
          path="*"
          element={
            <main className="container page-section">
              <h1>Page not found</h1>
              <Link to="/">Return home</Link>
            </main>
          }
        />
      </Routes>

      <Footer />
    </>
  )
}
