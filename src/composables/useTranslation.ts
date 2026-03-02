import { ref } from 'vue'
import type { UnitCard, CardTranslation } from '../types/card.types'
import { translateCardTexts, classifyGeminiError } from '../services/gemini.service'
import { useGeminiModels } from './useGeminiModels'
import { useApiKey } from './useApiKey'

export function useTranslation() {
	const translating = ref(false)
	const { textModel } = useGeminiModels()
	const { apiError } = useApiKey()

	async function translate(
		cards: UnitCard[],
		apiKey: string,
		targetLanguage: string
	): Promise<Map<string, CardTranslation>> {
		translating.value = true
		try {
			return await translateCardTexts(apiKey, cards, targetLanguage, textModel.value)
		} catch (error) {
			apiError.value = classifyGeminiError(error)
			return new Map()
		} finally {
			translating.value = false
		}
	}

	return { translating, translate }
}
