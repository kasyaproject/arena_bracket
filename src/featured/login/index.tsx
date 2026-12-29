import { Navigate } from 'react-router'
import { Button } from '@/components/button'
import { useLogin } from './hooks'

export function LoginPage() {
  const { isAuthenticated, isCheckingAuth, isSubmitting, errorMessage, handleGoogleLogin } =
    useLogin()

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <span className="text-sm">Memeriksa sesi...</span>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500 text-lg font-bold text-white shadow-lg shadow-indigo-500/30">
            AB
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">Arena Bracket</h1>
          <p className="mt-2 text-sm text-slate-400">
            Masuk sebagai panitia untuk membuat dan mengelola bracket turnamen.
          </p>
        </div>

        {errorMessage ? (
          <div className="mt-5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {errorMessage}
          </div>
        ) : null}

        <div className="mt-6">
          <Button
            size="lg"
            isLoading={isSubmitting}
            onClick={handleGoogleLogin}
            className="w-full bg-white text-slate-900 hover:bg-slate-100 active:bg-slate-200"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            Login dengan Google
          </Button>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Penonton tidak perlu login — cukup buka link share bracket.
        </p>
      </div>
    </div>
  )
}
