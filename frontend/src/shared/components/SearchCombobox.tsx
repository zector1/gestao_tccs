import * as Popover from '@radix-ui/react-popover'
import { CaretDown, Check, MagnifyingGlass, X } from '@phosphor-icons/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { normalizeText } from '../utils/text'
import { cn } from '../utils/cn'

export interface SearchComboboxOption {
  id: number
  label: string
  meta?: string
}

interface SearchComboboxProps {
  id: string
  value: number | null
  onChange: (value: number | null) => void
  options: SearchComboboxOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  invalid?: boolean
  allowClear?: boolean
  describedBy?: string
}

export function SearchCombobox({
  id,
  value,
  onChange,
  options,
  placeholder = 'Selecione...',
  searchPlaceholder = 'Digite para filtrar...',
  emptyMessage = 'Nenhuma opção encontrada.',
  disabled = false,
  invalid = false,
  allowClear = false,
  describedBy,
}: SearchComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const selected = useMemo(
    () => options.find((option) => option.id === value) ?? null,
    [options, value],
  )

  const filtered = useMemo(() => {
    const term = normalizeText(query.trim())
    const matches = term
      ? options.filter(
          (option) =>
            normalizeText(option.label).includes(term) ||
            (option.meta ? normalizeText(option.meta).includes(term) : false),
        )
      : options
    return matches.slice(0, 80)
  }, [options, query])

  useEffect(() => {
    if (!open) return
    const node = listRef.current?.querySelector('[data-active="true"]')
    node?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  const select = (optionId: number) => {
    onChange(optionId)
    setOpen(false)
    setQuery('')
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (nextOpen) {
          setQuery('')
          setActiveIndex(0)
        }
      }}
    >
      <div className="relative">
        <Popover.Trigger asChild>
          <button
            type="button"
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            disabled={disabled}
            className={cn(
              'flex h-9 w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] border bg-[var(--surface-raised)] px-3 text-left text-sm transition-colors',
              invalid ? 'border-[var(--danger)]' : 'border-[var(--rule-hairline)]',
              disabled && 'cursor-not-allowed opacity-60',
            )}
          >
            <span
              className={cn(
                'truncate',
                selected ? 'text-[var(--ink-primary)]' : 'text-[var(--ink-muted)]',
              )}
            >
              {selected ? selected.label : placeholder}
            </span>
            <CaretDown size={13} className="shrink-0 text-[var(--ink-muted)]" />
          </button>
        </Popover.Trigger>

        {allowClear && value !== null && !disabled ? (
          <button
            type="button"
            aria-label="Limpar seleção"
            onClick={() => onChange(null)}
            className="absolute top-1/2 right-7 -translate-y-1/2 rounded p-0.5 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
          >
            <X size={13} />
          </button>
        ) : null}
      </div>

      <Popover.Portal>
        <Popover.Content
          sideOffset={4}
          align="start"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            inputRef.current?.focus()
          }}
          className="z-[60] w-[var(--radix-popover-trigger-width)] rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-2 shadow-[var(--shadow-overlay)]"
        >
          <div className="relative">
            <MagnifyingGlass
              size={14}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[var(--ink-muted)]"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  setActiveIndex((current) => Math.min(current + 1, filtered.length - 1))
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault()
                  setActiveIndex((current) => Math.max(current - 1, 0))
                } else if (event.key === 'Enter') {
                  event.preventDefault()
                  const option = filtered[activeIndex]
                  if (option) select(option.id)
                }
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-8 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] pr-2 pl-8 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          {filtered.length === 0 ? (
            <p className="px-2 py-3 text-xs text-[var(--ink-muted)]">{emptyMessage}</p>
          ) : (
            <ul
              ref={listRef}
              role="listbox"
              aria-label={searchPlaceholder}
              className="mt-1.5 max-h-60 overflow-y-auto"
            >
              {filtered.map((option, index) => {
                const isSelected = option.id === value
                const isActive = index === activeIndex
                return (
                  <li key={option.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      data-active={isActive}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => select(option.id)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-sm',
                        isActive
                          ? 'bg-[var(--surface-hover)] text-[var(--ink-primary)]'
                          : 'text-[var(--ink-secondary)]',
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block truncate">{option.label}</span>
                        {option.meta ? (
                          <span className="block truncate font-mono-code text-[11px] text-[var(--ink-muted)]">
                            {option.meta}
                          </span>
                        ) : null}
                      </span>
                      {isSelected ? (
                        <Check size={14} className="shrink-0 text-[var(--accent)]" />
                      ) : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
