import { useState } from 'react'
import { BILLIARD_TYPE_ASSETS } from '@/assets/billiard'
import { BilliardRackHistory } from '@/components/games/billiard/rack-history'
import { Modal } from '@/components/modal'
import { getBilliardMatchMetadata } from '@/lib/game-profiles'
import { cn } from '@/utils/cn'
import { formatMatchSchedule } from '@/utils/format-date'
import type { BilliardMatchDetailModalProps } from './types'

export function BilliardMatchDetailModal({
  isOpen,
  match,
  participantA,
  participantB,
  tournamentDefaults,
  onClose,
}: BilliardMatchDetailModalProps) {
  const [selectedRackNumber, setSelectedRackNumber] = useState<number | null>(null)

  if (!isOpen || !match || !participantA || !participantB) return null

  const meta = getBilliardMatchMetadata(match.metadata, tournamentDefaults)
  const isSnooker = meta.discipline === 'Snooker'
  const unitLabel = isSnooker ? 'Frame' : 'Rack'
  const aWon = Boolean(match.winnerId && match.winnerId === participantA.id)
  const bWon = Boolean(match.winnerId && match.winnerId === participantB.id)

  const maxRacks = Math.max(meta.raceTo * 2 - 1, meta.racks.length)
  const rackByNum = new Map(meta.racks.map((r) => [r.rackNumber, r]))
  const displayedRacks =
    selectedRackNumber !== null
      ? meta.racks.filter((r) => r.rackNumber === selectedRackNumber)
      : meta.racks

  const scheduleLabel = formatMatchSchedule(match.scheduledAt)

  return (
    <Modal
      isOpen={isOpen}
      size="xl"
      title="Detail Pertandingan Billiard"
      description={`${meta.discipline} • Race to ${meta.raceTo}${meta.tableNumber ? ` • ${meta.tableNumber}` : ''}${scheduleLabel ? ` • ${scheduleLabel}` : ''}`}
      onClose={() => {
        setSelectedRackNumber(null)
        onClose()
      }}
    >
      <div className="space-y-4">
        {/* Match scoreboard header */}
        <div className="flex items-center justify-between gap-2 rounded-md border border-emerald-900/60 bg-emerald-950/30 p-3 sm:gap-3 sm:p-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white sm:text-sm">
              {participantA.name}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <img
              src={BILLIARD_TYPE_ASSETS[meta.discipline]}
              alt={meta.discipline}
              className="hidden h-7 w-7 rounded-md sm:block"
            />
            {match.winnerId ? (
              <span
                className={cn(
                  'rounded-xs px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider',
                  aWon
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300',
                )}
              >
                {aWon ? 'Win' : 'Lose'}
              </span>
            ) : null}
            <span className="rounded-md bg-slate-900 px-2.5 py-1 font-mono text-sm font-bold text-white sm:px-3 sm:py-1.5 sm:text-base">
              {match.scoreA ?? 0} - {match.scoreB ?? 0}
            </span>
            {match.winnerId ? (
              <span
                className={cn(
                  'rounded-xs px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider',
                  bWon
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300',
                )}
              >
                {bWon ? 'Win' : 'Lose'}
              </span>
            ) : null}
          </div>

          <div className="min-w-0 flex-1 text-right">
            <p className="truncate text-xs font-semibold text-white sm:text-sm">
              {participantB.name}
            </p>
          </div>
        </div>

        {/* Horizontal Rack Cards */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pilih {unitLabel}
            </p>
            {selectedRackNumber !== null ? (
              <button
                type="button"
                onClick={() => setSelectedRackNumber(null)}
                className="text-xs text-emerald-300 hover:text-emerald-200"
              >
                Tampilkan Semua {unitLabel}
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
            {Array.from({ length: maxRacks }, (_, idx) => {
              const rackNumber = idx + 1
              const rack = rackByNum.get(rackNumber)
              const isUnlocked = Boolean(rack)
              const isSelected = selectedRackNumber === rackNumber
              const winnerName =
                rack?.winnerSide === 'A'
                  ? participantA.name
                  : rack?.winnerSide === 'B'
                    ? participantB.name
                    : null
              const ballCount = rack ? rack.pottedByA.length + rack.pottedByB.length : 0

              return (
                <button
                  key={rackNumber}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() =>
                    setSelectedRackNumber((prev) => (prev === rackNumber ? null : rackNumber))
                  }
                  className={cn(
                    'flex flex-col justify-between rounded-xl border p-2.5 text-left transition-all',
                    !isUnlocked &&
                      'cursor-not-allowed border-slate-800/60 bg-slate-950/40 opacity-45',
                    isUnlocked &&
                      !isSelected &&
                      'border-slate-800 bg-slate-900/80 hover:border-emerald-500/60',
                    isSelected &&
                      'border-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-400/50',
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-xs font-bold text-white">
                      {unitLabel} {rackNumber}
                    </span>
                    {!isUnlocked ? (
                      <span className="text-[10px] text-slate-500">Terkunci</span>
                    ) : winnerName ? (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                        Selesai
                      </span>
                    ) : (
                      <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-rose-300">
                        LIVE
                      </span>
                    )}
                  </div>
                  <div className="mt-2">
                    <p className="truncate text-[11px] font-medium text-slate-300">
                      {winnerName ? `✓ ${winnerName}` : isUnlocked ? 'Berlangsung' : '-'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {ballCount > 0 ? `${ballCount} bola` : '0 bola'}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Liquipedia-style per-rack detail */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Rincian Bola Masuk {selectedRackNumber ? `${unitLabel} ${selectedRackNumber}` : `per ${unitLabel}`}
          </h3>
          <BilliardRackHistory
            racks={displayedRacks}
            discipline={meta.discipline}
            participantAName={participantA.name}
            participantBName={participantB.name}
            activeRackNumber={selectedRackNumber ?? undefined}
            onSelectRack={(num) =>
              setSelectedRackNumber((prev) => (prev === num ? null : num))
            }
          />
        </div>
      </div>
    </Modal>
  )
}
