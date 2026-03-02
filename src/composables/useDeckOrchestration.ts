import { computed, ref } from 'vue'
import { useApiKey } from './useApiKey'
import { useArmyList } from './useArmyList'
import { useCardGeneration } from './useCardGeneration'
import { useDeckConfig } from './useDeckConfig'
import { useLibrary } from './useLibrary'
import { useTranslation } from './useTranslation'
import { persistCard } from '../utils/persistCard'
import { saveSetting, getSetting, getArmy, saveArmy } from '../services/storage.service'
import type { UnitCard } from '../types/card.types'
import { getEnvironmentPreset } from '../config/constants'

const ACTIVE_DECK_KEY = 'activeDeckId'

const selectedLanguage = ref<string | null>(null)

export function useDeckOrchestration() {
	const { apiKey } = useApiKey()
	const { armyList, cards, loading, error, loadArmy, loadFromJson, reloadData } = useArmyList()
	const { generating, progress, totalToGenerate, currentUnitName, generateArt, regenerateOne } = useCardGeneration()
	const { environment, showTierBorders, loadFromStored, toStorable, setEnvironment, setShowTierBorders, resolveEnvironmentHints } = useDeckConfig()
	const { armies, armyBooks, frames, loadingLibrary, refreshLibrary, loadArmyCards, removeArmy, removeArmyBook, refreshSingleArmyBook } = useLibrary()
	const { translating, translate } = useTranslation()

	const armyName = computed(() => armyList.value?.name ?? '')
	const armyListId = computed(() => armyList.value?.id ?? undefined)
	const hasCards = computed(() => cards.value.length > 0)

	function persistActiveDeck(id: string | null) {
		saveSetting(ACTIVE_DECK_KEY, id)
	}

	async function loadArmyAndRefresh(urlOrId: string) {
		await loadArmy(urlOrId)
		if (armyList.value?.id) persistActiveDeck(armyList.value.id)
		refreshLibrary()
	}

	async function loadFromJsonAndRefresh(json: string) {
		await loadFromJson(json)
		if (armyList.value?.id) persistActiveDeck(armyList.value.id)
		refreshLibrary()
	}

	function handlePhotoUploaded(cardId: string, base64: string) {
		const card = cards.value.find(c => c.id === cardId)
		if (card) card.userPhotoBase64 = base64
	}

	function handleGenerate() {
		if (!apiKey.value) return
		const { illustrationHint, frameHint } = resolveEnvironmentHints()
		generateArt(cards.value, apiKey.value, armyListId.value, illustrationHint, {
			environment: environment.value,
			frameHint,
			existingFrames: frames.value,
			onFramesSaved: () => refreshLibrary()
		})
	}

	function handleRegenerate(card: UnitCard) {
		if (!apiKey.value) return

		// Use the card's frame environment if assigned, otherwise fall back to global
		let envId = environment.value
		if (card.frameId) {
			const frame = frames.value.find(f => f.id === card.frameId)
			if (frame?.environment) envId = frame.environment
		}
		const preset = getEnvironmentPreset(envId)
		regenerateOne(card, apiKey.value, armyListId.value, preset.illustrationHint)
	}

	async function handleRestoreArmy(listId: string) {
		const restoredCards = await loadArmyCards(listId)
		if (restoredCards.length > 0) {
			const first = restoredCards[0]!
			armyList.value = {
				id: listId,
				name: first.armyName,
				gameSystem: first.gameSystem,
				pointsLimit: 0,
				listPoints: restoredCards.reduce((sum, c) => sum + c.cost, 0),
				units: [],
				specialRules: []
			}
			cards.value = restoredCards
			persistActiveDeck(listId)

			const stored = await getArmy(listId)
			loadFromStored(stored?.deckConfig)
		}
	}

	async function persistDeckConfig() {
		if (!armyListId.value) return
		const stored = await getArmy(armyListId.value)
		if (stored) {
			stored.deckConfig = toStorable()
			await saveArmy(stored)
		}
	}

	function handleSetEnvironment(id: string) {
		setEnvironment(id)
		persistDeckConfig()
	}

	function handleSetShowTierBorders(value: boolean) {
		setShowTierBorders(value)
		persistDeckConfig()
	}

	async function handleRemoveArmy(listId: string) {
		if (armyListId.value === listId) persistActiveDeck(null)
		await removeArmy(listId)
	}

	async function restoreActiveDeck() {
		const activeDeckId = await getSetting<string>(ACTIVE_DECK_KEY)
		if (activeDeckId) {
			await handleRestoreArmy(activeDeckId)
		}
		refreshLibrary()
	}

	function handlePersistCard(card: UnitCard) {
		if (!armyListId.value) return
		persistCard(card, armyListId.value)
	}

	function handleAssignFrame(cardId: string, frameBase64: string, frameId: number) {
		const card = cards.value.find(c => c.id === cardId)
		if (card) {
			card.frameBase64 = frameBase64
			card.frameId = frameId
			handlePersistCard(card)
		}
	}

	function handleAssignFrameByTier(tier: string, frameBase64: string, frameId: number) {
		for (const card of cards.value) {
			if (card.tier === tier) {
				card.frameBase64 = frameBase64
				card.frameId = frameId
				handlePersistCard(card)
			}
		}
	}

	function handleChangeLanguage(lang: string | null) {
		selectedLanguage.value = lang
		for (const card of cards.value) {
			card.activeLanguage = lang
			handlePersistCard(card)
		}
	}

	async function handleTranslateCards(lang: string) {
		if (!apiKey.value || !cards.value.length) return
		const result = await translate(cards.value, apiKey.value, lang)
		for (const [cardId, translation] of result) {
			const card = cards.value.find(c => c.id === cardId)
			if (card) {
				card.translations[translation.language] = translation
				card.activeLanguage = translation.language
				handlePersistCard(card)
			}
		}
	}

	return {
		apiKey,
		armyList,
		cards,
		loading,
		error,
		generating,
		progress,
		totalToGenerate,
		currentUnitName,
		armies,
		armyBooks,
		frames,
		loadingLibrary,
		translating,
		selectedLanguage,
		armyName,
		armyListId,
		hasCards,
		environment,
		showTierBorders,
		resolveEnvironmentHints,
		refreshLibrary,
		reloadData,
		loadArmyAndRefresh,
		loadFromJsonAndRefresh,
		handlePhotoUploaded,
		handleGenerate,
		handleRegenerate,
		handleRestoreArmy,
		handleRemoveArmy,
		restoreActiveDeck,
		handlePersistCard,
		handleAssignFrame,
		handleAssignFrameByTier,
		handleChangeLanguage,
		handleTranslateCards,
		handleSetEnvironment,
		handleSetShowTierBorders,
		removeArmyBook,
		refreshSingleArmyBook
	}
}
