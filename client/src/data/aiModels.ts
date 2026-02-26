import type { AICategory } from '../types'

export const AI_CATEGORIES: AICategory[] = [
  {
    tier: 'paid',
    label: 'Modèles Payants',
    subcategories: [
      {
        id: 'openai',
        label: 'OpenAI',
        models: [
          { id: 'gpt-4o',       name: 'GPT-4o',       provider: 'OpenAI', tier: 'paid', subcategory: 'openai', description: 'Multimodal flagship — texte, vision, audio' },
          { id: 'gpt-4-turbo',  name: 'GPT-4 Turbo',  provider: 'OpenAI', tier: 'paid', subcategory: 'openai', description: 'Fenêtre 128k tokens, optimisé vitesse' },
          { id: 'gpt-4o-mini',  name: 'GPT-4o Mini',  provider: 'OpenAI', tier: 'paid', subcategory: 'openai', description: 'Compact, rapide, économique' },
        ],
      },
      {
        id: 'anthropic',
        label: 'Anthropic',
        models: [
          { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', tier: 'paid', subcategory: 'anthropic', description: 'Meilleur équilibre performance / vitesse' },
          { id: 'claude-3-opus',     name: 'Claude 3 Opus',     provider: 'Anthropic', tier: 'paid', subcategory: 'anthropic', description: 'Raisonnement avancé, flagship Anthropic' },
        ],
      },
      {
        id: 'google-paid',
        label: 'Google',
        models: [
          { id: 'gemini-1-5-pro',  name: 'Gemini 1.5 Pro',  provider: 'Google', tier: 'paid', subcategory: 'google-paid', description: 'Fenêtre 2M tokens, multimodal' },
          { id: 'gemini-2-0-pro',  name: 'Gemini 2.0 Pro',  provider: 'Google', tier: 'paid', subcategory: 'google-paid', description: 'Dernière génération Google DeepMind' },
        ],
      },
      {
        id: 'xai-mistral',
        label: 'xAI & Mistral',
        models: [
          { id: 'grok-2',            name: 'Grok-2',            provider: 'xAI',     tier: 'paid', subcategory: 'xai-mistral', description: 'Accès données X en temps réel' },
          { id: 'mistral-large-2',   name: 'Mistral Large 2',   provider: 'Mistral', tier: 'paid', subcategory: 'xai-mistral', description: '123B paramètres, multilingue' },
        ],
      },
      {
        id: 'autres-paid',
        label: 'Autres',
        models: [
          { id: 'command-r-plus',  name: 'Command R+',       provider: 'Cohere',     tier: 'paid', subcategory: 'autres-paid', description: 'Optimisé RAG et agents' },
          { id: 'perplexity-pro',  name: 'Perplexity Pro',   provider: 'Perplexity', tier: 'paid', subcategory: 'autres-paid', description: 'Recherche web augmentée' },
          { id: 'qwen-2-5-72b',    name: 'Qwen 2.5 72B',     provider: 'Qwing',      tier: 'paid', subcategory: 'autres-paid', description: 'Multilingue, fort en code et maths' },
          { id: 'deepseek-v3',     name: 'DeepSeek V3',      provider: 'DeepSeek',   tier: 'paid', subcategory: 'autres-paid', description: '671B MoE, niveau GPT-4' },
          { id: 'yi-large',        name: 'Yi-Large',          provider: '01.AI',      tier: 'paid', subcategory: 'autres-paid', description: '200K contexte, multilingue avancé' },
        ],
      },
    ],
  },
  {
    tier: 'free',
    label: 'Modèles Gratuits',
    subcategories: [
      {
        id: 'google-free',
        label: 'Google',
        models: [
          { id: 'gemini-1-5-flash', name: 'Gemini 1.5 Flash', provider: 'Google', tier: 'free', subcategory: 'google-free', description: 'Rapide, 1M tokens, gratuit' },
          { id: 'gemini-2-0-flash', name: 'Gemini 2.0 Flash', provider: 'Google', tier: 'free', subcategory: 'google-free', description: 'Nouvelle génération, gratuit avec quotas' },
        ],
      },
      {
        id: 'meta',
        label: 'Meta Llama',
        models: [
          { id: 'llama-3-1-8b',   name: 'Llama 3.1 8B',         provider: 'Meta', tier: 'free', subcategory: 'meta', description: 'Léger, open-source, multilingue' },
          { id: 'llama-3-1-70b',  name: 'Llama 3.1 70B',        provider: 'Meta', tier: 'free', subcategory: 'meta', description: 'Puissant, 128K contexte' },
          { id: 'llama-3-2-11b',  name: 'Llama 3.2 11B Vision', provider: 'Meta', tier: 'free', subcategory: 'meta', description: 'Multimodal open-source' },
        ],
      },
      {
        id: 'mistral-free',
        label: 'Mistral Open',
        models: [
          { id: 'mistral-7b',    name: 'Mistral 7B',    provider: 'Mistral', tier: 'free', subcategory: 'mistral-free', description: 'Référence open-source européenne' },
          { id: 'mixtral-8x7b', name: 'Mixtral 8×7B', provider: 'Mistral', tier: 'free', subcategory: 'mistral-free', description: 'Architecture MoE, très performant' },
        ],
      },
      {
        id: 'microsoft',
        label: 'Microsoft Phi',
        models: [
          { id: 'phi-3-5-mini',   name: 'Phi-3.5 Mini',   provider: 'Microsoft', tier: 'free', subcategory: 'microsoft', description: '3.8B, excellent pour sa taille' },
          { id: 'phi-3-5-medium', name: 'Phi-3.5 Medium', provider: 'Microsoft', tier: 'free', subcategory: 'microsoft', description: '14B, raisonnement et code' },
        ],
      },
      {
        id: 'deepseek-free',
        label: 'DeepSeek Open',
        models: [
          { id: 'deepseek-r1',        name: 'DeepSeek R1',        provider: 'DeepSeek', tier: 'free', subcategory: 'deepseek-free', description: 'Raisonnement avancé, open-source' },
          { id: 'deepseek-coder-v2',  name: 'DeepSeek Coder V2',  provider: 'DeepSeek', tier: 'free', subcategory: 'deepseek-free', description: 'Spécialisé code, 338 langages' },
        ],
      },
      {
        id: 'alibaba',
        label: 'Alibaba Qwen',
        models: [
          { id: 'qwen-2-5-7b',     name: 'Qwen 2.5 7B',        provider: 'Alibaba', tier: 'free', subcategory: 'alibaba', description: 'Open-source, multilingue' },
          { id: 'qwen-2-5-coder',  name: 'Qwen 2.5 Coder 7B',  provider: 'Alibaba', tier: 'free', subcategory: 'alibaba', description: 'Spécialisé code, gratuit' },
        ],
      },
      {
        id: 'community',
        label: 'Communauté',
        models: [
          { id: 'zephyr-7b',      name: 'Zephyr 7B Beta',   provider: 'HuggingFace',   tier: 'free', subcategory: 'community', description: 'Fine-tune Mistral, aligné RLHF' },
          { id: 'nous-hermes-2',  name: 'Nous Hermes 2',    provider: 'Nous Research', tier: 'free', subcategory: 'community', description: 'Instruction-following, versatile' },
        ],
      },
    ],
  },
]

export const getAllModels = () =>
  AI_CATEGORIES.flatMap(c => c.subcategories.flatMap(s => s.models))
