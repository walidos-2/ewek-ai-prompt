import { useState } from 'react'

interface AccordionProps {
  title: React.ReactNode
  children: React.ReactNode
  defaultOpen?: boolean
  action?: React.ReactNode   // rendu hors du <button> toggle — évite le bouton imbriqué
}

export function Accordion({ title, children, defaultOpen = false, action }: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border border-[#22222b] rounded-lg overflow-hidden">
      <div className="flex items-center bg-[#18181f] hover:bg-[#22222b] transition-colors">
        {/* Bouton toggle — flex-1 pour occuper tout l'espace disponible */}
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          className="flex-1 flex items-center gap-3 px-4 py-3 text-left min-w-0"
        >
          <span
            className="text-[10px] text-[#5c5a72] flex-shrink-0 transition-transform duration-200"
            style={{ display: 'inline-block', transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}
          >▶</span>
          <span className="font-body font-medium text-[#f0effe] text-sm truncate">{title}</span>
        </button>

        {/* Zone action — séparée du bouton toggle */}
        {action && <div className="flex-shrink-0 pr-3">{action}</div>}
      </div>

      <div
        className="overflow-hidden transition-all duration-300"
        style={{ maxHeight: open ? '2000px' : '0px' }}
      >
        <div className="bg-[#111118] border-t border-[#22222b]">{children}</div>
      </div>
    </div>
  )
}
