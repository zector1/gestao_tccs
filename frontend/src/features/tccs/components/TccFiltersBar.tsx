import { MagnifyingGlass, SquaresFour, Table, X } from '@phosphor-icons/react'
import {
  TCC_IDIOMA_OPTIONS,
  TCC_SEMESTRES,
  TCC_STATUS_OPTIONS,
  TCC_TIPO_OPTIONS,
  type Curso,
  type Professor,
} from '@/shared/api/types'
import { cn } from '@/shared/utils/cn'
import { hasActiveFilters, type TccFilters } from '../tccFilters'

interface TccFiltersBarProps {
  filters: TccFilters
  resultCount: number
  cursos: Curso[]
  professores: Professor[]
  onChange: (patch: Partial<TccFilters>) => void
  onClear: () => void
}

export function TccFiltersBar({
  filters,
  resultCount,
  cursos,
  professores,
  onChange,
  onClear,
}: TccFiltersBarProps) {
  const sortedCursos = [...cursos].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const sortedProfessores = [...professores].sort((a, b) =>
    a.nome.localeCompare(b.nome, 'pt-BR'),
  )

  return (
    <section
      aria-label="Filtros da listagem de TCCs"
      className="space-y-3 rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-3.5"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[240px] flex-1">
          <MagnifyingGlass
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--ink-muted)]"
          />
          <input
            type="search"
            value={filters.q}
            onChange={(event) => onChange({ q: event.target.value })}
            placeholder="Buscar por título, resumo, palavra-chave, aluno ou orientador..."
            aria-label="Buscar TCCs"
            className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] pr-3 pl-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
          />
        </div>

        <select
          aria-label="Filtrar por status"
          value={filters.status}
          onChange={(event) => onChange({ status: event.target.value })}
          className="h-9 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="">Todos os status</option>
          {TCC_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por tipo"
          value={filters.tipo}
          onChange={(event) => onChange({ tipo: event.target.value })}
          className="h-9 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="">Todos os tipos</option>
          {TCC_TIPO_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por idioma"
          value={filters.idioma}
          onChange={(event) => onChange({ idioma: event.target.value })}
          className="h-9 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="">Todos os idiomas</option>
          {TCC_IDIOMA_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <select
          aria-label="Filtrar por semestre"
          value={filters.semestre}
          onChange={(event) => onChange({ semestre: event.target.value })}
          className="h-9 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-3 font-mono-code text-sm text-[var(--ink-primary)]"
        >
          <option value="">Todos os semestres</option>
          {TCC_SEMESTRES.map((semestre) => (
            <option key={semestre} value={semestre}>
              {semestre}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por curso"
          value={filters.curso}
          onChange={(event) => onChange({ curso: event.target.value })}
          className="h-9 max-w-[15rem] rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="">Todos os cursos</option>
          {sortedCursos.map((curso) => (
            <option key={curso.id} value={String(curso.id)}>
              {curso.nome} ({curso.sigla})
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por orientador"
          value={filters.orientador}
          onChange={(event) => onChange({ orientador: event.target.value })}
          className="h-9 max-w-[15rem] rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="">Todos os orientadores</option>
          {sortedProfessores.map((professor) => (
            <option key={professor.id} value={String(professor.id)}>
              {professor.nome}
            </option>
          ))}
        </select>

        <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
          <input
            type="checkbox"
            checked={filters.pdf}
            onChange={(event) => onChange({ pdf: event.target.checked })}
            className="h-3.5 w-3.5 accent-[var(--accent)]"
          />
          Somente com PDF
        </label>

        {hasActiveFilters(filters) ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
          >
            <X size={13} />
            Limpar filtros
          </button>
        ) : null}

        <div className="ml-auto flex items-center gap-3">
          <span className="tabular-nums text-xs text-[var(--ink-muted)]">
            {resultCount} {resultCount === 1 ? 'trabalho' : 'trabalhos'}
          </span>

          <div
            role="group"
            aria-label="Modo de visualização"
            className="inline-flex rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] p-0.5"
          >
            <button
              type="button"
              aria-pressed={filters.view === 'tabela'}
              onClick={() => onChange({ view: 'tabela' })}
              className={cn(
                'inline-flex items-center gap-1 rounded-[3px] px-2 py-1 text-xs font-medium',
                filters.view === 'tabela'
                  ? 'bg-[var(--surface-raised)] text-[var(--ink-primary)] shadow-[var(--shadow-subtle)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]',
              )}
            >
              <Table size={13} />
              Tabela
            </button>
            <button
              type="button"
              aria-pressed={filters.view === 'kanban'}
              onClick={() => onChange({ view: 'kanban' })}
              className={cn(
                'inline-flex items-center gap-1 rounded-[3px] px-2 py-1 text-xs font-medium',
                filters.view === 'kanban'
                  ? 'bg-[var(--surface-raised)] text-[var(--ink-primary)] shadow-[var(--shadow-subtle)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]',
              )}
            >
              <SquaresFour size={13} />
              Kanban
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
