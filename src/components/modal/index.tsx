import { X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { cn } from '@/utils/cn'
import { useModal } from './hooks'
import type { ModalProps, ModalSize } from './types'

const SIZE_CLASSES: Record<ModalSize, string> = {
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-5xl',
}

export function Modal({
  isOpen,
  title,
  description,
  icon,
  size = 'md',
  onClose,
  children,
}: ModalProps) {
  useModal(isOpen, onClose)
  const prefersReducedMotion = useReducedMotion()

  const initialMotion = prefersReducedMotion
    ? { opacity: 0 }
    : {
        opacity: 0,
        filter: 'blur(4px)',
        transform: 'perspective(500px) rotateX(-20deg) scale(0.8)',
      }

  const animateMotion = prefersReducedMotion
    ? { opacity: 1 }
    : {
        opacity: 1,
        filter: 'blur(0px)',
        transform: 'perspective(500px) rotateX(0deg) scale(1)',
      }

  const exitMotion = prefersReducedMotion
    ? { opacity: 0, transition: { duration: 0.15 } }
    : {
        opacity: 0,
        filter: 'blur(4px)',
        transform: 'perspective(500px) rotateX(-20deg) scale(0.8)',
        transition: { duration: 0.2, ease: 'easeIn' as const },
      }

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose()
            }
          }}
        >
          <motion.div
            initial={initialMotion}
            animate={animateMotion}
            exit={exitMotion}
            transition={{ type: 'spring', stiffness: 150, damping: 25 }}
            className={cn(
              'flex max-h-[84dvh] w-full flex-col overflow-hidden rounded-lg border border-slate-700/80 bg-slate-900 shadow-2xl sm:max-h-[86dvh]',
              SIZE_CLASSES[size],
            )}
          >
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-3">
                {icon ? <div className="shrink-0">{icon}</div> : null}
                <div className="min-w-0">
                  <h2
                    id="modal-title"
                    className="font-display text-lg font-bold uppercase tracking-wide text-white sm:text-xl"
                  >
                    {title}
                  </h2>
                  {description ? (
                    <p className="mt-0.5 text-xs text-slate-400">{description}</p>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="shrink-0 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:px-6 sm:py-5">
              {children}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
