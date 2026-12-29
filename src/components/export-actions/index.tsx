import { AnimatePresence, motion } from 'motion/react'
import { Button } from '@/components/button'
import { useExportActions } from './hooks'
import type { ExportActionsProps } from './types'

export function ExportActions({ bracketRef, tournamentName }: ExportActionsProps) {
  const {
    menuRef,
    isOpen,
    toggleOpen,
    exportingType,
    errorMessage,
    handleExportPng,
    handleExportPdf,
  } = useExportActions(bracketRef, tournamentName)

  const isExporting = exportingType !== null

  return (
    <div ref={menuRef} className="relative inline-flex items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        isLoading={isExporting}
        disabled={isExporting}
        onClick={toggleOpen}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Export bracket"
        title="Export bracket (PNG / PDF)"
        className="w-8 px-0"
      >
        {!isExporting ? (
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        ) : null}
      </Button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ type: 'spring', damping: 28, stiffness: 420 }}
            className="absolute right-0 top-full z-40 mt-1.5 w-36 overflow-hidden rounded-md border border-slate-700 bg-slate-900 p-1 shadow-2xl"
          >
            <button
              type="button"
              role="menuitem"
              onClick={handleExportPng}
              className="flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <span>Export PNG</span>
              <span className="font-mono text-[10px] text-slate-500">.png</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={handleExportPdf}
              className="flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <span>Export PDF</span>
              <span className="font-mono text-[10px] text-slate-500">.pdf</span>
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {errorMessage ? <span className="text-xs text-rose-400">{errorMessage}</span> : null}
    </div>
  )
}
