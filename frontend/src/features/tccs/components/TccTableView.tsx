import { FilePdf, PencilSimple, Trash } from '@phosphor-icons/react'
import { TCC_STATUS_LABELS, TCC_TIPO_LABELS } from '@/shared/api/types'
import type { HydratedTCC } from '@/shared/hooks/useAcademicLookup'
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable'
import { StatusSwitcher } from './StatusSwitcher'

interface TccTableViewProps {
  tccs: HydratedTCC[]
  isLoading: boolean
  hasFilters: boolean
  onOpen: (tcc: HydratedTCC) => void
  onEdit: (tcc: HydratedTCC) => void
  onDelete: (tcc: HydratedTCC) => void
  onViewPdf: (tcc: HydratedTCC) => void
  onClearFilters: () => void
}

function stopRowClick(event: { stopPropagation: () => void }) {
  event.stopPropagation()
}

export function TccTableView({
  tccs,
  isLoading,
  hasFilters,
  onOpen,
  onEdit,
  onDelete,
  onViewPdf,
  onClearFilters,
}: TccTableViewProps) {
  const columns: DataTableColumn<HydratedTCC>[] = [
    {
      id: 'titulo',
      header: 'Título e autoria',
      sortValue: (tcc) => tcc.titulo,
      csvValue: (tcc) => tcc.titulo,
      className: 'min-w-[18rem]',
      render: (tcc) => (
        <div>
          <p className="font-medium text-[var(--ink-primary)]">{tcc.titulo}</p>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            {tcc.alunoObj?.nome ?? `Aluno #${tcc.aluno}`}
            {tcc.alunoObj?.cursoObj ? (
              <span className="font-mono-code text-[var(--ink-muted)]">
                {' '}
                · {tcc.alunoObj.cursoObj.sigla}
              </span>
            ) : null}
          </p>
        </div>
      ),
    },
    {
      id: 'orientador',
      header: 'Orientador',
      sortValue: (tcc) => tcc.orientadorObj?.nome ?? null,
      csvValue: (tcc) => tcc.orientadorObj?.nome ?? `#${tcc.orientador}`,
      className: 'min-w-[12rem]',
      render: (tcc) => (
        <div>
          <p className="text-[var(--ink-primary)]">
            {tcc.orientadorObj?.nome ?? `Professor #${tcc.orientador}`}
          </p>
          {tcc.orientadorObj?.departamentoObj ? (
            <p className="font-mono-code text-[11px] text-[var(--ink-muted)]">
              {tcc.orientadorObj.departamentoObj.sigla}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      id: 'tipo',
      header: 'Tipo e semestre',
      sortValue: (tcc) => tcc.semestre_letivo_defesa ?? '',
      csvValue: (tcc) =>
        `${TCC_TIPO_LABELS[tcc.tipo]} (${tcc.semestre_letivo_defesa ?? 'semestre não informado'})`,
      className: 'whitespace-nowrap',
      render: (tcc) => (
        <div className="font-mono-code text-xs text-[var(--ink-secondary)]">
          <p>{TCC_TIPO_LABELS[tcc.tipo]}</p>
          <p className="text-[var(--ink-muted)]">
            {tcc.semestre_letivo_defesa ?? 'semestre não informado'}
          </p>
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      sortValue: (tcc) => TCC_STATUS_LABELS[tcc.status],
      csvValue: (tcc) => TCC_STATUS_LABELS[tcc.status],
      className: 'whitespace-nowrap',
      render: (tcc) => (
        <div onClick={stopRowClick}>
          <StatusSwitcher tccId={tcc.id} status={tcc.status} />
        </div>
      ),
    },
    {
      id: 'documento',
      header: 'Documento',
      sortValue: (tcc) => (tcc.arquivo ? 1 : 0),
      csvValue: (tcc) => (tcc.arquivo ? 'Com PDF' : 'Sem PDF'),
      className: 'whitespace-nowrap',
      render: (tcc) =>
        tcc.arquivo ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onViewPdf(tcc)
            }}
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-1.5 py-1 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-subtle)]"
          >
            <FilePdf size={15} />
            Ver PDF
          </button>
        ) : (
          <span className="text-xs text-[var(--ink-muted)]">Sem anexo</span>
        ),
    },
    {
      id: 'acoes',
      header: 'Ações',
      headerSrOnly: true,
      align: 'right',
      className: 'whitespace-nowrap',
      render: (tcc) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            aria-label={`Editar ${tcc.titulo}`}
            onClick={(event) => {
              event.stopPropagation()
              onEdit(tcc)
            }}
            className="rounded-[var(--radius-sm)] p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
          >
            <PencilSimple size={15} />
          </button>
          <button
            type="button"
            aria-label={`Excluir ${tcc.titulo}`}
            onClick={(event) => {
              event.stopPropagation()
              onDelete(tcc)
            }}
            className="rounded-[var(--radius-sm)] p-1.5 text-[var(--ink-muted)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)]"
          >
            <Trash size={15} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={tccs}
      getRowKey={(tcc) => tcc.id}
      isLoading={isLoading}
      loadingLabel="Carregando trabalhos..."
      emptyTitle={hasFilters ? 'Nenhum TCC corresponde aos filtros' : 'Nenhum TCC cadastrado'}
      emptyDescription={
        hasFilters
          ? 'Ajuste os critérios de busca ou limpe os filtros para ver o acervo completo.'
          : 'Cadastre o primeiro trabalho para começar a acompanhar o acervo.'
      }
      emptyAction={
        hasFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-hover)]"
          >
            Limpar filtros
          </button>
        ) : null
      }
      onRowClick={onOpen}
      initialSort={{ columnId: 'titulo', direction: 'asc' }}
      exportCsv={{ fileName: 'tccs' }}
      caption="Listagem de trabalhos de conclusão de curso"
    />
  )
}
