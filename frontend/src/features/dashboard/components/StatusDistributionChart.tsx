import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { TCC_STATUS_OPTIONS, type TccStatus } from '@/shared/api/types'

interface StatusDatum {
  statusKey: TccStatus
  label: string
  total: number
  color: string
}

const STATUS_BAR_COLORS: Record<TccStatus, string> = {
  '0': '#7a7872',
  '1': '#255f99',
  '2': '#276e47',
  '3': '#a83232',
}

interface StatusDistributionChartProps {
  porStatus: Record<string, number>
  totalGeral: number
  onSelectStatus?: (status: TccStatus) => void
}

export function StatusDistributionChart({
  porStatus,
  totalGeral,
  onSelectStatus,
}: StatusDistributionChartProps) {
  const data: StatusDatum[] = TCC_STATUS_OPTIONS.map((opt) => ({
    statusKey: opt.value,
    label: opt.label,
    total: porStatus[opt.label] ?? 0,
    color: STATUS_BAR_COLORS[opt.value],
  }))

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-5">
      <div className="flex items-baseline justify-between gap-2 border-b border-[var(--rule-hairline)] pb-3">
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">Distribuição por Status</h2>
        <span className="font-mono-code tabular-nums text-xs text-[var(--ink-muted)]">
          {totalGeral} trabalhos
        </span>
      </div>

      <div className="mt-4 h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#6f6e69' }} />
            <YAxis
              type="category"
              dataKey="label"
              width={112}
              tick={{ fontSize: 12, fill: '#161615' }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(22, 22, 21, 0.04)' }}
              contentStyle={{
                backgroundColor: '#ffffff',
                borderColor: '#e2e0da',
                borderRadius: '6px',
                fontSize: '12px',
              }}
              formatter={(value) => [`${String(value ?? 0)} TCCs`, 'Quantidade']}
            />
            <Bar
              dataKey="total"
              radius={[0, 4, 4, 0]}
              barSize={20}
              className={onSelectStatus ? 'cursor-pointer' : undefined}
              onClick={(entry) => {
                const payload = entry?.payload as StatusDatum | undefined
                if (payload && onSelectStatus) {
                  onSelectStatus(payload.statusKey)
                }
              }}
            >
              {data.map((item) => (
                <Cell key={item.statusKey} fill={item.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--rule-hairline)] pt-3 text-xs">
        {data.map((item) => {
          const pct = totalGeral > 0 ? Math.round((item.total / totalGeral) * 100) : 0
          return (
            <li key={item.statusKey}>
              <button
                type="button"
                onClick={() => onSelectStatus?.(item.statusKey)}
                disabled={!onSelectStatus}
                className="flex w-full items-center justify-between rounded-[var(--radius-sm)] px-1.5 py-1 text-left transition-colors hover:bg-[var(--surface-hover)] disabled:cursor-default"
              >
                <span className="flex items-center gap-2 text-[var(--ink-secondary)]">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.label}</span>
                </span>
                <span className="font-mono-code tabular-nums text-[var(--ink-primary)]">
                  {item.total} ({pct}%)
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
