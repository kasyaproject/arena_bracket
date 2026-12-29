import { useState } from 'react'
import { cn } from '@/utils/cn'
import { getFlagFromLogo } from '@/utils/country-flags'
import type { ParticipantAvatarProps, ParticipantAvatarSize } from './types'

const SIZE_MAP: Record<ParticipantAvatarSize, { flag: string; img: string; text: string }> = {
  xs: { flag: 'h-3.5 w-5 rounded-[3px]', img: 'h-4 w-4 rounded', text: 'text-[9px]' },
  sm: { flag: 'h-4 w-6 rounded-[3px]', img: 'h-5 w-5 rounded', text: 'text-[10px]' },
  md: { flag: 'h-5 w-7 rounded-[4px]', img: 'h-7 w-7 rounded-md', text: 'text-xs' },
}

export function ParticipantAvatar({
  name,
  logoUrl,
  size = 'sm',
  className,
}: ParticipantAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const flag = getFlagFromLogo(logoUrl)
  const classes = SIZE_MAP[size]

  if (flag) {
    return (
      <img
        src={flag.svg}
        alt={flag.name}
        title={flag.name}
        className={cn(
          'shrink-0 object-cover ring-1 ring-white/15',
          classes.flag,
          className,
        )}
      />
    )
  }

  if (logoUrl && !imgFailed) {
    return (
      <img
        src={logoUrl}
        alt={name}
        onError={() => setImgFailed(true)}
        className={cn(
          'shrink-0 bg-slate-800 object-cover ring-1 ring-white/10',
          classes.img,
          className,
        )}
      />
    )
  }

  return null
}
