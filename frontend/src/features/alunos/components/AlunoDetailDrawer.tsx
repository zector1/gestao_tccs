import { ArrowSquareOut, PencilSimple, Trash, X } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { normalizeApiError } from '@/shared/api/client'
import type { TCC } from '@/shared/api/types'
import { useDeleteAlunoMutation } from '@/shared/hooks/queries'
import type { HydratedAluno } from '@/shared/hooks/useAcademicLookup'

interface AlunoDetailDrawerProps {
  aluno: HydratedAluno | null
  tccsDoAluno: TCC[]
  professorNameById: Map<number, string>
  onClose: () => void
  onEdit: (aluno: HydratedAluno) => void
  onDeleted?: () => void
}

const STATUS_DOT: Record<string, string> = {
  '0': 'var(--status-draft-dot)',
  '1': 'var(--status-sent-dot)',
  '2': 'var(--status-approved-dot)',
  '3': 'var(--status-rejected-dot)',
}

export function AlunoDetailDrawer({
  aluno,
  tccsDoAluno,
  professorNameById,
  onClose,
  onEdit,
  onDeleted,
}: AlunoDetailDrawerProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const deleteMutation = useDeleteAlunoMutation()

  if (!aluno) return null

  const handleDelete = async () => {
    setDeleteError(null)
    try {
      await deleteMutation.mutateAsync(aluno.id)
      setConfirmingDelete(false)
      onDeleted?.()
      onClose()
    } catch (err) {
      setDeleteError(normalizeApiError(err).message)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="aluno-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/35"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col border-l border-[var(--rule-hairline)] bg-[var(--surface-raised)] shadow-[var(--shadow-overlay)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--rule-hairline)] px-6 py-4">
          <div>
            <h2 id="aluno-drawer-title" className="text-lg font-semibold text-[var(--ink-primary)]">
              {aluno.nome}
            </h2>
            <p className="mt-0.5 font-mono-code text-xs text-[var(--ink-muted)]">
              Matrícula {aluno.matricula}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="rounded-[var(--radius-sm)] p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <dl className="grid grid-cols-2 gap-4 border-b border-[var(--rule-hairline)] pb-5 text-sm">
            <div>
              <dt className="text-xs text-[var(--ink-muted)]">Curso</dt>
              <dd className="mt-1 font-medium text-[var(--ink-primary)]">
                {aluno.cursoObj?.nome ?? `Curso #${aluno.curso}`}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--ink-muted)]">Código / Sigla</dt>
              <dd className="mt-1 font-mono-code text-xs text-[var(--ink-secondary)]">
                {aluno.cursoObj ? `${aluno.cursoObj.sigla} (${aluno.cursoObj.codigo})` : '—'}
              </dd>
            </div>
          </dl>

          <section>
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Histórico de TCCs
              </h3>
              <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                {tccsDoAluno.length} {tccsDoAluno.length === 1 ? 'trabalho' : 'trabalhos'}
              </span>
            </div>

            {tccsDoAluno.length === 0 ? (
              <p className="mt-3 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-4 py-5 text-center text-xs text-[var(--ink-muted)]">
                Nenhum TCC vinculado a este aluno.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--rule-hairline)] rounded-[var(--radius-sm)] border border-[var(--rule-hairline)]">
                {tccsDoAluno.map((tcc) => (
                  <li key={tcc.id} className="p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-[var(--ink-primary)] font-editorial">
                      {tcc.titulo}
                    </p>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{ backgroundColor: STATUS_DOT[tcc.status] ?? '#7a7872' }}
                        />
                        {tcc.status_display}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      Orientador:{' '}
                      {professorNameById.get(tcc.orientador) ?? `Professor #${tcc.orientador}`}
                      {tcc.semestre_letivo_defesa ? (
                        <span className="ml-2 font-mono-code text-[var(--ink-muted)]">
                          ({tcc.semestre_letivo_defesa})
                        </span>
                      ) : null}
                    </p>
                    <Link
                      to={`/tccs?search=${encodeURIComponent(tcc.titulo)}`}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      <span>Abrir em TCCs</span>
                      <ArrowSquareOut size={13} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {deleteError ? (
            <div className="rounded-[var(--radius-sm)] border border-[var(--danger)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger)]">
              {deleteError}
            </div>
          ) : null}

          {confirmingDelete ? (
            <div className="rounded-[var(--radius-sm)] border border-[var(--danger)] bg-[var(--danger-bg)] p-3.5 text-xs">
              <p className="font-semibold text-[var(--danger)]">Confirmar exclusão de aluno?</p>
              <p className="mt-1 text-[var(--ink-secondary)]">
                Esta ação remove o cadastro e os TCCs vinculados a {aluno.nome} no backend.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={deleteMutation.isPending}
                  className="rounded-[var(--radius-sm)] bg-[var(--danger)] px-3 py-1.5 font-medium text-white hover:bg-[var(--danger-hover)] disabled:opacity-60"
                >
                  {deleteMutation.isPending ? 'Excluindo...' : 'Excluir definitivamente'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-3 py-1.5 font-medium text-[var(--ink-secondary)]"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--rule-hairline)] px-6 py-4">
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] px-3 text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-bg)]"
          >
            <Trash size={15} />
            <span>Excluir</span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(aluno)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3.5 text-sm font-medium text-[var(--ink-on-accent)] hover:bg-[var(--accent-hover)]"
          >
            <PencilSimple size={15} />
            <span>Editar Aluno</span>
          </button>
        </div>
      </aside>
    </div>
  )
}
