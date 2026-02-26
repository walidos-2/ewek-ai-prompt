import { useState } from 'react'
import type { Status } from '../hooks/useGenerator'

interface Props { status: Status; result: string | null; error: string | null; onReset: () => void }

export function ResultDisplay({ status, result, error, onReset }: Props) {
  const [copied, setCopied] = useState(false)

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text) }
    catch {
      const ta = document.createElement('textarea')
      ta.value = text; document.body.appendChild(ta); ta.select()
      document.execCommand('copy'); document.body.removeChild(ta)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (status === 'loading') return (
    <div className="flex flex-col items-center gap-4 py-8">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-[#7c6dfa]/20 animate-spin border-t-[#7c6dfa]" />
        <div className="absolute inset-2 rounded-full bg-[#7c6dfa]/10 flex items-center justify-center">
          <span className="text-[#7c6dfa] text-sm">⌘</span>
        </div>
      </div>
      <p className="font-body text-[#f0effe] font-medium">Génération du prompt…</p>
      <div className="flex gap-1.5">
        {[0,1,2].map(i => (
          <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#7c6dfa]"
            style={{ animation: `pulseDot 1.2s ease-in-out ${i * 0.2}s infinite` }} />
        ))}
      </div>
    </div>
  )

  if (status === 'error' && error) return (
    <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-5 flex items-start gap-3">
      <span className="text-red-400 text-lg flex-shrink-0">⚠</span>
      <div className="flex-1">
        <p className="font-body font-medium text-red-400 text-sm">Erreur</p>
        <p className="font-body text-sm text-[#9d9ab8] mt-1">{error}</p>
      </div>
      <button type="button" onClick={onReset}
        className="font-body text-xs text-[#5c5a72] hover:text-[#f0effe] px-3 py-1.5 bg-[#22222b] rounded-lg transition-colors flex-shrink-0">
        Réessayer
      </button>
    </div>
  )

  if (status === 'success' && result) {
    const parts  = result.split(/\n---\n/)
    const main   = parts[0]?.replace(/^##\s*Prompt Principal\s*/i, '').trim() ?? result
    const variants = parts[1]?.replace(/^##\s*Variantes\s*/i, '').trim() ?? null

    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
            <span className="font-mono text-xs text-emerald-400 uppercase tracking-wider">Prompt généré</span>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => copy(result)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-body text-xs border transition-all ${
                copied ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-[#22222b] text-[#f0effe] border-[#2c2c38] hover:border-[#7c6dfa]/30'
              }`}>
              {copied ? '✓ Copié !' : '⎘ Copier tout'}
            </button>
            <button type="button" onClick={onReset}
              className="px-3 py-1.5 rounded-lg font-body text-xs text-[#5c5a72] bg-[#22222b] border border-[#2c2c38] hover:text-[#f0effe] transition-colors">
              Nouveau
            </button>
          </div>
        </div>

        <ResultBox title="Prompt Principal" content={main} accent onCopy={() => copy(main)} />
        {variants && <ResultBox title="Variantes" content={variants} onCopy={() => copy(variants)} />}
      </div>
    )
  }

  return null
}

function ResultBox({ title, content, accent = false, onCopy }: {
  title: string; content: string; accent?: boolean; onCopy: () => void
}) {
  const [c, setC] = useState(false)
  const handle = () => { onCopy(); setC(true); setTimeout(() => setC(false), 1500) }

  return (
    <div className={`rounded-xl border overflow-hidden ${accent ? 'border-[#7c6dfa]/20' : 'border-[#22222b]'}`}>
      <div className={`flex items-center justify-between px-4 py-2.5 border-b ${accent ? 'border-[#7c6dfa]/20 bg-[#7c6dfa]/5' : 'border-[#22222b] bg-[#18181f]'}`}>
        <span className={`font-mono text-xs uppercase tracking-wider ${accent ? 'text-[#7c6dfa]' : 'text-[#5c5a72]'}`}>{title}</span>
        <button type="button" onClick={handle} className="font-mono text-[10px] text-[#5c5a72] hover:text-[#f0effe] transition-colors">
          {c ? '✓ copié' : '⎘ copier'}
        </button>
      </div>
      <div className="p-4 bg-[#111118]">
        <div className="font-body text-sm text-[#9d9ab8] leading-relaxed whitespace-pre-wrap">{content}</div>
      </div>
    </div>
  )
}
