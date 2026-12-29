import { Button } from '@/components/button'
import { Modal } from '@/components/modal'
import { cn } from '@/utils/cn'
import type { ShareAccessModalProps } from './types'

export function ShareAccessModal({
  isOpen,
  tournament,
  editors,
  copiedShareLink,
  copiedEditLink,
  isBusy,
  onClose,
  onUpdateVisibility,
  onCopyShareLink,
  onCopyEditLink,
  onRegenerateEditLink,
  onRemoveEditor,
}: ShareAccessModalProps) {
  const viewerUrl = `${window.location.origin}/b/${tournament.slug}`
  const inviteUrl = tournament.editInviteToken
    ? `${window.location.origin}/invite/${tournament.editInviteToken}`
    : ''

  return (
    <Modal
      isOpen={isOpen}
      size="lg"
      title="Visibilitas & Akses Edit"
      description="Atur apakah turnamen tampil di tabel global dan bagikan akses edit ke panitia lain."
      onClose={onClose}
    >
      <div className="space-y-5">
        {/* Visibility selector */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Visibilitas Turnamen
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void onUpdateVisibility('public')}
              className={cn(
                'rounded-md border p-3 text-left transition-colors',
                tournament.visibility === 'public'
                  ? 'border-indigo-500 bg-indigo-500/15 text-white'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200',
              )}
            >
              <p className="text-sm font-semibold">Publik</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Tampil di tabel turnamen global &amp; bisa dilihat semua orang.
              </p>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => void onUpdateVisibility('private')}
              className={cn(
                'rounded-md border p-3 text-left transition-colors',
                tournament.visibility === 'private'
                  ? 'border-amber-500 bg-amber-500/15 text-white'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200',
              )}
            >
              <p className="text-sm font-semibold">Privat</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Tidak tampil di tabel global. Hanya yang punya link bisa melihat.
              </p>
            </button>
          </div>
        </div>

        {/* Private Viewer Link — only shown when tournament is private */}
        {tournament.visibility === 'private' ? (
          <div className="space-y-2 border-t border-slate-800 pt-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Link Penonton Privat
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Bagikan link ini agar penonton bisa melihat bracket privat tanpa login.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                readOnly
                value={viewerUrl}
                onFocus={(event) => event.currentTarget.select()}
                className="h-10 min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void onCopyShareLink()}
                className="h-10 shrink-0"
              >
                {copiedShareLink ? 'Tersalin!' : 'Salin Link'}
              </Button>
            </div>
          </div>
        ) : null}

        {/* Shareable Edit Link */}
        <div className="space-y-2 border-t border-slate-800 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Link Akses Edit (Panitia / Co-Editor)
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Siapa pun yang login dan membuka link ini akan mendapat akses edit turnamen ini.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              onFocus={(event) => event.currentTarget.select()}
              className="h-10 min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
            />
            <div className="flex shrink-0 gap-2">
              <Button size="sm" onClick={() => void onCopyEditLink()} className="h-10 flex-1 sm:flex-none">
                {copiedEditLink ? 'Tersalin!' : 'Salin Link'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={isBusy}
                onClick={() => void onRegenerateEditLink()}
                className="h-10"
              >
                Reset Link
              </Button>
            </div>
          </div>
        </div>

        {/* Collaborator Editors List */}
        <div className="space-y-2 border-t border-slate-800 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Editor Aktif ({editors.length})
          </p>

          {editors.length === 0 ? (
            <div className="rounded-md border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
              Belum ada editor lain. Bagikan Link Akses Edit di atas untuk mengundang panitia.
            </div>
          ) : (
            <ul className="divide-y divide-slate-800 rounded-md border border-slate-800 bg-slate-950/60">
              {editors.map((editor) => (
                <li
                  key={editor.userId}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-100">
                      {editor.userEmail ?? editor.userId}
                    </p>
                    <p className="text-[11px] text-slate-500">Akses Editor</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isBusy}
                    onClick={() => void onRemoveEditor(editor.userId)}
                    className="shrink-0 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                  >
                    Cabut Akses
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  )
}
