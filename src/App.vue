<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useApiKey } from './composables/useApiKey'
import { useArmyList } from './composables/useArmyList'
import { useCardGeneration } from './composables/useCardGeneration'
import { useLibrary } from './composables/useLibrary'
import { useTranslation } from './composables/useTranslation'
import { persistCard } from './utils/persistCard'
import type { UnitCard } from './types/card.types'

import UnitCardFront from './components/UnitCardFront.vue'
import UnitCardBack from './components/UnitCardBack.vue'
import ApiKeyInput from './components/ApiKeyInput.vue'
import ArmyListInput from './components/ArmyListInput.vue'
import UnitList from './components/UnitList.vue'
import GenerationProgress from './components/GenerationProgress.vue'
import CardGallery from './components/CardGallery.vue'
import ExportControls from './components/ExportControls.vue'
import LibraryPanel from './components/LibraryPanel.vue'
import FrameGallery from './components/FrameGallery.vue'

const { apiKey } = useApiKey()
const { armyList, cards, loading, error, loadArmy, loadFromJson, reloadData } = useArmyList()
const { generating, progress, totalToGenerate, currentUnitName, generateArt, regenerateOne } = useCardGeneration()
const { armies, frames, loadingLibrary, refreshLibrary, loadArmyCards, removeArmy } = useLibrary()
const { translating, translate } = useTranslation()
const selectedLanguage = ref<string | null>(null)

const armyName = computed(() => armyList.value?.name ?? '')
const armyListId = computed(() => armyList.value?.id ?? undefined)
const hasCards = computed(() => cards.value.length > 0)

onMounted(refreshLibrary)

async function loadArmyAndRefresh(urlOrId: string) {
	await loadArmy(urlOrId)
	refreshLibrary()
}

async function loadFromJsonAndRefresh(json: string) {
	await loadFromJson(json)
	refreshLibrary()
}

function handlePhotoUploaded(cardId: string, base64: string) {
	const card = cards.value.find(c => c.id === cardId)
	if (card) card.userPhotoBase64 = base64
}

function handleGenerate() {
	if (!apiKey.value) return
	generateArt(cards.value, apiKey.value, armyListId.value)
}

function handleRegenerate(card: UnitCard) {
	if (!apiKey.value) return
	regenerateOne(card, apiKey.value, armyListId.value)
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
	}
}

async function handleRemoveArmy(listId: string) {
	await removeArmy(listId)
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
</script>

<template>
	<div class="app-container no-print">
		<header class="app-header">
			<h1 class="app-title">OPR Card Generator</h1>
			<p class="app-subtitle">Generate beautiful unit cards from your Army Forge lists</p>
		</header>

		<main class="app-main">
			<!-- Step 1: API Key -->
			<section class="step">
				<ApiKeyInput v-model="apiKey" />
			</section>

			<!-- Library -->
			<section v-if="armies.length > 0 || loadingLibrary" class="step">
				<LibraryPanel
					:armies="armies"
					:loading="loadingLibrary"
					@restore="handleRestoreArmy"
					@remove="handleRemoveArmy"
				/>
			</section>

			<!-- Step 2: Army List Input -->
			<section class="step">
				<ArmyListInput
					@load-url="loadArmyAndRefresh"
					@load-json="loadFromJsonAndRefresh"
				/>
			</section>

			<!-- Loading/Error -->
			<div v-if="loading" class="status-msg">Loading army list...</div>
			<div v-if="error" class="status-msg error">{{ error }}</div>

			<!-- Step 3: Unit List -->
			<section v-if="hasCards" class="step">
				<UnitList
					:cards="cards"
					:army-name="armyName"
					:generating="generating"
					:reloading="loading"
					@photo-uploaded="handlePhotoUploaded"
					@generate="handleGenerate"
					@reload-data="reloadData"
				/>
			</section>

			<!-- Generation Progress -->
			<section v-if="generating" class="step">
				<GenerationProgress
					:current="progress"
					:total="totalToGenerate"
					:unit-name="currentUnitName"
				/>
			</section>

			<!-- Step 4: Card Gallery -->
			<section v-if="hasCards" class="step">
				<CardGallery
					:cards="cards"
					:selected-language="selectedLanguage"
					:translating="translating"
					@regenerate="handleRegenerate"
					@change-language="handleChangeLanguage"
					@translate="handleTranslateCards"
				/>
			</section>

			<!-- Frame Gallery -->
			<section v-if="hasCards && apiKey" class="step">
				<FrameGallery
					:cards="cards"
					:frames="frames"
					@assign-frame="handleAssignFrame"
					@assign-frame-by-tier="handleAssignFrameByTier"
					@refresh-frames="refreshLibrary"
				/>
			</section>

			<!-- Export -->
			<section class="step">
				<ExportControls :has-cards="hasCards" />
			</section>
		</main>
	</div>

	<!-- Print layout -->
	<div v-if="hasCards" class="print-cards">
		<template v-for="card in cards" :key="card.id">
			<div class="print-card-wrapper">
				<UnitCardFront :card="card" />
			</div>
			<div class="print-card-wrapper">
				<UnitCardBack :card="card" />
			</div>
		</template>
	</div>
</template>

<style scoped>
.app-container {
	max-width: 960px;
	margin: 0 auto;
	padding: 32px 24px;
}

.app-header {
	text-align: center;
	margin-bottom: 32px;
}

.app-title {
	font-size: 28px;
	font-weight: 800;
	margin: 0;
	background: linear-gradient(135deg, #d4a832, #8b6914);
	-webkit-background-clip: text;
	-webkit-text-fill-color: transparent;
	background-clip: text;
	text-transform: uppercase;
	letter-spacing: 2px;
}

.app-subtitle {
	font-size: 14px;
	color: #6b7280;
	margin: 6px 0 0;
}

.app-main {
	display: flex;
	flex-direction: column;
	gap: 24px;
}

.step {
	padding: 20px;
	border-radius: 12px;
	background: rgba(26, 26, 30, 0.5);
	border: 1px solid #2a2a30;
}

.status-msg {
	text-align: center;
	padding: 12px;
	font-size: 14px;
	color: #d4a832;
}

.status-msg.error {
	color: #ef4444;
}

.print-cards {
	display: none;
}

@media print {
	.print-cards {
		display: grid;
		grid-template-columns: repeat(3, var(--card-width));
		gap: 8px;
	}
}
</style>
