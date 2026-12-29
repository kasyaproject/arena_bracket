import { POOL_BALL_ASSETS, SNOOKER_BALL_ASSETS } from '@/assets/billiard'
import { calculateSnookerPoints } from '@/lib/game-profiles'
import { cn } from '@/utils/cn'
import type { BilliardRackHistoryProps } from './types'

export function BilliardRackHistory({
  racks,
  discipline,
  participantAName,
  participantBName,
  activeRackNumber,
  onSelectRack,
}: BilliardRackHistoryProps) {
  const isSnooker = discipline === 'Snooker'

  if (racks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-500">
        Belum ada rincian {isSnooker ? 'frame' : 'rack'} yang tercatat.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-slate-800/80 bg-slate-900/70 px-3 py-2 text-[11px] font-semibold text-slate-400">
        <span className="truncate text-emerald-300">{participantAName}</span>
        <span className="px-3 text-center uppercase tracking-wider text-slate-500">
          {isSnooker ? 'Frame' : 'Rack'}
        </span>
        <span className="truncate text-right text-amber-300">{participantBName}</span>
      </div>

      <div className="divide-y divide-slate-800/80">
        {racks.map((rack) => {
          const isSelected = activeRackNumber === rack.rackNumber
          const aWon = rack.winnerSide === 'A'
          const bWon = rack.winnerSide === 'B'
          const hasWinner = aWon || bWon
          const snookerPtsA = isSnooker ? calculateSnookerPoints(rack.pottedByA) : null
          const snookerPtsB = isSnooker ? calculateSnookerPoints(rack.pottedByB) : null

          return (
            <div
              key={rack.rackNumber}
              role={onSelectRack ? 'button' : undefined}
              tabIndex={onSelectRack ? 0 : undefined}
              onClick={onSelectRack ? () => onSelectRack(rack.rackNumber) : undefined}
              onKeyDown={
                onSelectRack
                  ? (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onSelectRack(rack.rackNumber)
                      }
                    }
                  : undefined
              }
              className={cn(
                'grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 py-2.5 transition-colors',
                onSelectRack && 'cursor-pointer hover:bg-slate-800/50',
                isSelected && 'bg-emerald-500/10',
              )}
            >
              {/* Left side: W/L badge + Player A balls */}
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold',
                    aWon && 'bg-emerald-600 text-white',
                    bWon && 'bg-rose-700/85 text-rose-100',
                    !hasWinner && 'bg-slate-800 text-slate-500',
                  )}
                >
                  {aWon ? 'W' : bWon ? 'L' : '-'}
                </span>

                <div className="flex min-w-0 flex-wrap items-center gap-1">
                  {rack.pottedByA.length === 0 ? (
                    <span className="text-[11px] text-slate-600">-</span>
                  ) : (
                    rack.pottedByA.map((key, idx) => (
                      <img
                        key={`${key}-${idx}`}
                        src={
                          isSnooker
                            ? SNOOKER_BALL_ASSETS[key as keyof typeof SNOOKER_BALL_ASSETS]
                            : POOL_BALL_ASSETS[Number(key) as keyof typeof POOL_BALL_ASSETS]
                        }
                        alt={`Bola ${key}`}
                        className="h-6 w-6"
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Center: Rack/Frame label (+ snooker points) */}
              <div className="shrink-0 text-center">
                <span className="block font-mono text-xs font-semibold text-slate-300">
                  {isSnooker ? `Frame ${rack.rackNumber}` : `Rack ${rack.rackNumber}`}
                </span>
                {isSnooker && (snookerPtsA! > 0 || snookerPtsB! > 0) ? (
                  <span className="block font-mono text-[10px] text-slate-400">
                    {snookerPtsA} - {snookerPtsB}
                  </span>
                ) : null}
              </div>

              {/* Right side: Player B balls + W/L badge */}
              <div className="flex min-w-0 items-center justify-end gap-2.5">
                <div className="flex min-w-0 flex-wrap items-center justify-end gap-1">
                  {rack.pottedByB.length === 0 ? (
                    <span className="text-[11px] text-slate-600">-</span>
                  ) : (
                    rack.pottedByB.map((key, idx) => (
                      <img
                        key={`${key}-${idx}`}
                        src={
                          isSnooker
                            ? SNOOKER_BALL_ASSETS[key as keyof typeof SNOOKER_BALL_ASSETS]
                            : POOL_BALL_ASSETS[Number(key) as keyof typeof POOL_BALL_ASSETS]
                        }
                        alt={`Bola ${key}`}
                        className="h-6 w-6"
                      />
                    ))
                  )}
                </div>

                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold',
                    bWon && 'bg-emerald-600 text-white',
                    aWon && 'bg-rose-700/85 text-rose-100',
                    !hasWinner && 'bg-slate-800 text-slate-500',
                  )}
                >
                  {bWon ? 'W' : aWon ? 'L' : '-'}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
