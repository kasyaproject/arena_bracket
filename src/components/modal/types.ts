import type { ReactNode } from 'react'

export type ModalSize = 'md' | 'lg' | 'xl'

export interface ModalProps {
  isOpen: boolean
  title: string
  description?: string
  icon?: ReactNode
  size?: ModalSize
  onClose: () => void
  children: ReactNode
}
