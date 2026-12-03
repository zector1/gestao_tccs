import type { TccStatus } from '@/shared/api/types'
import { TCC_STATUS_LABELS } from '@/shared/api/types'
import { cn } from '../../utils/cn'
import { statusDotClass } from './statusStyles'

const INK_CLASSES: Record<TccStatus, string> = {
  '0': 'text-[var(--status-draft-ink)]',
  '1': 'text-[var(--status-sent-ink)]',
  '2': 'text-[var(--status-approved-ink)]',
  '3': 'text-[var(--status-rejected-ink)]',
}

interface StatusIndicatorProps {
  status: TccStatus
  label?: string
  className?: string
}

export function StatusIndicator({ status, label, className }: StatusIndicatorProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium',
        INK_CLASSES[status],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('inline-block h-1.5 w-1.5 shrink-0 rounded-full', statusDotClass(status))}
      />
      {label ?? TCC_STATUS_LABELS[status]}
    </span>
  )
}