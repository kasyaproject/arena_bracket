import { ParticipantAvatar } from '@/components/participant-avatar'
import {
  getBilliardMatchMetadata,
  getBilliardTournamentMetadata,
  getGameProfile,
} from '@/lib/game-profiles'
import { cn } from '@/utils/cn'
import { formatMatchSchedule } from '@/utils/format-date'
import { BilliardMatchCard } from '@/components/games/billiard'
import type { MatchCardProps } from './types'

export function MatchCard({
  match,
  participantA,
  participantB,
  games,
  scoreFormat,
  gameName = '',
  tournamentMetadata,
  defaultBestOf = null,
  editable = false,
  onSelectMatch,
  draggableParticipants = false,
  draggingParticipantId = null,
  dragOverParticipantId = null,
  onDragStartParticipant,
  onDragOverParticipant,
  onDragLeaveParticipant,
  onDropParticipant,
  onDragEndParticipant,
  onTouchStartParticipant,
}: MatchCardProps) {
  const gameProfile = getGameProfile(gameName)
  if (gameProfile.key === 'billiard') {
    const tournamentDefaults = getBilliardTournamentMetadata(tournamentMetadata)
    const meta = getBilliardMatchMetadata(match.metadata, tournamentDefaults)
    return (
      <BilliardMatchCard
        match={match}
        participantA={participantA}
        participantB={participantB}
        meta={meta}
        editable={editable}
        onSelectMatch={onSelectMatch}
        draggableParticipants={draggableParticipants}
        draggingParticipantId={draggingParticipantId}
        dragOverParticipantId={dragOverParticipantId}
        onDragStartParticipant={onDragStartParticipant}
        onDragOverParticipant={onDragOverParticipant}
        onDragLeaveParticipant={onDragLeaveParticipant}
        onDropParticipant={onDropParticipant}
        onDragEndParticipant={onDragEndParticipant}
        onTouchStartParticipant={onTouchStartParticipant}
      />
    )
  }

  const effectiveBestOf = match.bestOf ?? defaultBestOf ?? 3
  const isBye =
    match.bracketSection === 'upper' &&
    match.round === 1 &&
    !match.isThirdPlace &&
    Boolean(participantA) !== Boolean(participantB)

  const canEdit = Boolean(editable && !isBye && onSelectMatch)
  const hasBothPlayers = Boolean(participantA && participantB)
  const canDragRound = Boolean(draggableParticipants && !match.isThirdPlace)

  const aWon = Boolean(match.winnerId && match.winnerId === match.participantAId)
  const bWon = Boolean(match.winnerId && match.winnerId === match.participantBId)

  const completedGames = games.filter((g) => Boolean(g.winnerId))
  const scheduleLabel = formatMatchSchedule(match.scheduledAt)

  function renderRow(
    slot: 'A' | 'B',
    participant: typeof participantA,
    score: number | null,
    isWinner: boolean,
    isOtherBye: boolean,
  ) {
    const isDraggable = Boolean(canDragRound && participant)
    const isDragging = Boolean(participant && draggingParticipantId === participant.id)
    const isDragOver = Boolean(
      participant &&
        dragOverParticipantId === participant.id &&
        draggingParticipantId !== participant.id,
    )

    return (
      <div
        data-slot={slot}
        data-seed-participant-id={isDraggable && participant ? participant.id : undefined}
        draggable={isDraggable}
        onPointerDown={
          isDraggable && participant
            ? (event) => onTouchStartParticipant?.(event, participant.id, participant.name)
            : undefined
        }
        onDragStart={
          isDraggable && participant
            ? (event) => {
                event.dataTransfer.effectAllowed = 'move'
                event.dataTransfer.setData('text/plain', participant.id)
                onDragStartParticipant?.(participant.id)
              }
            : undefined
        }
        onDragOver={
          isDraggable && participant
            ? (event) => {
                event.preventDefault()
                event.dataTransfer.dropEffect = 'move'
                onDragOverParticipant?.(participant.id)
              }
            : undefined
        }
        onDragLeave={isDraggable ? () => onDragLeaveParticipant?.() : undefined}
        onDrop={
          isDraggable && participant
            ? (event) => {
                event.preventDefault()
                onDropParticipant?.(participant.id)
              }
            : undefined
        }
        onDragEnd={isDraggable ? () => onDragEndParticipant?.() : undefined}
        className={cn(
          'flex items-center justify-between gap-1.5 px-2 py-1 text-xs transition-colors',
          isWinner && 'bg-emerald-500/12 text-emerald-200 font-semibold',
          !isWinner && match.winnerId && 'text-slate-400',
          !match.winnerId && 'text-slate-100',
          isDraggable && 'touch-none cursor-grab select-none hover:bg-slate-800/70 active:cursor-grabbing',
          isDragging && 'opacity-40',
          isDragOver && 'bg-indigo-500/20 ring-2 ring-inset ring-indigo-400',
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {isDraggable ? (
            <span className="shrink-0 text-[10px] text-slate-500" aria-hidden="true">
              ⋮⋮
            </span>
          ) : null}
          {participant ? (
            <ParticipantAvatar
              name={participant.name}
              logoUrl={participant.logoUrl}
              size="xs"
            />
          ) : null}
          <span className={cn('truncate', !participant && 'italic text-slate-500')}>
            {participant ? participant.name : isOtherBye ? 'BYE' : 'TBD'}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {match.winnerId && !isBye && participant ? (
            <span
              className={cn(
                'rounded px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide',
                isWinner
                  ? 'bg-emerald-500/25 text-emerald-300'
                  : 'bg-rose-500/20 text-rose-300',
              )}
            >
              {isWinner ? 'Win' : 'Lose'}
            </span>
          ) : null}
          <span
            className={cn(
              'min-w-5 rounded px-1 py-0.5 text-center font-mono text-[11px]',
              isWinner ? 'bg-emerald-500/25 text-emerald-200' : 'bg-slate-800 text-slate-300',
            )}
          >
            {score !== null ? score : isBye && participant ? 'W' : '-'}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div
      role={canEdit ? 'button' : undefined}
      tabIndex={canEdit ? 0 : undefined}
      onClick={canEdit ? () => onSelectMatch?.(match) : undefined}
      onKeyDown={
        canEdit
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelectMatch?.(match)
              }
            }
          : undefined
      }
      className={cn(
        'w-48 overflow-hidden rounded-md border bg-slate-900 transition-colors',
        match.isThirdPlace ? 'border-amber-500/40' : 'border-slate-800',
        canEdit &&
          'cursor-pointer hover:border-indigo-500/80 focus-visible:outline-2 focus-visible:outline-indigo-400',
      )}
    >
      <div data-match-rows="true" className="divide-y divide-slate-800/90">
        {renderRow('A', participantA, match.scoreA, aWon, isBye && !participantA)}
        {renderRow('B', participantB, match.scoreB, bWon, isBye && !participantB)}
      </div>

      {scoreFormat === 'best-of' && completedGames.length > 0 ? (
        <div className="flex flex-wrap gap-1 border-t border-slate-800/80 bg-slate-950/60 px-2 py-1">
          {completedGames.map((game) => {
            const gameWinnerName =
              game.winnerId === match.participantAId
                ? participantA?.name
                : game.winnerId === match.participantBId
                  ? participantB?.name
                  : null
            return (
              <span
                key={game.id || game.gameNumber}
                className="max-w-full truncate rounded bg-slate-800/90 px-1 py-0.5 text-[9px] text-slate-300"
              >
                G{game.gameNumber}: {gameWinnerName ?? '-'}
              </span>
            )
          })}
        </div>
      ) : null}

      {canEdit || scoreFormat === 'best-of' || scheduleLabel ? (
        <div className="flex items-center justify-between gap-1.5 border-t border-slate-800/70 bg-slate-950/40 px-2 py-0.5 text-[10px]">
          <span className="truncate font-mono text-[9px] text-slate-400">
            {scheduleLabel
              ? scheduleLabel
              : scoreFormat === 'best-of'
                ? `BO${effectiveBestOf}`
                : ''}
          </span>
          {canEdit ? (
            <span className="shrink-0 text-indigo-300">
              {!hasBothPlayers
                ? 'Atur jadwal'
                : match.winnerId
                  ? 'Edit skor'
                  : 'Input skor'}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
