import { ref } from 'vue'
import type { OprArmyList, OprRuleDescription } from '../types/opr.types'
import type { UnitCard } from '../types/card.types'
import type { DeckConfig } from '../types/storage.types'
import { fetchArmyList, fetchArmyBookRules, parseListIdFromUrl, CorsBlockedError } from '../services/opr-api.service'
import { saveArmy } from '../services/storage.service'
import { buildCards } from '../utils/buildCards'
import { persistCard } from '../utils/persistCard'

const armyList = ref<OprArmyList | null>(null)
const cards = ref<UnitCard[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

export function useArmyList() {
	async function fetchExtraRules(army: OprArmyList): Promise<OprRuleDescription[]> {
		const uniqueArmyIds = [...new Set(army.units.map(u => u.armyId).filter(Boolean))] as string[]
		if (uniqueArmyIds.length === 0) return []

		const results = await Promise.all(uniqueArmyIds.map(id => fetchArmyBookRules(id, army.gameSystem)))
		return results.flat()
	}

	async function loadArmy(urlOrId: string) {
		loading.value = true
		error.value = null

		try {
			const listId = parseListIdFromUrl(urlOrId) ?? urlOrId
			const army = await fetchArmyList(listId)
			armyList.value = army
			const extraRules = await fetchExtraRules(army)
			cards.value = buildCards(army, extraRules)
			await persistArmyAndCards(army, cards.value)
		} catch (e) {
			if (e instanceof CorsBlockedError) {
				error.value = 'CORS blocked by browser. Paste the JSON manually using the option below.'
			} else {
				error.value = e instanceof Error ? e.message : 'Failed to load army list'
			}
		} finally {
			loading.value = false
		}
	}

	async function reloadData() {
		if (!armyList.value) return
		loading.value = true
		error.value = null

		const preservedImages = new Map(
			cards.value.map(c => [c.id, {
				illustrationUrl: c.illustrationUrl,
				userPhotoBase64: c.userPhotoBase64,
				frameBase64: c.frameBase64,
				frameId: c.frameId
			}])
		)

		try {
			const army = await fetchArmyList(armyList.value.id)
			armyList.value = army
			const extraRules = await fetchExtraRules(army)
			const freshCards = buildCards(army, extraRules)

			for (const card of freshCards) {
				const preserved = preservedImages.get(card.id)
				if (preserved) {
					card.illustrationUrl = preserved.illustrationUrl
					card.userPhotoBase64 = preserved.userPhotoBase64
					card.frameBase64 = preserved.frameBase64
					card.frameId = preserved.frameId
				}
			}

			cards.value = freshCards
			await persistArmyAndCards(army, freshCards)
		} catch (e) {
			error.value = e instanceof Error ? e.message : 'Failed to reload army data'
		} finally {
			loading.value = false
		}
	}

	async function loadFromJson(json: string) {
		try {
			const army: OprArmyList = JSON.parse(json)
			armyList.value = army
			const extraRules = await fetchExtraRules(army).catch(() => [] as OprRuleDescription[])
			cards.value = buildCards(army, extraRules)
			await persistArmyAndCards(army, cards.value)
			error.value = null
		} catch {
			error.value = 'Invalid JSON'
		}
	}

	async function persistArmyAndCards(army: OprArmyList, unitCards: UnitCard[], deckConfig?: DeckConfig) {
		try {
			await saveArmy({
				listId: army.id,
				name: army.name,
				gameSystem: army.gameSystem,
				pointsLimit: army.pointsLimit,
				listPoints: army.listPoints,
				loadedAt: Date.now(),
				...(deckConfig && { deckConfig })
			})
		} catch (e) {
			console.error('Failed to save army:', e)
		}

		for (const card of unitCards) {
			try {
				await persistCard(card, army.id)
			} catch (e) {
				console.error('Failed to save card:', card.name, e)
			}
		}
	}

	return { armyList, cards, loading, error, loadArmy, loadFromJson, reloadData }
}
