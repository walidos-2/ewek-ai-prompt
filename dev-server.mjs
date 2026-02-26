/**
 * Serveur API local — fallback automatique entre 3 providers.
 * Ordre de priorité : Groq → Gemini → OpenRouter
 * Lancer avec : npm run api
 */
import { createServer } from 'http'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// ── Charger .env.local ────────────────────────────────────────────────────────
const envPath = resolve('.env.local')
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('=')
    if (i === -1) continue
    process.env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  }
  console.log('✓ .env.local chargé')
} else {
  console.error('✗ .env.local introuvable')
  process.exit(1)
}

// ── Vérifier qu'au moins une clé est présente ─────────────────────────────────
const hasGroq       = !!process.env.GROQ_API_KEY
const hasGemini     = !!process.env.GEMINI_API_KEY
const hasOpenRouter = !!process.env.OPENROUTER_API_KEY

if (!hasGroq && !hasGemini && !hasOpenRouter) {
  console.error('✗ Aucune clé API trouvée dans .env.local')
  process.exit(1)
}

console.log(`✓ Providers disponibles :${hasGroq ? ' Groq' : ''}${hasGemini ? ' Gemini' : ''}${hasOpenRouter ? ' OpenRouter' : ''}`)
console.log('  Ordre de fallback : Groq → Gemini → OpenRouter\n')

// ── System prompt ─────────────────────────────────────────────────────────────
function buildSystemPrompt(selectedAIs) {
  return `Tu es un expert en prompt engineering pour les modèles d'intelligence artificielle.

Ta mission : générer un prompt optimisé et complet à partir du besoin décrit par l'utilisateur.

Le prompt sera utilisé avec les IA suivantes : ${selectedAIs.join(', ')}.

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

// ── Appel Groq ─────────────────────────────────────────────────────────────────
async function callGroq(systemPrompt, userMessage, signal) {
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
  if (!res.ok) {
    const isQuota = res.status === 429
    throw { quota: isQuota, status: res.status, message: data?.error?.message ?? 'Erreur Groq' }
  }
  const text = data?.choices?.[0]?.message?.content
  if (!text) throw { quota: false, status: 502, message: 'Réponse Groq vide' }
  return text
}

// ── Appel Gemini ───────────────────────────────────────────────────────────────
async function callGemini(systemPrompt, userMessage, signal) {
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
  if (!res.ok) {
    const isQuota = res.status === 429
    throw { quota: isQuota, status: res.status, message: data?.error?.message ?? 'Erreur Gemini' }
  }
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw { quota: false, status: 502, message: 'Réponse Gemini vide' }
  return text
}

// ── Appel OpenRouter ───────────────────────────────────────────────────────────
async function callOpenRouter(systemPrompt, userMessage, signal) {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'HTTP-Referer': 'http://localhost:5173',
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
  if (!res.ok) {
    const isQuota = res.status === 429
    throw { quota: isQuota, status: res.status, message: data?.error?.message ?? 'Erreur OpenRouter' }
  }
  const text = data?.choices?.[0]?.message?.content
  if (!text) throw { quota: false, status: 502, message: 'Réponse OpenRouter vide' }
  return text
}

// ── Fallback entre providers ───────────────────────────────────────────────────
async function callWithFallback(systemPrompt, userMessage, signal) {
  const providers = []
  if (hasGroq)       providers.push({ name: 'Groq',       fn: callGroq })
  if (hasGemini)     providers.push({ name: 'Gemini',     fn: callGemini })
  if (hasOpenRouter) providers.push({ name: 'OpenRouter', fn: callOpenRouter })

  let lastError = null

  for (const provider of providers) {
    try {
      console.log(`  → Essai avec ${provider.name}...`)
      const text = await provider.fn(systemPrompt, userMessage, signal)
      console.log(`  ✓ Succès via ${provider.name}`)
      return text
    } catch (err) {
      lastError = err
      if (err.quota) {
        console.log(`  ⚠ ${provider.name} : quota dépassé, passage au suivant...`)
        continue
      } else {
        console.error(`  ✗ ${provider.name} : erreur ${err.status} — ${err.message}`)
        continue
      }
    }
  }

  // Tous les providers ont échoué
  throw lastError
}

// ── Rate limiter ──────────────────────────────────────────────────────────────
const requestLog = new Map()
function isRateLimited(ip) {
  const now = Date.now()
  const timestamps = (requestLog.get(ip) ?? []).filter(t => now - t < 60000)
  timestamps.push(now)
  requestLog.set(ip, timestamps)
  return timestamps.length > 10
}

// ── Lire le body ──────────────────────────────────────────────────────────────
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', chunk => { data += chunk })
    req.on('end', () => { try { resolve(JSON.parse(data)) } catch { resolve(null) } })
    req.on('error', reject)
  })
}

// ── Répondre JSON ─────────────────────────────────────────────────────────────
function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(data))
}

// ── Serveur HTTP ──────────────────────────────────────────────────────────────
const server = createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }

  if (req.url !== '/api/generate') {
    return json(res, 404, { error: 'Not found' })
  }

  if (req.method === 'GET') {
    return json(res, 200, {
      status: 'ok',
      providers: {
        groq:       hasGroq,
        gemini:     hasGemini,
        openrouter: hasOpenRouter,
      },
    })
  }

  if (req.method !== 'POST') {
    return json(res, 405, { error: 'Méthode non autorisée' })
  }

  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() ?? '127.0.0.1'
  if (isRateLimited(ip)) return json(res, 429, { error: 'Trop de requêtes.' })

  const body = await readBody(req)
  if (
    !body ||
    typeof body.description !== 'string' ||
    !Array.isArray(body.selectedAIs) ||
    body.description.trim().length < 10 ||
    body.selectedAIs.length === 0
  ) {
    return json(res, 400, { error: 'Body invalide.' })
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 25000)

  try {
    const systemPrompt = buildSystemPrompt(body.selectedAIs)
    const text = await callWithFallback(systemPrompt, body.description, controller.signal)
    clearTimeout(timeout)
    return json(res, 200, { result: text })
  } catch (err) {
    clearTimeout(timeout)
    if (err && err.name === 'AbortError') {
      return json(res, 504, { error: 'Timeout (>25s).' })
    }
    if (err && err.quota) {
      return json(res, 429, { error: 'Tous les providers ont atteint leur quota. Réessayez dans quelques minutes.' })
    }
    console.error('Erreur finale:', err)
    return json(res, 500, { error: 'Tous les providers ont échoué.' })
  }
})

server.listen(3000, () => {
  console.log('⌘  PromptForge — serveur API local')
  console.log('✓  http://localhost:3000/api/generate\n')
  console.log('Dans un 2ème terminal : npm run dev\n')
})
