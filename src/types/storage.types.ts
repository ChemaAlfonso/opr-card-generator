import type { UnitCard } from './card.types'

export interface DeckConfig {
	environment: string
	showTierBorders: boolean
}

export interface StoredArmy {
	listId: string
	name: string
	gameSystem: string
	pointsLimit: number
	listPoints: number
	loadedAt: number
	deckConfig?: DeckConfig
}

export interface StoredCard extends UnitCard {
	armyListId: string
	savedAt: number
}

export interface StoredArmyBook {
	id: string
	name: string
	gameSystem: string
	specialRules: { id: string; name: string; description: string; hasRating: boolean }[]
	cachedAt: number
}

export interface StoredFrame {
	id?: number
	base64: string
	gameSystem: string
	tier: string
	environment?: string
	createdAt: number
}
