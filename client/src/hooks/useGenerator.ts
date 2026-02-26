import { useState, useCallback } from 'react'
import { generatePrompt, APIError } from '../services/api'

export type Status = 'idle' | 'loading' | 'success' | 'error'

export function useGenerator() {
  const [status, setStatus]   = useState<Status>('idle')
  const [result, setResult]   = useState<string | null>(null)
  const [error, setError]     = useState<string | null>(null)

  const generate = useCallback(async (description: string, selectedAIs: string[]) => {
    setStatus('loading')
    setResult(null)
    setError(null)
    try {
      const text = await generatePrompt(description, selectedAIs)
      setResult(text)
      setStatus('success')
    } catch (err) {
      setError(err instanceof APIError ? err.message : 'Erreur réseau.')
      setStatus('error')
    }
  }, [])

  const reset = useCallback(() => {
    setStatus('idle')
    setResult(null)
    setError(null)
  }, [])

  return { status, result, error, generate, reset }
}
