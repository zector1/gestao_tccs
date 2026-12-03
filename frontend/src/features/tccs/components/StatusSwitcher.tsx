import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { CaretDown, Check } from '@phosphor-icons/react'
import { statusDotClass } from '@/shared/components/ui/statusStyles'
import { TCC_STATUS_LABELS, TCC_STATUS_OPTIONS, type TccStatus } from '@/shared/api/types'
import { cn } from '@/shared/utils/cn'
import { useUpdateTccStatusMutation } from '../hooks/useUpdateTccStatus'

interface StatusSwitcherProps {
  tccId: number
  status: TccStatus
  disabled?: boolean
  className?: string
}

export function StatusSwitcher({ tccId, status, disabled = false, className }: StatusSwitcherProps) {
  const updateStatus = useUpdateTccStatusMutation()

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          disabled={disabled || updateStatus.isPending}
          aria-label={`Alterar status de ${TCC_STATUS_LABELS[status]}`}
          onClick={(event) => event.stopPropagation()}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-transparent px-1.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--rule-hairline)] hover:bg-[var(--surface-hover)] disabled:cursor-wait disabled:opacity-60',
            className,
          )}
        >
          <span
            aria-hidden="true"
            className={cn('inline-block h-1.5 w-1.5 rounded-full', statusDotClass(status))}
          />
          <span>{TCC_STATUS_LABELS[status]}</span>
          <CaretDown size={11} className="text-[var(--ink-muted)]" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={4}
          onClick={(event) => event.stopPropagation()}
          className="z-[60] min-w-44 rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-1 shadow-[var(--shadow-overlay)]"
        >
          {TCC_STATUS_OPTIONS.map((option) => (
            <DropdownMenu.Item
              key={option.value}
              disabled={option.value === status}
              onSelect={() => {
                if (option.value === status) return
                updateStatus.mutate({ id: tccId, status: option.value })
              }}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-xs text-[var(--ink-secondary)] outline-none data-[disabled]:cursor-default data-[highlighted]:bg-[var(--surface-hover)] data-[highlighted]:text-[var(--ink-primary)] data-[disabled]:opacity-60"
            >
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn('h-1.5 w-1.5 rounded-full', statusDotClass(option.value))}
                />
                {option.label}
              </span>
              {option.value === status ? (
                <Check size={13} className="text-[var(--accent)]" />
              ) : null}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
