import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { TCC_SEMESTRES } from '@/shared/api/types'
import { CHART_THEME } from '@/styles/chartColors'

interface SemesterDatum {
  semestre: string
  total: number
}

interface SemesterTimelineChartProps {
  porSemestre: Record<string, number>
  onSelectSemestre?: (semestre: string) => void
}

export function SemesterTimelineChart({
  porSemestre,
  onSelectSemestre,
}: SemesterTimelineChartProps) {
  const knownOrder = new Map<string, number>(TCC_SEMESTRES.map((s, idx) => [s, idx]))

  const data: SemesterDatum[] = Object.entries(porSemestre)
    .map(([semestre, total]) => ({ semestre, total }))
    .sort((a, b) => {
      const idxA = knownOrder.get(a.semestre)
      const idxB = knownOrder.get(b.semestre)
      if (idxA !== undefined && idxB !== undefined) return idxA - idxB
      return a.semestre.localeCompare(b.semestre)
    })

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-5">
      <div className="flex items-baseline justify-between gap-2 border-b border-[var(--rule-hairline)] pb-3">
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">
          Evolução por Semestre de Defesa
        </h2>
        <span className="tabular-nums text-xs text-[var(--ink-muted)]">
          {data.length} períodos
        </span>
      </div>

      {data.length === 0 ? (
        <p className="py-16 text-center text-sm text-[var(--ink-muted)]">
          Nenhum TCC com semestre letivo informado.
        </p>
      ) : (
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid stroke={CHART_THEME.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="semestre"
                tick={{ fontSize: 11, fill: CHART_THEME.muted, fontFamily: 'IBM Plex Mono' }}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: CHART_THEME.muted }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: CHART_THEME.tooltipBg,
                  borderColor: CHART_THEME.tooltipBorder,
                  borderRadius: '6px',
                  fontSize: '12px',
                }}
                formatter={(value) => [`${String(value ?? 0)} TCCs`, 'Defesas']}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke={CHART_THEME.accent}
                strokeWidth={2}
                dot={{ r: 3.5, fill: CHART_THEME.accent, strokeWidth: 0 }}
                activeDot={{
                  r: 5,
                  cursor: onSelectSemestre ? 'pointer' : undefined,
                  onClick: (_event, dotPayload) => {
                    const payload = (dotPayload as unknown as { payload?: SemesterDatum })?.payload
                    if (payload && onSelectSemestre) {
                      onSelectSemestre(payload.semestre)
                    }
                  },
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
