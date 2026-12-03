import type { TccStatus } from '@/shared/api/types'

const DOT_CLASSES: Record<TccStatus, string> = {
  '0': 'bg-[var(--status-draft-dot)]',
  '1': 'bg-[var(--status-sent-dot)]',
  '2': 'bg-[var(--status-approved-dot)]',
  '3': 'bg-[var(--status-rejected-dot)]',
}

export function statusDotClass(status: TccStatus): string {
  return DOT_CLASSES[status]
}
