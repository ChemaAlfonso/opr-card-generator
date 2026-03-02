<script setup lang="ts">
import { ref } from 'vue'
import { EllipsisVertical, Download, RefreshCw, X } from 'lucide-vue-next'
import type { UnitCard } from '../types/card.types'
import { getTierForCost } from '../config/constants'
import { useApiKey } from '../composables/useApiKey'
import { exportCardById } from '../utils/exportCard'
import FlippableCard from './FlippableCard.vue'
import UnitCardBack from './UnitCardBack.vue'

const props = defineProps<{
	card: UnitCard
}>()

const emit = defineEmits<{
	regenerate: [card: UnitCard]
}>()

const { apiKey } = useApiKey()
const menuOpen = ref(false)
const exporting = ref(false)

const tier = getTierForCost(props.card.cost)

function toggleMenu() {
	menuOpen.value = !menuOpen.value
}

function closeMenu() {
	menuOpen.value = false
}

async function onExport() {
	exporting.value = true
	try {
		await exportCardById(props.card.id, props.card.name)
	} finally {
		exporting.value = false
		closeMenu()
	}
}

function onRegenerate() {
	emit('regenerate', props.card)
	closeMenu()
}
</script>

<template>
	<div class="card-wrapper" :data-card-id="card.id">
		<div class="card-toolbar">
			<span class="tier-badge" :style="{ '--tier-color': tier.color }">
				{{ tier.name }}
			</span>
			<div class="menu-anchor">
				<button class="menu-trigger" @click.stop="toggleMenu">
					<EllipsisVertical v-if="!menuOpen" :size="16" />
					<X v-else :size="16" />
				</button>
				<Transition name="menu">
					<div v-if="menuOpen" class="menu-dropdown" @click.stop>
						<button class="menu-item" :disabled="exporting" @click="onExport">
							<Download :size="14" />
							{{ exporting ? 'Exporting...' : 'Export PNG' }}
						</button>
						<button v-if="apiKey" class="menu-item" @click="onRegenerate">
							<RefreshCw :size="14" />
							Regenerate art
						</button>
					</div>
				</Transition>
			</div>
		</div>

		<FlippableCard :card="card" />

		<!-- Hidden back for export capture -->
		<div class="export-back">
			<UnitCardBack :card="card" />
		</div>
	</div>
</template>

<style scoped>
.card-wrapper {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 0;
}

.card-toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	width: var(--card-width);
	padding: 6px 8px;
	box-sizing: border-box;
}

.tier-badge {
	font-size: 11px;
	font-weight: 700;
	text-transform: uppercase;
	letter-spacing: 0.5px;
	color: var(--tier-color);
}

.menu-anchor {
	position: relative;
}

.menu-trigger {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;
	border-radius: 6px;
	border: 1px solid transparent;
	background: none;
	color: #6b7280;
	cursor: pointer;
	transition: color 0.15s, border-color 0.15s;
}

.menu-trigger:hover {
	color: #e4e4e7;
	border-color: #333;
}

.menu-dropdown {
	position: absolute;
	top: 100%;
	right: 0;
	margin-top: 4px;
	min-width: 160px;
	background: #1a1a1e;
	border: 1px solid #2a2a30;
	border-radius: 8px;
	padding: 4px;
	z-index: 20;
	box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.menu-item {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
	padding: 8px 12px;
	border: none;
	border-radius: 6px;
	background: none;
	color: #9ca3af;
	font-size: 13px;
	cursor: pointer;
	transition: background 0.15s, color 0.15s;
	text-align: left;
}

.menu-item:hover:not(:disabled) {
	background: rgba(255, 255, 255, 0.05);
	color: #e4e4e7;
}

.menu-item:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.export-back {
	position: absolute;
	left: -9999px;
	pointer-events: none;
}

.menu-enter-active,
.menu-leave-active {
	transition: opacity 0.15s, transform 0.15s;
}

.menu-enter-from,
.menu-leave-to {
	opacity: 0;
	transform: translateY(-4px);
}
</style>
