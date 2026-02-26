import type { AITier } from '../../types'

export function Badge({ tier, size = 'sm' }: { tier: AITier; size?: 'sm' | 'xs' }) {
  const sz  = size === 'xs' ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[10px]'
  const col = tier === 'paid'
    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
  return (
    <span className={`inline-flex items-center rounded font-mono font-medium tracking-wider uppercase ${sz} ${col}`}>
      {tier === 'paid' ? '✦ Payant' : '◎ Gratuit'}
    </span>
  )
}
