import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/components/ui/toast-context'
import { normalizeApiError } from '@/shared/api/client'
import { tccsApi } from '@/shared/api/endpoints'
import { TCC_STATUS_LABELS, type TCC, type TccStatus } from '@/shared/api/types'
import { queryKeys } from '@/shared/hooks/queries'

interface UpdateStatusVariables {
  id: number
  status: TccStatus
}

interface UpdateStatusContext {
  previousLists: Array<[readonly unknown[], unknown]>
  previousDetail: TCC | undefined
}

export function useUpdateTccStatusMutation() {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  return useMutation<TCC, unknown, UpdateStatusVariables, UpdateStatusContext>({
    mutationFn: ({ id, status }) => tccsApi.patchJson(id, { status }),

    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tccs })

      const previousLists = queryClient.getQueriesData({ queryKey: queryKeys.tccs })

      for (const [key, data] of previousLists) {
        if (!Array.isArray(data)) continue
        queryClient.setQueryData<TCC[]>(
          key,
          data.map((tcc) =>
            tcc.id === id
              ? { ...tcc, status, status_display: TCC_STATUS_LABELS[status] }
              : tcc,
          ),
        )
      }

      const previousDetail = queryClient.getQueryData<TCC>(queryKeys.tccDetail(id))
      if (previousDetail) {
        queryClient.setQueryData<TCC>(queryKeys.tccDetail(id), {
          ...previousDetail,
          status,
          status_display: TCC_STATUS_LABELS[status],
        })
      }

      return { previousLists, previousDetail }
    },

    onError: (error, variables, context) => {
      for (const [key, data] of context?.previousLists ?? []) {
        queryClient.setQueryData(key, data)
      }
      if (context?.previousDetail) {
        queryClient.setQueryData(queryKeys.tccDetail(variables.id), context.previousDetail)
      }

      showToast({
        variant: 'error',
        title: 'Não foi possível alterar o status',
        description: normalizeApiError(error).message,
      })
    },

    onSuccess: (data, variables) => {
      queryClient.setQueryData<TCC>(queryKeys.tccDetail(variables.id), data)

      showToast({
        variant: 'success',
        title: `Status alterado para ${data.status_display}`,
        description: data.titulo,
      })
    },

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tccs })
    },
  })
}
