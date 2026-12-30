import { ChevronDown, Trophy } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { ParticipantAvatar } from '@/components/participant-avatar'
import { cn } from '@/utils/cn'
import { getPrizeForRank } from '@/utils/prize-pool'
import { useStandingsBanner } from './hooks'
import type { StandingsBannerProps } from './types'

function getRankBadgeStyle(rankStart: number) {
  if (rankStart === 1) return 'bg-[#fbbf24] text-[#0f172a]'
  if (rankStart === 2) return 'bg-[#cbd5e1] text-[#0f172a]'
  if (rankStart === 3) return 'bg-[#b45309] text-[#fef3c7]'
  return 'bg-slate-800 text-slate-300'
}

function getRowTintStyle(rankStart: number) {
  if (rankStart === 1) return 'bg-amber-500/10'
  if (rankStart === 2) return 'bg-slate-400/10'
  if (rankStart === 3) return 'bg-orange-500/10'
  return ''
}

export function StandingsBanner({
  matches,
  participants,
  prizePool,
  prizeCurrency = 'IDR',
  prizeDistribution,
  actionSlot,
}: StandingsBannerProps) {
  const {
    participantMap,
    topPlacements,
    extraPlacements,
    isExpanded,
    toggleExpanded,
  } = useStandingsBanner(matches, participants)

  if (topPlacements.length === 0 && extraPlacements.length === 0) return null

  const firstExtraRank = extraPlacements[0]?.rankStart
  const lastExtraRank = extraPlacements[extraPlacements.length - 1]?.rankEnd

  const gridColsClass = 'grid-cols-[5rem_1fr_auto] sm:grid-cols-[6rem_1fr_auto]'

  function renderRow(
    entry: (typeof topPlacements)[number],
    idx: number,
  ) {
    const participant = entry.participantId
      ? (participantMap.get(entry.participantId) ?? null)
      : null
    const prizeText = prizeDistribution
      ? getPrizeForRank(prizeDistribution, entry.rankLabel, prizeCurrency)
      : null

    return (
      <div
        key={`${entry.rankLabel}-${idx}`}
        className={cn(
          'grid items-center gap-2 px-4 py-2.5 text-sm transition-colors',
          gridColsClass,
          getRowTintStyle(entry.rankStart),
        )}
      >
        <div>
          <span
            className={cn(
              'inline-flex min-w-8 items-center justify-center rounded-xs px-2 py-0.5 font-mono text-xs font-bold',
              getRankBadgeStyle(entry.rankStart),
            )}
          >
            {entry.rankLabel}
          </span>
        </div>

        <div className="min-w-0">
          {participant ? (
            <div className="flex items-center gap-2.5">
              <ParticipantAvatar
                name={participant.name}
                logoUrl={participant.logoUrl}
                size="sm"
              />
              <span className="truncate font-medium text-white">{participant.name}</span>
            </div>
          ) : (
            <span className="italic text-slate-500">TBD</span>
          )}
        </div>

        <div className="text-right font-mono text-xs font-semibold text-amber-300">
          {prizeText ?? <span className="text-slate-600">-</span>}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-3.5 w-1 bg-indigo-500" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold uppercase tracking-widest text-slate-200">
            Peringkat Akhir
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {prizePool ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/12 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
              <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Prizepool: {prizePool}</span>
            </span>
          ) : null}
          {actionSlot}
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-800 bg-slate-900">
        {/* Table Header */}
        <div
          className={cn(
            'grid gap-2 border-b border-slate-800 bg-slate-950/70 px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400',
            gridColsClass,
          )}
        >
          <span>Peringkat</span>
          <span>Peserta</span>
          <span className="text-right">Hadiah</span>
        </div>

        {/* Always-visible Top 4 rows */}
        <div className="divide-y divide-slate-800/80">
          {topPlacements.map((entry, idx) => renderRow(entry, idx))}
        </div>

        {/* Animated Accordion Extra Placements (5..N) */}
        <AnimatePresence initial={false}>
          {isExpanded && extraPlacements.length > 0 ? (
            <motion.div
              key="extra-placements"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-slate-800/80"
            >
              <div className="divide-y divide-slate-800/80">
                {extraPlacements.map((entry, idx) => renderRow(entry, idx))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {extraPlacements.length > 0 ? (
          <button
            type="button"
            onClick={toggleExpanded}
            aria-expanded={isExpanded}
            className="flex w-full items-center justify-center gap-1.5 border-t border-slate-800 bg-slate-950/50 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-800/80 hover:text-slate-100"
          >
            <span>
              {isExpanded
                ? 'Sembunyikan peringkat bawah'
                : `Peringkat ${firstExtraRank} sampai ${lastExtraRank}`}
            </span>
            <motion.span
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className="inline-flex shrink-0"
              aria-hidden="true"
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </motion.span>
          </button>
        ) : null}
      </div>
    </div>
  )
}
