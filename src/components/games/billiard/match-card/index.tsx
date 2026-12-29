import { BILLIARD_TYPE_ASSETS } from '@/assets/billiard'
import { ParticipantAvatar } from '@/components/participant-avatar'
import type { Participant } from '@/types'
import { cn } from '@/utils/cn'
import { formatMatchSchedule } from '@/utils/format-date'
import type { BilliardMatchCardProps } from './types'

export function BilliardMatchCard({
  match,
  participantA,
  participantB,
  meta,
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
}: BilliardMatchCardProps) {
  const hasBothPlayers = Boolean(participantA && participantB)
  const canEdit = Boolean(editable && onSelectMatch)
  const canInteract = Boolean(onSelectMatch && (editable || hasBothPlayers))
  const canDrag = Boolean(draggableParticipants && !match.isThirdPlace)

  const aWon = Boolean(match.winnerId && match.winnerId === match.participantAId)
  const bWon = Boolean(match.winnerId && match.winnerId === match.participantBId)
  const isLive =
    !match.winnerId &&
    Boolean(participantA && participantB) &&
    ((match.scoreA ?? 0) > 0 || (match.scoreB ?? 0) > 0)
  const totalBallsLogged = meta.racks.reduce(
    (sum, rack) => sum + rack.pottedByA.length + rack.pottedByB.length,
    0,
  )
  const scheduleLabel = formatMatchSchedule(match.scheduledAt)

  function renderPlayerRow(
    slot: 'A' | 'B',
    participant: Participant | null,
    score: number | null,
    isWinner: boolean,
  ) {
    const isDraggable = Boolean(canDrag && participant)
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
          isWinner && 'bg-emerald-500/18 text-emerald-100 font-semibold',
          !isWinner && match.winnerId && 'text-slate-400',
          !match.winnerId && 'text-slate-100',
          isDraggable && 'touch-none cursor-grab select-none hover:bg-emerald-950/50 active:cursor-grabbing',
          isDragging && 'opacity-40',
          isDragOver && 'bg-emerald-500/25 ring-2 ring-inset ring-emerald-400',
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {isDraggable ? (
            <span className="shrink-0 text-[10px] text-emerald-500/70" aria-hidden="true">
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
            {participant ? participant.name : 'TBD'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {match.winnerId && participant ? (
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
              'min-w-5 rounded px-1 py-0.5 text-center font-mono text-[11px] font-bold',
              isWinner
                ? 'bg-emerald-500 text-slate-950'
                : isLive
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : 'bg-slate-800 text-slate-300',
            )}
          >
            {score !== null ? score : '-'}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div
      role={canInteract ? 'button' : undefined}
      tabIndex={canInteract ? 0 : undefined}
      onClick={canInteract ? () => onSelectMatch?.(match) : undefined}
      onKeyDown={
        canInteract
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelectMatch?.(match)
              }
            }
          : undefined
      }
      className={cn(
        'w-52 overflow-hidden rounded-md border bg-slate-900 transition-colors',
        isLive
          ? 'border-emerald-400/70'
          : 'border-slate-800',
        canInteract &&
          'cursor-pointer hover:border-emerald-400/80 focus-visible:outline-2 focus-visible:outline-emerald-400',
      )}
    >
      <div className="flex items-center justify-between gap-1.5 border-b border-emerald-900/60 bg-emerald-950/50 px-2 py-1 text-[9px]">
        <div className="flex min-w-0 items-center gap-1 text-emerald-300/90">
          <img
            src={BILLIARD_TYPE_ASSETS[meta.discipline]}
            alt={meta.discipline}
            className="h-3.5 w-3.5 shrink-0 rounded"
          />
          <span className="truncate font-semibold">
            {meta.tableNumber ? meta.tableNumber : meta.discipline}
          </span>
          {meta.tableNumber ? (
            <span className="text-emerald-400/60">• {meta.discipline}</span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {isLive ? (
            <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-1 py-0.5 font-semibold text-rose-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
              LIVE
            </span>
          ) : null}
          <span className="font-mono font-semibold text-emerald-200">
            R{meta.raceTo}
          </span>
        </div>
      </div>

      <div data-match-rows="true" className="divide-y divide-slate-800/90">
        {renderPlayerRow('A', participantA, match.scoreA, aWon)}
        {renderPlayerRow('B', participantB, match.scoreB, bWon)}
      </div>

      {meta.note || scheduleLabel || canInteract || totalBallsLogged > 0 ? (
        <div className="flex items-center justify-between gap-1.5 border-t border-slate-800/70 bg-slate-950/50 px-2 py-0.5 text-[10px]">
          <span className="truncate font-mono text-[9px] text-slate-400">
            {scheduleLabel
              ? scheduleLabel
              : meta.note
                ? meta.note
                : totalBallsLogged > 0
                  ? `${totalBallsLogged} bola tercatat`
                  : `Race to ${meta.raceTo}`}
          </span>
          {canEdit ? (
            <span className="shrink-0 text-emerald-300">
              {!hasBothPlayers
                ? 'Atur jadwal'
                : match.winnerId
                  ? 'Edit rack'
                  : isLive
                    ? 'Update live'
                    : 'Input rack'}
            </span>
          ) : canInteract ? (
            <span className="shrink-0 text-emerald-300">Lihat bola</span>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
