<script setup lang="ts">
import { ref, computed } from 'vue'
import { Download, RefreshCw } from 'lucide-vue-next'
import type { UnitCard } from '../types/card.types'
import { getTierForCost, TRANSLATION_LANGUAGES } from '../config/constants'
import { useApiKey } from '../composables/useApiKey'
import { exportCardById } from '../utils/exportCard'
import FlippableCard from './FlippableCard.vue'
import UnitCardBack from './UnitCardBack.vue'

const props = defineProps<{
	cards: UnitCard[]
	selectedLanguage: string | null
	translating: boolean
}>()

const emit = defineEmits<{
	regenerate: [card: UnitCard]
	'change-language': [lang: string | null]
	translate: [lang: string]
}>()

const { apiKey } = useApiKey()

const hasTranslation = computed(() => {
	if (!props.selectedLanguage || props.cards.length === 0) return false
	return !!props.cards[0]?.translations[props.selectedLanguage]
})

const exportingId = ref<string | null>(null)

function tierColor(cost: number): string {
	return getTierForCost(cost).color
}

function tierName(cost: number): string {
	return getTierForCost(cost).name
}

async function exportCard(card: UnitCard) {
	exportingId.value = card.id
	try {
		await exportCardById(card.id, card.name)
	} finally {
		exportingId.value = null
	}
}
</script>

<template>
	<div class="gallery">
		<div class="language-bar">
			<select
				class="lang-select"
				:value="selectedLanguage ?? ''"
				@change="emit('change-language', ($event.target as HTMLSelectElement).value || null)"
			>
				<option value="">English</option>
				<option v-for="lang in TRANSLATION_LANGUAGES" :key="lang.code" :value="lang.code">
					{{ lang.name }}
				</option>
			</select>
			<button
				v-if="selectedLanguage && !hasTranslation"
				class="btn-translate"
				:disabled="translating || !apiKey"
				@click="emit('translate', selectedLanguage)"
			>
				{{ translating ? 'Translating...' : 'Translate' }}
			</button>
			<button
				v-else-if="selectedLanguage && hasTranslation"
				class="btn-retranslate"
				:disabled="translating || !apiKey"
				@click="emit('translate', selectedLanguage)"
			>
				{{ translating ? 'Translating...' : 'Retranslate' }}
			</button>
		</div>
		<div class="gallery-grid">
			<div v-for="card in cards" :key="card.id" class="gallery-item" :data-card-id="card.id">
				<FlippableCard :card="card" />
				<!-- Hidden back for export capture -->
				<div class="export-back">
					<UnitCardBack :card="card" />
				</div>
				<div class="card-actions">
					<span class="tier-label" :style="{ color: tierColor(card.cost) }">
						{{ tierName(card.cost) }}
					</span>
					<button
						class="btn-action"
						:disabled="exportingId === card.id"
						@click.stop="exportCard(card)"
					>
						<template v-if="exportingId === card.id">...</template>
						<template v-else><Download :size="14" /></template>
						Export
					</button>
					<button
						v-if="apiKey"
						class="btn-action"
						@click.stop="emit('regenerate', card)"
					>
						<RefreshCw :size="14" /> Regenerate
					</button>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.gallery {
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.language-bar {
	display: flex;
	gap: 8px;
	align-items: center;
}

.lang-select {
	padding: 6px 12px;
	border-radius: 6px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	font-size: 13px;
}

.btn-translate {
	padding: 6px 16px;
	border-radius: 6px;
	border: none;
	background: #d4a832;
	color: #1a1508;
	font-weight: 600;
	cursor: pointer;
	font-size: 13px;
}

.btn-translate:hover:not(:disabled) {
	background: #e0b840;
}

.btn-translate:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.btn-retranslate {
	padding: 6px 12px;
	border-radius: 6px;
	border: 1px solid #333;
	background: transparent;
	color: #6b7280;
	cursor: pointer;
	font-size: 13px;
}

.btn-retranslate:hover:not(:disabled) {
	border-color: #d4a832;
	color: #d4a832;
}

.btn-retranslate:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.gallery-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 24px;
	justify-content: center;
}

.gallery-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
}

.card-actions {
	display: flex;
	align-items: center;
	gap: 10px;
}

.tier-label {
	font-size: 11px;
	font-weight: 700;
	text-transform: uppercase;
	letter-spacing: 0.5px;
}

.btn-action {
	padding: 4px 12px;
	border-radius: 6px;
	border: 1px solid #333;
	background: transparent;
	color: #6b7280;
	cursor: pointer;
	font-size: 11px;
	display: inline-flex;
	align-items: center;
	gap: 4px;
}

.btn-action:hover:not(:disabled) {
	border-color: #d4a832;
	color: #d4a832;
}

.btn-action:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.export-back {
	position: absolute;
	left: -9999px;
	pointer-events: none;
}
</style>
