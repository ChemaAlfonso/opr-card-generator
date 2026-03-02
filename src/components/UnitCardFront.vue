<script setup lang="ts">
import { computed } from 'vue'
import { Loader2, Swords } from 'lucide-vue-next'
import type { UnitCard } from '../types/card.types'
import { useCardTheme } from '../composables/useCardTheme'
import { useCardGeneration } from '../composables/useCardGeneration'

const props = withDefaults(defineProps<{ card: UnitCard; showTierBorders?: boolean; plain?: boolean }>(), {
	showTierBorders: true,
	plain: false
})

const { isFantasy, hasFrame: rawHasFrame, tierDef, tierGlow } = useCardTheme(props.card)
const hasFrame = computed(() => props.plain ? false : rawHasFrame)
const { currentUnitName } = useCardGeneration()

const isGenerating = computed(() => !props.card.illustrationUrl && currentUnitName.value === props.card.name)

const toughValue = computed(() => {
	const rule = props.card.rules.find(r => /^Tough\(\d+\)$/i.test(r.label))
	return rule ? rule.label.match(/\d+/)?.[0] ?? null : null
})

const activeTranslation = computed(() => {
	return props.card.activeLanguage ? props.card.translations[props.card.activeLanguage] : null
})

const displayName = computed(() => {
	return activeTranslation.value?.name ?? props.card.name
})

const displayWeapons = computed(() => {
	const t = activeTranslation.value
	if (!t) return props.card.weapons
	return props.card.weapons.map((w, i) => ({
		...w,
		name: t.weapons[i]?.name ?? w.name,
		specialRules: t.weapons[i]?.specialRules ?? w.specialRules
	}))
})

const displayEquipment = computed(() => {
	const t = activeTranslation.value
	if (!t) return props.card.equipment
	return props.card.equipment.map((e, i) => ({
		...e,
		name: t.equipment[i]?.name ?? e.name,
		grants: t.equipment[i]?.grants ?? e.grants
	}))
})

const displayRules = computed(() => {
	const t = activeTranslation.value
	if (!t) return props.card.rules
	return props.card.rules.map((r, i) => ({
		label: t.rules[i]?.label ?? r.label,
		description: t.rules[i]?.description ?? r.description
	}))
})
</script>

<template>
	<div
		class="card-front"
		:class="[isFantasy ? 'theme-fantasy' : 'theme-scifi', { 'has-frame': hasFrame, 'no-tier-border': !showTierBorders, plain }]"
		:style="{ '--tier-color': tierDef.color, '--tier-glow': tierGlow }"
	>
		<!-- Frame background -->
		<img
			v-if="hasFrame"
			:src="card.frameBase64!"
			class="frame-bg"
			alt=""
		/>

		<!-- Header -->
		<div class="card-header" :class="{ overlay: hasFrame }">
			<h2 class="card-name">{{ displayName }}</h2>
			<span class="card-cost">{{ card.cost }}pts</span>
		</div>

		<!-- Stats row -->
		<div class="stats-row" :class="{ overlay: hasFrame }">
			<span class="stat-badge">Quality {{ card.quality }}+</span>
			<span class="stat-badge">Defense {{ card.defense }}+</span>
			<span v-if="toughValue" class="stat-badge">Tough {{ toughValue }}</span>
			<span v-if="card.size > 1" class="stat-badge">x{{ card.size }}</span>
		</div>

		<!-- Illustration area -->
		<div class="art-box">
			<img
				v-if="card.illustrationUrl"
				:src="card.illustrationUrl"
				:alt="card.name"
				class="art-image"
			/>
			<div v-else-if="isGenerating" class="art-generating">
				<Loader2 :size="28" class="spinner" />
				<span class="generating-text">Generating...</span>
			</div>
			<div v-else class="art-placeholder">
				<Swords :size="28" class="placeholder-icon" />
				<span class="placeholder-text">{{ card.name }}</span>
			</div>
		</div>

		<!-- Weapons table -->
		<div class="weapons-section" :class="{ overlay: hasFrame }">
			<table class="weapons-table">
				<thead>
					<tr>
						<th class="text-left">Weapon</th>
						<th>RNG</th>
						<th>ATK</th>
						<th class="text-left">Special</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="weapon in displayWeapons" :key="weapon.name">
						<td class="text-left">{{ weapon.name }}</td>
						<td>{{ weapon.range }}</td>
						<td>{{ weapon.attacks }}</td>
						<td class="text-left">{{ weapon.specialRules }}</td>
					</tr>
				</tbody>
			</table>
		</div>

		<!-- Equipment -->
		<div v-if="displayEquipment.length" class="equipment-section" :class="{ overlay: hasFrame }">
			<span v-for="eq in displayEquipment" :key="eq.name" class="equipment-tag">
				{{ eq.name }} ({{ eq.grants }})
			</span>
		</div>

		<!-- Rules summary -->
		<div v-if="displayRules.length" class="rules-summary" :class="{ overlay: hasFrame }">
			<span class="rules-label">Rules:</span>
			{{ displayRules.map(r => r.label).join(', ') }}
		</div>
	</div>
</template>

<style scoped>
.card-front {
	width: var(--card-width);
	height: var(--card-height);
	border-radius: 12px;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	position: relative;
	font-size: 13px;
	line-height: 1.3;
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

.has-frame::after {
	content: '';
	position: absolute;
	inset: 0;
	background: rgba(0, 0, 0, 0.45);
	border-radius: 12px;
	z-index: 0;
	pointer-events: none;
}

.has-frame .overlay {
	background: rgba(0, 0, 0, 0.35);
}

.card-front > *:not(.frame-bg) {
	position: relative;
	z-index: 1;
}

/* Fantasy theme */
.theme-fantasy {
	background: linear-gradient(145deg, #1a1508 0%, #2a1f0e 40%, #1a1508 100%);
	border: 2px solid var(--tier-color, #8b6914);
	box-shadow:
		inset 0 0 20px rgba(139, 105, 20, 0.15),
		0 0 10px var(--tier-glow, rgba(139, 105, 20, 0.5));
}

/* Sci-fi theme */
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

.no-tier-border.theme-fantasy {
	border-color: #3a3020;
	box-shadow: none;
}

.no-tier-border.theme-scifi {
	border-color: #1c2a38;
	box-shadow: none;
}

.card-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 8px 12px 4px;
}

.theme-fantasy .card-header {
	background: linear-gradient(180deg, rgba(139, 105, 20, 0.3) 0%, transparent 100%);
	border-bottom: 1px solid rgba(139, 105, 20, 0.3);
}

.theme-scifi .card-header {
	background: linear-gradient(180deg, rgba(74, 99, 128, 0.3) 0%, transparent 100%);
	border-bottom: 1px solid rgba(74, 99, 128, 0.3);
}

.card-name {
	font-size: 15px;
	font-weight: 700;
	margin: 0;
	letter-spacing: 0.5px;
	text-transform: uppercase;
}

.theme-fantasy .card-name { color: #d4a832; }
.theme-scifi .card-name { color: #7eb8da; }

.card-cost {
	font-size: 13px;
	font-weight: 600;
	padding: 2px 6px;
	border-radius: 4px;
	white-space: nowrap;
}

.theme-fantasy .card-cost {
	background: rgba(139, 105, 20, 0.3);
	color: #d4a832;
}

.theme-scifi .card-cost {
	background: rgba(74, 99, 128, 0.3);
	color: #7eb8da;
}

.stats-row {
	display: flex;
	gap: 6px;
	padding: 4px 12px;
}

.stat-badge {
	font-size: 12px;
	font-weight: 700;
	padding: 2px 8px;
	border-radius: 4px;
}

.theme-fantasy .stat-badge {
	background: rgba(139, 105, 20, 0.2);
	color: #c9a13e;
	border: 1px solid rgba(139, 105, 20, 0.3);
}

.theme-scifi .stat-badge {
	background: rgba(74, 99, 128, 0.2);
	color: #8ec4e0;
	border: 1px solid rgba(74, 99, 128, 0.3);
}

.art-box {
	margin: 4px 10px;
	flex: 1;
	min-height: 120px;
	max-height: 160px;
	border-radius: 6px;
	overflow: hidden;
	display: flex;
	align-items: center;
	justify-content: center;
}

.theme-fantasy .art-box {
	border: 1px solid rgba(139, 105, 20, 0.3);
	background: rgba(139, 105, 20, 0.05);
}

.theme-scifi .art-box {
	border: 1px solid rgba(74, 99, 128, 0.3);
	background: rgba(74, 99, 128, 0.05);
}

.art-image {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.art-generating {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 6px;
	opacity: 0.6;
}

.spinner {
	animation: spin 1s linear infinite;
}

.generating-text {
	font-size: 11px;
	text-transform: uppercase;
	letter-spacing: 1px;
	color: #d4a832;
}

@keyframes spin {
	from { transform: rotate(0deg); }
	to { transform: rotate(360deg); }
}

.art-placeholder {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;
	opacity: 0.4;
}

.placeholder-icon {
	font-size: 32px;
}

.placeholder-text {
	font-size: 12px;
	text-transform: uppercase;
	letter-spacing: 1px;
}

.weapons-section {
	padding: 4px 10px;
}

.weapons-table {
	width: 100%;
	border-collapse: collapse;
	font-size: 12px;
}

.weapons-table th {
	font-weight: 600;
	text-transform: uppercase;
	font-size: 10px;
	letter-spacing: 0.5px;
	padding: 2px 4px;
	text-align: center;
}

.theme-fantasy .weapons-table th {
	color: #8b6914;
	border-bottom: 1px solid rgba(139, 105, 20, 0.3);
}

.theme-scifi .weapons-table th {
	color: #4a6380;
	border-bottom: 1px solid rgba(74, 99, 128, 0.3);
}

.weapons-table td {
	padding: 2px 4px;
	text-align: center;
	color: #c8c8cc;
}

.weapons-table .text-left {
	text-align: left;
}

.equipment-section {
	padding: 2px 10px;
	display: flex;
	flex-wrap: wrap;
	gap: 4px;
}

.equipment-tag {
	font-size: 11px;
	padding: 1px 6px;
	border-radius: 3px;
}

.theme-fantasy .equipment-tag {
	background: rgba(139, 105, 20, 0.15);
	color: #c9a13e;
}

.theme-scifi .equipment-tag {
	background: rgba(74, 99, 128, 0.15);
	color: #8ec4e0;
}

.rules-summary {
	padding: 4px 10px 8px;
	font-size: 12px;
	color: #a0a0a8;
}

.rules-label {
	font-weight: 600;
}

.theme-fantasy .rules-label { color: #8b6914; }
.theme-scifi .rules-label { color: #4a6380; }

/* Plain mode: white background, black text, ink-saver for printing */
.plain {
	background: #fff !important;
	box-shadow: none !important;
	border-color: #ccc !important;
}

.plain .card-header {
	background: none !important;
	border-bottom-color: #ccc !important;
}

.plain .card-name,
.plain .card-cost,
.plain .stat-badge,
.plain .weapons-table th,
.plain .weapons-table td,
.plain .equipment-tag,
.plain .rules-summary,
.plain .rules-label {
	color: #111 !important;
}

.plain .card-cost,
.plain .stat-badge,
.plain .equipment-tag {
	background: none !important;
	border-color: #ccc !important;
}

.plain .art-box {
	border-color: #ccc !important;
	background: #f5f5f5 !important;
}

@media print {
	.card-front {
		-webkit-print-color-adjust: exact;
		print-color-adjust: exact;
	}
}
</style>
