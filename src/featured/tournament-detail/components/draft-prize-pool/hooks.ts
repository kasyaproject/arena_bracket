import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getFullPlacements } from '@/utils/bracket'
import {
  formatPrizeAmount,
  getPrizeCurrency,
  getPrizeDistribution,
  getPrizePoolAmount,
  getPrizeSlotsForTournament,
  parsePrizeDigits,
} from '@/utils/prize-pool'
import type { PrizeCurrency } from '@/utils/prize-pool'
import type { DraftPrizePoolProps } from './types'

export interface DraftPrizeRow {
  key: string
  rankStart: number
  label: string
  placeholder: string
  slotCount: number
}

function toNumericDistribution(raw: Record<string, number | string>): Record<string, number> {
  const result: Record<string, number> = {}
  for (const [key, value] of Object.entries(raw)) {
    const num = typeof value === 'number' ? value : parsePrizeDigits(value)
    if (num > 0) result[key] = num
  }
  return result
}

export function useDraftPrizePool(
  tournament: DraftPrizePoolProps['tournament'],
  previewMatches: DraftPrizePoolProps['previewMatches'],
  participantCount: number,
  onUpdateSettings: DraftPrizePoolProps['onUpdateSettings'],
  autoSave = false,
  onDraftChange?: DraftPrizePoolProps['onDraftChange'],
) {
  const savedCurrency = getPrizeCurrency(tournament.metadata)
  const savedTotalAmount = getPrizePoolAmount(tournament.metadata)
  const savedDistribution = useMemo(
    () => toNumericDistribution(getPrizeDistribution(tournament.metadata)),
    [tournament.metadata],
  )

  const prizeSlots = useMemo<DraftPrizeRow[]>(() => {
    if (participantCount >= 2 && previewMatches.length > 0) {
      const placements = getFullPlacements(previewMatches, participantCount)
      const grouped = new Map<string, DraftPrizeRow>()

      for (const entry of placements) {
        const existing = grouped.get(entry.rankLabel)
        if (existing) {
          existing.slotCount += 1
        } else {
          grouped.set(entry.rankLabel, {
            key: entry.rankLabel,
            rankStart: entry.rankStart,
            label:
              entry.rankStart === 1
                ? 'Juara 1'
                : entry.rankStart === 2
                  ? 'Juara 2'
                  : entry.rankStart === 3 && entry.rankEnd === 3
                    ? 'Juara 3'
                    : `Peringkat ${entry.rankLabel}`,
            placeholder:
              entry.rankStart === 1
                ? '5.000.000'
                : entry.rankStart === 2
                  ? '2.500.000'
                  : entry.rankStart <= 4
                    ? '1.000.000'
                    : '250.000',
            slotCount: 1,
          })
        }
      }

      if (grouped.size > 0) {
        return Array.from(grouped.values())
      }
    }

    return getPrizeSlotsForTournament(tournament.format, tournament.hasThirdPlaceMatch).map(
      (slot, idx) => ({
        ...slot,
        rankStart: idx + 1,
        slotCount: slot.key.includes('-') ? 2 : 1,
      }),
    )
  }, [
    participantCount,
    previewMatches,
    tournament.format,
    tournament.hasThirdPlaceMatch,
  ])

  const [currency, setCurrency] = useState<PrizeCurrency>(savedCurrency)
  const [manualTotalAmount, setManualTotalAmount] = useState<number>(savedTotalAmount)
  const [distributionAmounts, setDistributionAmounts] =
    useState<Record<string, number>>(savedDistribution)
  const [savedFeedback, setSavedFeedback] = useState(false)
  const autoSaveTimerRef = useRef<number | null>(null)
  const onUpdateSettingsRef = useRef(onUpdateSettings)
  useEffect(() => {
    onUpdateSettingsRef.current = onUpdateSettings
  }, [onUpdateSettings])

  const computedTotalAmount = useMemo(
    () =>
      prizeSlots.reduce(
        (sum, slot) => sum + (distributionAmounts[slot.key] ?? 0) * slot.slotCount,
        0,
      ),
    [prizeSlots, distributionAmounts],
  )

  const effectiveTotalAmount =
    computedTotalAmount > 0 ? computedTotalAmount : manualTotalAmount

  const isDirty =
    currency !== savedCurrency ||
    effectiveTotalAmount !== savedTotalAmount ||
    prizeSlots.some(
      (slot) => (distributionAmounts[slot.key] ?? 0) !== (savedDistribution[slot.key] ?? 0),
    )

  const buildMetadataPatch = useCallback(() => {
    const cleanedDistribution: Record<string, number> = {}
    for (const slot of prizeSlots) {
      const val = distributionAmounts[slot.key] ?? 0
      if (val > 0) cleanedDistribution[slot.key] = val
    }
    return {
      prizeCurrency: currency,
      prizePoolAmount: effectiveTotalAmount,
      prizePool:
        effectiveTotalAmount > 0 ? formatPrizeAmount(effectiveTotalAmount, currency) : '',
      prizeDistribution: cleanedDistribution,
    }
  }, [prizeSlots, distributionAmounts, currency, effectiveTotalAmount])

  const persistPrizePool = useCallback(async () => {
    const patch = buildMetadataPatch()
    await onUpdateSettingsRef.current({
      format: tournament.format,
      scoreFormat: tournament.scoreFormat,
      bestOf: tournament.bestOf,
      roundBestOf: tournament.roundBestOf,
      hasThirdPlaceMatch: tournament.hasThirdPlaceMatch,
      metadata: {
        ...tournament.metadata,
        ...patch,
      },
    })
    setSavedFeedback(true)
    window.setTimeout(() => setSavedFeedback(false), 1800)
  }, [
    buildMetadataPatch,
    tournament.format,
    tournament.scoreFormat,
    tournament.bestOf,
    tournament.roundBestOf,
    tournament.hasThirdPlaceMatch,
    tournament.metadata,
  ])

  useEffect(() => {
    if (!onDraftChange) return
    if (!isDirty) {
      onDraftChange(null)
      return
    }
    onDraftChange(buildMetadataPatch())
  }, [onDraftChange, isDirty, buildMetadataPatch])

  useEffect(() => {
    if (!autoSave || !isDirty) return
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current)
    }
    autoSaveTimerRef.current = window.setTimeout(() => {
      autoSaveTimerRef.current = null
      void persistPrizePool()
    }, 550)

    return () => {
      if (autoSaveTimerRef.current !== null) {
        window.clearTimeout(autoSaveTimerRef.current)
        autoSaveTimerRef.current = null
      }
    }
  }, [autoSave, isDirty, persistPrizePool])

  function handleChangeCurrency(nextCurrency: PrizeCurrency) {
    setCurrency(nextCurrency)
    setSavedFeedback(false)
  }

  function handleChangeManualTotal(raw: string) {
    setManualTotalAmount(parsePrizeDigits(raw))
    setSavedFeedback(false)
  }

  function handleChangeSlot(key: string, raw: string) {
    const parsed = parsePrizeDigits(raw)
    setDistributionAmounts((prev) => ({ ...prev, [key]: parsed }))
    setSavedFeedback(false)
  }

  async function handleSavePrizePool() {
    await persistPrizePool()
  }

  return {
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
  }
}
