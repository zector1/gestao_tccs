import { ArrowDown, ArrowUp, MagnifyingGlass, Plus } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { normalizeApiError } from '@/shared/api/client'
import type { Professor } from '@/shared/api/types'
import { useTccsQuery } from '@/shared/hooks/queries'
import { useAcademicLookup, type HydratedProfessor } from '@/shared/hooks/useAcademicLookup'
import {
  ProfessorDetailDrawer,
  type ProfessorWorkload,
} from '../components/ProfessorDetailDrawer'
import { ProfessorFormModal } from '../components/ProfessorFormModal'

type SortField = 'nome' | 'departamento' | 'orientados' | 'coorientados' | 'bancas'
type SortDir = 'asc' | 'desc'

const EMPTY_WORKLOAD: ProfessorWorkload = {
  orientados: 0,
  coorientados: 0,
  bancas: 0,
  participations: [],
}

export function ProfessoresPage() {
  const {
    unidades,
    departamentos,
    professores,
    alunos,
    hydrateDepartamento,
    hydrateProfessor,
    isLoading,
    error,
  } = useAcademicLookup()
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
  const [unidadeFilter, setUnidadeFilter] = useState('')
  const [deptoFilter, setDeptoFilter] = useState('')
  const [sortField, setSortField] = useState<SortField>('nome')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(15)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingProfessor, setEditingProfessor] = useState<Professor | null>(null)
  const [selectedProfessorId, setSelectedProfessorId] = useState<number | null>(null)

  const hydratedDepartamentos = useMemo(
    () => departamentos.map(hydrateDepartamento),
    [departamentos, hydrateDepartamento],
  )

  const availableDepartamentos = useMemo(() => {
    if (!unidadeFilter) return hydratedDepartamentos
    return hydratedDepartamentos.filter((d) => String(d.unidade_academica) === unidadeFilter)
  }, [hydratedDepartamentos, unidadeFilter])

  const hydratedProfessores = useMemo(
    () => professores.map(hydrateProfessor),
    [professores, hydrateProfessor],
  )

  const alunoNameById = useMemo(() => new Map(alunos.map((a) => [a.id, a.nome])), [alunos])

  const workloadByProfessorId = useMemo(() => {
    const map = new Map<number, ProfessorWorkload>()
    const ensure = (id: number): ProfessorWorkload => {
      let existing = map.get(id)
      if (!existing) {
        existing = { orientados: 0, coorientados: 0, bancas: 0, participations: [] }
        map.set(id, existing)
      }
      return existing
    }

    for (const tcc of tccsQuery.data ?? []) {
      const rolesByProf = new Map<number, string[]>()
      const addRole = (profId: number | null, role: string) => {
        if (profId === null) return
        const current = rolesByProf.get(profId) ?? []
        current.push(role)
        rolesByProf.set(profId, current)
      }

      addRole(tcc.orientador, 'Orientador')
      addRole(tcc.coorientador, 'Coorientador')
      addRole(tcc.presidente, 'Presidente da Banca')
      addRole(tcc.primeiro_membro, '1º Membro')
      addRole(tcc.segundo_membro, '2º Membro')

      for (const [profId, roles] of rolesByProf.entries()) {
        const entry = ensure(profId)
        if (tcc.orientador === profId) entry.orientados += 1
        if (tcc.coorientador === profId) entry.coorientados += 1
        if (
          tcc.presidente === profId ||
          tcc.primeiro_membro === profId ||
          tcc.segundo_membro === profId
        ) {
          entry.bancas += 1
        }
        entry.participations.push({ tcc, roles })
      }
    }

    return map
  }, [tccsQuery.data])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    const items = hydratedProfessores.filter((prof) => {
      if (unidadeFilter && String(prof.departamentoObj?.unidade_academica) !== unidadeFilter) {
        return false
      }
      if (deptoFilter && String(prof.departamento) !== deptoFilter) {
        return false
      }
      if (!term) return true
      return (
        prof.nome.toLowerCase().includes(term) ||
        (prof.departamentoObj?.nome.toLowerCase().includes(term) ?? false) ||
        (prof.departamentoObj?.sigla.toLowerCase().includes(term) ?? false)
      )
    })

    items.sort((a, b) => {
      const wA = workloadByProfessorId.get(a.id) ?? EMPTY_WORKLOAD
      const wB = workloadByProfessorId.get(b.id) ?? EMPTY_WORKLOAD
      let cmp: number
      if (sortField === 'nome') cmp = a.nome.localeCompare(b.nome, 'pt-BR')
      else if (sortField === 'departamento') {
        cmp = (a.departamentoObj?.nome ?? '').localeCompare(b.departamentoObj?.nome ?? '', 'pt-BR')
      } else if (sortField === 'orientados') cmp = wA.orientados - wB.orientados
      else if (sortField === 'coorientados') cmp = wA.coorientados - wB.coorientados
      else cmp = wA.bancas - wB.bancas

      return sortDir === 'asc' ? cmp : -cmp
    })

    return items
  }, [
    hydratedProfessores,
    unidadeFilter,
    deptoFilter,
    search,
    sortField,
    sortDir,
    workloadByProfessorId,
  ])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  const selectedProfessor: HydratedProfessor | null = useMemo(
    () => hydratedProfessores.find((p) => p.id === selectedProfessorId) ?? null,
    [hydratedProfessores, selectedProfessorId],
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
          <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">Professores</h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Consulte docentes por departamento ou unidade e acompanhe orientações e participações em bancas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProfessor(null)
            setModalOpen(true)
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3.5 text-sm font-medium text-[var(--ink-on-accent)] hover:bg-[var(--accent-hover)]"
        >
          <Plus size={16} weight="bold" />
          <span>Cadastrar Professor</span>
        </button>
      </header>

      {/* Filtros em cascata */}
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
            placeholder="Buscar professor por nome..."
            className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] pr-3 pl-9 text-sm text-[var(--ink-primary)]"
          />
        </div>

        <select
          aria-label="Filtrar por unidade acadêmica"
          value={unidadeFilter}
          onChange={(e) => {
            const nextUnidade = e.target.value
            setUnidadeFilter(nextUnidade)
            if (deptoFilter && nextUnidade) {
              const deptoStillMatches = departamentos.some(
                (d) =>
                  String(d.id) === deptoFilter && String(d.unidade_academica) === nextUnidade,
              )
              if (!deptoStillMatches) setDeptoFilter('')
            }
            setPage(1)
          }}
          className="h-9 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="">Todas as unidades</option>
          {unidades.map((u) => (
            <option key={u.id} value={String(u.id)}>
              {u.sigla}: {u.nome}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por departamento"
          value={deptoFilter}
          onChange={(e) => {
            setDeptoFilter(e.target.value)
            setPage(1)
          }}
          className="h-9 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="">Todos os departamentos</option>
          {availableDepartamentos.map((d) => (
            <option key={d.id} value={String(d.id)}>
              {d.nome} ({d.sigla})
            </option>
          ))}
        </select>

        <span className="tabular-nums text-xs text-[var(--ink-muted)]">
          {filtered.length} {filtered.length === 1 ? 'docente' : 'docentes'}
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
                    onClick={() => toggleSort('departamento')}
                    className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                  >
                    <span>Departamento</span>
                    {renderSortIcon('departamento')}
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('orientados')}
                    className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                  >
                    <span>Orientados</span>
                    {renderSortIcon('orientados')}
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('coorientados')}
                    className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                  >
                    <span>Coorientados</span>
                    {renderSortIcon('coorientados')}
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('bancas')}
                    className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                  >
                    <span>Bancas</span>
                    {renderSortIcon('bancas')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule-hairline)]">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-[var(--ink-muted)]">
                    Carregando professores...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-[var(--ink-muted)]">
                    Nenhum professor encontrado para os filtros aplicados.
                  </td>
                </tr>
              ) : (
                paginated.map((prof) => {
                  const w = workloadByProfessorId.get(prof.id) ?? EMPTY_WORKLOAD
                  return (
                    <tr
                      key={prof.id}
                      onClick={() => setSelectedProfessorId(prof.id)}
                      className="cursor-pointer transition-colors hover:bg-[var(--surface-hover)]"
                    >
                      <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">
                        {prof.nome}
                      </td>
                      <td className="px-4 py-3 text-[var(--ink-secondary)]">
                        {prof.departamentoObj ? (
                          <span>
                            {prof.departamentoObj.nome}{' '}
                            <span className="font-mono-code text-xs text-[var(--ink-muted)]">
                              ({prof.departamentoObj.sigla}
                              {prof.departamentoObj.unidadeObj
                                ? ` / ${prof.departamentoObj.unidadeObj.sigla}`
                                : ''}
                              )
                            </span>
                          </span>
                        ) : (
                          `#${prof.departamento}`
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-xs text-[var(--ink-primary)]">
                        {w.orientados}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-xs text-[var(--ink-secondary)]">
                        {w.coorientados}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-xs text-[var(--ink-primary)]">
                        {w.bancas}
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

      <ProfessorFormModal
        open={modalOpen}
        professor={editingProfessor}
        departamentos={hydratedDepartamentos}
        onClose={() => setModalOpen(false)}
      />

      <ProfessorDetailDrawer
        professor={selectedProfessor}
        workload={
          selectedProfessor
            ? (workloadByProfessorId.get(selectedProfessor.id) ?? EMPTY_WORKLOAD)
            : null
        }
        alunoNameById={alunoNameById}
        onClose={() => setSelectedProfessorId(null)}
        onEdit={(prof) => {
          setSelectedProfessorId(null)
          setEditingProfessor(prof)
          setModalOpen(true)
        }}
      />
    </div>
  )
}
