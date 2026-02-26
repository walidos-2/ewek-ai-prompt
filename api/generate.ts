import type { VercelRequest, VercelResponse } from '@vercel/node'

// ── Rate limiter ──────────────────────────────────────────────────────────────
const requestLog = new Map<string, number[]>()
function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const timestamps = (requestLog.get(ip) ?? []).filter(t => now - t < 60000)
  timestamps.push(now)
  requestLog.set(ip, timestamps)
  return timestamps.length > 10
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface Body { description: string; selectedAIs: string[] }
interface ProviderError { quota: boolean; status: number; message: string }

// ── Body parsing ──────────────────────────────────────────────────────────────
async function parseBody(req: VercelRequest): Promise<unknown> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body
  if (req.body) {
    try { return JSON.parse(Buffer.isBuffer(req.body) ? req.body.toString() : String(req.body)) } catch { return null }
  }
  return new Promise(resolve => {
    let data = ''
    req.on('data', (c: Buffer) => { data += c.toString() })
    req.on('end', () => { try { resolve(JSON.parse(data)) } catch { resolve(null) } })
    req.on('error', () => resolve(null))
  })
}

// ── Validation ────────────────────────────────────────────────────────────────
function validate(b: unknown): b is Body {
  if (!b || typeof b !== 'object') return false
  const body = b as Record<string, unknown>
  return (
    typeof body.description === 'string' &&
    Array.isArray(body.selectedAIs) &&
    body.description.trim().length >= 10 &&
    body.description.length <= 2000 &&
    body.selectedAIs.length > 0 &&
    body.selectedAIs.length <= 32 &&
    body.selectedAIs.every(ai => typeof ai === 'string')
  )
}

// ── System prompt ─────────────────────────────────────────────────────────────
function buildSystemPrompt(ais: string[]): string {
  return `Tu es un expert en prompt engineering pour les modèles d'intelligence artificielle.

Ta mission : générer un prompt optimisé et complet à partir du besoin décrit par l'utilisateur.

Le prompt sera utilisé avec les IA suivantes : ${ais.join(', ')}.

Règles de génération :
1. Commence directement par le prompt, sans introduction ni préambule.
2. Le prompt doit être structuré, précis et actionnable.
3. Adapte le style et la complexité aux IA sélectionnées.
4. Si plusieurs IA sont sélectionnées, crée un prompt polyvalent et universel.
5. Utilise des instructions claires : rôle, contexte, tâche, format de sortie attendu.
6. Le prompt doit être en français si le besoin est en français, en anglais sinon.
7. Termine par une section "---" suivie de 3 variantes alternatives courtes.

Format de sortie :
## Prompt Principal
[Le prompt complet et optimisé]

---
## Variantes
**Variante 1 (Concise):** [version courte]
**Variante 2 (Détaillée):** [version étendue]
**Variante 3 (Créative):** [approche alternative]`
}

// ── Appel Groq ────────────────────────────────────────────────────────────────
async function callGroq(systemPrompt: string, userMessage: string, signal: AbortSignal): Promise<string> {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
    },
    signal,
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user',   content: userMessage },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    }),
  })
  const data = await res.json()
  if (!res.ok) throw { quota: res.status === 429, status: res.status, message: data?.error?.message ?? 'Erreur Groq' } as ProviderError
  const text: string | undefined = data?.choices?.[0]?.message?.content
  if (!text) throw { quota: false, status: 502, message: 'Réponse Groq vide' } as ProviderError
  return text
}

// ── Appel Gemini ──────────────────────────────────────────────────────────────
async function callGemini(systemPrompt: string, userMessage: string, signal: AbortSignal): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userMessage }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1500 },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        ],
      }),
    }
  )
  const data = await res.json()
  if (!res.ok) throw { quota: res.status === 429, status: res.status, message: data?.error?.message ?? 'Erreur Gemini' } as ProviderError
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw { quota: false, status: 502, message: 'Réponse Gemini vide' } as ProviderError
  return text
}

// ── Appel OpenRouter ──────────────────────────────────────────────────────────
async function callOpenRouter(systemPrompt: string, userMessage: string, signal: AbortSignal): Promise<string> {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'HTTP-Referer': 'https://ewek-ai-prompt.vercel.app',
      'X-Title': 'PromptForge',
    },
    signal,
    body: JSON.stringify({
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user',   content: userMessage },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    }),
  })
  const data = await res.json()
  if (!res.ok) throw { quota: res.status === 429, status: res.status, message: data?.error?.message ?? 'Erreur OpenRouter' } as ProviderError
  const text: string | undefined = data?.choices?.[0]?.message?.content
  if (!text) throw { quota: false, status: 502, message: 'Réponse OpenRouter vide' } as ProviderError
  return text
}

// ── Fallback entre providers ──────────────────────────────────────────────────
async function callWithFallback(
  systemPrompt: string,
  userMessage: string,
  signal: AbortSignal
): Promise<string> {
  const providers: { name: string; fn: (s: string, u: string, sig: AbortSignal) => Promise<string> }[] = []

  if (process.env.GROQ_API_KEY)       providers.push({ name: 'Groq',       fn: callGroq })
  if (process.env.GEMINI_API_KEY)     providers.push({ name: 'Gemini',     fn: callGemini })
  if (process.env.OPENROUTER_API_KEY) providers.push({ name: 'OpenRouter', fn: callOpenRouter })

  let lastError: ProviderError | null = null

  for (const provider of providers) {
    try {
      console.log(`[PromptForge] Essai ${provider.name}...`)
      const text = await provider.fn(systemPrompt, userMessage, signal)
      console.log(`[PromptForge] ✓ Succès via ${provider.name}`)
      return text
    } catch (err) {
      lastError = err as ProviderError
      const e = err as ProviderError
      if (e.quota) {
        console.log(`[PromptForge] ⚠ ${provider.name} quota dépassé → suivant`)
        continue
      }
      console.error(`[PromptForge] ✗ ${provider.name} erreur ${e.status}: ${e.message}`)
      continue
    }
  }

  throw lastError
}

// ── Handler principal ─────────────────────────────────────────────────────────
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(204).end()

  if (req.method === 'GET') {
    return res.status(200).json({
      status: 'ok',
      providers: {
        groq:       !!process.env.GROQ_API_KEY,
        gemini:     !!process.env.GEMINI_API_KEY,
        openrouter: !!process.env.OPENROUTER_API_KEY,
      },
    })
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée' })

  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ?? 'unknown'
  if (isRateLimited(ip)) return res.status(429).json({ error: 'Trop de requêtes.' })

  const hasAnyKey = process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY
  if (!hasAnyKey) return res.status(500).json({ error: 'Aucune clé API configurée sur Vercel.' })

  const rawBody = await parseBody(req)
  if (!validate(rawBody)) return res.status(400).json({ error: 'Body invalide.' })

  const { description, selectedAIs } = rawBody
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 25000)

  try {
    const text = await callWithFallback(buildSystemPrompt(selectedAIs), description, controller.signal)
    clearTimeout(timeout)
    return res.status(200).json({ result: text })
  } catch (err) {
    clearTimeout(timeout)
    if (err instanceof Error && err.name === 'AbortError') {
      return res.status(504).json({ error: 'Timeout (>25s).' })
    }
    const e = err as ProviderError
    if (e?.quota) {
      return res.status(429).json({ error: 'Tous les providers ont atteint leur quota. Réessayez dans quelques minutes.' })
    }
    console.error('[PromptForge] Tous les providers ont échoué:', err)
    return res.status(500).json({ error: 'Tous les providers ont échoué.' })
  }
}
