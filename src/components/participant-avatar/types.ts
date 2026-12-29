export type ParticipantAvatarSize = 'xs' | 'sm' | 'md'

export interface ParticipantAvatarProps {
  name: string
  logoUrl?: string | null
  size?: ParticipantAvatarSize
  className?: string
}
