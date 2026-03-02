<script setup lang="ts">
import { computed } from 'vue'
import type { UnitCard } from '../types/card.types'
import { TRANSLATION_LANGUAGES } from '../config/constants'
import { useApiKey } from '../composables/useApiKey'
import CardWrapper from './CardWrapper.vue'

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
			<CardWrapper
				v-for="card in cards"
				:key="card.id"
				:card="card"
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
</style>
