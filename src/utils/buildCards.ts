import type { OprArmyList, OprLoadoutEntry, OprItemContent, OprRuleDescription } from '../types/opr.types'
import type { UnitCard, CardWeapon, CardEquipment, CardRule } from '../types/card.types'
import { CORE_SPECIAL_RULES } from '../config/coreRules'
import { getTierForCost } from '../config/constants'

function formatRange(range: number | null): string {
	if (range === null || range === 0) return '-'
	return `${range}"`
}

function formatWeaponRules(rules: Array<{ label?: string; name?: string }>): string {
	if (!rules.length) return '-'
	return rules
		.map(r => r.label ?? r.name ?? '')
		.filter(Boolean)
		.join(', ')
}

function extractWeaponsFromLoadout(loadout: OprLoadoutEntry[]): CardWeapon[] {
	const weaponMap = new Map<string, CardWeapon & { count: number }>()

	for (const entry of loadout) {
		if (entry.type === 'ArmyBookWeapon') {
			const key = entry.name
			const existing = weaponMap.get(key)
			if (existing) {
				existing.count += entry.count
			} else {
				weaponMap.set(key, {
					name: entry.name,
					range: formatRange(entry.range),
					attacks: `${entry.attacks}`,
					specialRules: formatWeaponRules(entry.specialRules),
					count: entry.count
				})
			}
		} else if (entry.type === 'ArmyBookItem') {
			for (const content of entry.content) {
				if (content.type === 'ArmyBookWeapon') {
					const wpn = content as OprItemContent & {
						range: number | null
						attacks: number
						specialRules: Array<{ label?: string; name?: string }>
					}
					weaponMap.set(content.name, {
						name: content.name,
						range: formatRange(wpn.range ?? null),
						attacks: `${wpn.attacks ?? 1}`,
						specialRules: formatWeaponRules(wpn.specialRules ?? []),
						count: content.count ?? 1
					})
				}
			}
		}
	}

	return [...weaponMap.values()].map(w => {
		const countPrefix = w.count > 1 ? `${w.count}x ` : ''
		return {
			name: `${countPrefix}${w.name}`,
			range: w.range,
			attacks: `A${w.attacks}`,
			specialRules: w.specialRules
		}
	})
}

function extractEquipment(loadout: OprLoadoutEntry[]): CardEquipment[] {
	const equipment: CardEquipment[] = []

	for (const entry of loadout) {
		if (entry.type !== 'ArmyBookItem') continue

		const ruleGrants = entry.content
			.filter(c => c.type === 'ArmyBookRule')
			.map(c => {
				if (c.rating) return `${c.name}(${c.rating})`
				return c.name
			})

		if (ruleGrants.length > 0) {
			equipment.push({
				name: entry.name,
				grants: ruleGrants.join(', ')
			})
		}
	}

	return equipment
}

function computeTotalCost(unit: OprArmyList['units'][number]): number {
	let total = unit.cost
	for (const upgrade of unit.selectedUpgrades ?? []) {
		const match = upgrade.option.costs?.find(c => c.unitId === unit.id)
		if (match) {
			total += match.cost
		} else if (upgrade.option.cost) {
			total += upgrade.option.cost
		}
	}
	return total
}

function getRuleDescription(name: string, ruleDescriptions: Map<string, string>): string {
	return ruleDescriptions.get(name) ?? CORE_SPECIAL_RULES[name] ?? ''
}

export function buildCards(army: OprArmyList, extraRules?: OprRuleDescription[]): UnitCard[] {
	const ruleDescriptions = new Map(army.specialRules.map(r => [r.name, r.description]))
	if (extraRules) {
		for (const rule of extraRules) {
			if (!ruleDescriptions.has(rule.name)) {
				ruleDescriptions.set(rule.name, rule.description)
			}
		}
	}

	const cards = army.units.map(unit => {
		const unitRuleNames = new Set<string>()
		const allRules: CardRule[] = []

		for (const r of unit.rules) {
			if (!unitRuleNames.has(r.name)) {
				unitRuleNames.add(r.name)
				allRules.push({
					label: r.label,
					description: getRuleDescription(r.name, ruleDescriptions)
				})
			}
		}

		// Rules from equipment items
		for (const entry of unit.loadout) {
			if (entry.type !== 'ArmyBookItem') continue
			for (const c of entry.content) {
				if (c.type === 'ArmyBookRule' && !unitRuleNames.has(c.name)) {
					unitRuleNames.add(c.name)
					allRules.push({
						label: c.rating ? `${c.name}(${c.rating})` : c.name,
						description: getRuleDescription(c.name, ruleDescriptions)
					})
				}
			}
		}

		// Rules from weapon special rules
		const weapons = extractWeaponsFromLoadout(unit.loadout)
		for (const entry of unit.loadout) {
			if (entry.type === 'ArmyBookWeapon') {
				for (const sr of entry.specialRules) {
					if (!unitRuleNames.has(sr.name)) {
						unitRuleNames.add(sr.name)
						allRules.push({
							label: sr.label ?? sr.name,
							description: getRuleDescription(sr.name, ruleDescriptions)
						})
					}
				}
			}
		}

		const totalCost = computeTotalCost(unit)

		return {
			id: unit.selectionId,
			name: unit.name,
			cost: totalCost,
			size: unit.size,
			quality: unit.quality,
			defense: unit.defense,
			weapons,
			equipment: extractEquipment(unit.loadout),
			rules: allRules,
			gameSystem: army.gameSystem,
			armyName: army.name,
			illustrationUrl: null,
			userPhotoBase64: null,
			tier: getTierForCost(totalCost).name,
			frameBase64: null,
			frameId: null,
			translations: {},
			activeLanguage: null
		}
	})

	return cards.sort((a, b) => b.cost - a.cost)
}
