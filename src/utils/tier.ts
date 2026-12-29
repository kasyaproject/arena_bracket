import type { TournamentTier } from '@/types'

export const TOURNAMENT_TIERS: Array<{ value: TournamentTier; label: string }> = [
  { value: 'S', label: 'S Tier (Utama / Major)' },
  { value: 'A', label: 'A Tier (Nasional / Besar)' },
  { value: 'B', label: 'B Tier (Regional)' },
  { value: 'C', label: 'C Tier (Komunitas / Lokal)' },
]

export function getTournamentTier(metadata: Record<string, unknown> | undefined): TournamentTier {
  const raw = metadata?.tier
  if (raw === 'S' || raw === 'A' || raw === 'B' || raw === 'C') {
    return raw
  }
  return 'C'
}

export function getTierBadgeClass(tier: TournamentTier): string {
  if (tier === 'S') return 'bg-amber-400 text-slate-950'
  if (tier === 'A') return 'bg-indigo-500 text-white'
  if (tier === 'B') return 'bg-sky-500 text-slate-950'
  return 'bg-slate-700 text-slate-100'
}
