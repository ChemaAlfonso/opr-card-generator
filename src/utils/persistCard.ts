import { toRaw } from 'vue'
import type { UnitCard } from '../types/card.types'
import { saveCard } from '../services/storage.service'

export async function persistCard(card: UnitCard, armyListId: string): Promise<void> {
	const raw = JSON.parse(JSON.stringify(toRaw(card)))
	await saveCard({ ...raw, armyListId, savedAt: Date.now() })
}
