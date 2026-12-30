import type { TournamentFormat } from '@/types'

export type PrizeCurrency = 'IDR' | 'USD' | 'SGD' | 'MYR' | 'PHP' | 'EUR'

export interface PrizeCurrencyMeta {
  code: PrizeCurrency
  symbol: string
  label: string
  locale: string
}

export const PRIZE_CURRENCIES: PrizeCurrencyMeta[] = [
  { code: 'IDR', symbol: 'Rp', label: 'IDR (Rp)', locale: 'id-ID' },
  { code: 'USD', symbol: '$', label: 'USD ($)', locale: 'en-US' },
  { code: 'SGD', symbol: 'S$', label: 'SGD (S$)', locale: 'en-SG' },
  { code: 'MYR', symbol: 'RM', label: 'MYR (RM)', locale: 'ms-MY' },
  { code: 'PHP', symbol: '₱', label: 'PHP (₱)', locale: 'en-PH' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)', locale: 'de-DE' },
]

export type PrizeDistribution = Record<string, number | string>

export interface PrizeSlot {
  key: string
  label: string
  placeholder: string
}

export function getCurrencyMeta(currency?: string): PrizeCurrencyMeta {
  return (
    PRIZE_CURRENCIES.find((item) => item.code === currency) ?? PRIZE_CURRENCIES[0]
  )
}

export function getPrizeCurrency(metadata?: Record<string, unknown>): PrizeCurrency {
  const raw = metadata?.prizeCurrency
  if (typeof raw === 'string' && PRIZE_CURRENCIES.some((c) => c.code === raw)) {
    return raw as PrizeCurrency
  }
  return 'IDR'
}

export function parsePrizeDigits(raw: string): number {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return 0
  const parsed = Number.parseInt(digits, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

export function formatNumberForCurrency(amount: number, currency: PrizeCurrency): string {
  if (!Number.isFinite(amount) || amount <= 0) return ''
  const meta = getCurrencyMeta(currency)
  return new Intl.NumberFormat(meta.locale, { maximumFractionDigits: 0 }).format(amount)
}

export function formatPrizeAmount(amount: number, currency: PrizeCurrency): string {
  if (!Number.isFinite(amount) || amount <= 0) return ''
  const meta = getCurrencyMeta(currency)
  const formatted = formatNumberForCurrency(amount, currency)
  const needsSpace = meta.code === 'IDR' || meta.code === 'MYR'
  return needsSpace ? `${meta.symbol} ${formatted}` : `${meta.symbol}${formatted}`
}

export function getPrizePoolAmount(metadata?: Record<string, unknown>): number {
  const raw = metadata?.prizePoolAmount
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.floor(raw)
  }
  if (typeof metadata?.prizePool === 'string') {
    const legacy = parsePrizeDigits(metadata.prizePool)
    if (legacy > 0 && /^\s*(rp|usd|\$|rm|s\$|₱|€)?\s*[\d.,\s]+$/i.test(metadata.prizePool)) {
      return legacy
    }
  }
  return 0
}

export function getPrizePool(metadata?: Record<string, unknown>): string {
  const currency = getPrizeCurrency(metadata)
  const numericAmount = getPrizePoolAmount(metadata)
  if (numericAmount > 0) {
    return formatPrizeAmount(numericAmount, currency)
  }
  return typeof metadata?.prizePool === 'string' ? metadata.prizePool.trim() : ''
}

export function getPrizeDistribution(metadata?: Record<string, unknown>): PrizeDistribution {
  const raw = metadata?.prizeDistribution
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}

  const result: PrizeDistribution = {}
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      result[key] = Math.floor(value)
    } else if (typeof value === 'string' && value.trim()) {
      result[key] = value.trim()
    }
  }
  return result
}

export function hasAnyPrizeDistribution(distribution: PrizeDistribution): boolean {
  return Object.values(distribution).some((val) =>
    typeof val === 'number' ? val > 0 : val.trim().length > 0,
  )
}

export function getPrizeSlotsForTournament(
  format: TournamentFormat,
  hasThirdPlaceMatch: boolean,
): PrizeSlot[] {
  if (format === 'double-elimination' || hasThirdPlaceMatch) {
    return [
      { key: '1', label: 'Juara 1', placeholder: '5.000.000' },
      { key: '2', label: 'Juara 2', placeholder: '2.500.000' },
      { key: '3', label: 'Juara 3', placeholder: '1.500.000' },
      { key: '4', label: 'Peringkat 4', placeholder: '1.000.000' },
    ]
  }

  return [
    { key: '1', label: 'Juara 1', placeholder: '5.000.000' },
    { key: '2', label: 'Juara 2', placeholder: '2.500.000' },
    { key: '3-4', label: 'Peringkat 3-4', placeholder: '1.250.000' },
  ]
}

export function getPrizeForRank(
  distribution: PrizeDistribution,
  rankLabel: string,
  currency: PrizeCurrency = 'IDR',
): string | null {
  const raw =
    distribution[rankLabel] ??
    (rankLabel === '3-4' ? distribution['3'] : undefined) ??
    (rankLabel === '3' ? distribution['3-4'] : undefined)

  if (raw === undefined) return null
  if (typeof raw === 'number') {
    return raw > 0 ? formatPrizeAmount(raw, currency) : null
  }
  return raw.trim() || null
}
