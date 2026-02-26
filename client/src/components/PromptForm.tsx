import { useState } from 'react'
import type { Status } from '../hooks/useGenerator'

interface Props {
  onGenerate: (description: string) => void
  status: Status
  selectedCount: number
}

export function PromptForm({ onGenerate, status, selectedCount }: Props) {
  const [text, setText]       = useState('')
  const [touched, setTouched] = useState(false)

  const loading   = status === 'loading'
  const charCount = text.length
  const valid     = charCount >= 10 && charCount <= 2000
  const canSubmit = valid && selectedCount > 0 && !loading

  const errorMsg = touched
    ? selectedCount === 0       ? "Sélectionnez au moins une IA."
    : charCount < 10            ? `Minimum 10 caractères (${10 - charCount} manquants).`
    : charCount > 2000          ? "Maximum 2000 caractères."
    : null
    : null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (canSubmit) onGenerate(text.trim())
  }

  const progress = Math.min((charCount / 2000) * 100, 100)
  const progressColor = charCount > 2000 ? 'bg-red-500' : charCount >= 10 ? 'bg-emerald-500' : 'bg-[#7c6dfa]'

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="relative">
        <label htmlFor="desc" className="block font-body text-sm font-medium text-[#f0effe] mb-2">
          Décrivez votre besoin
          <span className="ml-2 font-mono text-[10px] text-[#5c5a72] font-normal normal-case">
            ce que vous souhaitez accomplir
          </span>
        </label>
        <textarea
          id="desc"
          rows={5}
          value={text}
          onChange={e => { setText(e.target.value); if (!touched && e.target.value) setTouched(true) }}
          onBlur={() => setTouched(true)}
          disabled={loading}
          placeholder="Ex : Je veux créer une stratégie de contenu pour une boutique de cosmétiques bio. J'ai besoin d'idées de posts engageants et d'un calendrier éditorial..."
          className={`w-full bg-[#18181f] border rounded-xl px-4 py-3 font-body text-sm text-[#f0effe] placeholder:text-[#5c5a72] resize-none focus:outline-none focus:ring-2 transition-all disabled:opacity-50 ${
            errorMsg
              ? 'border-red-500/50 focus:ring-red-500/30'
              : 'border-[#22222b] focus:ring-[#7c6dfa]/30 focus:border-[#7c6dfa]/50'
          }`}
        />
        <span className={`absolute bottom-3 right-3 font-mono text-[10px] ${charCount > 2000 ? 'text-red-400' : 'text-[#5c5a72]'}`}>
          {charCount}/2000
        </span>
      </div>

      <div className="h-0.5 bg-[#22222b] rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-300 ${progressColor}`} style={{ width: `${progress}%` }} />
      </div>

      {errorMsg && (
        <p className="font-body text-xs text-red-400 flex items-center gap-1.5">
          <span>⚠</span> {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className={`w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-body font-semibold text-sm transition-all ${
          canSubmit
            ? 'bg-[#7c6dfa] hover:bg-[#5b4de8] text-white shadow-lg shadow-[#7c6dfa]/20 active:scale-[0.99]'
            : 'bg-[#22222b] text-[#5c5a72] cursor-not-allowed'
        }`}
      >
        {loading ? (
          <><Spinner /> Génération en cours…</>
        ) : (
          <>
            <span>⌘</span>
            Générer le prompt
            {selectedCount > 0 && (
              <span className="font-mono text-xs opacity-70">pour {selectedCount} IA{selectedCount > 1 ? 's' : ''}</span>
            )}
          </>
        )}
      </button>
    </form>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}
