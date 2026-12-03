import { ArrowSquareOut, PencilSimple, Trash, X } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { normalizeApiError } from '@/shared/api/client'
import type { TCC } from '@/shared/api/types'
import { useDeleteProfessorMutation } from '@/shared/hooks/queries'
import type { HydratedProfessor } from '@/shared/hooks/useAcademicLookup'

export interface ProfessorParticipation {
  tcc: TCC
  roles: string[]
}

export interface ProfessorWorkload {
  orientados: number
  coorientados: number
  bancas: number
  participations: ProfessorParticipation[]
}

interface ProfessorDetailDrawerProps {
  professor: HydratedProfessor | null
  workload: ProfessorWorkload | null
  alunoNameById: Map<number, string>
  onClose: () => void
  onEdit: (professor: HydratedProfessor) => void
}

export function ProfessorDetailDrawer({
  professor,
  workload,
  alunoNameById,
  onClose,
  onEdit,
}: ProfessorDetailDrawerProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const deleteMutation = useDeleteProfessorMutation()

  if (!professor || !workload) return null

  const handleDelete = async () => {
    setDeleteError(null)
    try {
      await deleteMutation.mutateAsync(professor.id)
      setConfirmingDelete(false)
      onClose()
    } catch (err) {
      setDeleteError(normalizeApiError(err).message)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="professor-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/35"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col border-l border-[var(--rule-hairline)] bg-[var(--surface-raised)] shadow-[var(--shadow-overlay)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--rule-hairline)] px-6 py-4">
          <div>
            <h2
              id="professor-drawer-title"
              className="text-lg font-semibold text-[var(--ink-primary)]"
            >
              {professor.nome}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              {professor.departamentoObj
                ? `${professor.departamentoObj.nome} (${professor.departamentoObj.sigla})`
                : `Departamento #${professor.departamento}`}
              {professor.departamentoObj?.unidadeObj
                ? ` · ${professor.departamentoObj.unidadeObj.sigla}`
                : ''}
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
          {/* Resumo numérico em faixa horizontal */}
          <dl className="grid grid-cols-3 divide-x divide-[var(--rule-hairline)] rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] text-center">
            <div className="px-3 py-3">
              <dt className="text-[11px] text-[var(--ink-muted)]">Orientados</dt>
              <dd className="mt-1 font-mono-code tabular-nums text-lg font-semibold text-[var(--ink-primary)]">
                {workload.orientados}
              </dd>
            </div>
            <div className="px-3 py-3">
              <dt className="text-[11px] text-[var(--ink-muted)]">Coorientados</dt>
              <dd className="mt-1 font-mono-code tabular-nums text-lg font-semibold text-[var(--ink-primary)]">
                {workload.coorientados}
              </dd>
            </div>
            <div className="px-3 py-3">
              <dt className="text-[11px] text-[var(--ink-muted)]">Bancas</dt>
              <dd className="mt-1 font-mono-code tabular-nums text-lg font-semibold text-[var(--ink-primary)]">
                {workload.bancas}
              </dd>
            </div>
          </dl>

          <section>
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                TCCs e Participações em Bancas
              </h3>
              <span className="font-mono-code tabular-nums text-xs text-[var(--ink-muted)]">
                {workload.participations.length} vínculos
              </span>
            </div>

            {workload.participations.length === 0 ? (
              <p className="mt-3 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-4 py-5 text-center text-xs text-[var(--ink-muted)]">
                Nenhuma orientação ou participação em banca registrada.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--rule-hairline)] rounded-[var(--radius-sm)] border border-[var(--rule-hairline)]">
                {workload.participations.map(({ tcc, roles }) => (
                  <li key={tcc.id} className="p-3.5">
                    <p className="text-sm font-medium text-[var(--ink-primary)]">{tcc.titulo}</p>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      Discente: {alunoNameById.get(tcc.aluno) ?? `Aluno #${tcc.aluno}`}
                      {tcc.semestre_letivo_defesa ? (
                        <span className="ml-2 font-mono-code text-[var(--ink-muted)]">
                          · {tcc.semestre_letivo_defesa}
                        </span>
                      ) : null}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                        {roles.join(' · ')}
                      </span>
                      <Link
                        to={`/tccs?search=${encodeURIComponent(tcc.titulo)}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        <span>Ver TCC</span>
                        <ArrowSquareOut size={13} />
                      </Link>
                    </div>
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
              <p className="font-semibold text-[var(--danger)]">Confirmar exclusão?</p>
              <p className="mt-1 text-[var(--ink-secondary)]">
                Excluir {professor.nome} removerá também os TCCs em que atua como orientador ou membro obrigatório de banca.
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
            onClick={() => onEdit(professor)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3.5 text-sm font-medium text-[var(--ink-on-accent)] hover:bg-[var(--accent-hover)]"
          >
            <PencilSimple size={15} />
            <span>Editar Professor</span>
          </button>
        </div>
      </aside>
    </div>
  )
}
