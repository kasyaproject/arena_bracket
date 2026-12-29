import { Link } from 'react-router'
import { Button } from '@/components/button'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
      <div className="w-full rounded-md border border-slate-800 border-t-2 border-t-indigo-500 bg-slate-900 p-6 sm:p-8">
        <span className="inline-block rounded-xs border border-indigo-500/40 bg-indigo-500/12 px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-widest text-indigo-400">
          Error 404
        </span>

        <h1 className="font-display mt-4 text-4xl font-extrabold uppercase tracking-wide text-white sm:text-5xl">
          Halaman Tidak Ditemukan
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Halaman atau turnamen yang Anda cari mungkin sudah dihapus, dipindahkan, atau alamat URL
          tidak valid.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link to="/">
            <Button className="w-full sm:w-auto">Kembali ke Beranda</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
