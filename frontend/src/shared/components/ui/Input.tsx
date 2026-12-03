import { forwardRef } from 'react'
import type { InputHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid = false, className, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'h-9 w-full rounded-[var(--radius-sm)] border bg-[var(--surface-raised)] px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]',
        invalid ? 'border-[var(--danger)]' : 'border-[var(--rule-hairline)]',
        className,
      )}
      {...rest}
    />
  )
})
