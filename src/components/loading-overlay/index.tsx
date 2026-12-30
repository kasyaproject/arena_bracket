import { createPortal } from 'react-dom'
import { Loader2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { LoadingOverlayProps } from './types'

export function LoadingOverlay({
  isOpen,
  message = 'Memproses...',
}: LoadingOverlayProps) {
  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          role="status"
          aria-live="polite"
          aria-busy="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
          className="fixed inset-0 z-[120] flex cursor-wait select-none items-center justify-center bg-slate-950/65 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="flex items-center gap-3 rounded-lg border border-slate-700/80 bg-slate-900 px-5 py-3.5 shadow-2xl"
          >
            <Loader2 className="h-5 w-5 animate-spin text-indigo-400" aria-hidden="true" />
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-100">
              {message}
            </span>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
