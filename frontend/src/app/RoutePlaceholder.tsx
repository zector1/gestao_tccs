interface RoutePlaceholderProps {
  title: string
  description: string
  ownerHint?: string
}

/**
 * Tela provisória usada apenas enquanto as features de cada módulo
 * estão sendo implementadas em paralelo.
 */
export function RoutePlaceholder({ title, description, ownerHint }: RoutePlaceholderProps) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-6">
      <h1 className="text-xl font-semibold text-[var(--ink-primary)]">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
        {description}
      </p>
      {ownerHint ? (
        <p className="mt-4 font-mono-code text-xs text-[var(--ink-muted)]">{ownerHint}</p>
      ) : null}
    </section>
  )
}
