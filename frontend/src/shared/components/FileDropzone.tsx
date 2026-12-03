import { FilePdf, UploadSimple, X } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { cn } from '../utils/cn'

interface FileDropzoneProps {
  id: string
  file: File | null
  onChange: (file: File | null) => void
  currentFileName?: string | null
  progress?: number | null
  disabled?: boolean
  invalid?: boolean
  maxSizeMb?: number
  describedBy?: string
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function validatePdfFile(file: File, maxSizeMb: number): string | null {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) return 'O arquivo precisa estar no formato PDF.'
  if (file.size > maxSizeMb * 1024 * 1024) {
    return `O arquivo excede o limite de ${maxSizeMb} MB.`
  }
  return null
}

export function FileDropzone({
  id,
  file,
  onChange,
  currentFileName = null,
  progress = null,
  disabled = false,
  invalid = false,
  maxSizeMb = 25,
  describedBy,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  const acceptFile = (candidate: File | null) => {
    if (!candidate) return
    const error = validatePdfFile(candidate, maxSizeMb)
    if (error) {
      setValidationError(error)
      return
    }
    setValidationError(null)
    onChange(candidate)
  }

  const uploading = progress !== null && progress !== undefined
  const error = validationError

  return (
    <div className="space-y-1.5">
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="application/pdf,.pdf"
        aria-describedby={describedBy}
        disabled={disabled || uploading}
        className="sr-only"
        onChange={(event) => {
          acceptFile(event.target.files?.[0] ?? null)
          event.target.value = ''
        }}
      />

      {file ? (
        <div className="rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-subtle)] px-3 py-2.5">
          <div className="flex items-center gap-2.5">
            <FilePdf size={20} className="shrink-0 text-[var(--accent)]" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[var(--ink-primary)]">{file.name}</p>
              <p className="tabular-nums text-xs text-[var(--ink-muted)]">
                {formatBytes(file.size)}
              </p>
            </div>
            {!uploading ? (
              <button
                type="button"
                onClick={() => {
                  onChange(null)
                  setValidationError(null)
                }}
                aria-label="Remover arquivo selecionado"
                className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--danger)]"
              >
                <X size={15} />
              </button>
            ) : null}
          </div>

          {uploading ? (
            <div className="mt-2">
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress ?? 0}
                aria-label="Progresso do envio do PDF"
                className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-hover)]"
              >
                <div
                  className="h-full bg-[var(--accent)] transition-[width]"
                  style={{ width: `${Math.min(100, Math.max(0, progress ?? 0))}%` }}
                />
              </div>
              <p className="mt-1 tabular-nums text-xs text-[var(--ink-muted)]">
                Enviando documento: {progress ?? 0}%
              </p>
            </div>
          ) : null}
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault()
            if (!disabled) setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setIsDragging(false)
            if (!disabled) acceptFile(event.dataTransfer.files?.[0] ?? null)
          }}
          className={cn(
            'flex flex-col items-center gap-1.5 rounded-[var(--radius-sm)] border border-dashed px-4 py-5 text-center transition-colors',
            isDragging ? 'border-[var(--accent)] bg-[var(--accent-subtle)]' : 'border-[var(--rule-strong)]',
            error || invalid ? 'border-[var(--danger)]' : '',
          )}
        >
          <UploadSimple size={20} className="text-[var(--ink-muted)]" />
          <p className="text-sm text-[var(--ink-secondary)]">
            Arraste o PDF para esta área ou{' '}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
              className="font-medium text-[var(--accent-ink)] underline-offset-2 hover:underline disabled:opacity-50"
            >
              selecione no computador
            </button>
          </p>
          <p className="text-xs text-[var(--ink-muted)]">Somente PDF, até {maxSizeMb} MB.</p>

          {currentFileName ? (
            <p className="mt-1 max-w-full truncate rounded-[3px] bg-[var(--surface-subtle)] px-2 py-1 text-xs text-[var(--ink-muted)]">
              Documento atual: <span className="font-mono-code">{currentFileName}</span>
            </p>
          ) : null}
        </div>
      )}

      {error ? (
        <p role="alert" className="text-xs text-[var(--danger)]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
