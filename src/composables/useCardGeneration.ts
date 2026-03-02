import { ref } from 'vue'
import type { UnitCard } from '../types/card.types'
import type { StoredFrame } from '../types/storage.types'
import { generateUnitIllustration, generateCardFrame, classifyGeminiError } from '../services/gemini.service'
import { useApiKey } from './useApiKey'
import { saveFrame } from '../services/storage.service'
import { TIERS } from '../config/constants'
import { useGeminiModels } from './useGeminiModels'
import { persistCard } from '../utils/persistCard'

const COMBO_DELIMITER = '::'

function getTierHint(tierName: string): string {
	return TIERS.find(t => t.name === tierName)?.visualHint ?? ''
}

function buildComboKey(tier: string, gameSystem: string, environment: string): string {
	return `${tier}${COMBO_DELIMITER}${gameSystem}${COMBO_DELIMITER}${environment}`
}

function getNeededFrameCombos(cards: UnitCard[], environment: string): Set<string> {
	const combos = new Set<string>()
	for (const card of cards.filter(c => !c.frameBase64)) {
		combos.add(buildComboKey(card.tier, card.gameSystem, environment))
	}
	return combos
}

export interface FrameOptions {
	environment: string
	frameHint: string
	existingFrames: StoredFrame[]
	onFramesSaved: () => void
}

const generating = ref(false)
const progress = ref(0)
const totalToGenerate = ref(0)
const currentUnitName = ref('')

export function useCardGeneration() {
	const { imageModel } = useGeminiModels()
	const { apiError } = useApiKey()

	async function generateArt(
		cards: UnitCard[],
		apiKey: string,
		armyListId?: string,
		environmentHint = '',
		frameOptions?: FrameOptions
	) {
		generating.value = true
		progress.value = 0

		try {
			// Pre-resolve frames if frameOptions provided
			const frameMap = new Map<string, StoredFrame>()
			let frameCombosToGenerate = 0

			if (frameOptions) {
				const neededCombos = getNeededFrameCombos(cards, frameOptions.environment)

				// Match existing frames
				for (const combo of neededCombos) {
					const [tier, gameSystem, environment] = combo.split(COMBO_DELIMITER)
					const existing = frameOptions.existingFrames.find(
						f => f.tier === tier && f.gameSystem === gameSystem && f.environment === environment
					)
					if (existing) {
						frameMap.set(combo, existing)
					}
				}

				// Count missing combos for progress
				frameCombosToGenerate = [...neededCombos].filter(c => !frameMap.has(c)).length
			}

			const cardsToIllustrate = cards.filter(c => !c.illustrationUrl).length
			totalToGenerate.value = cardsToIllustrate + frameCombosToGenerate

			let progressStep = 0

			// Generate missing frames
			if (frameOptions && frameCombosToGenerate > 0) {
				const neededCombos = getNeededFrameCombos(cards, frameOptions.environment)

				for (const combo of neededCombos) {
					if (frameMap.has(combo)) continue

					const [tier, gameSystem] = combo.split(COMBO_DELIMITER)
					currentUnitName.value = `Frame: ${tier}`
					progress.value = progressStep

					const firstCardForCombo = cards.find(
						c => c.tier === tier && c.gameSystem === gameSystem && !c.frameBase64
					)

					const base64 = await generateCardFrame(
						apiKey,
						gameSystem!,
						firstCardForCombo?.armyName ?? '',
						tier!,
						imageModel.value,
						frameOptions.frameHint
					)

					if (base64) {
						const frame: StoredFrame = {
							base64,
							gameSystem: gameSystem!,
							tier: tier!,
							environment: frameOptions.environment,
							createdAt: Date.now()
						}
						const id = (await saveFrame(frame)) as number
						frame.id = id
						frameMap.set(combo, frame)
					}

					progressStep++
				}

				frameOptions.onFramesSaved()
			}

			// Generate illustrations + assign frames
			for (const card of cards) {
				if (!card.illustrationUrl) {
					currentUnitName.value = card.name
					progress.value = progressStep

					const weaponNames = card.weapons.map(w => w.name)
					card.illustrationUrl = await generateUnitIllustration(
						apiKey,
						card.name,
						weaponNames,
						card.gameSystem,
						card.userPhotoBase64,
						imageModel.value,
						environmentHint,
						getTierHint(card.tier)
					)

					progressStep++
				}

				// Assign frame if card has none
				if (frameOptions && !card.frameBase64) {
					const comboKey = buildComboKey(card.tier, card.gameSystem, frameOptions.environment)
					const frame = frameMap.get(comboKey)
					if (frame?.id) {
						card.frameBase64 = frame.base64
						card.frameId = frame.id
					}
				}

				if (armyListId) {
					persistCard(card, armyListId).catch(e => {
						console.error('Failed to persist card:', card.name, e)
					})
				}
			}

			progress.value = totalToGenerate.value
			generating.value = false
			currentUnitName.value = ''
		} catch (error) {
			apiError.value = classifyGeminiError(error)
			generating.value = false
			currentUnitName.value = ''
		}
	}

	async function regenerateOne(card: UnitCard, apiKey: string, armyListId?: string, environmentHint = '') {
		currentUnitName.value = card.name
		const weaponNames = card.weapons.map(w => w.name)

		card.illustrationUrl = null
		try {
			const illustration = await generateUnitIllustration(
				apiKey,
				card.name,
				weaponNames,
				card.gameSystem,
				card.userPhotoBase64,
				imageModel.value,
				environmentHint,
				getTierHint(card.tier)
			)

			card.illustrationUrl = illustration
		} catch (error) {
			apiError.value = classifyGeminiError(error)
		}
		currentUnitName.value = ''

		if (armyListId) {
			persistCard(card, armyListId).catch(e => {
				console.error('Failed to persist card:', card.name, e)
			})
		}
	}

	return { generating, progress, totalToGenerate, currentUnitName, generateArt, regenerateOne }
}
