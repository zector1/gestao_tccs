import { X } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { cn } from '../utils/cn'

interface TagInputProps {
  id: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
  describedBy?: string
}

function parseTags(value: string): string[] {
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0)
}

function serializeTags(tags: string[]): string {
  return tags.join(', ')
}

export function TagInput({
  id,
  value,
  onChange,
  onBlur,
  placeholder = 'Digite um termo e pressione Enter',
  invalid = false,
  disabled = false,
  describedBy,
}: TagInputProps) {
  const [draft, setDraft] = useState('')
  const tags = useMemo(() => parseTags(value), [value])
  const commitDraft = () => {
    const term = draft.replace(/,/g, ' ').trim()
    setDraft('')
    if (!term) return
    const alreadyExists = tags.some((tag) => tag.toLowerCase() === term.toLowerCase())
    if (alreadyExists) return
    onChange(serializeTags([...tags, term]))
  }

  const removeTag = (index: number) => {
    onChange(serializeTags(tags.filter((_, tagIndex) => tagIndex !== index)))
  }

  return (
    <div
      className={cn(
        'flex min-h-9 w-full flex-wrap items-center gap-1 rounded-[var(--radius-sm)] border bg-[var(--surface-raised)] px-2 py-1 focus-within:border-[var(--accent)]',
        invalid ? 'border-[var(--danger)]' : 'border-[var(--rule-hairline)]',
        disabled && 'opacity-60',
      )}
    >
      {tags.map((tag, index) => (
        <span
          key={`${tag}-${index}`}
          className="inline-flex items-center gap-1 rounded-[3px] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-xs text-[var(--ink-secondary)]"
        >
          {tag}
          {!disabled ? (
            <button
              type="button"
              onClick={() => removeTag(index)}
              aria-label={`Remover termo ${tag}`}
              className="text-[var(--ink-muted)] hover:text-[var(--danger)]"
            >
              <X size={11} />
            </button>
          ) : null}
        </span>
      ))}

      <input
        id={id}
        type="text"
        value={draft}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        placeholder={tags.length === 0 ? placeholder : 'Adicionar termo...'}
        onChange={(event) => {
          const nextValue = event.target.value
          if (nextValue.includes(',')) {
            const [head, ...rest] = nextValue.split(',')
            const term = head.trim()
            setDraft(rest.join(','))
            if (term && !tags.some((tag) => tag.toLowerCase() === term.toLowerCase())) {
              onChange(serializeTags([...tags, term]))
            }
            return
          }
          setDraft(nextValue)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commitDraft()
          } else if (event.key === 'Backspace' && draft.length === 0 && tags.length > 0) {
            removeTag(tags.length - 1)
          } else if (event.key === 'Escape') {
            setDraft('')
          }
        }}
        onBlur={() => {
          commitDraft()
          onBlur?.()
        }}
        className="h-6 min-w-[9rem] flex-1 border-none bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
      />
    </div>
  )
}
