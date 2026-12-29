import { Button } from '@/components/button'
import { ParticipantAvatar } from '@/components/participant-avatar'
import { useParticipantManager } from './hooks'
import type { ParticipantManagerProps } from './types'

export function ParticipantManager({
  participants,
  maxParticipants,
  isBusy,
  onAddParticipants,
  onRemoveParticipant,
  onEditParticipantLogo,
}: ParticipantManagerProps) {
  const { bulkInput, setBulkInput, remainingSlots, errorMessage, handleAddSubmit } =
    useParticipantManager({
      currentCount: participants.length,
      maxParticipants,
      onAddParticipants,
    })

  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1fr_1.3fr]">
      <form
        onSubmit={handleAddSubmit}
        className="space-y-4 rounded-md border border-slate-800 bg-slate-900 p-4 sm:p-5"
      >
        <div>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
            Tambah Peserta / Tim
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Tulis satu nama per baris untuk menambah beberapa tim sekaligus. Sisa slot:{' '}
            <span className="font-semibold text-slate-200">{remainingSlots}</span>.
          </p>
        </div>

        <textarea
          rows={6}
          value={bulkInput}
          onChange={(event) => setBulkInput(event.target.value)}
          disabled={remainingSlots === 0 || isBusy}
          placeholder={'Tim Alpha\nTim Bravo\nTim Charlie\nTim Delta'}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-50"
        />

        {errorMessage ? (
          <p className="text-xs text-rose-400">{errorMessage}</p>
        ) : null}

        <Button type="submit" disabled={remainingSlots === 0} isLoading={isBusy} className="w-full">
          Tambahkan Peserta
        </Button>
      </form>

      <div className="flex flex-col justify-between rounded-md border border-slate-800 bg-slate-900 p-4 sm:p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
                Daftar Peserta ({participants.length}/{maxParticipants})
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Urutan tetap sesuai pendaftaran. Atur posisi tanding di Preview Bracket.
              </p>
            </div>
          </div>

          {participants.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-500">
              Belum ada peserta. Tambahkan minimal 2 peserta untuk memulai turnamen.
            </div>
          ) : (
            <ul className="mt-4 max-h-80 divide-y divide-slate-800/80 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/60">
              {participants.map((participant, index) => (
                <li
                  key={participant.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-800 font-mono text-xs text-slate-300">
                      {index + 1}
                    </span>
                    <ParticipantAvatar
                      name={participant.name}
                      logoUrl={participant.logoUrl}
                      size="sm"
                    />
                    <span className="truncate text-slate-100">{participant.name}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onEditParticipantLogo(participant)}
                      className="text-xs text-indigo-300 hover:text-indigo-200 disabled:opacity-50"
                    >
                      {participant.logoUrl ? 'Ubah Logo' : '+ Logo/Flag'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onRemoveParticipant(participant.id)}
                      className="text-xs text-rose-400 hover:text-rose-300 disabled:opacity-50"
                    >
                      Hapus
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
