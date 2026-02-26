export class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'APIError'
  }
}

export async function generatePrompt(description: string, selectedAIs: string[]): Promise<string> {
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description, selectedAIs }),
  })

  const data = await res.json()

  if (!res.ok) {
    throw new APIError(res.status, data.error ?? 'Erreur inconnue')
  }

  return data.result as string
}
