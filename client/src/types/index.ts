export type AITier = 'free' | 'paid'

export interface AIModel {
  id: string
  name: string
  provider: string
  tier: AITier
  subcategory: string
  description: string
}

export interface AISubcategory {
  id: string
  label: string
  models: AIModel[]
}

export interface AICategory {
  tier: AITier
  label: string
  subcategories: AISubcategory[]
}
