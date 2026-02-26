import { useState, useCallback, useMemo } from 'react'
import { AI_CATEGORIES, getAllModels } from '../data/aiModels'
import type { AITier } from '../types'

export function useAISelector() {
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const toggle = useCallback((id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }, [])

  const selectAll = useCallback(() => {
    setSelected(new Set(getAllModels().map(m => m.id)))
  }, [])

  const clearAll = useCallback(() => setSelected(new Set()), [])

  const selectByTier = useCallback((tier: AITier) => {
    const ids = AI_CATEGORIES
      .filter(c => c.tier === tier)
      .flatMap(c => c.subcategories.flatMap(s => s.models.map(m => m.id)))
    setSelected(prev => {
      const next = new Set(prev)
      ids.forEach(id => next.add(id))
      return next
    })
  }, [])

  const toggleSubcategory = useCallback((subcatId: string) => {
    const models = AI_CATEGORIES
      .flatMap(c => c.subcategories)
      .find(s => s.id === subcatId)?.models ?? []
    const allSelected = models.every(m => selected.has(m.id))
    setSelected(prev => {
      const next = new Set(prev)
      models.forEach(m => allSelected ? next.delete(m.id) : next.add(m.id))
      return next
    })
  }, [selected])

  const isSubcatFull = useCallback((subcatId: string) => {
    const models = AI_CATEGORIES.flatMap(c => c.subcategories).find(s => s.id === subcatId)?.models ?? []
    return models.length > 0 && models.every(m => selected.has(m.id))
  }, [selected])

  const isSubcatPartial = useCallback((subcatId: string) => {
    const models = AI_CATEGORIES.flatMap(c => c.subcategories).find(s => s.id === subcatId)?.models ?? []
    return models.some(m => selected.has(m.id)) && !models.every(m => selected.has(m.id))
  }, [selected])

  const selectedNames = useMemo(
    () => getAllModels().filter(m => selected.has(m.id)).map(m => m.name),
    [selected]
  )

  const count = useMemo(() => {
    const all = getAllModels()
    return {
      total: selected.size,
      paid: all.filter(m => m.tier === 'paid' && selected.has(m.id)).length,
      free: all.filter(m => m.tier === 'free' && selected.has(m.id)).length,
    }
  }, [selected])

  return {
    selected, toggle, selectAll, clearAll, selectByTier,
    toggleSubcategory, isSubcatFull, isSubcatPartial,
    selectedNames, count,
  }
}
