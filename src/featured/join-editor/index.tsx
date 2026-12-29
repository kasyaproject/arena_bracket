import { Link } from 'react-router'
import { Button } from '@/components/button'
import { useJoinEditor } from './hooks'

export function JoinEditorPage() {
  const { errorMessage } = useJoinEditor()

  if (errorMessage) {
    return (
      <div className="mx-auto max-w-md rounded-md border border-rose-500/40 bg-rose-500/10 p-6 text-center">
        <h1 className="font-display text-xl font-bold uppercase tracking-wide text-white">
          Gagal Menerima Akses Edit
        </h1>
        <p className="mt-2 text-sm text-rose-300">{errorMessage}</p>
        <div className="mt-5 flex justify-center">
          <Link to="/">
            <Button variant="secondary" size="sm">
              Kembali ke Beranda
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-3 rounded-md border border-slate-800 bg-slate-900 p-8 text-center">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      <p className="text-sm font-medium text-slate-200">
        Memverifikasi link akses editor...
      </p>
    </div>
  )
}
