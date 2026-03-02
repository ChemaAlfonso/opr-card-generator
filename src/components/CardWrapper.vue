<script setup lang="ts">
import { computed, ref } from 'vue'
import { Download, RefreshCw } from 'lucide-vue-next'
import type { UnitCard } from '../types/card.types'
import { getTierForCost } from '../config/constants'
import { useApiKey } from '../composables/useApiKey'
import { exportCardById } from '../utils/exportCard'
import FlippableCard from './FlippableCard.vue'
import UnitCardBack from './UnitCardBack.vue'
import KebabMenu from './KebabMenu.vue'
import type { MenuItem } from './KebabMenu.vue'

const props = defineProps<{
	card: UnitCard
	showTierBorders?: boolean
}>()

const emit = defineEmits<{
	regenerate: [card: UnitCard]
}>()

const { apiKey } = useApiKey()
const exporting = ref(false)

const tier = getTierForCost(props.card.cost)

const menuItems = computed<MenuItem[]>(() => {
	const items: MenuItem[] = [
		{ key: 'export', label: exporting.value ? 'Exporting...' : 'Export PNG', icon: Download, disabled: exporting.value }
	]
	if (apiKey.value) {
		items.push({ key: 'regenerate', label: 'Regenerate art', icon: RefreshCw })
	}
	return items
})

async function onMenuSelect(key: string) {
	if (key === 'export') {
		exporting.value = true
		try {
			await exportCardById(props.card.id, props.card.name)
		} finally {
			exporting.value = false
		}
	}
	if (key === 'regenerate') {
		emit('regenerate', props.card)
	}
}
</script>

<template>
	<div class="card-wrapper" :data-card-id="card.id">
		<div class="card-toolbar">
			<span class="tier-badge" :style="{ '--tier-color': tier.color }">
				{{ tier.name }}
			</span>
			<KebabMenu :items="menuItems" @select="onMenuSelect" />
		</div>

		<FlippableCard :card="card" :show-tier-borders="showTierBorders ?? true" />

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

.export-back {
	position: absolute;
	left: -9999px;
	pointer-events: none;
}
</style>
