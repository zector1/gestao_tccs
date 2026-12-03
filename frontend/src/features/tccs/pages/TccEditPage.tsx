import { Link, useParams } from 'react-router-dom'
import { normalizeApiError } from '@/shared/api/client'
import { Skeleton, SkeletonLines } from '@/shared/components/ui/Skeleton'
import { useTccDetailQuery } from '@/shared/hooks/queries'
import { TccFormWizard } from '../components/TccFormWizard'

export function TccEditPage() {
  const { id } = useParams<{ id: string }>()
  const parsedId = Number(id)
  const tccId = Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null
  const detailQuery = useTccDetailQuery(tccId)

  if (tccId === null) {
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--danger-bg)] p-5 text-sm text-[var(--danger)]">
        Identificador de TCC inválido.{' '}
        <Link to="/tccs" className="font-medium underline">
          Voltar para a listagem
        </Link>
        .
      </div>
    )
  }

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-5">
          <SkeletonLines lines={8} />
        </div>
      </div>
    )
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--danger-bg)] p-5 text-sm text-[var(--danger)]">
        <p className="font-semibold">Não foi possível carregar o TCC</p>
        <p className="mt-1">{normalizeApiError(detailQuery.error).message}</p>
        <Link to="/tccs" className="mt-3 inline-block font-medium underline">
          Voltar para a listagem
        </Link>
      </div>
    )
  }

  return <TccFormWizard key={detailQuery.data.id} mode="edit" tcc={detailQuery.data} />
}
