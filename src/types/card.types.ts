export interface CardWeapon {
	name: string
	range: string
	attacks: string
	specialRules: string
}

export interface CardEquipment {
	name: string
	grants: string
}

export interface CardRule {
	label: string
	description: string
}

export interface CardTranslation {
	language: string
	name: string
	weapons: Array<{ name: string; specialRules: string }>
	equipment: Array<{ name: string; grants: string }>
	rules: Array<{ label: string; description: string }>
}

export interface TierDefinition {
	name: string
	minCost: number
	maxCost: number
	color: string
	visualHint: string
}

export interface BackCardLayout {
	rules: CardRule[]
	fontSize: number
	overflow: number
}

export interface UnitCard {
	id: string
	name: string
	cost: number
	size: number
	quality: number
	defense: number
	weapons: CardWeapon[]
	equipment: CardEquipment[]
	rules: CardRule[]
	gameSystem: string
	armyName: string
	illustrationUrl: string | null
	userPhotoBase64: string | null
	tier: string
	frameBase64: string | null
	frameId: number | null
	translations: Record<string, CardTranslation>
	activeLanguage: string | null
}
