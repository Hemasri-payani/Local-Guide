import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Compass, Menu } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Navbar() {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    async function loadUser(session) {
      if (!session?.user) {
        setUser(null)
        setRole(null)
        setLoading(false)
        return
      }

      setUser(session.user)

      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .maybeSingle()

      if (error) {
        console.error('Unable to load user role:', error.message)
      }

      setRole(data?.role || 'tourist')
      setLoading(false)
    }

    supabase.auth.getSession().then(({ data }) => {
      loadUser(data.session)
    })

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUser(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Logout error:', error.message)
      return
    }

    setUser(null)
    setRole(null)
    navigate('/login')
  }

  return (
    <header className="nav-wrap">
      <nav className="nav container">

        <Link to="/" className="brand">
          <span className="brand-mark">
            <Compass size={21} />
          </span>
          local<span>guide</span>
        </Link>

        <div className="nav-links">
          <NavLink to="/explore">Explore</NavLink>
          <NavLink to="/guides">Find guides</NavLink>
          <a href="#how-it-works">How it works</a>
        </div>

        <div className="nav-actions">

          {!loading && !user && (
            <>
              <Link className="become-link" to="/register?role=guide">
                Become a guide
              </Link>
              <Link className="btn btn-dark btn-small" to="/login">
                Log in
              </Link>
              <Link className="btn btn-small" to="/register">
                Register
              </Link>
            </>
          )}

          {!loading && user && role === 'tourist' && (
            <>
              <Link to="/my-bookings">My Bookings</Link>
              <button className="btn btn-dark btn-small" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          {!loading && user && role === 'guide' && (
            <>
              <Link to="/guide-dashboard">Guide Dashboard</Link>
              <button className="btn btn-dark btn-small" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          {!loading && user && role === 'admin' && (
            <button className="btn btn-dark btn-small" onClick={handleLogout}>
              Logout
            </button>
          )}

        </div>

        <details className="mobile-menu">
          <summary><Menu /></summary>
          <div>
            <Link to="/explore">Explore</Link>
            <Link to="/guides">Find guides</Link>

            {!loading && !user && (
              <>
                <Link to="/login">Log in</Link>
                <Link to="/register">Register</Link>
              </>
            )}

            {!loading && user && role === 'tourist' && (
              <Link to="/my-bookings">My Bookings</Link>
            )}

            {!loading && user && role === 'guide' && (
              <Link to="/guide-dashboard">Guide Dashboard</Link>
            )}

            {!loading && user && (
              <button onClick={handleLogout}>Logout</button>
            )}
          </div>
        </details>

      </nav>
    </header>
  )
}