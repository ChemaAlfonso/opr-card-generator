<script setup lang="ts">
import { computed } from 'vue'
import type { UnitCard } from '../types/card.types'
import { computeBackLayout } from '../utils/cardBackLayout'
import { GAME_SYSTEMS } from '../config/constants'
import { useCardTheme } from '../composables/useCardTheme'

const props = withDefaults(defineProps<{ card: UnitCard; plain?: boolean }>(), {
	plain: false
})

const { isFantasy, hasFrame: rawHasFrame, tierDef, tierGlow } = useCardTheme(props.card)
const hasFrame = computed(() => props.plain ? false : rawHasFrame)
const systemName = GAME_SYSTEMS[props.card.gameSystem]?.name ?? props.card.gameSystem

const layout = computed(() => computeBackLayout(props.card.rules))

const displayRules = computed(() => {
	const t = props.card.activeLanguage ? props.card.translations[props.card.activeLanguage] : null
	if (!t) return layout.value.rules
	return layout.value.rules.map((r, i) => ({
		label: t.rules[i]?.label ?? r.label,
		description: t.rules[i]?.description ?? r.description
	}))
})
</script>

<template>
	<div
		class="card-back"
		:class="[isFantasy ? 'theme-fantasy' : 'theme-scifi', { 'has-frame': hasFrame, plain }]"
		:style="{ '--tier-color': tierDef.color, '--tier-glow': tierGlow }"
	>
		<!-- Frame background -->
		<img
			v-if="hasFrame"
			:src="card.frameBase64!"
			class="frame-bg"
			alt=""
		/>

		<div class="back-header" :class="{ overlay: hasFrame }">
			<h3 class="back-title">Rules Reference</h3>
		</div>

		<div class="rules-list" :class="{ overlay: hasFrame }" :style="{ fontSize: `${layout.fontSize}px` }">
			<div
				v-for="rule in displayRules"
				:key="rule.label"
				class="rule-entry"
			>
				<span class="rule-name">{{ rule.label }}</span>
				<span class="rule-desc">{{ rule.description }}</span>
			</div>
			<span v-if="layout.overflow > 0" class="overflow-hint">
				+{{ layout.overflow }} more rules
			</span>
		</div>

		<div class="back-footer" :class="{ overlay: hasFrame }">
			<span class="army-name">{{ card.armyName }}</span>
			<span class="game-system">{{ systemName }}</span>
		</div>
	</div>
</template>

<style scoped>
.card-back {
	width: var(--card-width);
	height: var(--card-height);
	border-radius: 12px;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	font-size: 13px;
	line-height: 1.3;
	position: relative;
}

.frame-bg {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	object-fit: cover;
	z-index: 0;
	border-radius: 12px;
}

.has-frame .overlay {
	background: rgba(0, 0, 0, 0.65);
}

.card-back > *:not(.frame-bg) {
	position: relative;
	z-index: 1;
}

.theme-fantasy {
	background: linear-gradient(145deg, #1a1508 0%, #2a1f0e 40%, #1a1508 100%);
	border: 2px solid var(--tier-color, #8b6914);
	box-shadow:
		inset 0 0 20px rgba(139, 105, 20, 0.15),
		0 0 10px var(--tier-glow, rgba(139, 105, 20, 0.5));
}

.theme-scifi {
	background: linear-gradient(145deg, #0a0e14 0%, #141c28 40%, #0a0e14 100%);
	border: 2px solid var(--tier-color, #4a6380);
	box-shadow:
		inset 0 0 20px rgba(74, 99, 128, 0.15),
		0 0 10px var(--tier-glow, rgba(74, 99, 128, 0.5));
}

.has-frame.theme-fantasy,
.has-frame.theme-scifi {
	background: none;
}

.back-header {
	padding: 10px 12px 6px;
	text-align: center;
}

.theme-fantasy .back-header {
	border-bottom: 1px solid rgba(139, 105, 20, 0.3);
}

.theme-scifi .back-header {
	border-bottom: 1px solid rgba(74, 99, 128, 0.3);
}

.back-title {
	font-size: 15px;
	font-weight: 700;
	margin: 0;
	text-transform: uppercase;
	letter-spacing: 1px;
}

.theme-fantasy .back-title { color: #d4a832; }
.theme-scifi .back-title { color: #7eb8da; }

.rules-list {
	flex: 1;
	padding: 8px 12px;
	display: flex;
	flex-direction: column;
	gap: 6px;
	overflow: hidden;
}

.rule-entry {
	display: flex;
	flex-direction: column;
	gap: 1px;
}

.rule-name {
	font-weight: 700;
	font-size: 1.05em;
}

.theme-fantasy .rule-name { color: #c9a13e; }
.theme-scifi .rule-name { color: #8ec4e0; }

.rule-desc {
	font-size: 0.95em;
	color: #a0a0a8;
	line-height: 1.4;
}

.overflow-hint {
	font-size: 0.9em;
	font-style: italic;
	opacity: 0.5;
	text-align: center;
	padding-top: 2px;
}

.back-footer {
	display: flex;
	justify-content: space-between;
	padding: 6px 12px;
	font-size: 11px;
}

.theme-fantasy .back-footer {
	border-top: 1px solid rgba(139, 105, 20, 0.3);
	color: #8b6914;
}

.theme-scifi .back-footer {
	border-top: 1px solid rgba(74, 99, 128, 0.3);
	color: #4a6380;
}

.army-name {
	font-weight: 600;
}

/* Plain mode: white background, black text, ink-saver for printing */
.plain {
	background: #fff !important;
	box-shadow: none !important;
	border-color: #ccc !important;
}

.plain .back-header {
	border-bottom-color: #ccc !important;
}

.plain .back-title,
.plain .rule-name,
.plain .rule-desc,
.plain .back-footer,
.plain .overflow-hint {
	color: #111 !important;
	opacity: 1 !important;
}

.plain .back-footer {
	border-top-color: #ccc !important;
}

@media print {
	.card-back {
		-webkit-print-color-adjust: exact;
		print-color-adjust: exact;
	}
}
</style>
