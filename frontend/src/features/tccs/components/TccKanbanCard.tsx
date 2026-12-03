import { useDraggable } from '@dnd-kit/core'
import { DotsSixVertical, FilePdf } from '@phosphor-icons/react'
import type { HydratedTCC } from '@/shared/hooks/useAcademicLookup'
import { cn } from '@/shared/utils/cn'

interface TccKanbanCardProps {
  tcc: HydratedTCC
  onOpen: (tcc: HydratedTCC) => void
}

export function TccKanbanCardBody({ tcc }: { tcc: HydratedTCC }) {
  return (
    <div className="min-w-0">
      <p className="line-clamp-2 text-sm font-medium text-[var(--ink-primary)]">{tcc.titulo}</p>
      <p className="mt-1 text-xs text-[var(--ink-secondary)]">
        {tcc.alunoObj?.nome ?? `Aluno #${tcc.aluno}`}
        {tcc.alunoObj?.cursoObj ? (
          <span className="font-mono-code text-[var(--ink-muted)]">
            {' '}
            · {tcc.alunoObj.cursoObj.sigla}
          </span>
        ) : null}
      </p>
      <p className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
        {tcc.orientadorObj?.nome ?? `Professor #${tcc.orientador}`}
      </p>
      <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
        <span className="font-mono-code">{tcc.semestre_letivo_defesa ?? 'semestre não informado'}</span>
        {tcc.arquivo ? (
          <span className="inline-flex items-center gap-1 text-[var(--accent-ink)]">
            <FilePdf size={13} />
            PDF
          </span>
        ) : null}
      </div>
    </div>
  )
}

export function TccKanbanCard({ tcc, onOpen }: TccKanbanCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: tcc.id })

  return (
    <article
      ref={setNodeRef}
      className={cn(
        'rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-3 shadow-[var(--shadow-subtle)]',
        isDragging && 'opacity-50',
      )}
    >
      <div className="flex items-start gap-1.5">
        <button
          type="button"
          onClick={() => onOpen(tcc)}
          className="min-w-0 flex-1 text-left"
          aria-label={`Abrir detalhes de ${tcc.titulo}`}
        >
          <TccKanbanCardBody tcc={tcc} />
        </button>

        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Mover ${tcc.titulo}`}
          className="shrink-0 cursor-grab rounded p-0.5 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-secondary)] active:cursor-grabbing"
        >
          <DotsSixVertical size={16} />
        </button>
      </div>
    </article>
  )
}
