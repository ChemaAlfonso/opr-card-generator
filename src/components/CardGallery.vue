<script setup lang="ts">
import { computed, ref } from 'vue'
import { Package, Printer } from 'lucide-vue-next'
import type { UnitCard } from '../types/card.types'
import { TRANSLATION_LANGUAGES, ENVIRONMENT_PRESETS } from '../config/constants'
import { useApiKey } from '../composables/useApiKey'
import { exportAllCardsAsZip } from '../utils/exportCard'
import CardWrapper from './CardWrapper.vue'

const props = defineProps<{
	cards: UnitCard[]
	selectedLanguage: string | null
	translating: boolean
	showTierBorders?: boolean
	environment?: string
}>()

const emit = defineEmits<{
	regenerate: [card: UnitCard]
	'change-language': [lang: string | null]
	translate: [lang: string]
	'change-environment': [id: string]
	'change-tier-borders': [value: boolean]
}>()

const { apiKey } = useApiKey()
const exporting = ref(false)

const hasTranslation = computed(() => {
	if (!props.selectedLanguage || props.cards.length === 0) return false
	return !!props.cards[0]?.translations[props.selectedLanguage]
})

async function handleExport() {
	exporting.value = true
	try {
		await exportAllCardsAsZip()
	} finally {
		exporting.value = false
	}
}

function printCards() {
	window.print()
}
</script>

<template>
	<div class="gallery">
		<div class="gallery-toolbar no-print">
			<div class="toolbar-left">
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
					@click="emit('translate', selectedLanguage!)"
				>
					{{ translating ? 'Translating...' : 'Translate' }}
				</button>
				<button
					v-else-if="selectedLanguage && hasTranslation"
					class="btn-retranslate"
					:disabled="translating || !apiKey"
					@click="emit('translate', selectedLanguage!)"
				>
					{{ translating ? 'Translating...' : 'Retranslate' }}
				</button>
				<span class="toolbar-divider" />
				<select
					class="lang-select"
					:value="environment ?? 'auto'"
					@change="emit('change-environment', ($event.target as HTMLSelectElement).value)"
				>
					<option v-for="preset in ENVIRONMENT_PRESETS" :key="preset.id" :value="preset.id">
						{{ preset.label }}
					</option>
				</select>
				<label class="tier-borders-toggle">
					<input
						type="checkbox"
						:checked="showTierBorders ?? true"
						@change="emit('change-tier-borders', ($event.target as HTMLInputElement).checked)"
					/>
					Tier borders
				</label>
			</div>
			<div class="toolbar-right">
				<button class="btn-action" :disabled="exporting" @click="handleExport">
					<template v-if="exporting">Generating...</template>
					<template v-else><Package :size="14" /> Export ZIP</template>
				</button>
				<button class="btn-action" @click="printCards">
					<Printer :size="14" /> Print Cards
				</button>
			</div>
		</div>
		<div class="gallery-grid">
			<CardWrapper
				v-for="card in cards"
				:key="card.id"
				:card="card"
				:show-tier-borders="showTierBorders ?? true"
				@regenerate="emit('regenerate', $event)"
			/>
		</div>
	</div>
</template>

<style scoped>
.gallery {
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.gallery-toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-bottom: 16px;
	position: relative;
}

.gallery-toolbar::after {
	content: '';
	position: absolute;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 1px;
	background: #2a2a30;
}

.toolbar-left,
.toolbar-right {
	display: flex;
	align-items: center;
	gap: 8px;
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

.toolbar-divider {
	width: 1px;
	height: 20px;
	background: #333;
}

.tier-borders-toggle {
	display: flex;
	align-items: center;
	gap: 4px;
	font-size: 13px;
	color: #a0a0a8;
	cursor: pointer;
	user-select: none;
}

.tier-borders-toggle input {
	accent-color: #d4a832;
}

.btn-action {
	padding: 8px 16px;
	border-radius: 8px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	cursor: pointer;
	font-size: 13px;
	font-weight: 600;
	display: inline-flex;
	align-items: center;
	gap: 6px;
}

.btn-action:hover:not(:disabled) {
	border-color: #d4a832;
	color: #d4a832;
}

.btn-action:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.gallery-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 24px;
	justify-content: center;
}
</style>
