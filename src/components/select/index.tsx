import { useId } from 'react'
import { cn } from '@/utils/cn'
import type { SelectProps } from './types'

export function Select({ label, hint, error, options, id, className, ...rest }: SelectProps) {
  const autoId = useId()
  const selectId = id ?? autoId

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={selectId} className="text-sm font-medium text-slate-200">
          {label}
        </label>
      ) : null}
      <select
        id={selectId}
        className={cn(
          'h-10 w-full rounded-lg border bg-slate-900 px-3 text-sm text-slate-100 transition-colors',
          'focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error ? 'border-rose-500' : 'border-slate-700',
          className,
        )}
        {...rest}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <p className="text-xs text-rose-400">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  )
}
