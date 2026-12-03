import * as Dialog from '@radix-ui/react-dialog'
import { ArrowBendDownLeft, MagnifyingGlass, X } from '@phosphor-icons/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TCC_STATUS_LABELS } from '@/shared/api/types'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useTccsQuery } from '@/shared/hooks/queries'
import { useAcademicLookup } from '@/shared/hooks/useAcademicLookup'
import { cn } from '@/shared/utils/cn'
import { normalizeText } from '@/shared/utils/text'

interface CommandSearchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface SearchResultItem {
  key: string
  label: string
  meta?: string
  path: string
}

interface SearchGroup {
  label: string
  items: SearchResultItem[]
}

export function CommandSearchModal({ open, onOpenChange }: CommandSearchModalProps) {
  const navigate = useNavigate()
  const { data: tccs } = useTccsQuery()
  const { alunos, professores, cursos, departamentos, unidades } = useAcademicLookup()

  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const debouncedQuery = useDebounce(query, 120)

  const groups = useMemo<SearchGroup[]>(() => {
    const term = normalizeText(debouncedQuery.trim())
    if (!term) return []

    const alunoById = new Map(alunos.map((aluno) => [aluno.id, aluno]))
    const cursoById = new Map(cursos.map((curso) => [curso.id, curso]))
    const deptoById = new Map(departamentos.map((depto) => [depto.id, depto]))
    const unidadeById = new Map(unidades.map((unidade) => [unidade.id, unidade]))

    const tccItems: SearchResultItem[] = (tccs ?? [])
      .filter((tcc) => {
        const aluno = alunoById.get(tcc.aluno)
        return (
          normalizeText(tcc.titulo).includes(term) ||
          normalizeText(tcc.palavras_chave).includes(term) ||
          (aluno ? normalizeText(aluno.nome).includes(term) : false)
        )
      })
      .slice(0, 5)
      .map((tcc) => {
        const aluno = alunoById.get(tcc.aluno)
        return {
          key: `tcc-${tcc.id}`,
          label: tcc.titulo,
          meta: [aluno?.nome, TCC_STATUS_LABELS[tcc.status]].filter(Boolean).join(' · '),
          path: `/tccs?q=${encodeURIComponent(tcc.titulo)}`,
        }
      })

    const alunoItems: SearchResultItem[] = alunos
      .filter(
        (aluno) =>
          normalizeText(aluno.nome).includes(term) || normalizeText(aluno.matricula).includes(term),
      )
      .slice(0, 4)
      .map((aluno) => ({
        key: `aluno-${aluno.id}`,
        label: aluno.nome,
        meta: `${aluno.matricula}${cursoById.get(aluno.curso) ? ` · ${cursoById.get(aluno.curso)?.sigla}` : ''}`,
        path: `/tccs?aluno=${aluno.id}`,
      }))

    const professorItems: SearchResultItem[] = professores
      .filter((professor) => normalizeText(professor.nome).includes(term))
      .slice(0, 4)
      .map((professor) => {
        const depto = deptoById.get(professor.departamento)
        return {
          key: `professor-${professor.id}`,
          label: professor.nome,
          meta: depto ? `${depto.sigla} · ${depto.nome}` : undefined,
          path: `/tccs?orientador=${professor.id}`,
        }
      })

    const cursoItems: SearchResultItem[] = cursos
      .filter(
        (curso) =>
          normalizeText(curso.nome).includes(term) ||
          normalizeText(curso.sigla).includes(term) ||
          normalizeText(curso.codigo).includes(term),
      )
      .slice(0, 4)
      .map((curso) => ({
        key: `curso-${curso.id}`,
        label: curso.nome,
        meta: `${curso.sigla} · ${curso.codigo}`,
        path: `/tccs?curso=${curso.id}`,
      }))

    const deptoItems: SearchResultItem[] = departamentos
      .filter(
        (depto) =>
          normalizeText(depto.nome).includes(term) || normalizeText(depto.sigla).includes(term),
      )
      .slice(0, 3)
      .map((depto) => ({
        key: `departamento-${depto.id}`,
        label: depto.nome,
        meta: `${depto.sigla}${unidadeById.get(depto.unidade_academica) ? ` · ${unidadeById.get(depto.unidade_academica)?.sigla}` : ''}`,
        path: `/estrutura?aba=departamentos&q=${encodeURIComponent(depto.sigla)}`,
      }))

    const unidadeItems: SearchResultItem[] = unidades
      .filter(
        (unidade) =>
          normalizeText(unidade.nome).includes(term) || normalizeText(unidade.sigla).includes(term),
      )
      .slice(0, 3)
      .map((unidade) => ({
        key: `unidade-${unidade.id}`,
        label: unidade.nome,
        meta: unidade.sigla,
        path: `/estrutura?aba=unidades&q=${encodeURIComponent(unidade.sigla)}`,
      }))

    return [
      { label: 'Trabalhos', items: tccItems },
      { label: 'Alunos', items: alunoItems },
      { label: 'Professores', items: professorItems },
      { label: 'Cursos', items: cursoItems },
      { label: 'Departamentos', items: deptoItems },
      { label: 'Unidades Acadêmicas', items: unidadeItems },
    ].filter((group) => group.items.length > 0)
  }, [alunos, cursos, departamentos, debouncedQuery, professores, tccs, unidades])

  const flatItems = useMemo(() => groups.flatMap((group) => group.items), [groups])

  const safeActiveIndex = flatItems.length === 0 ? -1 : Math.min(activeIndex, flatItems.length - 1)

  const groupOffsets = useMemo(() => {
    let offset = 0
    return groups.map((group) => {
      const start = offset
      offset += group.items.length
      return start
    })
  }, [groups])

  useEffect(() => {
    const node = resultsRef.current?.querySelector('[data-active="true"]')
    node?.scrollIntoView({ block: 'nearest' })
  }, [safeActiveIndex])

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setQuery('')
      setActiveIndex(0)
    }
    onOpenChange(nextOpen)
  }

  const selectItem = (item: SearchResultItem) => {
    handleOpenChange(false)
    void navigate(item.path)
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            inputRef.current?.focus()
          }}
          className="fixed top-[12vh] left-1/2 z-50 flex max-h-[70vh] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] shadow-[var(--shadow-overlay)]"
        >
          <Dialog.Title className="sr-only">Busca global no acervo</Dialog.Title>

          <div className="flex items-center gap-2.5 border-b border-[var(--rule-hairline)] px-4">
            <MagnifyingGlass size={17} className="shrink-0 text-[var(--ink-muted)]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  setActiveIndex((current) => Math.min(current + 1, flatItems.length - 1))
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault()
                  setActiveIndex((current) => Math.max(current - 1, 0))
                } else if (event.key === 'Enter') {
                  event.preventDefault()
                  const item = flatItems[safeActiveIndex]
                  if (item) selectItem(item)
                }
              }}
              placeholder="Buscar TCCs, alunos, professores, cursos, departamentos e unidades..."
              aria-label="Termo de busca global"
              className="h-12 flex-1 border-none bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
            />
            <Dialog.Close
              aria-label="Fechar busca"
              className="rounded-[var(--radius-sm)] p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]"
            >
              <X size={16} />
            </Dialog.Close>
          </div>

          <div ref={resultsRef} className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
            {debouncedQuery.trim().length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-[var(--ink-muted)]">
                Digite para procurar em todo o acervo. Os resultados são agrupados por entidade.
              </p>
            ) : flatItems.length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-[var(--ink-muted)]">
                Nenhum resultado para “{debouncedQuery.trim()}”.
              </p>
            ) : (
              groups.map((group, groupPosition) => (
                <div key={group.label} className="mb-1">
                  <p className="px-2 py-1 text-[11px] font-medium text-[var(--ink-muted)]">
                    {group.label}
                  </p>
                  <ul role="listbox" aria-label={group.label}>
                    {group.items.map((item, itemPosition) => {
                      const index = groupOffsets[groupPosition] + itemPosition
                      const isActive = index === safeActiveIndex
                      return (
                        <li key={item.key}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            data-active={isActive}
                            onMouseEnter={() => setActiveIndex(index)}
                            onClick={() => selectItem(item)}
                            className={cn(
                              'flex w-full items-center justify-between gap-3 rounded-[var(--radius-sm)] px-2 py-1.5 text-left',
                              isActive
                                ? 'bg-[var(--surface-hover)]'
                                : 'hover:bg-[var(--surface-hover)]',
                            )}
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm text-[var(--ink-primary)]">
                                {item.label}
                              </span>
                              {item.meta ? (
                                <span className="block truncate font-mono-code text-[11px] text-[var(--ink-muted)]">
                                  {item.meta}
                                </span>
                              ) : null}
                            </span>
                            {isActive ? (
                              <ArrowBendDownLeft size={13} className="shrink-0 text-[var(--ink-muted)]" />
                            ) : null}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--rule-hairline)] px-4 py-2 text-[11px] text-[var(--ink-muted)]">
            <span>Setas para navegar · Enter para abrir</span>
            <span className="font-mono-code">Ctrl+K</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
