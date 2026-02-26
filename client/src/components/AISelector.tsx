import { AI_CATEGORIES, getAllModels } from '../data/aiModels'
import { Accordion } from './ui/Accordion'
import { Badge } from './ui/Badge'
import type { useAISelector } from '../hooks/useAISelector'
import type { AIModel } from '../types'

type Props = { selector: ReturnType<typeof useAISelector> }

export function AISelector({ selector }: Props) {
  const { selected, toggle, selectAll, clearAll, selectByTier, toggleSubcategory, isSubcatFull, isSubcatPartial, count } = selector
  const total = getAllModels().length

  return (
    <section className="space-y-4">
      {/* Barre de contrôle */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#18181f] border border-[#22222b] rounded-xl">
        <div className="flex items-center gap-2 flex-wrap">
          <CtrlBtn onClick={selectAll}           className="text-[#7c6dfa] bg-[#7c6dfa]/10 border-[#7c6dfa]/20 hover:bg-[#7c6dfa]/20">Tout sélectionner</CtrlBtn>
          <CtrlBtn onClick={() => selectByTier('paid')} className="text-amber-400 bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20">✦ Tous Payants</CtrlBtn>
          <CtrlBtn onClick={() => selectByTier('free')} className="text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20">◎ Tous Gratuits</CtrlBtn>
          {count.total > 0 && (
            <CtrlBtn onClick={clearAll} className="text-[#5c5a72] bg-[#22222b] border-[#22222b] hover:text-[#f0effe]">Vider</CtrlBtn>
          )}
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          {count.paid > 0 && <Chip label={`${count.paid} payant`}  className="text-amber-400 bg-amber-500/10" />}
          {count.free > 0 && <Chip label={`${count.free} gratuit`} className="text-emerald-400 bg-emerald-500/10" />}
          <div className="px-2 py-1 rounded bg-[#7c6dfa]/10 border border-[#7c6dfa]/20">
            <span className="text-[#7c6dfa] font-semibold">{count.total}</span>
            <span className="text-[#5c5a72]">/{total}</span>
          </div>
        </div>
      </div>

      {/* Catégories */}
      {AI_CATEGORIES.map(cat => {
        const catCount = cat.subcategories.flatMap(s => s.models).filter(m => selected.has(m.id)).length
        const catTotal = cat.subcategories.flatMap(s => s.models).length
        return (
          <div key={cat.tier} className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[#22222b]" />
              <div className="flex items-center gap-2">
                <Badge tier={cat.tier} />
                <span className="font-mono text-xs text-[#5c5a72]">{catCount}/{catTotal}</span>
              </div>
              <div className="h-px flex-1 bg-[#22222b]" />
            </div>

            <div className="space-y-2">
              {cat.subcategories.map(sub => {
                const subCount  = sub.models.filter(m => selected.has(m.id)).length
                const isFull    = isSubcatFull(sub.id)
                const isPartial = isSubcatPartial(sub.id)
                return (
                  <Accordion
                    key={sub.id}
                    title={<span className="flex items-center gap-2">{sub.label}<span className="font-mono text-[10px] text-[#5c5a72]">{subCount}/{sub.models.length}</span></span>}
                    action={
                      <button
                        type="button"
                        onClick={() => toggleSubcategory(sub.id)}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
                          isFull    ? 'bg-[#7c6dfa]/20 text-[#7c6dfa] border-[#7c6dfa]/30' :
                          isPartial ? 'bg-[#7c6dfa]/10 text-[#7c6dfa]/60 border-[#7c6dfa]/20' :
                                      'bg-[#22222b] text-[#5c5a72] border-[#22222b] hover:border-[#7c6dfa]/20 hover:text-[#7c6dfa]/60'
                        }`}
                      >
                        {isFull ? 'Désélect. tout' : 'Sélect. tout'}
                      </button>
                    }
                  >
                    <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {sub.models.map(model => (
                        <ModelCard key={model.id} model={model} checked={selected.has(model.id)} onToggle={() => toggle(model.id)} />
                      ))}
                    </div>
                  </Accordion>
                )
              })}
            </div>
          </div>
        )
      })}
    </section>
  )
}

function ModelCard({ model, checked, onToggle }: { model: AIModel; checked: boolean; onToggle: () => void }) {
  return (
    <label className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer border transition-all ${
      checked ? 'bg-[#7c6dfa]/10 border-[#7c6dfa]/30' : 'bg-[#18181f] border-[#22222b] hover:border-[#2c2c38]'
    }`}>
      <div className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded flex items-center justify-center border transition-all ${
        checked ? 'bg-[#7c6dfa] border-[#7c6dfa]' : 'border-[#2c2c38] bg-[#22222b]'
      }`}>
        {checked && (
          <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 10 10">
            <path d="M2 5l2.5 2.5 3.5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <input type="checkbox" checked={checked} onChange={onToggle} className="sr-only" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-body font-medium text-sm text-[#f0effe]">{model.name}</span>
          <span className="font-mono text-[10px] text-[#5c5a72]">{model.provider}</span>
        </div>
        <p className="font-body text-[11px] text-[#5c5a72] mt-0.5 leading-relaxed">{model.description}</p>
      </div>
    </label>
  )
}

function CtrlBtn({ onClick, children, className }: { onClick: () => void; children: React.ReactNode; className: string }) {
  return (
    <button type="button" onClick={onClick}
      className={`font-body text-xs px-3 py-1.5 rounded-md border transition-colors ${className}`}>
      {children}
    </button>
  )
}

function Chip({ label, className }: { label: string; className: string }) {
  return <div className={`px-2 py-1 rounded font-mono text-xs ${className}`}>{label}</div>
}
