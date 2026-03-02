<script setup lang="ts">
import { computed } from 'vue'
import type { UnitCard } from '../types/card.types'
import UnitListItem from './UnitListItem.vue'

const props = defineProps<{
	cards: UnitCard[]
	armyName: string
	generating: boolean
	reloading: boolean
}>()

const emit = defineEmits<{
	photoUploaded: [cardId: string, base64: string]
	generate: []
	reloadData: []
}>()

const totalPoints = computed(() => props.cards.reduce((sum, c) => sum + c.cost, 0))
</script>

<template>
	<div class="unit-list">
		<div class="list-header">
			<div class="header-left">
				<h3 class="army-title">{{ armyName }}</h3>
				<span class="unit-count">{{ cards.length }} units &middot; {{ totalPoints }}pts</span>
			</div>
			<button
				class="btn-reload"
				:disabled="reloading || generating"
				@click="emit('reloadData')"
			>
				{{ reloading ? 'Reloading...' : 'Reload Data' }}
			</button>
		</div>

		<div class="units">
			<UnitListItem
				v-for="card in cards"
				:key="card.id"
				:card="card"
				@photo-uploaded="(id, b64) => emit('photoUploaded', id, b64)"
			/>
		</div>

		<button
			class="btn-generate"
			:disabled="generating"
			@click="emit('generate')"
		>
			{{ generating ? 'Generating...' : 'Generate Card Art' }}
		</button>
	</div>
</template>

<style scoped>
.unit-list {
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.list-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.header-left {
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.army-title {
	font-size: 18px;
	font-weight: 700;
	margin: 0;
	color: #d4a832;
}

.unit-count {
	font-size: 13px;
	color: #6b7280;
}

.btn-reload {
	padding: 6px 14px;
	border-radius: 6px;
	border: 1px solid #333;
	background: transparent;
	color: #a0a0a8;
	cursor: pointer;
	font-size: 12px;
	font-weight: 600;
}

.btn-reload:hover:not(:disabled) {
	border-color: #d4a832;
	color: #d4a832;
}

.btn-reload:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.units {
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.btn-generate {
	padding: 12px 24px;
	border-radius: 8px;
	border: none;
	background: linear-gradient(135deg, #d4a832, #8b6914);
	color: #fff;
	font-weight: 700;
	font-size: 15px;
	cursor: pointer;
	text-transform: uppercase;
	letter-spacing: 0.5px;
}

.btn-generate:hover:not(:disabled) {
	background: linear-gradient(135deg, #e0b840, #a07a1c);
}

.btn-generate:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}
</style>
