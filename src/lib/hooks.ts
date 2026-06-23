import { useState, useEffect, useCallback } from "react"
import { ApiError } from "@/lib/api"

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

/**
 * Generic hook for API calls with loading/error states.
 * Usage:
 *   const { data, loading, error, refetch } = useApi(() => api.getDoctorDashboard())
 */
export function useApi<T>(fetcher: () => Promise<{ data?: T }>, deps: unknown[] = []) {
  const [state, setState] = useState<UseApiState<T>>({ data: null, loading: true, error: null })

  const execute = useCallback(async () => {
    setState(s => ({ ...s, loading: true, error: null }))
    try {
      const res = await fetcher()
      setState({ data: res.data ?? null, loading: false, error: null })
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Error desconocido"
      setState({ data: null, loading: false, error: msg })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => { execute() }, [execute])

  return { ...state, refetch: execute }
}

/**
 * Hook for API mutations (create/update/delete) with loading/error states.
 * Usage:
 *   const { execute, loading, error } = useMutation((data) => api.createAppointment(data))
 */
export function useMutation<TArgs, TResult>(mutator: (args: TArgs) => Promise<{ data?: TResult }>) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async (args: TArgs): Promise<TResult | null> => {
    setLoading(true)
    setError(null)
    try {
      const res = await mutator(args)
      setLoading(false)
      return res.data ?? null
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Error desconocido"
      setError(msg)
      setLoading(false)
      return null
    }
  }, [mutator])

  return { execute, loading, error }
}
