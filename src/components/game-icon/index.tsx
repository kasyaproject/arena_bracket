import { useState } from 'react'
import { cn } from '@/utils/cn'
import type { GameIconProps, GameIconSize } from './types'

interface GameVisualMeta {
  localImage?: string
  gradient: string
  emoji: string
  shortCode: string
}

const GAME_VISUALS: Array<{ keywords: string[]; meta: GameVisualMeta }> = [
  {
    keywords: ['billiard', 'biliar', 'pool', 'snooker'],
    meta: {
      localImage: '/game-icons/billiard.svg',
      gradient: 'from-emerald-500 via-emerald-600 to-teal-900',
      emoji: '🎱',
      shortCode: '8B',
    },
  },
  {
    keywords: ['mobile legends', 'mlbb'],
    meta: {
      localImage: '/game-icons/mobile-legends.svg',
      gradient: 'from-sky-500 via-blue-600 to-indigo-950',
      emoji: '⚔️',
      shortCode: 'ML',
    },
  },
  {
    keywords: ['valorant'],
    meta: {
      localImage: '/game-icons/valorant.svg',
      gradient: 'from-rose-500 via-red-600 to-slate-950',
      emoji: '🎯',
      shortCode: 'VAL',
    },
  },
  {
    keywords: ['dota'],
    meta: {
      localImage: '/game-icons/dota-2.svg',
      gradient: 'from-red-500 via-orange-600 to-stone-950',
      emoji: '🔥',
      shortCode: 'D2',
    },
  },
  {
    keywords: ['counter-strike', 'cs2', 'csgo'],
    meta: {
      gradient: 'from-amber-400 via-orange-500 to-slate-900',
      emoji: '🔫',
      shortCode: 'CS2',
    },
  },
  {
    keywords: ['pubg'],
    meta: {
      gradient: 'from-yellow-500 via-amber-600 to-stone-900',
      emoji: '🪖',
      shortCode: 'PUBG',
    },
  },
  {
    keywords: ['free fire'],
    meta: {
      gradient: 'from-orange-500 via-red-600 to-zinc-950',
      emoji: '🔥',
      shortCode: 'FF',
    },
  },
  {
    keywords: ['honor of kings', 'hok'],
    meta: {
      gradient: 'from-amber-400 via-yellow-600 to-indigo-950',
      emoji: '👑',
      shortCode: 'HOK',
    },
  },
  {
    keywords: ['efootball', 'pes'],
    meta: {
      gradient: 'from-blue-500 via-indigo-600 to-yellow-500',
      emoji: '⚽',
      shortCode: 'PES',
    },
  },
  {
    keywords: ['ea fc', 'fifa'],
    meta: {
      gradient: 'from-lime-400 via-emerald-600 to-slate-950',
      emoji: '🏟️',
      shortCode: 'FC',
    },
  },
  {
    keywords: ['futsal'],
    meta: {
      gradient: 'from-cyan-400 via-teal-600 to-emerald-950',
      emoji: '⚽',
      shortCode: 'FTS',
    },
  },
  {
    keywords: ['sepak bola'],
    meta: {
      gradient: 'from-green-500 via-emerald-600 to-green-950',
      emoji: '⚽',
      shortCode: 'SB',
    },
  },
  {
    keywords: ['basket'],
    meta: {
      gradient: 'from-orange-400 via-orange-600 to-amber-950',
      emoji: '🏀',
      shortCode: 'BSK',
    },
  },
  {
    keywords: ['bulu tangkis', 'badminton'],
    meta: {
      gradient: 'from-sky-400 via-cyan-600 to-blue-950',
      emoji: '🏸',
      shortCode: 'BDM',
    },
  },
  {
    keywords: ['tenis meja', 'ping pong'],
    meta: {
      gradient: 'from-rose-400 via-pink-600 to-slate-900',
      emoji: '🏓',
      shortCode: 'TM',
    },
  },
  {
    keywords: ['voli', 'volley'],
    meta: {
      gradient: 'from-yellow-400 via-blue-500 to-indigo-900',
      emoji: '🏐',
      shortCode: 'VLI',
    },
  },
  {
    keywords: ['catur', 'chess'],
    meta: {
      gradient: 'from-amber-500 via-stone-700 to-stone-950',
      emoji: '♞',
      shortCode: 'CTR',
    },
  },
]

const SIZE_CLASSES: Record<GameIconSize, { box: string; emoji: string; badge: string }> = {
  sm: { box: 'h-11 w-11 rounded-[14px]', emoji: 'text-xl', badge: 'text-[9px]' },
  md: { box: 'h-16 w-16 rounded-[20px]', emoji: 'text-3xl', badge: 'text-[10px]' },
  lg: { box: 'h-20 w-20 rounded-[24px]', emoji: 'text-4xl', badge: 'text-[10px]' },
}

function resolveVisual(name: string): GameVisualMeta {
  const normalized = name.toLowerCase().trim()
  for (const entry of GAME_VISUALS) {
    if (entry.keywords.some((kw) => normalized.includes(kw))) {
      return entry.meta
    }
  }
  return {
    gradient: 'from-indigo-500 via-violet-600 to-slate-900',
    emoji: '🏆',
    shortCode: name.slice(0, 2).toUpperCase(),
  }
}

export function GameIcon({ name, iconUrl, size = 'lg', className }: GameIconProps) {
  const visual = resolveVisual(name)
  const imageSrc = iconUrl || visual.localImage || null
  const [imgFailed, setImgFailed] = useState(false)
  const sizeClass = SIZE_CLASSES[size]

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br shadow-lg ring-1 ring-white/15',
        visual.gradient,
        sizeClass.box,
        className,
      )}
    >
      {imageSrc && !imgFailed ? (
        <img
          src={imageSrc}
          alt={name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          <span className={cn('relative z-10 drop-shadow-md select-none', sizeClass.emoji)}>
            {visual.emoji}
          </span>
          <span
            className={cn(
              'absolute bottom-1.5 right-1.5 z-10 rounded bg-black/45 px-1 py-0.5 font-mono font-bold tracking-tight text-white/90',
              sizeClass.badge,
            )}
          >
            {visual.shortCode}
          </span>
        </>
      )}

      {/* Subtle Android-style glossy top highlight */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/25"
        aria-hidden="true"
      />
    </div>
  )
}
