interface SummaryLedgerProps {
  totalGeral: number
  aprovados: number
  emElaboracao: number
  enviados: number
  comPdf: number
  totalListaTccs: number
}

export function SummaryLedger({
  totalGeral,
  aprovados,
  emElaboracao,
  enviados,
  comPdf,
  totalListaTccs,
}: SummaryLedgerProps) {
  const taxaAprovacao = totalGeral > 0 ? Math.round((aprovados / totalGeral) * 100) : 0
  const emAndamento = emElaboracao + enviados
  const percPdf = totalListaTccs > 0 ? Math.round((comPdf / totalListaTccs) * 100) : 0

  const entries = [
    {
      label: 'Total de TCCs',
      value: String(totalGeral),
      detail: 'Registrados na API',
    },
    {
      label: 'Taxa de Aprovação',
      value: `${taxaAprovacao}%`,
      detail: `${aprovados} aprovados`,
    },
    {
      label: 'Em Andamento',
      value: String(emAndamento),
      detail: `${emElaboracao} em elaboração · ${enviados} enviados`,
    },
    {
      label: 'Com PDF Anexado',
      value: `${comPdf}`,
      detail: `${percPdf}% do acervo possui documento`,
    },
  ]

  return (
    <section
      aria-label="Indicadores gerais de TCCs"
      className="ledger-grid grid-cols-1 divide-y divide-[var(--rule-hairline)] rounded-[var(--radius-md)] border border-[var(--rule-hairline)] sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4"
    >
      {entries.map((entry) => (
        <div key={entry.label} className="px-5 py-4">
          <p className="text-xs font-medium text-[var(--ink-muted)]">{entry.label}</p>
          <p className="mt-1.5 font-mono-code tabular-nums text-2xl font-semibold text-[var(--ink-primary)]">
            {entry.value}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">{entry.detail}</p>
        </div>
      ))}
    </section>
  )
}
