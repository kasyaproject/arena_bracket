const WIB_TIMEZONE = 'Asia/Jakarta'

function parseDateOnly(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim())
  if (match) {
    const year = Number(match[1])
    const month = Number(match[2]) - 1
    const day = Number(match[3])
    const date = new Date(year, month, day)
    return Number.isNaN(date.getTime()) ? null : date
  }
  const date = new Date(dateStr)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDateOnlyId(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null
  const date = parseDateOnly(dateStr)
  if (!date) return null
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatTournamentDateRange(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  fallbackIso?: string,
): string {
  const start = startDate ? parseDateOnly(startDate) : null
  const end = endDate ? parseDateOnly(endDate) : null

  const fmtFull = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const fmtDayMonth = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
  })

  if (start && end) {
    const sameYear = start.getFullYear() === end.getFullYear()
    const sameMonth = sameYear && start.getMonth() === end.getMonth()
    const sameDay = sameMonth && start.getDate() === end.getDate()

    if (sameDay) {
      return fmtFull.format(start)
    }
    if (sameMonth) {
      const startDay = String(start.getDate()).padStart(2, '0')
      return `${startDay}–${fmtFull.format(end)}`
    }
    if (sameYear) {
      return `${fmtDayMonth.format(start)} – ${fmtFull.format(end)}`
    }
    return `${fmtFull.format(start)} – ${fmtFull.format(end)}`
  }

  if (start) {
    return fmtFull.format(start)
  }

  if (end) {
    return `s.d. ${fmtFull.format(end)}`
  }

  if (fallbackIso) {
    const fallback = new Date(fallbackIso)
    if (!Number.isNaN(fallback.getTime())) {
      return new Intl.DateTimeFormat('id-ID', {
        timeZone: WIB_TIMEZONE,
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(fallback)
    }
  }

  return '-'
}

export function formatMatchSchedule(scheduledAt: string | null | undefined): string | null {
  if (!scheduledAt) return null
  const date = new Date(scheduledAt)
  if (Number.isNaN(date.getTime())) return null

  const datePart = new Intl.DateTimeFormat('id-ID', {
    timeZone: WIB_TIMEZONE,
    day: '2-digit',
    month: 'short',
  }).format(date)
  const timePart = new Intl.DateTimeFormat('id-ID', {
    timeZone: WIB_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(date)
    .replace('.', ':')

  return `${datePart} • ${timePart} WIB`
}

export function parseWibDatetimeValue(iso: string | null | undefined): {
  year: number
  month: number
  day: number
  hour: number
  minute: number
} | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: WIB_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  return {
    year: get('year'),
    month: get('month') - 1,
    day: get('day'),
    hour: get('hour') % 24,
    minute: get('minute'),
  }
}

export function normalizeScheduleIso(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const date = new Date(trimmed)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}
