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

export const GEMINI_MODEL = 'gemini-3.1-flash-image-preview'
export const GEMINI_TEXT_MODEL = 'gemini-2.5-flash-lite'

export const TIERS: TierDefinition[] = [
	{ name: 'Common', minCost: 0, maxCost: 50, color: '#8b8b8b' },
	{ name: 'Uncommon', minCost: 51, maxCost: 100, color: '#4ade80' },
	{ name: 'Rare', minCost: 101, maxCost: 200, color: '#60a5fa' },
	{ name: 'Epic', minCost: 201, maxCost: 350, color: '#c084fc' },
	{ name: 'Legendary', minCost: 351, maxCost: Infinity, color: '#fbbf24' }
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
