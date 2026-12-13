import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function ProtectedRoute({ children, allowedRoles }) {
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState(null)

  useEffect(() => {
    let active = true

    async function checkUser() {
      const { data: sessionData } = await supabase.auth.getSession()
      const user = sessionData.session?.user

      if (!user) {
        if (active) {
          setUserRole(null)
          setLoading(false)
        }
        return
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle()

      if (active) {
        setUserRole(error ? null : profile?.role || null)
        setLoading(false)
      }
    }

    checkUser()

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return <main className="container page-section">Checking access...</main>
  }

  if (!userRole) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(userRole)) {
    return <Navigate to="/" replace />
  }

  return children
}