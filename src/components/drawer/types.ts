import type { ReactNode } from 'react'

export interface DrawerProps {
  isOpen: boolean
  title?: string
  description?: string
  onClose: () => void
  children: ReactNode
}
