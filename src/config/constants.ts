import type { TierDefinition } from '../types/card.types'

export const GAME_SYSTEMS: Record<string, { name: string; aesthetic: string; cardTheme: string }> = {
	aof: { name: 'Age of Fantasy', aesthetic: 'dark fantasy', cardTheme: 'amber' },
	aofs: { name: 'AoF: Skirmish', aesthetic: 'dark fantasy', cardTheme: 'amber' },
	gf: { name: 'Grimdark Future', aesthetic: 'grimdark sci-fi', cardTheme: 'slate' },
	gff: { name: 'GF: Firefight', aesthetic: 'grimdark sci-fi', cardTheme: 'slate' }
}

export const OPR_API_BASE = 'https://army-forge.onepagerules.com/api/tts'
export const OPR_ARMY_BOOK_API = 'https://army-forge.onepagerules.com/api/army-books'

export const ILLUSTRATION_ASPECT_RATIO = '16:9'
export const FRAME_ASPECT_RATIO = '2:3'
export const GEMINI_IMAGE_SIZE = '512px'

export interface GeminiModelOption {
	id: string
	name: string
	priceHint: string
}

export const DEFAULT_IMAGE_MODEL = 'gemini-3.1-flash-image-preview'
export const DEFAULT_TEXT_MODEL = 'gemini-2.5-flash-lite'

export const GEMINI_IMAGE_MODELS: GeminiModelOption[] = [
	{ id: 'gemini-3.1-flash-image-preview', name: 'Gemini 3.1 Flash Image', priceHint: '$0.045/img' },
	{ id: 'gemini-2.5-flash-image', name: 'Gemini 2.5 Flash Image', priceHint: '$0.039/img' },
	{ id: 'gemini-3-pro-image-preview', name: 'Gemini 3 Pro Image', priceHint: '$0.134/img' }
]

export const GEMINI_TEXT_MODELS: GeminiModelOption[] = [
	{ id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash-Lite', priceHint: '$0.10/$0.40 per 1M tok' },
	{ id: 'gemini-2.0-flash-lite', name: 'Gemini 2.0 Flash-Lite', priceHint: '$0.05/$0.20 per 1M tok' },
	{ id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', priceHint: '$0.10/$0.40 per 1M tok' },
	{ id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', priceHint: '$0.30/$2.50 per 1M tok' },
	{ id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash', priceHint: '$0.50/$3.00 per 1M tok' },
	{ id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', priceHint: '$1.25/$5.00 per 1M tok' },
	{ id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro', priceHint: '$2.00/$12.00 per 1M tok' }
]

export interface EnvironmentPreset {
	id: string
	label: string
	illustrationHint: string
	frameHint: string
}

export const ENVIRONMENT_PRESETS: EnvironmentPreset[] = [
	{ id: 'auto', label: 'Auto', illustrationHint: '', frameHint: '' },
	{ id: 'jungle', label: 'Jungle', illustrationHint: 'dense tropical jungle with thick vegetation', frameHint: 'lush jungle vines and foliage' },
	{ id: 'desert', label: 'Desert', illustrationHint: 'vast arid desert with sand dunes', frameHint: 'sandy desert heat haze and cracked earth' },
	{ id: 'urban-ruins', label: 'Urban Ruins', illustrationHint: 'destroyed urban cityscape with rubble and ruins', frameHint: 'crumbling concrete and twisted rebar' },
	{ id: 'snow-ice', label: 'Snow & Ice', illustrationHint: 'frozen tundra with snow and ice', frameHint: 'frost crystals and icy blue tones' },
	{ id: 'volcanic', label: 'Volcanic', illustrationHint: 'volcanic landscape with lava flows and ash', frameHint: 'molten lava glow and volcanic rock' },
	{ id: 'swamp', label: 'Swamp', illustrationHint: 'murky swamp with fog and twisted trees', frameHint: 'damp moss and murky water reflections' },
	{ id: 'space-station', label: 'Space Station', illustrationHint: 'interior of a massive space station or starship', frameHint: 'metallic hull panels and holographic displays' },
	{ id: 'ancient-temple', label: 'Ancient Temple', illustrationHint: 'ancient stone temple with mystical carvings', frameHint: 'weathered stone carvings and arcane symbols' },
	{ id: 'underground', label: 'Underground Caverns', illustrationHint: 'deep underground caverns with bioluminescent crystals', frameHint: 'glowing crystals and dark rock formations' }
]

export const DEFAULT_ENVIRONMENT = 'auto'

export function getEnvironmentPreset(id: string): EnvironmentPreset {
	return ENVIRONMENT_PRESETS.find(p => p.id === id) ?? ENVIRONMENT_PRESETS[0]!
}

export const TIERS: TierDefinition[] = [
	{ name: 'Common', minCost: 0, maxCost: 50, color: '#8b8b8b', visualHint: 'simple, muted, plain, worn edges' },
	{ name: 'Uncommon', minCost: 51, maxCost: 100, color: '#4ade80', visualHint: 'slightly ornate, subtle green accents' },
	{ name: 'Rare', minCost: 101, maxCost: 200, color: '#60a5fa', visualHint: 'ornate, blue energy wisps, arcane runes' },
	{ name: 'Epic', minCost: 201, maxCost: 350, color: '#c084fc', visualHint: 'elaborate, dramatic purple energy, mystical aura' },
	{ name: 'Legendary', minCost: 351, maxCost: Infinity, color: '#fbbf24', visualHint: 'spectacular, radiant golden glow, divine light, maximum ornamentation' }
]

export function getTierForCost(cost: number): TierDefinition {
	return TIERS.find(t => cost >= t.minCost && cost <= t.maxCost) ?? TIERS[0] as TierDefinition
}

export const TRANSLATION_LANGUAGES = [
	{ code: 'es', name: 'Spanish' },
	{ code: 'fr', name: 'French' },
	{ code: 'de', name: 'German' },
	{ code: 'it', name: 'Italian' },
	{ code: 'pt', name: 'Portuguese' },
	{ code: 'ja', name: 'Japanese' },
	{ code: 'zh', name: 'Chinese' },
	{ code: 'ko', name: 'Korean' }
]
