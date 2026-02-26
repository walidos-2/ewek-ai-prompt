import { Header }        from './components/Header'
import { Footer }        from './components/Footer'
import { AISelector }    from './components/AISelector'
import { PromptForm }    from './components/PromptForm'
import { ResultDisplay } from './components/ResultDisplay'
import { useAISelector } from './hooks/useAISelector'
import { useGenerator }  from './hooks/useGenerator'

export function App() {
  const selector  = useAISelector()
  const generator = useGenerator()

  const handleGenerate = (description: string) => {
    if (selector.selected.size === 0) return
    generator.generate(description, selector.selectedNames)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#f0effe] flex flex-col">
      {/* Grille décorative */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.025]" style={{
        backgroundImage: 'linear-gradient(rgba(124,109,250,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(124,109,250,0.5) 1px,transparent 1px)',
        backgroundSize: '40px 40px',
      }} />
      {/* Halo violet */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at top,rgba(124,109,250,0.07) 0%,transparent 70%)' }} />

      <Header />

      <main className="flex-1 relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-8 items-start">

          {/* Colonne gauche — sélection IA */}
          <div className="space-y-4">
            <SectionLabel icon="◈" title="Sélection des modèles IA"
              subtitle="Choisissez les IA pour lesquelles ce prompt sera optimisé" />
            <AISelector selector={selector} />
          </div>

          {/* Colonne droite — formulaire + résultat */}
          <div className="space-y-4 lg:sticky lg:top-6">
            <div className="bg-[#111118] border border-[#22222b] rounded-2xl p-6 shadow-xl shadow-black/20">
              <SectionLabel icon="✎" title="Votre besoin"
                subtitle="Décrivez ce que vous voulez accomplir" />
              <div className="mt-4">
                <PromptForm
                  onGenerate={handleGenerate}
                  status={generator.status}
                  selectedCount={selector.selected.size}
                />
              </div>
            </div>

            {generator.status !== 'idle' && (
              <div className="bg-[#111118] border border-[#22222b] rounded-2xl p-6 shadow-xl shadow-black/20">
                <ResultDisplay
                  status={generator.status}
                  result={generator.result}
                  error={generator.error}
                  onReset={generator.reset}
                />
              </div>
            )}

            {generator.status === 'idle' && (
              <div className="bg-[#111118]/50 border border-[#22222b] rounded-xl p-4 space-y-2">
                <p className="font-mono text-[10px] text-[#5c5a72] uppercase tracking-wider">Conseils</p>
                {[
                  'Soyez précis sur le contexte et les contraintes',
                  'Mentionnez le format de sortie souhaité',
                  'Incluez des exemples si possible',
                ].map((tip, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-[#7c6dfa]/60 text-xs mt-0.5 flex-shrink-0">→</span>
                    <span className="font-body text-xs text-[#5c5a72]">{tip}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

function SectionLabel({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[#7c6dfa] font-mono">{icon}</span>
        <h2 className="font-body font-semibold text-[#f0effe]">{title}</h2>
      </div>
      <p className="font-body text-xs text-[#5c5a72] pl-5">{subtitle}</p>
    </div>
  )
}
