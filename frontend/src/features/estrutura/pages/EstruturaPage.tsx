import { MagnifyingGlass, PencilSimple, Plus, Trash } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { normalizeApiError } from '@/shared/api/client'
import type { Curso, Departamento, UnidadeAcademica } from '@/shared/api/types'
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable'
import { Button } from '@/shared/components/ui/Button'
import { ConfirmDialog } from '@/shared/components/ui/ConfirmDialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/Tabs'
import { useToast } from '@/shared/components/ui/toast-context'
import { useAcademicLookup } from '@/shared/hooks/useAcademicLookup'
import {
  useDeleteCursoMutation,
  useDeleteDepartamentoMutation,
  useDeleteUnidadeMutation,
  useTccsQuery,
} from '@/shared/hooks/queries'
import { normalizeText } from '@/shared/utils/text'
import { CursoFormModal } from '../components/CursoFormModal'
import { DepartamentoFormModal } from '../components/DepartamentoFormModal'
import { UnidadeFormModal } from '../components/UnidadeFormModal'

type EstruturaTab = 'unidades' | 'departamentos' | 'cursos'

type DeleteTarget =
  | { entity: 'unidade'; item: UnidadeAcademica }
  | { entity: 'departamento'; item: Departamento }
  | { entity: 'curso'; item: Curso }

function readTab(value: string | null): EstruturaTab {
  if (value === 'departamentos' || value === 'cursos') return value
  return 'unidades'
}

function ActionButtons({
  onEdit,
  onRemove,
  label,
}: {
  onEdit: () => void
  onRemove: () => void
  label: string
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        aria-label={`Editar ${label}`}
        onClick={onEdit}
        className="rounded-[var(--radius-sm)] p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
      >
        <PencilSimple size={15} />
      </button>
      <button
        type="button"
        aria-label={`Excluir ${label}`}
        onClick={onRemove}
        className="rounded-[var(--radius-sm)] p-1.5 text-[var(--ink-muted)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)]"
      >
        <Trash size={15} />
      </button>
    </div>
  )
}

export function EstruturaPage() {
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const { unidades, departamentos, professores, cursos, alunos } = useAcademicLookup()
  const tccsQuery = useTccsQuery()

  const deleteUnidade = useDeleteUnidadeMutation()
  const deleteDepartamento = useDeleteDepartamentoMutation()
  const deleteCurso = useDeleteCursoMutation()

  const [unidadeForm, setUnidadeForm] = useState<{ open: boolean; unidade: UnidadeAcademica | null }>(
    { open: false, unidade: null },
  )
  const [departamentoForm, setDepartamentoForm] = useState<{
    open: boolean
    departamento: Departamento | null
  }>({ open: false, departamento: null })
  const [cursoForm, setCursoForm] = useState<{ open: boolean; curso: Curso | null }>({
    open: false,
    curso: null,
  })
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

  const tab = readTab(searchParams.get('aba'))
  const search = searchParams.get('q') ?? ''
  const term = normalizeText(search.trim())

  const unidadeById = useMemo(
    () => new Map(unidades.map((unidade) => [unidade.id, unidade])),
    [unidades],
  )

  const deptoCountByUnidade = useMemo(() => {
    const counts = new Map<number, number>()
    for (const depto of departamentos) {
      counts.set(depto.unidade_academica, (counts.get(depto.unidade_academica) ?? 0) + 1)
    }
    return counts
  }, [departamentos])

  const professorCountByDepto = useMemo(() => {
    const counts = new Map<number, number>()
    for (const professor of professores) {
      counts.set(professor.departamento, (counts.get(professor.departamento) ?? 0) + 1)
    }
    return counts
  }, [professores])

  const alunoCountByCurso = useMemo(() => {
    const counts = new Map<number, number>()
    for (const aluno of alunos) {
      counts.set(aluno.curso, (counts.get(aluno.curso) ?? 0) + 1)
    }
    return counts
  }, [alunos])

  const tccCountByCurso = useMemo(() => {
    const cursoByAluno = new Map(alunos.map((aluno) => [aluno.id, aluno.curso]))
    const counts = new Map<number, number>()
    for (const tcc of tccsQuery.data ?? []) {
      const cursoId = cursoByAluno.get(tcc.aluno)
      if (cursoId === undefined) continue
      counts.set(cursoId, (counts.get(cursoId) ?? 0) + 1)
    }
    return counts
  }, [alunos, tccsQuery.data])

  const filteredUnidades = useMemo(
    () =>
      unidades.filter(
        (unidade) =>
          !term ||
          normalizeText(unidade.nome).includes(term) ||
          normalizeText(unidade.sigla).includes(term),
      ),
    [term, unidades],
  )

  const filteredDepartamentos = useMemo(
    () =>
      departamentos.filter((depto) => {
        if (!term) return true
        const unidade = unidadeById.get(depto.unidade_academica)
        return (
          normalizeText(depto.nome).includes(term) ||
          normalizeText(depto.sigla).includes(term) ||
          (unidade ? normalizeText(unidade.sigla).includes(term) : false)
        )
      }),
    [departamentos, term, unidadeById],
  )

  const filteredCursos = useMemo(
    () =>
      cursos.filter(
        (curso) =>
          !term ||
          normalizeText(curso.nome).includes(term) ||
          normalizeText(curso.sigla).includes(term) ||
          normalizeText(curso.codigo).includes(term),
      ),
    [cursos, term],
  )

  const updateSearch = (value: string) => {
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

  const changeTab = (value: string) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        next.set('aba', value)
        next.delete('q')
        return next
      },
      { replace: true },
    )
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      if (deleteTarget.entity === 'unidade') {
        await deleteUnidade.mutateAsync(deleteTarget.item.id)
        showToast({ variant: 'success', title: 'Unidade excluída', description: deleteTarget.item.nome })
      } else if (deleteTarget.entity === 'departamento') {
        await deleteDepartamento.mutateAsync(deleteTarget.item.id)
        showToast({
          variant: 'success',
          title: 'Departamento excluído',
          description: deleteTarget.item.nome,
        })
      } else {
        await deleteCurso.mutateAsync(deleteTarget.item.id)
        showToast({ variant: 'success', title: 'Curso excluído', description: deleteTarget.item.nome })
      }
      setDeleteTarget(null)
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Não foi possível excluir o registro',
        description: normalizeApiError(error).message,
      })
    }
  }

  const unidadeColumns: DataTableColumn<UnidadeAcademica>[] = [
    {
      id: 'nome',
      header: 'Unidade acadêmica',
      sortValue: (unidade) => unidade.nome,
      csvValue: (unidade) => unidade.nome,
      render: (unidade) => (
        <span className="font-medium text-[var(--ink-primary)]">{unidade.nome}</span>
      ),
    },
    {
      id: 'sigla',
      header: 'Sigla',
      sortValue: (unidade) => unidade.sigla,
      csvValue: (unidade) => unidade.sigla,
      render: (unidade) => (
        <span className="font-mono-code text-xs text-[var(--ink-secondary)]">{unidade.sigla}</span>
      ),
    },
    {
      id: 'departamentos',
      header: 'Departamentos',
      align: 'right',
      sortValue: (unidade) => deptoCountByUnidade.get(unidade.id) ?? 0,
      csvValue: (unidade) => deptoCountByUnidade.get(unidade.id) ?? 0,
      render: (unidade) => (
        <span className="tabular-nums text-xs text-[var(--ink-secondary)]">
          {deptoCountByUnidade.get(unidade.id) ?? 0}
        </span>
      ),
    },
    {
      id: 'acoes',
      header: 'Ações',
      headerSrOnly: true,
      align: 'right',
      render: (unidade) => (
        <ActionButtons
          label={unidade.nome}
          onEdit={() => setUnidadeForm({ open: true, unidade })}
          onRemove={() => setDeleteTarget({ entity: 'unidade', item: unidade })}
        />
      ),
    },
  ]

  const departamentoColumns: DataTableColumn<Departamento>[] = [
    {
      id: 'nome',
      header: 'Departamento',
      sortValue: (depto) => depto.nome,
      csvValue: (depto) => depto.nome,
      render: (depto) => (
        <span className="font-medium text-[var(--ink-primary)]">{depto.nome}</span>
      ),
    },
    {
      id: 'sigla',
      header: 'Sigla',
      sortValue: (depto) => depto.sigla,
      csvValue: (depto) => depto.sigla,
      render: (depto) => (
        <span className="font-mono-code text-xs text-[var(--ink-secondary)]">{depto.sigla}</span>
      ),
    },
    {
      id: 'unidade',
      header: 'Unidade',
      sortValue: (depto) => unidadeById.get(depto.unidade_academica)?.nome ?? null,
      csvValue: (depto) => unidadeById.get(depto.unidade_academica)?.sigla ?? '',
      render: (depto) => {
        const unidade = unidadeById.get(depto.unidade_academica)
        return unidade ? (
          <span className="text-xs text-[var(--ink-secondary)]">
            {unidade.nome}{' '}
            <span className="font-mono-code text-[var(--ink-muted)]">({unidade.sigla})</span>
          </span>
        ) : (
          <span className="text-xs text-[var(--ink-muted)]">Não informada</span>
        )
      },
    },
    {
      id: 'professores',
      header: 'Professores',
      align: 'right',
      sortValue: (depto) => professorCountByDepto.get(depto.id) ?? 0,
      csvValue: (depto) => professorCountByDepto.get(depto.id) ?? 0,
      render: (depto) => (
        <span className="tabular-nums text-xs text-[var(--ink-secondary)]">
          {professorCountByDepto.get(depto.id) ?? 0}
        </span>
      ),
    },
    {
      id: 'acoes',
      header: 'Ações',
      headerSrOnly: true,
      align: 'right',
      render: (depto) => (
        <ActionButtons
          label={depto.nome}
          onEdit={() => setDepartamentoForm({ open: true, departamento: depto })}
          onRemove={() => setDeleteTarget({ entity: 'departamento', item: depto })}
        />
      ),
    },
  ]

  const cursoColumns: DataTableColumn<Curso>[] = [
    {
      id: 'nome',
      header: 'Curso',
      sortValue: (curso) => curso.nome,
      csvValue: (curso) => curso.nome,
      render: (curso) => <span className="font-medium text-[var(--ink-primary)]">{curso.nome}</span>,
    },
    {
      id: 'sigla',
      header: 'Sigla',
      sortValue: (curso) => curso.sigla,
      csvValue: (curso) => curso.sigla,
      render: (curso) => (
        <span className="font-mono-code text-xs text-[var(--ink-secondary)]">{curso.sigla}</span>
      ),
    },
    {
      id: 'codigo',
      header: 'Código',
      sortValue: (curso) => curso.codigo,
      csvValue: (curso) => curso.codigo,
      render: (curso) => (
        <span className="font-mono-code text-xs text-[var(--ink-secondary)]">{curso.codigo}</span>
      ),
    },
    {
      id: 'alunos',
      header: 'Alunos',
      align: 'right',
      sortValue: (curso) => alunoCountByCurso.get(curso.id) ?? 0,
      csvValue: (curso) => alunoCountByCurso.get(curso.id) ?? 0,
      render: (curso) => (
        <span className="tabular-nums text-xs text-[var(--ink-secondary)]">
          {alunoCountByCurso.get(curso.id) ?? 0}
        </span>
      ),
    },
    {
      id: 'tccs',
      header: 'TCCs',
      align: 'right',
      sortValue: (curso) => tccCountByCurso.get(curso.id) ?? 0,
      csvValue: (curso) => tccCountByCurso.get(curso.id) ?? 0,
      render: (curso) => (
        <span className="tabular-nums text-xs text-[var(--ink-secondary)]">
          {tccCountByCurso.get(curso.id) ?? 0}
        </span>
      ),
    },
    {
      id: 'acoes',
      header: 'Ações',
      headerSrOnly: true,
      align: 'right',
      render: (curso) => (
        <ActionButtons
          label={curso.nome}
          onEdit={() => setCursoForm({ open: true, curso })}
          onRemove={() => setDeleteTarget({ entity: 'curso', item: curso })}
        />
      ),
    },
  ]

  const deleteDescription = deleteTarget
    ? deleteTarget.entity === 'unidade'
      ? `Excluir “${deleteTarget.item.nome}” remove também seus departamentos e os professores vinculados a eles.`
      : deleteTarget.entity === 'departamento'
        ? `Excluir “${deleteTarget.item.nome}” remove também os professores vinculados ao departamento.`
        : `Excluir “${deleteTarget.item.nome}” remove também os alunos do curso e os TCCs desses alunos.`
    : ''

  const registerLabel =
    tab === 'unidades' ? 'Cadastrar Unidade' : tab === 'departamentos' ? 'Cadastrar Departamento' : 'Cadastrar Curso'

  const openCreate = () => {
    if (tab === 'unidades') setUnidadeForm({ open: true, unidade: null })
    else if (tab === 'departamentos') setDepartamentoForm({ open: true, departamento: null })
    else setCursoForm({ open: true, curso: null })
  }

  const isDeleting =
    deleteUnidade.isPending || deleteDepartamento.isPending || deleteCurso.isPending

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">Estrutura Acadêmica</h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-secondary)]">
            Unidades, departamentos e cursos que sustentam os vínculos de alunos, professores e
            trabalhos. A exclusão em cascata é avisada antes de ser aplicada.
          </p>
        </div>

        <Button onClick={openCreate}>
          <Plus size={16} weight="bold" />
          {registerLabel}
        </Button>
      </header>

      <Tabs value={tab} onValueChange={changeTab}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule-hairline)]">
          <TabsList className="border-b-0">
            <TabsTrigger value="unidades">
              Unidades <span className="ml-1 tabular-nums text-xs text-[var(--ink-muted)]">{unidades.length}</span>
            </TabsTrigger>
            <TabsTrigger value="departamentos">
              Departamentos{' '}
              <span className="ml-1 tabular-nums text-xs text-[var(--ink-muted)]">
                {departamentos.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="cursos">
              Cursos <span className="ml-1 tabular-nums text-xs text-[var(--ink-muted)]">{cursos.length}</span>
            </TabsTrigger>
          </TabsList>

          <div className="relative mb-2 w-full max-w-xs">
            <MagnifyingGlass
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--ink-muted)]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Buscar por nome, sigla ou código..."
              aria-label="Buscar na estrutura acadêmica"
              className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] pr-3 pl-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
        </div>

        <TabsContent value="unidades">
          <DataTable
            columns={unidadeColumns}
            rows={filteredUnidades}
            getRowKey={(unidade) => unidade.id}
            emptyTitle={term ? 'Nenhuma unidade corresponde à busca' : 'Nenhuma unidade cadastrada'}
            emptyDescription={
              term
                ? 'Tente outro termo ou limpe a busca para ver todas as unidades.'
                : 'Cadastre a primeira unidade acadêmica para organizar departamentos e cursos.'
            }
            initialSort={{ columnId: 'nome', direction: 'asc' }}
            exportCsv={{ fileName: 'unidades-academicas' }}
            caption="Lista de unidades acadêmicas"
          />
        </TabsContent>

        <TabsContent value="departamentos">
          <DataTable
            columns={departamentoColumns}
            rows={filteredDepartamentos}
            getRowKey={(depto) => depto.id}
            emptyTitle={
              term ? 'Nenhum departamento corresponde à busca' : 'Nenhum departamento cadastrado'
            }
            emptyDescription={
              term
                ? 'Tente outro termo ou limpe a busca para ver todos os departamentos.'
                : 'Cadastre um departamento vinculado a uma unidade acadêmica.'
            }
            initialSort={{ columnId: 'nome', direction: 'asc' }}
            exportCsv={{ fileName: 'departamentos' }}
            caption="Lista de departamentos"
          />
        </TabsContent>

        <TabsContent value="cursos">
          <DataTable
            columns={cursoColumns}
            rows={filteredCursos}
            getRowKey={(curso) => curso.id}
            emptyTitle={term ? 'Nenhum curso corresponde à busca' : 'Nenhum curso cadastrado'}
            emptyDescription={
              term
                ? 'Tente outro termo ou limpe a busca para ver todos os cursos.'
                : 'Cadastre um curso para vincular alunos e acompanhar os TCCs por graduação.'
            }
            initialSort={{ columnId: 'nome', direction: 'asc' }}
            exportCsv={{ fileName: 'cursos' }}
            caption="Lista de cursos"
          />
        </TabsContent>
      </Tabs>

      <UnidadeFormModal
        open={unidadeForm.open}
        unidade={unidadeForm.unidade}
        onClose={() => setUnidadeForm({ open: false, unidade: null })}
      />

      <DepartamentoFormModal
        open={departamentoForm.open}
        departamento={departamentoForm.departamento}
        unidades={unidades}
        onClose={() => setDepartamentoForm({ open: false, departamento: null })}
      />

      <CursoFormModal
        open={cursoForm.open}
        curso={cursoForm.curso}
        onClose={() => setCursoForm({ open: false, curso: null })}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Excluir registro da estrutura"
        description={deleteDescription}
        confirmLabel="Excluir"
        destructive
        loading={isDeleting}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
