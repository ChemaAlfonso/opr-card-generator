<script setup lang="ts">
import { computed, ref } from 'vue'
import { Package, Printer } from 'lucide-vue-next'
import type { UnitCard } from '../types/card.types'
import { TRANSLATION_LANGUAGES } from '../config/constants'
import { useApiKey } from '../composables/useApiKey'
import { usePrintMode } from '../composables/usePrintMode'
import { exportAllCardsAsZip } from '../utils/exportCard'
import CardWrapper from './CardWrapper.vue'

const props = defineProps<{
	cards: UnitCard[]
	selectedLanguage: string | null
	translating: boolean
	showTierBorders?: boolean
}>()

const emit = defineEmits<{
	regenerate: [card: UnitCard]
	'change-language': [lang: string | null]
	translate: [lang: string]
	'change-tier-borders': [value: boolean]
}>()

const { apiKey } = useApiKey()
const { printWithBackgrounds, printWithoutBackgrounds } = usePrintMode()
const exporting = ref(false)
const showPrintModal = ref(false)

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

function handlePrint(withBg: boolean) {
	showPrintModal.value = false
	if (withBg) {
		printWithBackgrounds()
	} else {
		printWithoutBackgrounds()
	}
}
</script>

<template>
	<div class="gallery">
		<div class="gallery-toolbar no-print">
			<div class="toolbar-left">
				<label class="field-label">
					<span class="field-label-text">Language</span>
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
				</label>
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
				<label class="toggle">
					<span class="toggle-label-text">Tier borders</span>
					<span class="toggle-switch">
						<span class="toggle-track" :class="{ active: showTierBorders ?? true }">
							<input
								type="checkbox"
								:checked="showTierBorders ?? true"
								@change="emit('change-tier-borders', ($event.target as HTMLInputElement).checked)"
							/>
							<span class="toggle-thumb" />
						</span>
					</span>
				</label>
			</div>
			<div class="toolbar-right">
				<button class="btn-action" :disabled="exporting" @click="handleExport">
					<template v-if="exporting">Generating...</template>
					<template v-else><Package :size="14" /> Export ZIP</template>
				</button>
				<button class="btn-action" @click="showPrintModal = true">
					<Printer :size="14" /> Print Cards
				</button>
			</div>
		</div>

		<!-- Print options modal -->
		<Teleport to="body">
			<div v-if="showPrintModal" class="print-modal-backdrop" @click.self="showPrintModal = false">
				<div class="print-modal">
					<h3 class="print-modal-title">Print Cards</h3>
					<p class="print-modal-desc">Choose how to print your cards</p>
					<div class="print-modal-actions">
						<button class="print-modal-btn primary" @click="handlePrint(true)">
							With backgrounds
						</button>
						<button class="print-modal-btn" @click="handlePrint(false)">
							Without backgrounds
						</button>
					</div>
					<button class="print-modal-cancel" @click="showPrintModal = false">Cancel</button>
				</div>
			</div>
		</Teleport>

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
	align-items: flex-end;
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
	align-items: flex-end;
	gap: 8px;
}

.field-label {
	display: flex;
	flex-direction: column;
	gap: 3px;
}

.field-label-text {
	font-size: 10px;
	color: #6b7280;
	text-transform: uppercase;
	letter-spacing: 0.5px;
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
	align-self: stretch;
	background: #333;
}

.toggle {
	display: flex;
	flex-direction: column;
	gap: 3px;
	cursor: pointer;
	user-select: none;
}

.toggle-label-text {
	font-size: 10px;
	color: #6b7280;
	text-transform: uppercase;
	letter-spacing: 0.5px;
}

.toggle-switch {
	display: flex;
	align-items: center;
	height: 30px;
}

.toggle-track {
	position: relative;
	width: 36px;
	height: 20px;
	border-radius: 10px;
	background: #333;
	transition: background 0.15s ease;
}

.toggle-track.active {
	background: #d4a832;
}

.toggle-track input {
	position: absolute;
	opacity: 0;
	width: 0;
	height: 0;
}

.toggle-thumb {
	position: absolute;
	top: 2px;
	left: 2px;
	width: 16px;
	height: 16px;
	border-radius: 50%;
	background: #fff;
	transition: transform 0.15s ease;
}

.toggle-track.active .toggle-thumb {
	transform: translateX(16px);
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

.print-modal-backdrop {
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.6);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 1000;
}

.print-modal {
	background: #1a1a1e;
	border: 1px solid #333;
	border-radius: 12px;
	padding: 24px;
	min-width: 300px;
	text-align: center;
}

.print-modal-title {
	margin: 0 0 4px;
	font-size: 16px;
	font-weight: 700;
	color: #e4e4e7;
}

.print-modal-desc {
	margin: 0 0 20px;
	font-size: 13px;
	color: #6b7280;
}

.print-modal-actions {
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.print-modal-btn {
	padding: 10px 16px;
	border-radius: 8px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	cursor: pointer;
	font-size: 14px;
	font-weight: 600;
}

.print-modal-btn:hover {
	border-color: #d4a832;
	color: #d4a832;
}

.print-modal-btn.primary {
	background: #d4a832;
	color: #1a1508;
	border-color: #d4a832;
}

.print-modal-btn.primary:hover {
	background: #e0b840;
}

.print-modal-cancel {
	margin-top: 12px;
	padding: 6px 12px;
	border: none;
	background: none;
	color: #6b7280;
	cursor: pointer;
	font-size: 13px;
}

.print-modal-cancel:hover {
	color: #e4e4e7;
}
</style>
