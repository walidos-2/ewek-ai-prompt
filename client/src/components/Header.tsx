export function Header() {
  return (
    <header className="relative border-b border-[#22222b] bg-[#111118]/80 backdrop-blur-sm">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#7c6dfa] to-transparent opacity-60" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 text-center">
        <div className="inline-flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-md bg-[#7c6dfa]/20 border border-[#7c6dfa]/30 flex items-center justify-center">
            <span className="text-[#7c6dfa] text-sm font-mono">⌘</span>
          </div>
          <span className="font-mono text-xs tracking-[0.3em] text-[#5c5a72] uppercase">PromptForge</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-[#f0effe] leading-tight">
          Générateur de Prompts{' '}
          <em className="not-italic text-transparent bg-clip-text bg-gradient-to-r from-[#7c6dfa] to-[#22d3ee]">
            Intelligence Artificielle
          </em>
        </h1>

        <p className="mt-3 font-body text-[#9d9ab8] text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
          Construisez des prompts optimisés pour 32 modèles d'IA en quelques secondes.
        </p>

        <div className="flex items-center justify-center gap-6 mt-4">
          {[
            { v: '15', l: 'IA Payantes',  c: 'text-amber-400' },
            { v: '17', l: 'IA Gratuites', c: 'text-emerald-400' },
            { v: '32', l: 'Total',        c: 'text-[#7c6dfa]' },
          ].map(({ v, l, c }, i) => (
            <div key={i} className="flex items-center gap-6">
              {i > 0 && <div className="w-px h-6 bg-[#2c2c38]" />}
              <div className="text-center">
                <div className={`font-display text-xl ${c}`}>{v}</div>
                <div className="font-mono text-[10px] text-[#5c5a72] uppercase tracking-wider">{l}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </header>
  )
}
