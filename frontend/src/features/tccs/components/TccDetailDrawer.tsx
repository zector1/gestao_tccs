import { DownloadSimple, Eye, PencilSimple, Trash, UploadSimple } from '@phosphor-icons/react'
import { useState } from 'react'
import { normalizeApiError } from '@/shared/api/client'
import { tccsApi } from '@/shared/api/endpoints'
import {
  TCC_IDIOMA_LABELS,
  TCC_TIPO_LABELS,
} from '@/shared/api/types'
import { FileDropzone } from '@/shared/components/FileDropzone'
import { Button } from '@/shared/components/ui/Button'
import { ConfirmDialog } from '@/shared/components/ui/ConfirmDialog'
import { Drawer } from '@/shared/components/ui/Drawer'
import { StatusIndicator } from '@/shared/components/ui/StatusIndicator'
import { useToast } from '@/shared/components/ui/toast-context'
import type { HydratedTCC } from '@/shared/hooks/useAcademicLookup'
import { useUpdateTccMutation } from '@/shared/hooks/queries'
import { StatusSwitcher } from './StatusSwitcher'

interface TccDetailDrawerProps {
  tcc: HydratedTCC | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (tcc: HydratedTCC) => void
  onDelete: (tcc: HydratedTCC) => void
  onViewPdf: (tcc: HydratedTCC) => void
}

function MetadataItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-[var(--ink-muted)]">{label}</p>
      <p className="mt-0.5 text-sm text-[var(--ink-primary)]">{value}</p>
    </div>
  )
}

function fileNameFromPath(path: string): string {
  const segments = path.split('/')
  return segments[segments.length - 1] || 'documento.pdf'
}

export function TccDetailDrawer({
  tcc,
  open,
  onOpenChange,
  onEdit,
  onDelete,
  onViewPdf,
}: TccDetailDrawerProps) {
  const { showToast } = useToast()
  const updateMutation = useUpdateTccMutation()
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  if (!tcc) return null

  const banca = [
    { role: 'Presidente', professor: tcc.presidenteObj },
    { role: '1º membro', professor: tcc.primeiroMembroObj },
    { role: '2º membro', professor: tcc.segundoMembroObj },
  ]

  const handleUpload = async () => {
    if (!pdfFile) return
    setProgress(0)
    try {
      await updateMutation.mutateAsync({
        id: tcc.id,
        payload: { arquivo: pdfFile },
        onUploadProgress: setProgress,
      })
      setPdfFile(null)
      showToast({ variant: 'success', title: 'Documento anexado', description: pdfFile.name })
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Falha ao enviar o PDF',
        description: normalizeApiError(error).message,
      })
    } finally {
      setProgress(null)
    }
  }

  const handleDownload = async () => {
    if (!tcc.arquivo) return
    setDownloading(true)
    try {
      const blob = await tccsApi.fetchPdfBlob(tcc.arquivo)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileNameFromPath(tcc.arquivo)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Não foi possível baixar o PDF',
        description: normalizeApiError(error).message,
      })
    } finally {
      setDownloading(false)
    }
  }

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={onOpenChange}
        title={tcc.titulo}
        description={`${tcc.alunoObj?.nome ?? `Aluno #${tcc.aluno}`}${
          tcc.alunoObj?.cursoObj ? ` · ${tcc.alunoObj.cursoObj.nome}` : ''
        }`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setConfirmDeleteOpen(true)
              }}
            >
              <Trash size={15} />
              Excluir
            </Button>
            <Button onClick={() => onEdit(tcc)}>
              <PencilSimple size={15} />
              Editar TCC
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-subtle)] px-3 py-2">
              <span className="text-xs text-[var(--ink-secondary)]">Status atual</span>
              <div className="flex items-center gap-2">
                <StatusIndicator status={tcc.status} />
                <StatusSwitcher tccId={tcc.id} status={tcc.status} />
              </div>
            </div>
          </section>

          <section>
            <h3 className="border-b border-[var(--rule-hairline)] pb-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
              Vínculos acadêmicos
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <MetadataItem
                label="Aluno"
                value={`${tcc.alunoObj?.nome ?? `#${tcc.aluno}`}${
                  tcc.alunoObj ? ` (${tcc.alunoObj.matricula})` : ''
                }`}
              />
              <MetadataItem
                label="Curso"
                value={
                  tcc.alunoObj?.cursoObj
                    ? `${tcc.alunoObj.cursoObj.nome} (${tcc.alunoObj.cursoObj.sigla})`
                    : 'Não informado'
                }
              />
              <MetadataItem
                label="Orientador"
                value={tcc.orientadorObj?.nome ?? `Professor #${tcc.orientador}`}
              />
              <MetadataItem
                label="Coorientador"
                value={tcc.coorientadorObj?.nome ?? 'Sem coorientador'}
              />
              <MetadataItem label="Tipo" value={TCC_TIPO_LABELS[tcc.tipo]} />
              <MetadataItem label="Idioma" value={TCC_IDIOMA_LABELS[tcc.idioma]} />
              <MetadataItem
                label="Semestre de defesa"
                value={tcc.semestre_letivo_defesa ?? 'Não informado'}
              />
              <MetadataItem label="Identificador" value={`#${tcc.id}`} />
            </div>
          </section>

          <section>
            <h3 className="border-b border-[var(--rule-hairline)] pb-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
              Resumo
            </h3>
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-[var(--ink-secondary)]">
              {tcc.resumo}
            </p>
          </section>

          <section>
            <h3 className="border-b border-[var(--rule-hairline)] pb-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
              Palavras-chave
            </h3>
            <p className="mt-2 font-mono-code text-xs text-[var(--ink-secondary)]">
              {tcc.palavras_chave}
            </p>
          </section>

          <section>
            <h3 className="border-b border-[var(--rule-hairline)] pb-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
              Banca examinadora
            </h3>
            <table className="mt-2 w-full text-left text-sm">
              <tbody className="divide-y divide-[var(--rule-hairline)]">
                {banca.map((entry) => (
                  <tr key={entry.role}>
                    <th scope="row" className="w-32 py-2 pr-3 text-xs font-medium text-[var(--ink-muted)]">
                      {entry.role}
                    </th>
                    <td className="py-2 text-[var(--ink-primary)]">
                      {entry.professor ? (
                        <span>
                          {entry.professor.nome}
                          {entry.professor.departamentoObj ? (
                            <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                              {' '}
                              · {entry.professor.departamentoObj.sigla}
                            </span>
                          ) : null}
                        </span>
                      ) : (
                        <span className="text-[var(--ink-muted)]">Não informado</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section>
            <h3 className="border-b border-[var(--rule-hairline)] pb-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
              Documento em PDF
            </h3>

            {tcc.arquivo ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] px-3 py-2">
                <span className="min-w-0 truncate font-mono-code text-xs text-[var(--ink-secondary)]">
                  {fileNameFromPath(tcc.arquivo)}
                </span>
                <div className="flex gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => onViewPdf(tcc)}>
                    <Eye size={14} />
                    Visualizar
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => void handleDownload()} loading={downloading}>
                    <DownloadSimple size={14} />
                    Baixar
                  </Button>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[var(--ink-muted)]">
                Nenhum PDF anexado a este trabalho.
              </p>
            )}

            <div className="mt-3 space-y-2">
              <p className="text-xs text-[var(--ink-secondary)]">
                {tcc.arquivo ? 'Substituir o documento atual:' : 'Anexar documento:'}
              </p>
              <FileDropzone
                id={`tcc-drawer-arquivo-${tcc.id}`}
                file={pdfFile}
                onChange={setPdfFile}
                progress={progress}
                disabled={updateMutation.isPending}
              />
              {pdfFile ? (
                <Button
                  size="sm"
                  onClick={() => void handleUpload()}
                  loading={updateMutation.isPending}
                >
                  <UploadSimple size={14} />
                  {tcc.arquivo ? 'Substituir PDF' : 'Enviar PDF'}
                </Button>
              ) : null}
            </div>
          </section>
        </div>
      </Drawer>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="Excluir TCC"
        description={`O trabalho “${tcc.titulo}” e seu PDF serão removidos permanentemente. Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir TCC"
        destructive
        onConfirm={() => {
          setConfirmDeleteOpen(false)
          onDelete(tcc)
        }}
      />
    </>
  )
}
