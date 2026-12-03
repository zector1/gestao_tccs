import { ArrowDown, ArrowUp, MagnifyingGlass, Plus } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { normalizeApiError } from '@/shared/api/client'
import type { Aluno, TCC } from '@/shared/api/types'
import { useTccsQuery } from '@/shared/hooks/queries'
import { useAcademicLookup, type HydratedAluno } from '@/shared/hooks/useAcademicLookup'
import { AlunoDetailDrawer } from '../components/AlunoDetailDrawer'
import { AlunoFormModal } from '../components/AlunoFormModal'

type SortField = 'nome' | 'matricula' | 'curso' | 'tccs'
type SortDir = 'asc' | 'desc'

export function AlunosPage() {
  const { alunos, cursos, professores, hydrateAluno, isLoading, error } = useAcademicLookup()
  const tccsQuery = useTccsQuery()

  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('q') ?? ''
  const setSearch = (value: string) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value) next.set('q', value)
        else next.delete('q')
        return next
      },
      { replace: true },
    )
  }
  const [cursoFilter, setCursoFilter] = useState<string>('')
  const [sortField, setSortField] = useState<SortField>('nome')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(15)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingAluno, setEditingAluno] = useState<Aluno | null>(null)
  const [selectedAlunoId, setSelectedAlunoId] = useState<number | null>(null)

  const tccsByAlunoId = useMemo(() => {
    const map = new Map<number, TCC[]>()
    for (const tcc of tccsQuery.data ?? []) {
      const list = map.get(tcc.aluno) ?? []
      list.push(tcc)
      map.set(tcc.aluno, list)
    }
    return map
  }, [tccsQuery.data])

  const professorNameById = useMemo(
    () => new Map(professores.map((p) => [p.id, p.nome])),
    [professores],
  )

  const hydratedAlunos = useMemo(() => alunos.map(hydrateAluno), [alunos, hydrateAluno])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    const items = hydratedAlunos.filter((aluno) => {
      if (cursoFilter && String(aluno.curso) !== cursoFilter) return false
      if (!term) return true
      return (
        aluno.nome.toLowerCase().includes(term) ||
        aluno.matricula.toLowerCase().includes(term) ||
        (aluno.cursoObj?.nome.toLowerCase().includes(term) ?? false) ||
        (aluno.cursoObj?.sigla.toLowerCase().includes(term) ?? false)
      )
    })

    items.sort((a, b) => {
      let cmp: number
      if (sortField === 'nome') cmp = a.nome.localeCompare(b.nome, 'pt-BR')
      else if (sortField === 'matricula') cmp = a.matricula.localeCompare(b.matricula)
      else if (sortField === 'curso') {
        cmp = (a.cursoObj?.nome ?? '').localeCompare(b.cursoObj?.nome ?? '', 'pt-BR')
      } else {
        cmp = (tccsByAlunoId.get(a.id)?.length ?? 0) - (tccsByAlunoId.get(b.id)?.length ?? 0)
      }
      return sortDir === 'asc' ? cmp : -cmp
    })

    return items
  }, [hydratedAlunos, cursoFilter, search, sortField, sortDir, tccsByAlunoId])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  const selectedAluno: HydratedAluno | null = useMemo(
    () => hydratedAlunos.find((a) => a.id === selectedAlunoId) ?? null,
    [hydratedAlunos, selectedAlunoId],
  )

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return null
    return sortDir === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />
  }

  if (error) {
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--danger-bg)] p-5 text-sm text-[var(--danger)]">
        {normalizeApiError(error).message}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">Alunos</h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Consulte discentes por nome, matrícula ou curso e acompanhe seus trabalhos vinculados.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingAluno(null)
            setModalOpen(true)
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3.5 text-sm font-medium text-[var(--ink-on-accent)] hover:bg-[var(--accent-hover)]"
        >
          <Plus size={16} weight="bold" />
          <span>Cadastrar Aluno</span>
        </button>
      </header>

      {/* Barra de busca e filtros */}
      <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-3.5">
        <div className="relative min-w-[220px] flex-1">
          <MagnifyingGlass
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--ink-muted)]"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Buscar por nome ou matrícula..."
            className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] pr-3 pl-9 text-sm text-[var(--ink-primary)]"
          />
        </div>

        <select
          aria-label="Filtrar por curso"
          value={cursoFilter}
          onChange={(e) => {
            setCursoFilter(e.target.value)
            setPage(1)
          }}
          className="h-9 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="">Todos os cursos</option>
          {cursos.map((curso) => (
            <option key={curso.id} value={String(curso.id)}>
              {curso.nome} ({curso.sigla})
            </option>
          ))}
        </select>

        <span className="tabular-nums text-xs text-[var(--ink-muted)]">
          {filtered.length} {filtered.length === 1 ? 'registro' : 'registros'}
        </span>
      </div>

      {/* Tabela */}
      <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-[var(--rule-hairline)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--ink-secondary)]">
              <tr>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('nome')}
                    className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                  >
                    <span>Nome</span>
                    {renderSortIcon('nome')}
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('matricula')}
                    className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                  >
                    <span>Matrícula</span>
                    {renderSortIcon('matricula')}
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('curso')}
                    className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                  >
                    <span>Curso</span>
                    {renderSortIcon('curso')}
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('tccs')}
                    className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                  >
                    <span>TCCs</span>
                    {renderSortIcon('tccs')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule-hairline)]">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-[var(--ink-muted)]">
                    Carregando alunos...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-[var(--ink-muted)]">
                    Nenhum aluno encontrado para os filtros aplicados.
                  </td>
                </tr>
              ) : (
                paginated.map((aluno) => {
                  const count = tccsByAlunoId.get(aluno.id)?.length ?? 0
                  return (
                    <tr
                      key={aluno.id}
                      onClick={() => setSelectedAlunoId(aluno.id)}
                      className="cursor-pointer transition-colors hover:bg-[var(--surface-hover)]"
                    >
                      <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">
                        {aluno.nome}
                      </td>
                      <td className="px-4 py-3 font-mono-code tabular-nums text-xs text-[var(--ink-secondary)]">
                        {aluno.matricula}
                      </td>
                      <td className="px-4 py-3 text-[var(--ink-secondary)]">
                        {aluno.cursoObj ? (
                          <span>
                            {aluno.cursoObj.nome}{' '}
                            <span className="font-mono-code text-xs text-[var(--ink-muted)]">
                              ({aluno.cursoObj.sigla})
                            </span>
                          </span>
                        ) : (
                          `#${aluno.curso}`
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-xs text-[var(--ink-primary)]">
                        {count}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Paginação */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] px-4 py-3 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2">
            <span>Por página:</span>
            <select
              aria-label="Itens por página"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPage(1)
              }}
              className="rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-2 py-1 text-xs text-[var(--ink-primary)]"
            >
              {[10, 15, 25, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span className="tabular-nums">
              Página {safePage} de {totalPages}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] px-2.5 py-1 text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-40"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] px-2.5 py-1 text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-40"
              >
                Próxima
              </button>
            </div>
          </div>
        </div>
      </div>

      <AlunoFormModal
        open={modalOpen}
        aluno={editingAluno}
        cursos={cursos}
        onClose={() => setModalOpen(false)}
      />

      <AlunoDetailDrawer
        aluno={selectedAluno}
        tccsDoAluno={selectedAluno ? (tccsByAlunoId.get(selectedAluno.id) ?? []) : []}
        professorNameById={professorNameById}
        onClose={() => setSelectedAlunoId(null)}
        onEdit={(al) => {
          setSelectedAlunoId(null)
          setEditingAluno(al)
          setModalOpen(true)
        }}
      />
    </div>
  )
}
