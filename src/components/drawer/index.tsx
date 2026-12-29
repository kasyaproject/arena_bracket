import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import type { PanInfo } from 'motion/react'
import type { DrawerProps } from './types'

export function Drawer({ isOpen, title, description, onClose, children }: DrawerProps) {
  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.y > 90 || info.velocity.y > 420) {
      onClose()
    }
  }

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          {/* Sliding Spring Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360, mass: 0.9 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.06, bottom: 0.45 }}
            onDragEnd={handleDragEnd}
            className="relative z-10 max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-xl border-x border-t border-slate-700 bg-slate-900 px-4 pb-5 pt-3 shadow-2xl"
          >
            {/* Drag Handle */}
            <div className="mx-auto mb-3 h-1.5 w-11 cursor-grab rounded-full bg-slate-700 active:cursor-grabbing" />

            {title || description ? (
              <div className="mb-3 border-b border-slate-800 pb-2.5">
                {title ? (
                  <h3 className="font-display text-base font-bold uppercase tracking-wider text-white">
                    {title}
                  </h3>
                ) : null}
                {description ? (
                  <p className="mt-0.5 text-xs text-slate-400">{description}</p>
                ) : null}
              </div>
            ) : null}

            {children}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
