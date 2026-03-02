import { ref } from 'vue'
import type { StoredArmy, StoredArmyBook, StoredFrame } from '../types/storage.types'
import type { UnitCard } from '../types/card.types'
import {
	getAllArmies,
	getCardsByArmy,
	deleteArmy,
	deleteCardsByArmy,
	getAllFrames,
	deleteFrame as deleteFrameFromDb,
	getAllArmyBooks,
	deleteArmyBook as deleteArmyBookFromDb
} from '../services/storage.service'
import { fetchArmyBookFromApi } from '../services/opr-api.service'

const armies = ref<StoredArmy[]>([])
const armyBooks = ref<StoredArmyBook[]>([])
const frames = ref<StoredFrame[]>([])
const loadingLibrary = ref(false)

export function useLibrary() {
	async function refreshLibrary() {
		loadingLibrary.value = true
		try {
			const [armyList, bookList, frameList] = await Promise.all([
				getAllArmies(),
				getAllArmyBooks(),
				getAllFrames()
			])
			armies.value = armyList.sort((a, b) => b.loadedAt - a.loadedAt)
			armyBooks.value = bookList.sort((a, b) => b.cachedAt - a.cachedAt)
			frames.value = frameList.sort((a, b) => b.createdAt - a.createdAt)
		} finally {
			loadingLibrary.value = false
		}
	}

	async function refreshArmyBooks() {
		const bookList = await getAllArmyBooks()
		armyBooks.value = bookList.sort((a, b) => b.cachedAt - a.cachedAt)
	}

	async function removeArmyBook(id: string) {
		await deleteArmyBookFromDb(id)
		armyBooks.value = armyBooks.value.filter(b => b.id !== id)
	}

	async function refreshSingleArmyBook(id: string, gameSystem: string) {
		await fetchArmyBookFromApi(id, gameSystem)
		await refreshArmyBooks()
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

	return {
		armies,
		armyBooks,
		frames,
		loadingLibrary,
		refreshLibrary,
		refreshArmyBooks,
		removeArmyBook,
		refreshSingleArmyBook,
		loadArmyCards,
		removeArmy,
		removeFrame
	}
}
