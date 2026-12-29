import { useId } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Drawer } from '@/components/drawer'
import { useMediaQuery } from '@/hooks/use-media-query'
import { cn } from '@/utils/cn'
import { DAY_LABELS_ID, useDatePicker } from './hooks'
import type { DatePickerProps } from './types'

const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5)

export function DatePicker({
  label,
  placeholder,
  value,
  onChange,
  showTime = false,
  minDate,
  disabled = false,
  hint,
  error,
  className,
}: DatePickerProps) {
  const triggerId = useId()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const {
    containerRef,
    triggerRef,
    popoverRef,
    popoverCoords,
    isOpen,
    setIsOpen,
    monthLabel,
    calendarCells,
    selectedHour,
    selectedMinute,
    displayLabel,
    handleToggleOpen,
    handlePrevMonth,
    handleNextMonth,
    handleSelectDay,
    handleChangeHour,
    handleChangeMinute,
    handleSelectToday,
    handleClear,
  } = useDatePicker({ value, showTime, minDate, onChange })

  const defaultPlaceholder = showTime ? 'Pilih tanggal & jam (WIB)' : 'Pilih tanggal'

  const calendarContent = (
    <div>
      {/* Month navigation */}
      <div className="mb-2.5 flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrevMonth}
          aria-label="Bulan sebelumnya"
          className="flex h-9 w-9 items-center justify-center rounded-sm border border-slate-800 bg-slate-950 text-sm text-slate-300 transition-colors hover:border-slate-600 hover:text-white md:h-7 md:w-7 md:text-xs"
        >
          ‹
        </button>
        <span className="font-display text-base font-bold uppercase tracking-wider text-white md:text-sm">
          {monthLabel}
        </span>
        <button
          type="button"
          onClick={handleNextMonth}
          aria-label="Bulan berikutnya"
          className="flex h-9 w-9 items-center justify-center rounded-sm border border-slate-800 bg-slate-950 text-sm text-slate-300 transition-colors hover:border-slate-600 hover:text-white md:h-7 md:w-7 md:text-xs"
        >
          ›
        </button>
      </div>

      {/* Weekday headers */}
      <div className="mb-1 grid grid-cols-7 text-center font-mono text-[10px] font-semibold text-slate-500">
        {DAY_LABELS_ID.map((day) => (
          <span key={day} className="py-1">
            {day}
          </span>
        ))}
      </div>

      {/* Calendar days grid */}
      <div className="grid grid-cols-7 gap-1 md:gap-0.5">
        {calendarCells.map((cell) =>
          cell.day === null ? (
            <span key={cell.key} className="h-10 md:h-8" />
          ) : (
            <button
              key={cell.key}
              type="button"
              disabled={cell.isDisabled}
              onClick={() => cell.dateStr && handleSelectDay(cell.dateStr)}
              className={cn(
                'flex h-10 w-full items-center justify-center rounded-sm font-mono text-sm transition-colors md:h-8 md:text-xs',
                cell.isDisabled && 'cursor-not-allowed text-slate-600 opacity-40',
                !cell.isDisabled &&
                  !cell.isSelected &&
                  'text-slate-200 hover:bg-slate-800 hover:text-white',
                cell.isToday && !cell.isSelected && 'border border-indigo-500/60 text-indigo-300',
                cell.isSelected && 'bg-indigo-500 font-bold text-white',
              )}
            >
              {cell.day}
            </button>
          ),
        )}
      </div>

      {/* Time picker (WIB) */}
      {showTime ? (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800 pt-3 md:pt-2.5">
          <span className="font-mono text-xs font-semibold uppercase text-slate-400 md:text-[11px]">
            Jam (WIB)
          </span>
          <div className="flex items-center gap-1.5">
            <select
              aria-label="Jam WIB"
              value={selectedHour}
              onChange={(event) => handleChangeHour(Number(event.target.value))}
              className="h-9 rounded-sm border border-slate-700 bg-slate-950 px-2.5 font-mono text-xs text-slate-100 focus:border-indigo-500 focus:outline-none md:h-8 md:px-2"
            >
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, '0')}
                </option>
              ))}
            </select>
            <span className="font-mono text-xs font-bold text-slate-500">:</span>
            <select
              aria-label="Menit WIB"
              value={selectedMinute - (selectedMinute % 5)}
              onChange={(event) => handleChangeMinute(Number(event.target.value))}
              className="h-9 rounded-sm border border-slate-700 bg-slate-950 px-2.5 font-mono text-xs text-slate-100 focus:border-indigo-500 focus:outline-none md:h-8 md:px-2"
            >
              {MINUTES.map((m) => (
                <option key={m} value={m}>
                  {String(m).padStart(2, '0')}
                </option>
              ))}
            </select>
            <span className="rounded-xs bg-indigo-500/15 px-1.5 py-1 font-mono text-[10px] font-bold text-indigo-300">
              WIB
            </span>
          </div>
        </div>
      ) : null}

      {/* Footer actions */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5 text-xs md:mt-2.5 md:pt-2 md:text-[11px]">
        <button
          type="button"
          onClick={handleSelectToday}
          className="font-medium text-indigo-400 hover:text-indigo-300"
        >
          Hari ini
        </button>
        <div className="flex items-center gap-3">
          {value ? (
            <button
              type="button"
              onClick={handleClear}
              className="text-rose-400 hover:text-rose-300"
            >
              Hapus
            </button>
          ) : null}
          {!isDesktop || showTime ? (
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-xs bg-indigo-500 px-3 py-1 font-semibold text-white hover:bg-indigo-400 md:px-2 md:py-0.5"
            >
              Selesai
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )

  return (
    <div ref={containerRef} className={cn('relative flex flex-col gap-1.5', className)}>
      {label ? (
        <label htmlFor={triggerId} className="text-sm font-medium text-slate-200">
          {label}
        </label>
      ) : null}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        onClick={handleToggleOpen}
        className={cn(
          'flex h-10 w-full items-center justify-between gap-2 rounded-md border bg-slate-900 px-3 text-left text-sm transition-colors',
          'focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/40',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error ? 'border-rose-500' : isOpen ? 'border-indigo-500' : 'border-slate-700',
        )}
      >
        <span
          className={cn(
            'truncate',
            displayLabel ? 'font-mono text-xs text-slate-100' : 'text-slate-500',
          )}
        >
          {displayLabel || placeholder || defaultPlaceholder}
        </span>

        <svg
          className="h-4 w-4 shrink-0 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      </button>

      {/* HP & Tablet (< 768px): Animated Spring Drawer with swipe-to-dismiss */}
      {!isDesktop ? (
        <Drawer
          isOpen={isOpen}
          title={label ?? (showTime ? 'Pilih Tanggal & Jam (WIB)' : 'Pilih Tanggal')}
          onClose={() => setIsOpen(false)}
        >
          {calendarContent}
        </Drawer>
      ) : typeof document !== 'undefined' ? (
        /* Desktop (>= 768px): Portaled Animated Popover (never clipped by modal overflow) */
        createPortal(
          <AnimatePresence>
            {isOpen && popoverCoords ? (
              <motion.div
                ref={popoverRef}
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ type: 'spring', damping: 28, stiffness: 420 }}
                style={{ top: popoverCoords.top, left: popoverCoords.left }}
                className="fixed z-[95] w-72 rounded-md border border-slate-700 bg-slate-900 p-3 shadow-2xl"
              >
                {calendarContent}
              </motion.div>
            ) : null}
          </AnimatePresence>,
          document.body,
        )
      ) : null}

      {error ? (
        <p className="text-xs text-rose-400">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  )
}
