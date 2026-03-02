<script setup lang="ts">
import { onMounted } from 'vue'
import { useArmyList } from './composables/useArmyList'
import { useDeckOrchestration } from './composables/useDeckOrchestration'
import { usePrintMode } from './composables/usePrintMode'
import { useSidebarState } from './composables/useSidebarState'
import AppSidebar from './components/AppSidebar.vue'
import UnitCardFront from './components/UnitCardFront.vue'
import UnitCardBack from './components/UnitCardBack.vue'

import { computed } from 'vue'

const CARDS_PER_PAGE = 8

const { cards } = useArmyList()
const { restoreActiveDeck, showTierBorders } = useDeckOrchestration()
const { plain } = usePrintMode()
const { collapsed } = useSidebarState()

const printPages = computed(() => {
	const pages: (typeof cards.value)[] = []
	for (let i = 0; i < cards.value.length; i += CARDS_PER_PAGE) {
		pages.push(cards.value.slice(i, i + CARDS_PER_PAGE))
	}
	return pages
})

onMounted(() => {
	restoreActiveDeck()
})
</script>

<template>
	<div class="layout no-print" :class="{ 'sidebar-collapsed': collapsed }">
		<AppSidebar />
		<main class="main-content">
			<router-view />
		</main>
	</div>

	<!-- Print layout: front page + back page per sheet for duplex printing -->
	<div v-if="cards.length > 0" class="print-cards">
		<template v-for="(page, pageIdx) in printPages" :key="pageIdx">
			<div class="print-section">
				<div v-for="card in page" :key="`front-${card.id}`" class="print-card-wrapper">
					<UnitCardFront :card="card" :show-tier-borders="showTierBorders" :plain="plain" />
				</div>
			</div>
			<div class="print-section">
				<div v-for="card in page" :key="`back-${card.id}`" class="print-card-wrapper">
					<UnitCardBack :card="card" :plain="plain" />
				</div>
			</div>
		</template>
	</div>
</template>

<style scoped>
.layout {
	min-height: 100vh;
	padding-left: 240px;
	transition: padding-left 0.2s ease;
}

.layout.sidebar-collapsed {
	padding-left: 56px;
}

.main-content {
	max-width: 1280px;
	margin: 0 auto;
	padding: 32px 48px;
	display: flex;
	flex-direction: column;
	gap: 24px;
}

.print-cards {
	display: none;
}

@media print {
	.print-cards {
		display: block;
	}

	.print-section {
		display: grid;
		grid-template-columns: repeat(4, 63mm);
		gap: 4mm;
		break-after: page;
	}

	.print-card-wrapper {
		width: 63mm;
		height: 88mm;
		overflow: hidden;
		break-inside: avoid;
	}

	/* Scale 336×480px card to fit 63×88mm poker size (at 96dpi: 480px = 127mm → 88/127 ≈ 0.693) */
	.print-card-wrapper > :deep(*) {
		transform: scale(0.693);
		transform-origin: top left;
	}
}

@media (max-width: 767px) {
	.layout {
		padding-left: 56px;
	}

	.main-content {
		padding: 24px 16px;
	}
}
</style>
