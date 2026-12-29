import { useEffect, useMemo, useRef, useState } from 'react'
import { formatDateOnlyId, formatMatchSchedule, parseWibDatetimeValue } from '@/utils/format-date'

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

export const DAY_LABELS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function getTodayWibParts() {
  const now = new Date()
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now)

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  return {
    year: get('year'),
    month: get('month') - 1,
    day: get('day'),
    hour: get('hour') % 24,
    minute: get('minute'),
  }
}

export function useDatePicker(params: {
  value: string
  showTime: boolean
  minDate?: string
  onChange: (value: string) => void
}) {
  const { value, showTime, minDate, onChange } = params
  const containerRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [popoverCoords, setPopoverCoords] = useState<{ top: number; left: number } | null>(null)

  const parsed = useMemo(() => {
    if (!value) return null
    if (showTime) {
      return parseWibDatetimeValue(value)
    }
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
    if (!m) return null
    return {
      year: Number(m[1]),
      month: Number(m[2]) - 1,
      day: Number(m[3]),
      hour: 19,
      minute: 0,
    }
  }, [showTime, value])

  const initialToday = getTodayWibParts()
  const [viewYear, setViewYear] = useState<number>(() => parsed?.year ?? initialToday.year)
  const [viewMonth, setViewMonth] = useState<number>(() => parsed?.month ?? initialToday.month)

  const selectedHour = parsed?.hour ?? 19
  const selectedMinute = parsed?.minute ?? 0

  useEffect(() => {
    if (!isOpen) return

    function updatePosition() {
      const trigger = triggerRef.current
      if (!trigger) return
      const rect = trigger.getBoundingClientRect()
      const popoverWidth = 288
      const estimatedHeight = showTime ? 380 : 320
      const margin = 8

      let top = rect.bottom + 6
      if (top + estimatedHeight > window.innerHeight - margin && rect.top - estimatedHeight - 6 > margin) {
        top = rect.top - estimatedHeight - 6
      } else if (top + estimatedHeight > window.innerHeight - margin) {
        top = Math.max(margin, window.innerHeight - estimatedHeight - margin)
      }

      let left = rect.left
      if (left + popoverWidth > window.innerWidth - margin) {
        left = Math.max(margin, window.innerWidth - popoverWidth - margin)
      }

      setPopoverCoords({ top, left })
    }

    updatePosition()

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      const inContainer = containerRef.current?.contains(target)
      const inPopover = popoverRef.current?.contains(target)
      if (!inContainer && !inPopover) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [isOpen, showTime])

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1)
    // Monday = 0 .. Sunday = 6
    const startOffset = (firstDay.getDay() + 6) % 7
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()

    const cells: Array<{
      key: string
      day: number | null
      dateStr: string | null
      isSelected: boolean
      isToday: boolean
      isDisabled: boolean
    }> = []

    const today = getTodayWibParts()
    const todayStr = `${today.year}-${pad2(today.month + 1)}-${pad2(today.day)}`
    const selectedDateStr = parsed
      ? `${parsed.year}-${pad2(parsed.month + 1)}-${pad2(parsed.day)}`
      : null

    for (let i = 0; i < startOffset; i += 1) {
      cells.push({
        key: `empty-${i}`,
        day: null,
        dateStr: null,
        isSelected: false,
        isToday: false,
        isDisabled: true,
      })
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateStr = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`
      const isDisabled = Boolean(minDate && dateStr < minDate)
      cells.push({
        key: dateStr,
        day,
        dateStr,
        isSelected: selectedDateStr === dateStr,
        isToday: todayStr === dateStr,
        isDisabled,
      })
    }

    return cells
  }, [minDate, parsed, viewMonth, viewYear])

  function emitDateTime(dateStr: string, hour: number, minute: number) {
    if (showTime) {
      onChange(`${dateStr}T${pad2(hour)}:${pad2(minute)}:00+07:00`)
    } else {
      onChange(dateStr)
    }
  }

  function handleToggleOpen() {
    setIsOpen((prev) => {
      const next = !prev
      if (next && parsed) {
        setViewYear(parsed.year)
        setViewMonth(parsed.month)
      }
      return next
    })
  }

  function handlePrevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  function handleSelectDay(dateStr: string) {
    emitDateTime(dateStr, selectedHour, selectedMinute)
    if (!showTime) {
      setIsOpen(false)
    }
  }

  function handleChangeHour(nextHour: number) {
    const today = getTodayWibParts()
    const baseDate = parsed
      ? `${parsed.year}-${pad2(parsed.month + 1)}-${pad2(parsed.day)}`
      : `${today.year}-${pad2(today.month + 1)}-${pad2(today.day)}`
    emitDateTime(baseDate, nextHour, selectedMinute)
  }

  function handleChangeMinute(nextMinute: number) {
    const today = getTodayWibParts()
    const baseDate = parsed
      ? `${parsed.year}-${pad2(parsed.month + 1)}-${pad2(parsed.day)}`
      : `${today.year}-${pad2(today.month + 1)}-${pad2(today.day)}`
    emitDateTime(baseDate, selectedHour, nextMinute)
  }

  function handleSelectToday() {
    const today = getTodayWibParts()
    const dateStr = `${today.year}-${pad2(today.month + 1)}-${pad2(today.day)}`
    if (minDate && dateStr < minDate) return
    setViewYear(today.year)
    setViewMonth(today.month)
    emitDateTime(dateStr, today.hour, today.minute - (today.minute % 5))
    if (!showTime) {
      setIsOpen(false)
    }
  }

  function handleClear() {
    onChange('')
    setIsOpen(false)
  }

  const displayLabel = useMemo(() => {
    if (!value) return ''
    if (showTime) {
      return formatMatchSchedule(value) ?? ''
    }
    return formatDateOnlyId(value) ?? value
  }, [showTime, value])

  return {
    containerRef,
    triggerRef,
    popoverRef,
    popoverCoords,
    isOpen,
    setIsOpen,
    monthLabel: `${MONTH_NAMES_ID[viewMonth]} ${viewYear}`,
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
  }
}
