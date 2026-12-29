import { Navigate, Outlet, useLocation, useOutletContext } from 'react-router'
import { useAuth } from '@/hooks/use-auth'

export const POST_LOGIN_REDIRECT_KEY = 'arena-bracket-post-login-redirect'

export function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  const outletContext = useOutletContext()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <div className="flex items-center gap-3 text-sm">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
          Memuat sesi...
        </div>
      </div>
    )
  }

  if (!user) {
    const target = `${location.pathname}${location.search}`
    if (target && target !== '/login') {
      window.sessionStorage.setItem(POST_LOGIN_REDIRECT_KEY, target)
    }
    return <Navigate to="/login" replace />
  }

  return <Outlet context={outletContext} />
}
