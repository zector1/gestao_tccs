import { Plus } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { normalizeApiError } from '@/shared/api/client'
import { TCC_STATUS_LABELS } from '@/shared/api/types'
import { PdfViewerModal } from '@/shared/components/PdfViewerModal'
import { ConfirmDialog } from '@/shared/components/ui/ConfirmDialog'
import { Skeleton } from '@/shared/components/ui/Skeleton'
import { useToast } from '@/shared/components/ui/toast-context'
import { useAcademicLookup, type HydratedTCC } from '@/shared/hooks/useAcademicLookup'
import { useDeleteTccMutation, useTccsQuery } from '@/shared/hooks/queries'
import { TccDetailDrawer } from '../components/TccDetailDrawer'
import { TccFiltersBar } from '../components/TccFiltersBar'
import { TccKanbanView } from '../components/TccKanbanView'
import { TccTableView } from '../components/TccTableView'
import {
  EMPTY_FILTERS,
  hasActiveFilters,
  readTccFilters,
  writeTccFilters,
  type TccFilters,
} from '../tccFilters'

export function TccsPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const tccsQuery = useTccsQuery()
  const deleteMutation = useDeleteTccMutation()
  const { cursos, professores, alunoById, hydrateTcc } = useAcademicLookup()

  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<HydratedTCC | null>(null)
  const [pdfTarget, setPdfTarget] = useState<HydratedTCC | null>(null)

  const filters = useMemo(() => readTccFilters(searchParams), [searchParams])

  const hydratedTccs = useMemo(
    () => (tccsQuery.data ?? []).map(hydrateTcc),
    [tccsQuery.data, hydrateTcc],
  )

  const filteredTccs = useMemo(() => {
    const term = filters.q.trim().toLowerCase()

    return hydratedTccs.filter((tcc) => {
      if (filters.status && tcc.status !== filters.status) return false
      if (filters.tipo && tcc.tipo !== filters.tipo) return false
      if (filters.idioma && tcc.idioma !== filters.idioma) return false
      if (filters.semestre && tcc.semestre_letivo_defesa !== filters.semestre) return false
      if (filters.curso && String(tcc.alunoObj?.curso) !== filters.curso) return false
      if (filters.orientador && String(tcc.orientador) !== filters.orientador) return false
      if (filters.aluno && String(tcc.aluno) !== filters.aluno) return false
      if (filters.pdf && !tcc.arquivo) return false

      if (!term) return true

      const haystack = [
        tcc.titulo,
        tcc.resumo,
        tcc.palavras_chave,
        tcc.alunoObj?.nome,
        tcc.alunoObj?.matricula,
        tcc.alunoObj?.cursoObj?.nome,
        tcc.alunoObj?.cursoObj?.sigla,
        tcc.orientadorObj?.nome,
        tcc.coorientadorObj?.nome,
        TCC_STATUS_LABELS[tcc.status],
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(term)
    })
  }, [hydratedTccs, filters])

  const selectedTcc = useMemo(
    () => hydratedTccs.find((tcc) => tcc.id === selectedId) ?? null,
    [hydratedTccs, selectedId],
  )

  const updateFilters = (patch: Partial<TccFilters>) => {
    setSearchParams(writeTccFilters({ ...filters, ...patch }), { replace: true })
  }

  const clearFilters = () => {
    setSearchParams(writeTccFilters({ ...EMPTY_FILTERS, view: filters.view }), { replace: true })
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
      showToast({ variant: 'success', title: 'TCC excluído', description: deleteTarget.titulo })
      setDeleteTarget(null)
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Não foi possível excluir o TCC',
        description: normalizeApiError(error).message,
      })
    }
  }

  const alunoFilterName = filters.aluno
    ? (alunoById.get(Number(filters.aluno))?.nome ?? null)
    : null

  if (tccsQuery.isError) {
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--danger-bg)] p-5 text-sm text-[var(--danger)]">
        <p className="font-semibold">Não foi possível carregar os TCCs</p>
        <p className="mt-1">{normalizeApiError(tccsQuery.error).message}</p>
        <button
          type="button"
          onClick={() => void tccsQuery.refetch()}
          className="mt-3 rounded-[var(--radius-sm)] border border-[var(--danger)] px-3 py-1.5 text-xs font-medium hover:bg-white/60"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">
            Trabalhos de Conclusão de Curso
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-secondary)]">
            Consulte o acervo por status, tipo, semestre, curso ou orientador. Os filtros ficam
            registrados na URL para compartilhar a mesma visão.
          </p>
        </div>

        <Link
          to="/tccs/novo"
          className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3.5 text-sm font-medium text-[var(--ink-on-accent)] hover:bg-[var(--accent-hover)]"
        >
          <Plus size={16} weight="bold" />
          Cadastrar TCC
        </Link>
      </header>

      <TccFiltersBar
        filters={filters}
        resultCount={filteredTccs.length}
        cursos={cursos}
        professores={professores}
        onChange={updateFilters}
        onClear={clearFilters}
      />

      {alunoFilterName ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
          <span>
            Mostrando apenas trabalhos do aluno{' '}
            <span className="font-medium text-[var(--ink-primary)]">{alunoFilterName}</span>.
          </span>
          <button
            type="button"
            onClick={() => updateFilters({ aluno: '' })}
            className="font-medium text-[var(--accent-ink)] hover:underline"
          >
            Remover filtro
          </button>
        </div>
      ) : null}

      {filters.view === 'kanban' ? (
        tccsQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="space-y-2 rounded-[var(--radius-md)] bg-[var(--surface-subtle)] p-2.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ))}
          </div>
        ) : (
          <TccKanbanView tccs={filteredTccs} onOpen={(tcc) => setSelectedId(tcc.id)} />
        )
      ) : (
        <TccTableView
          tccs={filteredTccs}
          isLoading={tccsQuery.isLoading}
          hasFilters={hasActiveFilters(filters)}
          onOpen={(tcc) => setSelectedId(tcc.id)}
          onEdit={(tcc) => void navigate(`/tccs/${tcc.id}/editar`)}
          onDelete={(tcc) => {
            setSelectedId(null)
            setDeleteTarget(tcc)
          }}
          onViewPdf={(tcc) => setPdfTarget(tcc)}
          onClearFilters={clearFilters}
        />
      )}

      <TccDetailDrawer
        tcc={selectedTcc}
        open={selectedTcc !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
        onEdit={(tcc) => void navigate(`/tccs/${tcc.id}/editar`)}
        onDelete={(tcc) => {
          setSelectedId(null)
          setDeleteTarget(tcc)
        }}
        onViewPdf={(tcc) => setPdfTarget(tcc)}
      />

      <PdfViewerModal
        open={pdfTarget !== null}
        onOpenChange={(open) => {
          if (!open) setPdfTarget(null)
        }}
        filePath={pdfTarget?.arquivo ?? null}
        title={pdfTarget?.titulo ?? 'Documento do TCC'}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Excluir TCC"
        description={
          deleteTarget
            ? `O trabalho “${deleteTarget.titulo}” e seu PDF serão removidos permanentemente. Esta ação não pode ser desfeita.`
            : ''
        }
        confirmLabel="Excluir TCC"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
