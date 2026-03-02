<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { UnitCard } from '../types/card.types'
import type { StoredFrame } from '../types/storage.types'
import { TIERS, ENVIRONMENT_PRESETS } from '../config/constants'
import { useApiKey } from '../composables/useApiKey'
import { useGeminiModels } from '../composables/useGeminiModels'
import { useFloatingPosition } from '../composables/useFloatingPosition'
import { generateCardFrame } from '../services/gemini.service'
import { saveFrame } from '../services/storage.service'

const props = defineProps<{
	cards: UnitCard[]
	frames: StoredFrame[]
	environment?: string
	environmentHint?: string
}>()

const { apiKey } = useApiKey()
const { imageModel } = useGeminiModels()

const emit = defineEmits<{
	assignFrame: [cardId: string, frameBase64: string, frameId: number]
	assignFrameByTier: [tier: string, frameBase64: string, frameId: number]
	refreshFrames: []
	'change-environment': [id: string]
}>()

const generatingFrame = ref(false)
const selectedTier = ref('Common')
const activeFrameId = ref<number | null>(null)
const { placement } = useFloatingPosition(activeFrameId)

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
			selectedTier.value,
			imageModel.value,
			props.environmentHint ?? ''
		)

		if (base64) {
			await saveFrame({
				base64,
				gameSystem: firstCard.gameSystem,
				tier: selectedTier.value,
				environment: props.environment,
				createdAt: Date.now()
			})
			emit('refreshFrames')
		}
	} finally {
		generatingFrame.value = false
	}
}

function toggleFrame(frameId: number | undefined) {
	if (!frameId) return
	activeFrameId.value = activeFrameId.value === frameId ? null : frameId
}

function assignToTier(frame: StoredFrame, tier: string) {
	if (!frame.id) return
	emit('assignFrameByTier', tier, frame.base64, frame.id)
	activeFrameId.value = null
}

function assignToCard(frame: StoredFrame, cardId: string) {
	if (!frame.id) return
	emit('assignFrame', cardId, frame.base64, frame.id)
	activeFrameId.value = null
}

function handleClickOutside(e: MouseEvent) {
	if (!activeFrameId.value) return
	const target = e.target as HTMLElement
	if (!target.closest('.frame-thumb')) {
		activeFrameId.value = null
	}
}

async function updateFrameEnvironment(frame: StoredFrame, env: string) {
	await saveFrame({ ...frame, environment: env || undefined })
	emit('refreshFrames')
}

function resolveEnvironmentLabel(env?: string): string | null {
	if (!env) return null
	return ENVIRONMENT_PRESETS.find(p => p.id === env)?.label ?? env
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<template>
	<div class="frame-gallery">
		<h3 class="section-title">Card Frames</h3>

		<!-- Generate controls -->
		<div class="gen-controls">
			<label class="field-label">
				<span class="field-label-text">Environment</span>
				<select
					class="tier-select"
					:value="environment ?? 'auto'"
					@change="emit('change-environment', ($event.target as HTMLSelectElement).value)"
				>
					<option v-for="preset in ENVIRONMENT_PRESETS" :key="preset.id" :value="preset.id">
						{{ preset.label }}
					</option>
				</select>
			</label>
			<label class="field-label">
				<span class="field-label-text">Tier</span>
				<select v-model="selectedTier" class="tier-select">
					<option v-for="tier in TIERS" :key="tier.name" :value="tier.name">
						{{ tier.name }}
					</option>
				</select>
			</label>
			<button
				class="btn-gen-frame"
				:disabled="generatingFrame || !apiKey"
				@click="handleGenerateFrame"
			>
				{{ generatingFrame ? 'Generating...' : 'Generate Frame' }}
			</button>
		</div>

		<!-- Frame grid -->
		<div v-if="frames.length" class="frame-grid">
			<div
				v-for="frame in frames"
				:key="frame.id"
				class="frame-thumb"
				:class="{ active: activeFrameId === frame.id }"
				@click.stop="toggleFrame(frame.id)"
			>
				<img :src="frame.base64" alt="Frame" />
				<span class="frame-label">{{ frame.tier }}</span>
				<span v-if="resolveEnvironmentLabel(frame.environment)" class="frame-env-label">
					{{ resolveEnvironmentLabel(frame.environment) }}
				</span>

				<!-- Inline assignment panel -->
				<div
					v-if="activeFrameId === frame.id && cards.length"
					class="assign-panel"
					:class="placement"
					@click.stop
				>
					<div class="assign-group">
						<span class="assign-group-label">Environment</span>
						<select
							class="frame-env-select"
							:value="frame.environment ?? 'auto'"
							@change="updateFrameEnvironment(frame, ($event.target as HTMLSelectElement).value)"
						>
							<option v-for="preset in ENVIRONMENT_PRESETS" :key="preset.id" :value="preset.id">
								{{ preset.label }}
							</option>
						</select>
					</div>
					<div v-if="tierCounts.length" class="assign-group">
						<span class="assign-group-label">Assign to tier</span>
						<div class="assign-chips">
							<button
								v-for="tier in tierCounts"
								:key="tier.name"
								class="assign-chip tier-chip"
								:style="{ '--chip-color': tier.color }"
								@click="assignToTier(frame, tier.name)"
							>
								{{ tier.name }} ({{ tier.count }})
							</button>
						</div>
					</div>
					<div class="assign-group">
						<span class="assign-group-label">Assign to card</span>
						<div class="assign-chips">
							<button
								v-for="card in cards"
								:key="card.id"
								class="assign-chip"
								@click="assignToCard(frame, card.id)"
							>
								{{ card.name }}
							</button>
						</div>
					</div>
				</div>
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
	align-items: flex-end;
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

.frame-grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
	gap: 8px;
}

.frame-thumb {
	position: relative;
	border-radius: 6px;
	overflow: visible;
	aspect-ratio: 2/3;
	border: 2px solid #2a2a30;
	cursor: pointer;
}

.frame-thumb:hover {
	border-color: #555;
}

.frame-thumb.active {
	border-color: #d4a832;
}

.frame-thumb img {
	width: 100%;
	height: 100%;
	object-fit: cover;
	border-radius: 4px;
}

.frame-label {
	position: absolute;
	bottom: 2px;
	left: 2px;
	font-size: 9px;
	padding: 1px 5px;
	border-radius: 2px;
	background: rgba(0, 0, 0, 0.7);
	color: #e4e4e7;
}

.frame-env-label {
	position: absolute;
	bottom: 2px;
	right: 2px;
	font-size: 9px;
	padding: 1px 5px;
	border-radius: 2px;
	background: rgba(0, 0, 0, 0.7);
	color: #9ca3af;
}

.frame-env-select {
	width: 100%;
	padding: 4px 8px;
	border-radius: 4px;
	border: 1px solid #333;
	background: #2a2a30;
	color: #e4e4e7;
	font-size: 11px;
}

.assign-panel {
	position: absolute;
	left: 0;
	right: 0;
	z-index: 10;
	padding: 8px;
	background: #1a1a1e;
	border: 1px solid #333;
	border-radius: 6px;
	display: flex;
	flex-direction: column;
	gap: 8px;
	min-width: 160px;
}

.assign-panel.below {
	top: 100%;
	margin-top: 4px;
}

.assign-panel.above {
	bottom: 100%;
	margin-bottom: 4px;
}

.assign-group {
	display: flex;
	flex-direction: column;
	gap: 4px;
}

.assign-group-label {
	font-size: 10px;
	color: #6b7280;
	text-transform: uppercase;
	letter-spacing: 0.5px;
}

.assign-chips {
	display: flex;
	flex-wrap: wrap;
	gap: 4px;
}

.assign-chip {
	padding: 3px 8px;
	border-radius: 4px;
	border: 1px solid #333;
	background: transparent;
	color: #a0a0a8;
	cursor: pointer;
	font-size: 11px;
	white-space: nowrap;
}

.assign-chip:hover {
	border-color: #d4a832;
	color: #d4a832;
}

.tier-chip {
	border-color: var(--chip-color);
	color: var(--chip-color);
}

.tier-chip:hover {
	background: color-mix(in srgb, var(--chip-color) 15%, transparent);
}

.empty-msg {
	font-size: 13px;
	color: #6b7280;
	margin: 0;
}
</style>
