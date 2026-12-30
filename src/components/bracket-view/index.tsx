import { MatchCard } from '@/components/match-card'
import { getGameProfile } from '@/lib/game-profiles'
import type { Match } from '@/types'
import { cn } from '@/utils/cn'
import { isByeMatch, useBracketView } from './hooks'
import type { RoundColumn } from './hooks'
import type { BracketViewProps } from './types'

export function BracketView({
  tournament,
  participants,
  matches,
  matchGames,
  editable = false,
  onSelectMatch,
  onSwapParticipants,
  bracketRef,
}: BracketViewProps) {
  const {
    participantMap,
    isDoubleElim,
    upperRounds,
    lowerRounds,
    grandFinalMatch,
    thirdPlaceMatch,
    getGames,
    roundsContainerRef,
    registerMatchElement,
    connectors,
    canvasSize,
    draggingParticipantId,
    dragOverParticipantId,
    touchSeedGhost,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
    handleTouchStartParticipant,
  } = useBracketView(participants, matches, matchGames, onSwapParticipants)

  const canDragSeeds = Boolean(onSwapParticipants)
  const gameProfile = getGameProfile(tournament.game)
  const isBilliard = gameProfile.key === 'billiard'

  if (upperRounds.length === 0 && !grandFinalMatch) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
        Bracket belum dibuat. Tambahkan minimal 2 peserta lalu klik &ldquo;Mulai Turnamen&rdquo;.
      </div>
    )
  }

  function renderMatchNode(match: Match, allowDrag: boolean) {
    return (
      <div
        key={match.id}
        ref={(node) => registerMatchElement(match.id, node)}
        className="relative flex items-center"
      >
        <MatchCard
          match={match}
          participantA={
            match.participantAId ? (participantMap.get(match.participantAId) ?? null) : null
          }
          participantB={
            match.participantBId ? (participantMap.get(match.participantBId) ?? null) : null
          }
          games={getGames(match.id)}
          scoreFormat={tournament.scoreFormat}
          gameName={tournament.game}
          tournamentMetadata={tournament.metadata}
          defaultBestOf={tournament.bestOf}
          editable={editable}
          onSelectMatch={onSelectMatch}
          draggableParticipants={allowDrag && canDragSeeds}
          draggingParticipantId={draggingParticipantId}
          dragOverParticipantId={dragOverParticipantId}
          onDragStartParticipant={handleDragStart}
          onDragOverParticipant={handleDragOver}
          onDragLeaveParticipant={handleDragLeave}
          onDropParticipant={handleDrop}
          onDragEndParticipant={handleDragEnd}
          onTouchStartParticipant={handleTouchStartParticipant}
        />
      </div>
    )
  }

  function renderRoundColumns(columns: RoundColumn[], allowDrag: boolean) {
    return (
      <div className="flex items-stretch gap-9">
        {columns.map((roundGroup) => {
          const isFirstRoundWithByes =
            roundGroup.round === 1 && roundGroup.matches.some((m) => isByeMatch(m))

          if (isFirstRoundWithByes) {
            const pairs: Array<{ key: string; visible: Match[] }> = []
            for (let i = 0; i < roundGroup.matches.length; i += 2) {
              const first = roundGroup.matches[i]
              const second = roundGroup.matches[i + 1]
              const visible = [first, second].filter(
                (m): m is Match => Boolean(m && !isByeMatch(m)),
              )
              pairs.push({
                key: first?.id ?? `pair-${i}`,
                visible,
              })
            }

            return (
              <div key={roundGroup.round} className="relative z-10 flex flex-col">
                <div className="mb-2.5 text-center">
                  <span className="inline-block rounded-xs border border-slate-800 bg-slate-900 px-2.5 py-0.5 font-display text-[11px] font-bold uppercase tracking-widest text-slate-300">
                    {roundGroup.label}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-around gap-3.5">
                  {pairs.map((pair) =>
                    pair.visible.length === 0 ? (
                      <div key={pair.key} className="h-[56px] w-48" aria-hidden="true" />
                    ) : (
                      <div key={pair.key} className="flex flex-col justify-center gap-2.5">
                        {pair.visible.map((match) => renderMatchNode(match, allowDrag))}
                      </div>
                    ),
                  )}
                </div>
              </div>
            )
          }

          return (
            <div key={roundGroup.round} className="relative z-10 flex flex-col">
              <div className="mb-2.5 text-center">
                <span className="inline-block rounded-xs border border-slate-800 bg-slate-900 px-2.5 py-0.5 font-display text-[11px] font-bold uppercase tracking-widest text-slate-300">
                  {roundGroup.label}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-around gap-3.5">
                {roundGroup.matches.map((match) => renderMatchNode(match, allowDrag))}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      <p className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500 sm:hidden">
        <span>Bracket Turnamen</span>
        <span>Geser ke samping →</span>
      </p>
      <div className="-mx-3 overflow-x-auto px-3 pb-3 touch-pan-x sm:mx-0 sm:px-0">
        <div
          ref={bracketRef}
          className={cn(
            'inline-flex min-w-full flex-col gap-4 rounded-md border border-slate-800 bg-slate-950 p-3 sm:p-4',
            isBilliard && 'billiard-felt-canvas border-sky-700/60',
          )}
        >
        <div ref={roundsContainerRef} className="relative flex items-stretch gap-9">
          {canvasSize.width > 0 && canvasSize.height > 0 ? (
            <svg
              width={canvasSize.width}
              height={canvasSize.height}
              className="pointer-events-none absolute inset-0 z-0 overflow-visible"
              aria-hidden="true"
            >
              {connectors.map((connector) => (
                <path
                  key={connector.id}
                  d={connector.path}
                  fill="none"
                  stroke={
                    connector.isDecided
                      ? gameProfile.theme.connectorDecidedColor
                      : gameProfile.theme.connectorPendingColor
                  }
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  opacity={connector.isDecided ? 0.9 : 0.8}
                />
              ))}
            </svg>
          ) : null}

          {isDoubleElim ? (
            <>
              <div className="relative z-10 flex flex-col gap-6">
                {upperRounds.length > 0 ? (
                  <div>
                    <div className="mb-2">
                      <span className="inline-block rounded-xs border border-indigo-500/40 bg-indigo-500/12 px-2 py-0.5 font-display text-[11px] font-bold uppercase tracking-widest text-indigo-300">
                        Upper Bracket
                      </span>
                    </div>
                    {renderRoundColumns(upperRounds, true)}
                  </div>
                ) : null}

                {lowerRounds.length > 0 ? (
                  <div className="border-t border-slate-800 pt-4">
                    <div className="mb-2">
                      <span className="inline-block rounded-xs border border-rose-500/40 bg-rose-500/12 px-2 py-0.5 font-display text-[11px] font-bold uppercase tracking-widest text-rose-300">
                        Lower Bracket
                      </span>
                    </div>
                    {renderRoundColumns(lowerRounds, false)}
                  </div>
                ) : null}
              </div>

              {grandFinalMatch ? (
                <div className="relative z-10 flex flex-col justify-center">
                  <div className="mb-2.5 text-center">
                    <span className="inline-block rounded-xs border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 font-display text-[11px] font-bold uppercase tracking-widest text-amber-300">
                      Grand Final
                    </span>
                  </div>
                  {renderMatchNode(grandFinalMatch, false)}
                </div>
              ) : null}
            </>
          ) : (
            renderRoundColumns(upperRounds, true)
          )}
        </div>

        {thirdPlaceMatch ? (
          <div className="border-t border-slate-800 pt-3.5">
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-block rounded-xs border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 font-display text-[11px] font-bold uppercase tracking-widest text-amber-300">
                Perebutan Juara 3
              </span>
            </div>
            <MatchCard
              match={thirdPlaceMatch}
              participantA={
                thirdPlaceMatch.participantAId
                  ? (participantMap.get(thirdPlaceMatch.participantAId) ?? null)
                  : null
              }
              participantB={
                thirdPlaceMatch.participantBId
                  ? (participantMap.get(thirdPlaceMatch.participantBId) ?? null)
                  : null
              }
              games={getGames(thirdPlaceMatch.id)}
              scoreFormat={tournament.scoreFormat}
              gameName={tournament.game}
              tournamentMetadata={tournament.metadata}
              defaultBestOf={tournament.bestOf}
              editable={editable}
              onSelectMatch={onSelectMatch}
            />
          </div>
        ) : null}
        </div>
      </div>

      {/* Floating participant ghost for mobile touch seeding DnD */}
      {touchSeedGhost ? (
        <div
          className="pointer-events-none fixed z-[70] -translate-x-1/2 -translate-y-1/2 rounded-md border border-indigo-400 bg-slate-900/95 px-3 py-1.5 text-xs font-semibold text-white shadow-2xl"
          style={{ left: touchSeedGhost.x, top: touchSeedGhost.y }}
          aria-hidden="true"
        >
          ⋮⋮ {touchSeedGhost.name}
        </div>
      ) : null}
    </div>
  )
}
