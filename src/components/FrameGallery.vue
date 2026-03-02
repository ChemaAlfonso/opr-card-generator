<script setup lang="ts">
import { ref, computed } from 'vue'
import type { UnitCard } from '../types/card.types'
import type { StoredFrame } from '../types/storage.types'
import { TIERS } from '../config/constants'
import { useApiKey } from '../composables/useApiKey'
import { generateCardFrame } from '../services/gemini.service'
import { saveFrame } from '../services/storage.service'

const props = defineProps<{
	cards: UnitCard[]
	frames: StoredFrame[]
}>()

const { apiKey } = useApiKey()

const emit = defineEmits<{
	assignFrame: [cardId: string, frameBase64: string, frameId: number]
	assignFrameByTier: [tier: string, frameBase64: string, frameId: number]
	refreshFrames: []
}>()

const generatingFrame = ref(false)
const selectedTier = ref('Common')
const assigningCardId = ref<string | null>(null)
const assigningTier = ref<string | null>(null)

const tierCounts = computed(() => {
	const counts: Record<string, number> = {}
	for (const card of props.cards) {
		counts[card.tier] = (counts[card.tier] ?? 0) + 1
	}
	return TIERS.filter(t => counts[t.name]).map(t => ({ name: t.name, color: t.color, count: counts[t.name]! }))
})

async function handleGenerateFrame() {
	if (!apiKey.value || !props.cards.length) return
	generatingFrame.value = true

	try {
		const firstCard = props.cards[0]!
		const base64 = await generateCardFrame(
			apiKey.value,
			firstCard.gameSystem,
			firstCard.armyName,
			selectedTier.value
		)

		if (base64) {
			await saveFrame({
				base64,
				gameSystem: firstCard.gameSystem,
				tier: selectedTier.value,
				createdAt: Date.now()
			})
			emit('refreshFrames')
		}
	} finally {
		generatingFrame.value = false
	}
}

function startAssignTier(tier: string) {
	assigningCardId.value = null
	assigningTier.value = assigningTier.value === tier ? null : tier
}

function startAssign(cardId: string) {
	assigningTier.value = null
	assigningCardId.value = assigningCardId.value === cardId ? null : cardId
}

function selectFrame(frame: StoredFrame) {
	if (!frame.id) return
	if (assigningTier.value) {
		emit('assignFrameByTier', assigningTier.value, frame.base64, frame.id)
		assigningTier.value = null
	} else if (assigningCardId.value) {
		emit('assignFrame', assigningCardId.value, frame.base64, frame.id)
		assigningCardId.value = null
	}
}
</script>

<template>
	<div class="frame-gallery">
		<h3 class="section-title">Card Frames</h3>

		<!-- Generate controls -->
		<div class="gen-controls">
			<select v-model="selectedTier" class="tier-select">
				<option v-for="tier in TIERS" :key="tier.name" :value="tier.name">
					{{ tier.name }}
				</option>
			</select>
			<button
				class="btn-gen-frame"
				:disabled="generatingFrame || !apiKey"
				@click="handleGenerateFrame"
			>
				{{ generatingFrame ? 'Generating...' : 'Generate Frame' }}
			</button>
		</div>

		<!-- Assign mode -->
		<div v-if="cards.length" class="assign-section">
			<span class="assign-label">Assign frame to tier:</span>
			<div class="card-chips">
				<button
					v-for="tier in tierCounts"
					:key="tier.name"
					class="card-chip tier-chip"
					:class="{ active: assigningTier === tier.name }"
					:style="{ '--chip-color': tier.color }"
					@click="startAssignTier(tier.name)"
				>
					{{ tier.name }} ({{ tier.count }})
				</button>
			</div>

			<span class="assign-label">Assign frame to card:</span>
			<div class="card-chips">
				<button
					v-for="card in cards"
					:key="card.id"
					class="card-chip"
					:class="{ active: assigningCardId === card.id }"
					@click="startAssign(card.id)"
				>
					{{ card.name }}
				</button>
			</div>
			<p v-if="assigningCardId || assigningTier" class="assign-hint">Click a frame below to assign it</p>
		</div>

		<!-- Frame grid -->
		<div v-if="frames.length" class="frame-grid">
			<div
				v-for="frame in frames"
				:key="frame.id"
				class="frame-thumb"
				:class="{ selectable: !!assigningCardId || !!assigningTier }"
				@click="selectFrame(frame)"
			>
				<img :src="frame.base64" alt="Frame" />
				<span class="frame-label">{{ frame.tier }}</span>
			</div>
		</div>

		<p v-else class="empty-msg">No frames generated yet.</p>
	</div>
</template>

<style scoped>
.frame-gallery {
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.section-title {
	font-size: 15px;
	font-weight: 700;
	margin: 0;
	color: #d4a832;
	text-transform: uppercase;
	letter-spacing: 0.5px;
}

.gen-controls {
	display: flex;
	gap: 8px;
	align-items: center;
}

.tier-select {
	padding: 6px 12px;
	border-radius: 6px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	font-size: 13px;
}

.btn-gen-frame {
	padding: 6px 16px;
	border-radius: 6px;
	border: none;
	background: #d4a832;
	color: #1a1508;
	font-weight: 600;
	cursor: pointer;
	font-size: 13px;
}

.btn-gen-frame:hover:not(:disabled) {
	background: #e0b840;
}

.btn-gen-frame:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.assign-section {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.assign-label {
	font-size: 12px;
	color: #a0a0a8;
}

.card-chips {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
}

.card-chip {
	padding: 4px 10px;
	border-radius: 4px;
	border: 1px solid #333;
	background: transparent;
	color: #a0a0a8;
	cursor: pointer;
	font-size: 11px;
}

.card-chip.active {
	border-color: #d4a832;
	color: #d4a832;
	background: rgba(212, 168, 50, 0.1);
}

.tier-chip {
	border-color: var(--chip-color);
	color: var(--chip-color);
}

.tier-chip.active {
	border-color: var(--chip-color);
	color: var(--chip-color);
	background: color-mix(in srgb, var(--chip-color) 15%, transparent);
}

.assign-hint {
	font-size: 11px;
	color: #d4a832;
	margin: 0;
}

.frame-grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
	gap: 8px;
}

.frame-thumb {
	position: relative;
	border-radius: 6px;
	overflow: hidden;
	aspect-ratio: 2/3;
	border: 2px solid #2a2a30;
}

.frame-thumb.selectable {
	cursor: pointer;
}

.frame-thumb.selectable:hover {
	border-color: #d4a832;
}

.frame-thumb img {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.frame-label {
	position: absolute;
	bottom: 2px;
	left: 2px;
	font-size: 8px;
	padding: 1px 4px;
	border-radius: 2px;
	background: rgba(0, 0, 0, 0.7);
	color: #e4e4e7;
}

.empty-msg {
	font-size: 13px;
	color: #6b7280;
	margin: 0;
}
</style>
