export type GameIconSize = 'sm' | 'md' | 'lg'

export interface GameIconProps {
  name: string
  iconUrl?: string | null
  size?: GameIconSize
  className?: string
}
