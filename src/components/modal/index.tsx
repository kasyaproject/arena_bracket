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
  size = 'md',
  onClose,
  children,
}: ModalProps) {
  useModal(isOpen, onClose)

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className={cn(
          'max-h-[92dvh] w-full overflow-y-auto rounded-t-xl border border-slate-700/80 bg-slate-900 p-4 shadow-2xl sm:rounded-lg sm:p-6',
          SIZE_CLASSES[size],
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3 sm:pb-4">
          <div className="min-w-0">
            <h2
              id="modal-title"
              className="font-display text-lg font-bold uppercase tracking-wide text-white sm:text-xl"
            >
              {title}
            </h2>
            {description ? <p className="mt-0.5 text-xs text-slate-400">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="shrink-0 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            ✕
          </button>
        </div>
        <div className="mt-4 sm:mt-5">{children}</div>
      </div>
    </div>
  )
}
