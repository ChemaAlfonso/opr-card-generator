<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { X } from 'lucide-vue-next'
import { useArmyList } from './composables/useArmyList'
import { useApiKey } from './composables/useApiKey'
import { CARDS_PER_PRINT_PAGE } from './config/constants'
import { useDeckOrchestration } from './composables/useDeckOrchestration'
import { usePrintMode } from './composables/usePrintMode'
import { useSidebarState } from './composables/useSidebarState'
import { useOnboarding } from './composables/useOnboarding'
import AppSidebar from './components/AppSidebar.vue'
import ApiKeyGate from './components/ApiKeyGate.vue'
import OnboardingGuide from './components/OnboardingGuide.vue'
import UnitCardFront from './components/UnitCardFront.vue'
import UnitCardBack from './components/UnitCardBack.vue'

const { apiKey, apiError } = useApiKey()
const { cards } = useArmyList()
const { restoreActiveDeck, showTierBorders } = useDeckOrchestration()
const { plain } = usePrintMode()
const { collapsed } = useSidebarState()
const { showOnboarding, dismissOnboarding } = useOnboarding()
const router = useRouter()

const printPages = computed(() => {
	const pages: (typeof cards.value)[] = []
	for (let i = 0; i < cards.value.length; i += CARDS_PER_PRINT_PAGE) {
		pages.push(cards.value.slice(i, i + CARDS_PER_PRINT_PAGE))
	}
	return pages
})

function dismissError() {
	router.push('/settings')
	apiError.value = ''
}

onMounted(() => {
	restoreActiveDeck()
})
</script>

<template>
	<ApiKeyGate v-if="!apiKey" />

	<template v-else>
		<OnboardingGuide v-if="showOnboarding" @dismiss="dismissOnboarding" />

		<div class="api-error-banner" v-if="apiError" @click="dismissError">
			<span class="api-error-text">{{ apiError }}</span>
			<button class="api-error-close" @click.stop="apiError = ''">
				<X :size="14" />
			</button>
		</div>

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
</template>

<style scoped>
.api-error-banner {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 9000;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 12px;
	padding: 10px 16px;
	background: #7f1d1d;
	color: #fecaca;
	font-size: 13px;
	cursor: pointer;
}

.api-error-banner:hover {
	background: #991b1b;
}

.api-error-text {
	flex: 1;
	text-align: center;
}

.api-error-close {
	background: none;
	border: none;
	color: #fecaca;
	cursor: pointer;
	padding: 4px;
	display: flex;
	align-items: center;
}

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
