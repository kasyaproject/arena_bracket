import { Trophy } from 'lucide-react'
import { Button } from '@/components/button'
import { cn } from '@/utils/cn'
import {
  PRIZE_CURRENCIES,
  formatNumberForCurrency,
  formatPrizeAmount,
  getCurrencyMeta,
} from '@/utils/prize-pool'
import type { PrizeCurrency } from '@/utils/prize-pool'
import { useDraftPrizePool } from './hooks'
import type { DraftPrizePoolProps } from './types'

function getRankBadgeStyle(key: string) {
  if (key === '1') return 'bg-[#fbbf24] text-[#0f172a]'
  if (key === '2') return 'bg-[#cbd5e1] text-[#0f172a]'
  if (key === '3' || key === '3-4') return 'bg-[#b45309] text-[#fef3c7]'
  return 'bg-slate-800 text-slate-300'
}

function getRowTintStyle(key: string) {
  if (key === '1') return 'bg-amber-500/10'
  if (key === '2') return 'bg-slate-400/10'
  if (key === '3' || key === '3-4') return 'bg-orange-500/10'
  return ''
}

export function DraftPrizePool({
  tournament,
  previewMatches,
  participantCount,
  isBusy,
  autoSave = false,
  onDraftChange,
  onUpdateSettings,
}: DraftPrizePoolProps) {
  const {
    prizeSlots,
    currency,
    computedTotalAmount,
    effectiveTotalAmount,
    distributionAmounts,
    isDirty,
    savedFeedback,
    handleChangeCurrency,
    handleChangeManualTotal,
    handleChangeSlot,
    handleSavePrizePool,
  } = useDraftPrizePool(
    tournament,
    previewMatches,
    participantCount,
    onUpdateSettings,
    autoSave,
    onDraftChange,
  )

  const currencyMeta = getCurrencyMeta(currency)

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="h-3.5 w-1 bg-indigo-500" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold uppercase tracking-widest text-slate-200">
            Peringkat &amp; Prizepool
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Mata uang prizepool"
            disabled={isBusy}
            value={currency}
            onChange={(event) => handleChangeCurrency(event.target.value as PrizeCurrency)}
            className="h-8 rounded-md border border-slate-700 bg-slate-900 px-2 font-mono text-xs text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 disabled:opacity-50"
          >
            {PRIZE_CURRENCIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>

          {computedTotalAmount > 0 ? (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/12 px-2.5 font-mono text-xs font-bold text-amber-300">
              <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Total: {formatPrizeAmount(computedTotalAmount, currency)}</span>
            </span>
          ) : (
            <div className="relative flex-1 sm:w-52 sm:flex-initial">
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] font-semibold text-amber-400">
                {currencyMeta.symbol}
              </span>
              <input
                type="text"
                inputMode="numeric"
                disabled={isBusy}
                value={formatNumberForCurrency(effectiveTotalAmount, currency)}
                onChange={(event) => handleChangeManualTotal(event.target.value)}
                placeholder="Total Prizepool"
                aria-label="Total Prizepool"
                className="h-8 w-full rounded-md border border-slate-700 bg-slate-900 pl-8 pr-2.5 font-mono text-xs text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 disabled:opacity-50"
              />
            </div>
          )}

          {autoSave ? (
            savedFeedback ? (
              <span className="font-mono text-[11px] font-medium text-emerald-300">
                Tersimpan
              </span>
            ) : null
          ) : (
            <Button
              size="sm"
              variant={isDirty ? 'primary' : 'secondary'}
              disabled={isBusy || !isDirty}
              onClick={() => void handleSavePrizePool()}
            >
              {savedFeedback ? 'Tersimpan!' : 'Simpan Prizepool'}
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-800 bg-slate-900">
        {/* Table Header */}
        <div className="grid grid-cols-[4.5rem_1fr] gap-2 border-b border-slate-800 bg-slate-950/70 px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400 sm:grid-cols-[5.5rem_1fr_minmax(14rem,22rem)]">
          <span>Peringkat</span>
          <span className="hidden sm:block">Peserta</span>
          <span>Hadiah per Peserta ({currencyMeta.code})</span>
        </div>

        {/* Editable Prize Rows */}
        <div className="divide-y divide-slate-800/80">
          {prizeSlots.map((slot) => (
            <div
              key={slot.key}
              className={cn(
                'grid grid-cols-[4.5rem_1fr] items-center gap-2 px-4 py-2 text-sm sm:grid-cols-[5.5rem_1fr_minmax(14rem,22rem)]',
                getRowTintStyle(slot.key),
              )}
            >
              <div>
                <span
                  className={cn(
                    'inline-flex min-w-8 items-center justify-center rounded-xs px-2 py-0.5 font-mono text-xs font-bold',
                    getRankBadgeStyle(slot.key),
                  )}
                >
                  {slot.key}
                </span>
              </div>

              <div className="hidden min-w-0 sm:block">
                <span className="italic text-slate-500">
                  {slot.slotCount > 1 ? `TBD (${slot.slotCount} peserta)` : 'TBD'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] font-semibold text-slate-400">
                    {currencyMeta.symbol}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={isBusy}
                    value={formatNumberForCurrency(
                      distributionAmounts[slot.key] ?? 0,
                      currency,
                    )}
                    onChange={(event) => handleChangeSlot(slot.key, event.target.value)}
                    placeholder={slot.placeholder}
                    aria-label={`Hadiah ${slot.label}`}
                    className="h-8 w-full rounded-sm border border-slate-700/80 bg-slate-950/70 pl-8 pr-2.5 font-mono text-xs text-amber-300 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 disabled:opacity-50"
                  />
                </div>
                {slot.slotCount > 1 ? (
                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                    ×{slot.slotCount}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
