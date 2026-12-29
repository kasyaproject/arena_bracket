import { POOL_BALL_ASSETS, SNOOKER_BALL_ASSETS } from '@/assets/billiard'
import { BilliardRackHistory } from '@/components/games/billiard/rack-history'
import { Button } from '@/components/button'
import { Input } from '@/components/input'
import {
  SNOOKER_BALL_KEYS,
  SNOOKER_BALL_POINTS,
  calculateSnookerPoints,
  getPoolBallsForDiscipline,
} from '@/lib/game-profiles'
import { cn } from '@/utils/cn'
import { useBilliardScoreForm } from './hooks'
import type { BilliardScoreFormProps } from './types'

export function BilliardScoreForm({
  match,
  participantA,
  participantB,
  tournamentDefaults,
  isSaving,
  onClose,
  onSubmit,
}: BilliardScoreFormProps) {
  const {
    raceTo,
    discipline,
    tableNumber,
    setTableNumber,
    scoreA,
    scoreB,
    winnerId,
    racks,
    recordedRacks,
    activeRack,
    selectedRackNumber,
    unlockedRackNumbers,
    setDraggingBall,
    dragOverZone,
    setDragOverZone,
    errorMessage,
    handleSelectRack,
    movePoolBallToZone,
    handleRemoveSnookerBall,
    handleDropOnZone,
    handleDragEnd,
    handleSetRackWinner,
    handleSubmit,
  } = useBilliardScoreForm({
    match,
    tournamentDefaults,
    onSubmit,
  })

  const aWon = winnerId === participantA.id
  const bWon = winnerId === participantB.id
  const isSnooker = discipline === 'Snooker'
  const unitLabel = isSnooker ? 'Frame' : 'Rack'
  const poolBalls = getPoolBallsForDiscipline(discipline)
  const remainingPoolBalls = activeRack
    ? poolBalls.filter((num) => {
      const key = String(num)
      return !activeRack.pottedByA.includes(key) && !activeRack.pottedByB.includes(key)
    })
    : []

  return (
    <form onSubmit={handleSubmit} className="max-h-[78vh] space-y-4 overflow-y-auto pr-1">
      <Input
        label="Nomor Meja"
        placeholder="Meja 1 / TV Table"
        value={tableNumber}
        onChange={(event) => setTableNumber(event.target.value)}
      />

      {/* Live Auto-computed Scoreboard */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-emerald-900/60 bg-emerald-950/25 px-5 py-3.5">
        <div className="min-w-0 flex-1">
          <p className={cn('truncate text-sm font-semibold', aWon ? 'text-emerald-300' : 'text-white')}>
            {participantA.name}
          </p>
          <p className="text-[11px] text-slate-400">Seed #{participantA.seed}</p>
        </div>

        <div className="flex shrink-0 flex-col items-center">
          <div className="flex items-center gap-2 rounded-lg bg-slate-900/90 px-4 py-1.5 font-mono text-xl font-bold text-emerald-300">
            <span>{scoreA}</span>
            <span className="text-slate-600">-</span>
            <span>{scoreB}</span>
          </div>
          <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Race to {raceTo}
          </span>
        </div>

        <div className="min-w-0 flex-1 text-right">
          <p className={cn('truncate text-sm font-semibold', bWon ? 'text-emerald-300' : 'text-white')}>
            {participantB.name}
          </p>
          <p className="text-[11px] text-slate-400">Seed #{participantB.seed}</p>
        </div>
      </div>

      {/* Horizontal Rack Cards Selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
            Pilih {unitLabel} ({discipline})
          </p>
          <span className="text-[11px] text-slate-400">
            Selesaikan {unitLabel.toLowerCase()} sebelumnya untuk membuka {unitLabel.toLowerCase()}{' '}
            berikutnya
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {racks.map((rack) => {
            const isUnlocked = unlockedRackNumbers.has(rack.rackNumber)
            const isSelected = selectedRackNumber === rack.rackNumber
            const ballCount = rack.pottedByA.length + rack.pottedByB.length
            const winnerName =
              rack.winnerSide === 'A'
                ? participantA.name
                : rack.winnerSide === 'B'
                  ? participantB.name
                  : null

            return (
              <button
                key={rack.rackNumber}
                type="button"
                disabled={!isUnlocked}
                onClick={() => handleSelectRack(rack.rackNumber)}
                className={cn(
                  'flex flex-col justify-between rounded-xl border p-2.5 text-left transition-all',
                  !isUnlocked &&
                  'cursor-not-allowed border-slate-800/60 bg-slate-950/40 opacity-45',
                  isUnlocked &&
                  !isSelected &&
                  'border-slate-800 bg-slate-900/80 hover:border-emerald-500/60 hover:bg-slate-900',
                  isSelected &&
                  'border-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-400/50',
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-bold text-white">
                    {unitLabel} {rack.rackNumber}
                  </span>
                  {!isUnlocked ? (
                    <span className="text-[10px] text-slate-500">Terkunci</span>
                  ) : winnerName ? (
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                      Selesai
                    </span>
                  ) : (
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] text-slate-300">
                      Buka
                    </span>
                  )}
                </div>

                <div className="mt-2">
                  <p className="truncate text-[11px] font-medium text-slate-300">
                    {winnerName ? `✓ ${winnerName}` : isUnlocked ? 'Belum selesai' : '-'}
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

      {/* Drag & Drop potted balls editor — shown when a rack card is selected */}
      {activeRack ? (
        <div className="space-y-3 rounded-xl border border-emerald-900/60 bg-slate-950/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Input Bola — {unitLabel} {activeRack.rackNumber}
              </p>
              <p className="text-[11px] text-slate-400">
                Drag &amp; drop bola ke kotak pemain (tarik balik ke meja atau klik bola untuk
                batal).
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectRack(activeRack.rackNumber)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Tutup {unitLabel}
            </button>
          </div>

          {/* Table / available balls tray */}
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragOverZone('table')
            }}
            onDragLeave={() => setDragOverZone((prev) => (prev === 'table' ? null : prev))}
            onDrop={(event) => {
              event.preventDefault()
              handleDropOnZone('table')
            }}
            className={cn(
              'rounded-xl border border-dashed p-3 transition-colors',
              dragOverZone === 'table'
                ? 'border-slate-400 bg-slate-800/60'
                : 'border-emerald-900/60 bg-emerald-950/25',
            )}
          >
            <p className="mb-2 text-center text-[10px] font-medium uppercase tracking-wider text-emerald-400/80">
              {isSnooker
                ? 'Bola Snooker (tarik ke pemain)'
                : `Bola di Meja (${remainingPoolBalls.length})`}
            </p>

            {isSnooker ? (
              <div className="flex flex-wrap justify-center gap-2.5">
                {SNOOKER_BALL_KEYS.map((ballKey) => (
                  <div
                    key={ballKey}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = 'copyMove'
                      event.dataTransfer.setData('text/plain', ballKey)
                      setDraggingBall({ ballKey, from: 'table' })
                    }}
                    onDragEnd={handleDragEnd}
                    title={`Tarik bola ${ballKey} (+${SNOOKER_BALL_POINTS[ballKey]} poin)`}
                    className="flex cursor-grab flex-col items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/80 p-1.5 transition-transform hover:scale-110 hover:border-emerald-400/60 active:cursor-grabbing"
                  >
                    <img
                      src={SNOOKER_BALL_ASSETS[ballKey]}
                      alt={`Bola ${ballKey}`}
                      draggable={false}
                      className="h-9 w-9 select-none"
                    />
                    <span className="font-mono text-[10px] text-slate-400">
                      +{SNOOKER_BALL_POINTS[ballKey]}
                    </span>
                  </div>
                ))}
              </div>
            ) : remainingPoolBalls.length === 0 ? (
              <p className="py-2 text-center text-xs italic text-slate-500">
                Semua bola sudah masuk kantong. Tarik bola ke sini untuk mengembalikan ke meja.
              </p>
            ) : (
              <div className="flex flex-wrap justify-center gap-2">
                {remainingPoolBalls.map((ballNum) => {
                  const key = String(ballNum)
                  return (
                    <div
                      key={ballNum}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = 'move'
                        event.dataTransfer.setData('text/plain', key)
                        setDraggingBall({ ballKey: key, from: 'table' })
                      }}
                      onDragEnd={handleDragEnd}
                      title={`Tarik Bola ${ballNum} ke pemain`}
                      className="cursor-grab rounded-full p-0.5 transition-transform hover:scale-115 active:cursor-grabbing"
                    >
                      <img
                        src={POOL_BALL_ASSETS[ballNum as keyof typeof POOL_BALL_ASSETS]}
                        alt={`Bola ${ballNum}`}
                        draggable={false}
                        className="h-9 w-9 select-none"
                      />
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Player Drop Zones */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div
              onDragOver={(event) => {
                event.preventDefault()
                setDragOverZone('A')
              }}
              onDragLeave={() => setDragOverZone((prev) => (prev === 'A' ? null : prev))}
              onDrop={(event) => {
                event.preventDefault()
                handleDropOnZone('A')
              }}
              className={cn(
                'min-h-24 rounded-xl border-2 border-dashed p-3 transition-all',
                dragOverZone === 'A'
                  ? 'border-emerald-400 bg-emerald-500/15'
                  : 'border-slate-800 bg-slate-900/70',
              )}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-semibold text-emerald-300">
                  {participantA.name}
                </span>
                <span className="font-mono text-slate-400">
                  {isSnooker
                    ? `${calculateSnookerPoints(activeRack.pottedByA)} pts`
                    : `${activeRack.pottedByA.length} bola`}
                </span>
              </div>
              <div className="mt-2.5 flex min-h-10 flex-wrap items-center gap-1.5">
                {activeRack.pottedByA.length === 0 ? (
                  <span className="text-xs italic text-slate-500">
                    Jatuhkan bola {participantA.name} di sini...
                  </span>
                ) : (
                  activeRack.pottedByA.map((key, idx) => (
                    <div
                      key={`${key}-${idx}`}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = 'move'
                        event.dataTransfer.setData('text/plain', key)
                        setDraggingBall({ ballKey: key, from: 'A', index: idx })
                      }}
                      onDragEnd={handleDragEnd}
                      onClick={() =>
                        isSnooker
                          ? handleRemoveSnookerBall('A', idx)
                          : movePoolBallToZone(key, 'table')
                      }
                      title="Tarik ke pemain lain / meja, atau klik untuk hapus"
                      className="cursor-grab transition-transform hover:scale-110 active:cursor-grabbing"
                    >
                      <img
                        src={
                          isSnooker
                            ? SNOOKER_BALL_ASSETS[key as keyof typeof SNOOKER_BALL_ASSETS]
                            : POOL_BALL_ASSETS[Number(key) as keyof typeof POOL_BALL_ASSETS]
                        }
                        alt={`Bola ${key}`}
                        draggable={false}
                        className="h-8 w-8 select-none"
                      />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div
              onDragOver={(event) => {
                event.preventDefault()
                setDragOverZone('B')
              }}
              onDragLeave={() => setDragOverZone((prev) => (prev === 'B' ? null : prev))}
              onDrop={(event) => {
                event.preventDefault()
                handleDropOnZone('B')
              }}
              className={cn(
                'min-h-24 rounded-xl border-2 border-dashed p-3 transition-all',
                dragOverZone === 'B'
                  ? 'border-amber-400 bg-amber-500/15'
                  : 'border-slate-800 bg-slate-900/70',
              )}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-semibold text-amber-300">{participantB.name}</span>
                <span className="font-mono text-slate-400">
                  {isSnooker
                    ? `${calculateSnookerPoints(activeRack.pottedByB)} pts`
                    : `${activeRack.pottedByB.length} bola`}
                </span>
              </div>
              <div className="mt-2.5 flex min-h-10 flex-wrap items-center gap-1.5">
                {activeRack.pottedByB.length === 0 ? (
                  <span className="text-xs italic text-slate-500">
                    Jatuhkan bola {participantB.name} di sini...
                  </span>
                ) : (
                  activeRack.pottedByB.map((key, idx) => (
                    <div
                      key={`${key}-${idx}`}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = 'move'
                        event.dataTransfer.setData('text/plain', key)
                        setDraggingBall({ ballKey: key, from: 'B', index: idx })
                      }}
                      onDragEnd={handleDragEnd}
                      onClick={() =>
                        isSnooker
                          ? handleRemoveSnookerBall('B', idx)
                          : movePoolBallToZone(key, 'table')
                      }
                      title="Tarik ke pemain lain / meja, atau klik untuk hapus"
                      className="cursor-grab transition-transform hover:scale-110 active:cursor-grabbing"
                    >
                      <img
                        src={
                          isSnooker
                            ? SNOOKER_BALL_ASSETS[key as keyof typeof SNOOKER_BALL_ASSETS]
                            : POOL_BALL_ASSETS[Number(key) as keyof typeof POOL_BALL_ASSETS]
                        }
                        alt={`Bola ${key}`}
                        draggable={false}
                        className="h-8 w-8 select-none"
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Quick rack winner button (unlocks next rack!) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <span className="text-slate-400">
              Pemenang {unitLabel} {activeRack.rackNumber} (membuka {unitLabel}{' '}
              {activeRack.rackNumber + 1}):
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleSetRackWinner('A')}
                className={cn(
                  'rounded-lg border px-3 py-1 font-medium transition-colors',
                  activeRack.winnerSide === 'A'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 text-slate-300 hover:border-emerald-500/60 hover:text-white',
                )}
              >
                {participantA.name}
              </button>
              <button
                type="button"
                onClick={() => handleSetRackWinner('B')}
                className={cn(
                  'rounded-lg border px-3 py-1 font-medium transition-colors',
                  activeRack.winnerSide === 'B'
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-white',
                )}
              >
                {participantB.name}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Per-rack summary list (Liquipedia style) */}
      {recordedRacks.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Detail per {unitLabel}
          </p>
          <BilliardRackHistory
            racks={recordedRacks}
            discipline={discipline}
            participantAName={participantA.name}
            participantBName={participantB.name}
            activeRackNumber={selectedRackNumber ?? undefined}
            onSelectRack={handleSelectRack}
          />
        </div>
      ) : null}

      {winnerId ? (
        <p className="text-xs text-emerald-300">
          Pemenang tercapai:{' '}
          <span className="font-semibold">
            {aWon ? participantA.name : participantB.name}
          </span>{' '}
          ({scoreA} - {scoreB}) — otomatis lolos ke babak berikutnya saat disimpan.
        </p>
      ) : (
        <p className="text-xs text-slate-400">
          Skor di bawah target Race to {raceTo} akan disimpan sebagai skor <strong>LIVE</strong>{' '}
          (realtime ke layar penonton).
        </p>
      )}

      {errorMessage ? (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {errorMessage}
        </div>
      ) : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose} disabled={isSaving}>
          Batal
        </Button>
        <Button
          type="submit"
          isLoading={isSaving}
          className="bg-emerald-600 hover:bg-emerald-500"
        >
          {winnerId ? 'Simpan & Selesaikan Match' : 'Simpan Skor LIVE'}
        </Button>
      </div>
    </form>
  )
}
