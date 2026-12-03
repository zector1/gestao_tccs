import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useState, type ReactNode } from 'react'
import { statusDotClass } from '@/shared/components/ui/statusStyles'
import { TCC_STATUS_OPTIONS, type TccStatus } from '@/shared/api/types'
import type { HydratedTCC } from '@/shared/hooks/useAcademicLookup'
import { cn } from '@/shared/utils/cn'
import { useUpdateTccStatusMutation } from '../hooks/useUpdateTccStatus'
import { TccKanbanCard, TccKanbanCardBody } from './TccKanbanCard'

interface TccKanbanViewProps {
  tccs: HydratedTCC[]
  onOpen: (tcc: HydratedTCC) => void
}

function KanbanColumn({
  status,
  count,
  children,
}: {
  status: TccStatus
  count: number
  children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const label = TCC_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status

  return (
    <section
      ref={setNodeRef}
      aria-label={`Coluna ${label}`}
      className={cn(
        'flex min-h-[16rem] flex-col rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-subtle)] p-2.5 transition-colors',
        isOver && 'border-[var(--accent)] bg-[var(--accent-subtle)]',
      )}
    >
      <header className="flex items-center justify-between px-1 pb-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
          <span
            aria-hidden="true"
            className={cn('h-1.5 w-1.5 rounded-full', statusDotClass(status))}
          />
          {label}
        </span>
        <span className="tabular-nums text-xs text-[var(--ink-muted)]">{count}</span>
      </header>

      <div className="flex-1 space-y-2">
        {children}
        {count === 0 ? (
          <p className="rounded-[var(--radius-sm)] border border-dashed border-[var(--rule-hairline)] px-3 py-6 text-center text-xs text-[var(--ink-muted)]">
            Nenhum trabalho nesta etapa.
          </p>
        ) : null}
      </div>
    </section>
  )
}

export function TccKanbanView({ tccs, onOpen }: TccKanbanViewProps) {
  const [activeId, setActiveId] = useState<number | null>(null)
  const updateStatus = useUpdateTccStatusMutation()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  )

  const activeTcc = activeId === null ? null : (tccs.find((tcc) => tcc.id === activeId) ?? null)

  const handleDragStart = (event: DragStartEvent) => {
    const id = Number(event.active.id)
    setActiveId(Number.isNaN(id) ? null : id)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const tcc = tccs.find((item) => String(item.id) === String(event.active.id))
    if (!tcc || !event.over) return

    const nextStatus = String(event.over.id) as TccStatus
    const isValidStatus = TCC_STATUS_OPTIONS.some((option) => option.value === nextStatus)
    if (!isValidStatus || nextStatus === tcc.status) return

    updateStatus.mutate({ id: tcc.id, status: nextStatus })
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {TCC_STATUS_OPTIONS.map((option) => {
          const items = tccs.filter((tcc) => tcc.status === option.value)
          return (
            <KanbanColumn key={option.value} status={option.value} count={items.length}>
              {items.map((tcc) => (
                <TccKanbanCard key={tcc.id} tcc={tcc} onOpen={onOpen} />
              ))}
            </KanbanColumn>
          )
        })}
      </div>

      <DragOverlay>
        {activeTcc ? (
          <div className="rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--surface-raised)] p-3 shadow-[var(--shadow-overlay)]">
            <TccKanbanCardBody tcc={activeTcc} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
