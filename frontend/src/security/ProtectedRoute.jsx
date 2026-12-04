import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
  const token = localStorage.getItem('token')
  const savedUser = localStorage.getItem('user')

  if (!isLoggedIn || !token || !savedUser) {
    return <Navigate to="/signin" replace />
  }

  if (adminOnly) {
    try {
      const parsedUser = JSON.parse(savedUser)
      if (!parsedUser?.admin) {
        return <Navigate to="/" replace />
      }
    } catch {
      return <Navigate to="/signin" replace />
    }
  }

  return children
}