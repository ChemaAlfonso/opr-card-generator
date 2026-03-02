import { ref } from 'vue'
import type { StoredArmy, StoredFrame } from '../types/storage.types'
import type { UnitCard } from '../types/card.types'
import {
	getAllArmies,
	getCardsByArmy,
	deleteArmy,
	deleteCardsByArmy,
	getAllFrames,
	deleteFrame as deleteFrameFromDb
} from '../services/storage.service'

export function useLibrary() {
	const armies = ref<StoredArmy[]>([])
	const frames = ref<StoredFrame[]>([])
	const loadingLibrary = ref(false)

	async function refreshLibrary() {
		loadingLibrary.value = true
		try {
			const [armyList, frameList] = await Promise.all([getAllArmies(), getAllFrames()])
			armies.value = armyList.sort((a, b) => b.loadedAt - a.loadedAt)
			frames.value = frameList.sort((a, b) => b.createdAt - a.createdAt)
		} finally {
			loadingLibrary.value = false
		}
	}

	async function loadArmyCards(listId: string): Promise<UnitCard[]> {
		const stored = await getCardsByArmy(listId)
		const defaults: Partial<UnitCard> = {
			tier: 'Common',
			frameBase64: null,
			frameId: null,
			translations: {},
			activeLanguage: null,
		}
		return stored.map(({ armyListId: _, savedAt: _s, ...card }) => {
			return { ...defaults, ...card } as UnitCard
		})
	}

	async function removeArmy(listId: string) {
		await Promise.all([deleteArmy(listId), deleteCardsByArmy(listId)])
		armies.value = armies.value.filter(a => a.listId !== listId)
	}

	async function removeFrame(id: number) {
		await deleteFrameFromDb(id)
		frames.value = frames.value.filter(f => f.id !== id)
	}

	return { armies, frames, loadingLibrary, refreshLibrary, loadArmyCards, removeArmy, removeFrame }
}
