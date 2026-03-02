<script setup lang="ts">
import { onMounted } from 'vue'
import { useArmyList } from './composables/useArmyList'
import { useDeckOrchestration } from './composables/useDeckOrchestration'
import { useSidebarState } from './composables/useSidebarState'
import AppSidebar from './components/AppSidebar.vue'
import UnitCardFront from './components/UnitCardFront.vue'
import UnitCardBack from './components/UnitCardBack.vue'

const { cards } = useArmyList()
const { restoreActiveDeck } = useDeckOrchestration()
const { collapsed } = useSidebarState()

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

	<!-- Print layout -->
	<div v-if="cards.length > 0" class="print-cards">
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
		display: grid;
		grid-template-columns: repeat(3, var(--card-width));
		gap: 8px;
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
