import { ParticipantAvatar } from '@/components/participant-avatar'
import { cn } from '@/utils/cn'
import { useStandingsBanner } from './hooks'
import type { StandingsBannerProps } from './types'

function getRankBadgeStyle(rankStart: number) {
  if (rankStart === 1) return 'bg-amber-400 text-slate-950'
  if (rankStart === 2) return 'bg-slate-300 text-slate-950'
  if (rankStart === 3) return 'bg-amber-700 text-amber-100'
  return 'bg-slate-800 text-slate-300'
}

function getRowTintStyle(rankStart: number) {
  if (rankStart === 1) return 'bg-amber-500/10'
  if (rankStart === 2) return 'bg-slate-400/10'
  if (rankStart === 3) return 'bg-orange-500/10'
  return ''
}

export function StandingsBanner({ matches, participants }: StandingsBannerProps) {
  const {
    participantMap,
    visiblePlacements,
    extraPlacements,
    isExpanded,
    toggleExpanded,
  } = useStandingsBanner(matches, participants)

  if (visiblePlacements.length === 0) return null

  const firstExtraRank = extraPlacements[0]?.rankStart
  const lastExtraRank = extraPlacements[extraPlacements.length - 1]?.rankEnd

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <span className="h-3.5 w-1 bg-indigo-500" aria-hidden="true" />
        <h2 className="font-display text-sm font-bold uppercase tracking-widest text-slate-200">
          Klasemen &amp; Urutan Juara
        </h2>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-800 bg-slate-900">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/70 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="w-24 px-4 py-2.5">Peringkat</th>
              <th className="px-4 py-2.5">Peserta</th>
              <th className="hidden px-4 py-2.5 text-right sm:table-cell">Tahap</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {visiblePlacements.map((entry, idx) => {
              const participant = entry.participantId
                ? (participantMap.get(entry.participantId) ?? null)
                : null

              return (
                <tr
                  key={`${entry.rankLabel}-${idx}`}
                  className={cn('transition-colors', getRowTintStyle(entry.rankStart))}
                >
                  <td className="px-4 py-2.5">
                    <span
                      className={cn(
                        'inline-flex min-w-8 items-center justify-center rounded-xs px-2 py-0.5 font-mono text-xs font-bold',
                        getRankBadgeStyle(entry.rankStart),
                      )}
                    >
                      {entry.rankLabel}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    {participant ? (
                      <div className="flex items-center gap-2.5">
                        <ParticipantAvatar
                          name={participant.name}
                          logoUrl={participant.logoUrl}
                          size="sm"
                        />
                        <span className="font-medium text-white">{participant.name}</span>
                      </div>
                    ) : (
                      <span className="italic text-slate-500">TBD</span>
                    )}
                  </td>
                  <td className="hidden px-4 py-2.5 text-right text-xs text-slate-400 sm:table-cell">
                    {entry.roundLabel}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {extraPlacements.length > 0 ? (
          <button
            type="button"
            onClick={toggleExpanded}
            className="flex w-full items-center justify-center gap-1.5 border-t border-slate-800 bg-slate-950/40 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800/70 hover:text-white"
          >
            <span>
              {isExpanded
                ? 'Sembunyikan peringkat bawah'
                : `Peringkat ${firstExtraRank} sampai ${lastExtraRank}`}
            </span>
            <span aria-hidden="true">{isExpanded ? '▴' : '▾'}</span>
          </button>
        ) : null}
      </div>
    </div>
  )
}
