import axios, { AxiosError } from 'axios'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000'

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
  },
})

export interface NormalizedApiError {
  message: string
  status?: number
  fieldErrors: Record<string, string>
}

function extractFirstMessage(value: unknown): string | null {
  if (typeof value === 'string') return value
  if (Array.isArray(value) && value.length > 0) {
    return extractFirstMessage(value[0])
  }
  return null
}

/**
 * Converte respostas de erro do Django REST Framework (por campo, non_field_errors,
 * detail ou falha de rede) em uma estrutura uniforme para formulários e alertas.
 */
export function normalizeApiError(error: unknown): NormalizedApiError {
  if (!axios.isAxiosError(error)) {
    return {
      message: error instanceof Error ? error.message : 'Ocorreu um erro inesperado.',
      fieldErrors: {},
    }
  }

  const axiosError = error as AxiosError<unknown>
  const status = axiosError.response?.status
  const data = axiosError.response?.data

  if (!axiosError.response) {
    return {
      message: `Não foi possível conectar ao servidor (${API_BASE_URL}). Verifique se o backend está em execução.`,
      fieldErrors: {},
    }
  }

  const fieldErrors: Record<string, string> = {}

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const record = data as Record<string, unknown>
    for (const [key, rawValue] of Object.entries(record)) {
      if (key === 'detail' || key === 'non_field_errors') continue
      const parsed = extractFirstMessage(rawValue)
      if (parsed) {
        fieldErrors[key] = parsed
      }
    }

    const detail = extractFirstMessage(record.detail)
    const nonField = extractFirstMessage(record.non_field_errors)
    const firstField = Object.entries(fieldErrors)[0]

    const message =
      detail ??
      nonField ??
      (firstField ? `${firstField[0]}: ${firstField[1]}` : `Erro na requisição (HTTP ${status}).`)

    return { message, status, fieldErrors }
  }

  if (typeof data === 'string' && data.trim().length > 0 && data.length < 240) {
    return { message: data, status, fieldErrors }
  }

  return {
    message: `Erro na requisição (HTTP ${status ?? 'desconhecido'}).`,
    status,
    fieldErrors,
  }
}

export function resolveMediaUrl(pathOrUrl: string | null): string | null {
  if (!pathOrUrl) return null
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${API_BASE_URL}${normalizedPath}`
}
