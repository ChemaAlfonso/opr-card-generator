import { ref } from 'vue'
import type { UnitCard } from '../types/card.types'
import { generateUnitIllustration } from '../services/gemini.service'
import { persistCard } from '../utils/persistCard'

export function useCardGeneration() {
	const generating = ref(false)
	const progress = ref(0)
	const totalToGenerate = ref(0)
	const currentUnitName = ref('')

	async function generateArt(cards: UnitCard[], apiKey: string, armyListId?: string) {
		generating.value = true
		progress.value = 0
		totalToGenerate.value = cards.length

		for (const [i, card] of cards.entries()) {
			currentUnitName.value = card.name
			progress.value = i

			if (card.illustrationUrl) continue

			const weaponNames = card.weapons.map(w => w.name)

			const illustration = await generateUnitIllustration(
				apiKey,
				card.name,
				weaponNames,
				card.gameSystem,
				card.userPhotoBase64
			)

			card.illustrationUrl = illustration

			if (armyListId) {
				persistCard(card, armyListId).catch(e => {
					console.error('Failed to persist card:', card.name, e)
				})
			}
		}

		progress.value = cards.length
		generating.value = false
		currentUnitName.value = ''
	}

	async function regenerateOne(card: UnitCard, apiKey: string, armyListId?: string) {
		currentUnitName.value = card.name
		const weaponNames = card.weapons.map(w => w.name)

		card.illustrationUrl = null
		const illustration = await generateUnitIllustration(
			apiKey,
			card.name,
			weaponNames,
			card.gameSystem,
			card.userPhotoBase64
		)

		card.illustrationUrl = illustration
		currentUnitName.value = ''

		if (armyListId) {
			persistCard(card, armyListId).catch(e => {
				console.error('Failed to persist card:', card.name, e)
			})
		}
	}

	return { generating, progress, totalToGenerate, currentUnitName, generateArt, regenerateOne }
}
