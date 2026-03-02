import { ref } from 'vue'
import type { UnitCard, CardTranslation } from '../types/card.types'
import { translateCardTexts } from '../services/gemini.service'

export function useTranslation() {
	const translating = ref(false)

	async function translate(
		cards: UnitCard[],
		apiKey: string,
		targetLanguage: string
	): Promise<Map<string, CardTranslation>> {
		translating.value = true
		try {
			return await translateCardTexts(apiKey, cards, targetLanguage)
		} finally {
			translating.value = false
		}
	}

	return { translating, translate }
}
