export function Footer() {
  return (
    <footer className="border-t border-[#22222b] bg-[#111118]/50 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[#7c6dfa] text-sm">⌘</span>
          <span className="font-body text-[#9d9ab8] text-sm">
            Powered by{' '}
            <a
              href="https://ewek.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline underline-offset-2"
              style={{ color: '#22d3ee', textDecorationColor: '#22d3ee' }}
            >
              EWEK
            </a>
          </span>
        </div>

        <div className="flex items-center gap-2 font-body text-xs text-[#5c5a72]">
          <span className="w-2 h-2 rounded-full bg-emerald-500/60 animate-pulse inline-block" />
          Proxy sécurisé · Clé API côté serveur · Aucun stockage
        </div>

        <p className="font-mono text-[11px] text-[#5c5a72]">
          Déployé sur{' '}
          <a href="https://vercel.com" target="_blank" rel="noopener noreferrer"
            className="text-[#7c6dfa] hover:opacity-80 transition-opacity">
            Vercel
          </a>
        </p>
      </div>
    </footer>
  )
}
