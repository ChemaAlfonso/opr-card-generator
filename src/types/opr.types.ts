export interface OprSpecialRule {
	type?: string
	id: string
	name: string
	rating?: number
	label?: string
}

export interface OprWeapon {
	id: string
	name: string
	type: 'ArmyBookWeapon'
	range: number | null
	attacks: number
	weaponId?: string
	specialRules: OprSpecialRule[]
	attacksMultiplier: number
	label: string
	count: number
	originalCount?: number
}

export interface OprItemContent {
	id: string
	name: string
	type: 'ArmyBookRule' | 'ArmyBookWeapon'
	rating?: number
	range?: number | null
	attacks?: number
	specialRules?: OprSpecialRule[]
	attacksMultiplier?: number
	count?: number
}

export interface OprItem {
	id?: string
	name: string
	type: 'ArmyBookItem'
	label?: string
	bases?: { round: string; square: string } | null
	content: OprItemContent[]
	count: number
}

export type OprLoadoutEntry = OprWeapon | OprItem

export interface OprUnitRule {
	id: string
	name: string
	rating?: number
	label: string
	additional?: boolean
}

export interface OprUpgradeCost {
	cost: number
	unitId: string
}

export interface OprSelectedUpgrade {
	instanceId: string
	option: {
		cost?: number
		costs?: OprUpgradeCost[]
	}
}

export interface OprUnit {
	id: string
	cost: number
	name: string
	size: number
	quality: number
	defense: number
	rules: OprUnitRule[]
	weapons: OprWeapon[]
	loadout: OprLoadoutEntry[]
	selectionId: string
	armyId?: string
	selectedUpgrades?: OprSelectedUpgrade[]
}

export interface OprRuleDescription {
	id: string
	name: string
	description: string
	hasRating: boolean
}

export interface OprArmyList {
	id: string
	name: string
	gameSystem: string
	pointsLimit: number
	listPoints: number
	units: OprUnit[]
	specialRules: OprRuleDescription[]
}
