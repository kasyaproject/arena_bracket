import type { ReactNode } from 'react'

export type ModalSize = 'md' | 'lg' | 'xl'

export interface ModalProps {
  isOpen: boolean
  title: string
  description?: string
  size?: ModalSize
  onClose: () => void
  children: ReactNode
}
