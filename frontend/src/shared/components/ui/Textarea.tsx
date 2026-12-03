import { forwardRef } from 'react'
import type { TextareaHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid = false, className, ...rest },
  ref,
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full rounded-[var(--radius-sm)] border bg-[var(--surface-raised)] px-3 py-2 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]',
        invalid ? 'border-[var(--danger)]' : 'border-[var(--rule-hairline)]',
        className,
      )}
      {...rest}
    />
  )
})
