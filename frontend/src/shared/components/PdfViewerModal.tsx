import { ArrowSquareOut, DownloadSimple } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { normalizeApiError } from '@/shared/api/client'
import { tccsApi } from '@/shared/api/endpoints'
import { Button } from './ui/Button'
import { Modal } from './ui/Modal'
import { SkeletonLines } from './ui/Skeleton'

interface PdfViewerModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filePath: string | null
  title: string
}

function fileNameFromPath(path: string): string {
  const segments = path.split('/')
  return segments[segments.length - 1] || 'documento.pdf'
}

export function PdfViewerModal({ open, onOpenChange, filePath, title }: PdfViewerModalProps) {
  if (!open || !filePath) return null

  return <PdfViewerContent filePath={filePath} title={title} onOpenChange={onOpenChange} />
}

function PdfViewerContent({
  filePath,
  title,
  onOpenChange,
}: {
  filePath: string
  title: string
  onOpenChange: (open: boolean) => void
}) {
  const [pdf, setPdf] = useState<{ url: string | null; error: string | null }>({
    url: null,
    error: null,
  })

  useEffect(() => {
    let cancelled = false
    let createdUrl: string | null = null

    tccsApi
      .fetchPdfBlob(filePath)
      .then((blob) => {
        if (cancelled) return
        createdUrl = URL.createObjectURL(blob)
        setPdf({ url: createdUrl, error: null })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setPdf({ url: null, error: normalizeApiError(error).message })
      })

    return () => {
      cancelled = true
      if (createdUrl) URL.revokeObjectURL(createdUrl)
    }
  }, [filePath])

  const fileName = fileNameFromPath(filePath)
  const isLoading = pdf.url === null && pdf.error === null

  const handleDownload = () => {
    if (!pdf.url) return
    const link = document.createElement('a')
    link.href = pdf.url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      title={title}
      description="Pré-visualização do documento anexado ao trabalho."
      size="lg"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => {
              if (pdf.url) window.open(pdf.url, '_blank', 'noopener,noreferrer')
            }}
            disabled={!pdf.url}
          >
            <ArrowSquareOut size={15} />
            Abrir em nova aba
          </Button>
          <Button onClick={handleDownload} disabled={!pdf.url}>
            <DownloadSimple size={15} />
            Baixar PDF
          </Button>
        </>
      }
    >
      {isLoading ? (
        <div className="space-y-3 py-6">
          <SkeletonLines lines={4} />
        </div>
      ) : pdf.error ? (
        <div className="rounded-[var(--radius-sm)] border border-[var(--danger)] bg-[var(--danger-bg)] px-3 py-2 text-sm text-[var(--danger)]">
          {pdf.error}
        </div>
      ) : pdf.url ? (
        <iframe
          src={pdf.url}
          title={`Visualização de ${fileName}`}
          className="h-[65vh] w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)]"
        />
      ) : null}
    </Modal>
  )
}
