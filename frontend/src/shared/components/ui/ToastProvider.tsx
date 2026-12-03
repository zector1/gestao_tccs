import { CheckCircle, Info, WarningCircle, X } from '@phosphor-icons/react'
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../utils/cn'
import {
  ToastContext,
  type ToastContextValue,
  type ToastInput,
  type ToastVariant,
} from './toast-context'

interface ToastItem extends ToastInput {
  id: number
}

const VARIANT_STYLES: Record<ToastVariant, string> = {
  info: 'border-[var(--rule-strong)]',
  success: 'border-[var(--status-approved-dot)]',
  error: 'border-[var(--danger)]',
}

const VARIANT_ICONS: Record<ToastVariant, typeof Info> = {
  info: Info,
  success: CheckCircle,
  error: WarningCircle,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (toast: ToastInput) => {
      const id = nextId.current + 1
      nextId.current = id
      setToasts((current) => [...current, { ...toast, id }])
      window.setTimeout(() => dismiss(id), toast.duration ?? 4500)
    },
    [dismiss],
  )

  const value = useMemo<ToastContextValue>(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-[70] flex w-full max-w-sm flex-col gap-2"
      >
        {toasts.map((toast) => {
          const variant = toast.variant ?? 'info'
          const Icon = VARIANT_ICONS[variant]
          return (
            <div
              key={toast.id}
              className={cn(
                'pointer-events-auto flex items-start gap-2.5 rounded-[var(--radius-md)] border-l-2 bg-[var(--surface-raised)] px-3.5 py-3 shadow-[var(--shadow-overlay)]',
                VARIANT_STYLES[variant],
              )}
            >
              <Icon
                size={18}
                weight="fill"
                className={cn(
                  'mt-0.5 shrink-0',
                  variant === 'success' && 'text-[var(--status-approved-dot)]',
                  variant === 'error' && 'text-[var(--danger)]',
                  variant === 'info' && 'text-[var(--ink-muted)]',
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[var(--ink-primary)]">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {toast.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Fechar notificação"
                className="rounded-[var(--radius-sm)] p-0.5 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]"
              >
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}