import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { normalizeApiError } from '@/shared/api/client'
import type { TccStatus } from '@/shared/api/types'
import { useEstatisticasQuery, useTccsQuery } from '@/shared/hooks/queries'
import { AcademicBreakdownPanel } from '../components/AcademicBreakdownPanel'
import { SemesterTimelineChart } from '../components/SemesterTimelineChart'
import { StatusDistributionChart } from '../components/StatusDistributionChart'
import { SummaryLedger } from '../components/SummaryLedger'

export function DashboardPage() {
  const navigate = useNavigate()
  const statsQuery = useEstatisticasQuery()
  const tccsQuery = useTccsQuery()

  const navigateWithFilter = useCallback(
    (params: Record<string, string>) => {
      const search = new URLSearchParams(params).toString()
      void navigate(`/tccs?${search}`)
    },
    [navigate],
  )

  if (statsQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 animate-pulse rounded bg-[var(--surface-subtle)]" />
        <div className="h-24 animate-pulse rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)]" />
          <div className="h-80 animate-pulse rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)]" />
        </div>
      </div>
    )
  }

  if (statsQuery.isError) {
    const err = normalizeApiError(statsQuery.error)
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--danger-bg)] p-5 text-sm text-[var(--danger)]">
        <p className="font-semibold">Não foi possível carregar as estatísticas</p>
        <p className="mt-1">{err.message}</p>
        <button
          type="button"
          onClick={() => void statsQuery.refetch()}
          className="mt-3 rounded-[var(--radius-sm)] border border-[var(--danger)] px-3 py-1.5 text-xs font-medium hover:bg-white/60"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  const stats = statsQuery.data
  if (!stats) return null

  const tccs = tccsQuery.data ?? []
  const comPdf = tccs.filter((tcc) => Boolean(tcc.arquivo)).length

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">
            Painel de Estatísticas
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Acompanhamento consolidado dos trabalhos de conclusão de curso cadastrados.
          </p>
        </div>
      </header>

      <SummaryLedger
        totalGeral={stats.total_geral}
        aprovados={stats.por_status['Aprovado'] ?? 0}
        emElaboracao={stats.por_status['Em Elaboração'] ?? 0}
        enviados={stats.por_status['Enviado'] ?? 0}
        comPdf={comPdf}
        totalListaTccs={tccs.length}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <StatusDistributionChart
            porStatus={stats.por_status}
            totalGeral={stats.total_geral}
            onSelectStatus={(status: TccStatus) => navigateWithFilter({ status })}
          />
        </div>
        <div className="lg:col-span-7">
          <SemesterTimelineChart
            porSemestre={stats.por_semestre}
            onSelectSemestre={(semestre: string) => navigateWithFilter({ semestre })}
          />
        </div>
      </div>

      <AcademicBreakdownPanel stats={stats} onNavigateFilter={navigateWithFilter} />
    </div>
  )
}
