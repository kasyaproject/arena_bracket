import { Link, useLocation } from 'react-router'
import { Button } from '@/components/button'
import { POST_LOGIN_REDIRECT_KEY } from '@/components/protected-route'
import { useAuth } from '@/hooks/use-auth'
import type { UnauthorizedPageProps } from './types'

export function UnauthorizedPage({
  title = 'Akses Tidak Diizinkan',
  description = 'Anda tidak memiliki izin untuk membuka atau mengubah halaman ini. Pastikan Anda masuk dengan akun yang berwenang atau memiliki link undangan.',
}: UnauthorizedPageProps) {
  const { user } = useAuth()
  const location = useLocation()

  function handlePrepareLogin() {
    const target = `${location.pathname}${location.search}`
    if (target && target !== '/login' && target !== '/unauthorized') {
      window.sessionStorage.setItem(POST_LOGIN_REDIRECT_KEY, target)
    }
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
      <div className="w-full rounded-md border border-slate-800 border-t-2 border-t-rose-500 bg-slate-900 p-6 sm:p-8">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-sm border border-rose-500/40 bg-rose-500/12 text-rose-400">
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </div>

        <span className="mt-4 inline-block rounded-xs border border-rose-500/40 bg-rose-500/12 px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-widest text-rose-300">
          Error 401 / 403
        </span>

        <h1 className="font-display mt-3 text-3xl font-extrabold uppercase tracking-wide text-white sm:text-4xl">
          {title}
        </h1>

        <p className="mt-2 text-sm text-slate-400">{description}</p>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          {!user ? (
            <Link to="/login" onClick={handlePrepareLogin}>
              <Button className="w-full sm:w-auto">Masuk dengan Google</Button>
            </Link>
          ) : null}
          <Link to="/">
            <Button variant={user ? 'primary' : 'secondary'} className="w-full sm:w-auto">
              Kembali ke Beranda
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
