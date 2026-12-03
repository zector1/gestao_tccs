import { useMemo, useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  TCC_IDIOMA_OPTIONS,
  TCC_TIPO_OPTIONS,
  type EstatisticasTCC,
  type TccIdioma,
  type TccTipo,
} from '@/shared/api/types'
import { useAcademicLookup } from '@/shared/hooks/useAcademicLookup'
import { CHART_THEME } from '@/styles/chartColors'

type InstitutionalTab = 'curso' | 'departamento' | 'unidade'
type DocenciaTab = 'orientador' | 'coorientador'

interface AcademicBreakdownPanelProps {
  stats: EstatisticasTCC
  onNavigateFilter: (params: Record<string, string>) => void
}

function toSortedEntries(record: Record<string, number>) {
  return Object.entries(record)
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total)
}

export function AcademicBreakdownPanel({
  stats,
  onNavigateFilter,
}: AcademicBreakdownPanelProps) {
  const [instTab, setInstTab] = useState<InstitutionalTab>('curso')
  const [docenciaTab, setDocenciaTab] = useState<DocenciaTab>('orientador')
  const { cursos, professores } = useAcademicLookup()

  const cursoIdByName = useMemo(
    () => new Map(cursos.map((c) => [c.nome, String(c.id)])),
    [cursos],
  )
  const profIdByName = useMemo(
    () => new Map(professores.map((p) => [p.nome, String(p.id)])),
    [professores],
  )

  const tipoCodeByLabel = useMemo(
    () => new Map<string, TccTipo>(TCC_TIPO_OPTIONS.map((t) => [t.label, t.value])),
    [],
  )
  const idiomaCodeByLabel = useMemo(
    () => new Map<string, TccIdioma>(TCC_IDIOMA_OPTIONS.map((i) => [i.label, i.value])),
    [],
  )

  const institutionalData = useMemo(() => {
    if (instTab === 'curso') return toSortedEntries(stats.por_curso)
    if (instTab === 'departamento') return toSortedEntries(stats.por_departamento)
    return toSortedEntries(stats.por_unidade_academica)
  }, [instTab, stats])

  const docenciaData = useMemo(() => {
    const source = docenciaTab === 'orientador' ? stats.por_orientador : stats.por_coorientador
    return toSortedEntries(source).slice(0, 10)
  }, [docenciaTab, stats])

  const maxDocencia = docenciaData[0]?.total ?? 1
  const tipos = toSortedEntries(stats.por_tipo)
  const idiomas = toSortedEntries(stats.por_idioma)

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Recorte Institucional: Curso / Departamento / Unidade */}
      <section className="rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule-hairline)] pb-3">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            Distribuição Institucional
          </h2>

          <div
            role="tablist"
            aria-label="Dimensão institucional"
            className="inline-flex rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] p-0.5 text-xs"
          >
            {(
              [
                ['curso', 'Por Curso'],
                ['departamento', 'Por Departamento'],
                ['unidade', 'Por Unidade'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={instTab === key}
                onClick={() => setInstTab(key)}
                className={`rounded-[3px] px-2.5 py-1 font-medium transition-colors ${
                  instTab === key
                    ? 'bg-[var(--surface-raised)] text-[var(--ink-primary)] shadow-[var(--shadow-subtle)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {institutionalData.length === 0 ? (
          <p className="py-12 text-center text-sm text-[var(--ink-muted)]">
            Sem dados para esta dimensão.
          </p>
        ) : (
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={institutionalData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
              >
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: CHART_THEME.muted }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={175}
                  tick={{ fontSize: 11, fill: CHART_THEME.ink }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(16, 24, 32, 0.04)' }}
                  contentStyle={{
                    backgroundColor: CHART_THEME.tooltipBg,
                    borderColor: CHART_THEME.tooltipBorder,
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${String(value ?? 0)} TCCs`, 'Total']}
                />
                <Bar
                  dataKey="total"
                  fill={CHART_THEME.accent}
                  radius={[0, 4, 4, 0]}
                  barSize={18}
                  className={instTab === 'curso' ? 'cursor-pointer' : undefined}
                  onClick={(entry) => {
                    if (instTab !== 'curso') return
                    const payload = entry?.payload as { name?: string } | undefined
                    const cursoId = payload?.name ? cursoIdByName.get(payload.name) : undefined
                    if (cursoId) {
                      onNavigateFilter({ curso: cursoId })
                    }
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        {instTab === 'curso' ? (
          <p className="mt-2 text-xs text-[var(--ink-muted)]">
            Clique em um curso para abrir a listagem filtrada de TCCs.
          </p>
        ) : null}
      </section>

      {/* Docência + Tipo e Idioma */}
      <div className="space-y-6 lg:col-span-5">
        <section className="rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule-hairline)] pb-3">
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Participação Docente
            </h2>
            <div
              role="tablist"
              aria-label="Papel docente"
              className="inline-flex rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] p-0.5 text-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={docenciaTab === 'orientador'}
                onClick={() => setDocenciaTab('orientador')}
                className={`rounded-[3px] px-2.5 py-1 font-medium transition-colors ${
                  docenciaTab === 'orientador'
                    ? 'bg-[var(--surface-raised)] text-[var(--ink-primary)] shadow-[var(--shadow-subtle)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Orientadores
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={docenciaTab === 'coorientador'}
                onClick={() => setDocenciaTab('coorientador')}
                className={`rounded-[3px] px-2.5 py-1 font-medium transition-colors ${
                  docenciaTab === 'coorientador'
                    ? 'bg-[var(--surface-raised)] text-[var(--ink-primary)] shadow-[var(--shadow-subtle)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Coorientadores
              </button>
            </div>
          </div>

          {docenciaData.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--ink-muted)]">
              Nenhum registro encontrado.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--rule-hairline)] text-xs">
              {docenciaData.map((item) => {
                const profId = profIdByName.get(item.name)
                const widthPct = Math.max(8, Math.round((item.total / maxDocencia) * 100))
                const clickable = Boolean(profId && docenciaTab === 'orientador')
                return (
                  <li key={item.name} className="py-2">
                    <button
                      type="button"
                      disabled={!clickable}
                      onClick={() => {
                        if (profId && docenciaTab === 'orientador') {
                          onNavigateFilter({ orientador: profId })
                        }
                      }}
                      className="block w-full text-left disabled:cursor-default"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`truncate font-medium ${
                            clickable
                              ? 'text-[var(--ink-primary)] hover:text-[var(--accent)]'
                              : 'text-[var(--ink-primary)]'
                          }`}
                        >
                          {item.name}
                        </span>
                        <span className="tabular-nums text-[var(--ink-secondary)]">
                          {item.total}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                        <div
                          className="h-full bg-[var(--accent)]"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-5">
          <h2 className="border-b border-[var(--rule-hairline)] pb-3 text-base font-semibold text-[var(--ink-primary)]">
            Modalidade e Idioma
          </h2>

          <div className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-medium text-[var(--ink-muted)]">Por Tipo</h3>
              <ul className="mt-2 divide-y divide-[var(--rule-hairline)] text-xs">
                {tipos.map((item) => {
                  const tipoCode = tipoCodeByLabel.get(item.name)
                  return (
                    <li key={item.name}>
                      <button
                        type="button"
                        disabled={!tipoCode}
                        onClick={() => {
                          if (tipoCode) onNavigateFilter({ tipo: tipoCode })
                        }}
                        className="flex w-full items-center justify-between py-1.5 text-left hover:text-[var(--accent)] disabled:cursor-default"
                      >
                        <span className="text-[var(--ink-secondary)]">{item.name}</span>
                        <span className="tabular-nums font-medium text-[var(--ink-primary)]">
                          {item.total}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-medium text-[var(--ink-muted)]">Por Idioma</h3>
              <ul className="mt-2 divide-y divide-[var(--rule-hairline)] text-xs">
                {idiomas.map((item) => {
                  const idiomaCode = idiomaCodeByLabel.get(item.name)
                  return (
                    <li key={item.name}>
                      <button
                        type="button"
                        disabled={!idiomaCode}
                        onClick={() => {
                          if (idiomaCode) onNavigateFilter({ idioma: idiomaCode })
                        }}
                        className="flex w-full items-center justify-between py-1.5 text-left hover:text-[var(--accent)] disabled:cursor-default"
                      >
                        <span className="text-[var(--ink-secondary)]">{item.name}</span>
                        <span className="tabular-nums font-medium text-[var(--ink-primary)]">
                          {item.total}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
