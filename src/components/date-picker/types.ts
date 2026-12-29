export interface DatePickerProps {
  label?: string
  placeholder?: string
  value: string
  onChange: (value: string) => void
  showTime?: boolean
  minDate?: string
  disabled?: boolean
  hint?: string
  error?: string
  className?: string
}
