<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted, type ComponentPublicInstance } from 'vue'
import type { UnitCard } from '../types/card.types'
import type { StoredFrame } from '../types/storage.types'
import { TIERS, ENVIRONMENT_PRESETS, ENVIRONMENT_CATEGORIES } from '../config/constants'
import { useApiKey } from '../composables/useApiKey'
import { useGeminiModels } from '../composables/useGeminiModels'
import { useFloatingPosition } from '../composables/useFloatingPosition'
import { generateCardFrame, classifyGeminiError } from '../services/gemini.service'
import { saveFrame } from '../services/storage.service'

const props = defineProps<{
	cards: UnitCard[]
	frames: StoredFrame[]
	environment?: string
	environmentHint?: string
}>()

const { apiKey, apiError } = useApiKey()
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
const openSubmenu = ref<'tier' | 'card' | 'env' | null>(null)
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
	} catch (error) {
		apiError.value = classifyGeminiError(error)
	} finally {
		generatingFrame.value = false
	}
}

function toggleFrame(frameId: number | undefined) {
	if (!frameId) return
	if (activeFrameId.value === frameId) {
		activeFrameId.value = null
	} else {
		openSubmenu.value = null
		activeFrameId.value = frameId
	}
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

function positionSubmenu(el: Element | ComponentPublicInstance | null) {
	if (!(el instanceof HTMLElement)) return
	el.style.top = '0'
	el.style.bottom = 'auto'
	nextTick(() => {
		const rect = el.getBoundingClientRect()
		if (rect.bottom > window.innerHeight - 8) {
			el.style.top = 'auto'
			el.style.bottom = '0'
		}
	})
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
					<option value="auto">Auto</option>
					<optgroup v-for="cat in ENVIRONMENT_CATEGORIES" :key="cat.label" :label="cat.label">
						<option v-for="preset in cat.presets" :key="preset.id" :value="preset.id">
							{{ preset.label }}
						</option>
					</optgroup>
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

				<!-- Context menu -->
				<div
					v-if="activeFrameId === frame.id && cards.length"
					class="assign-panel"
					:class="placement"
					@click.stop
				>
					<div
						v-if="tierCounts.length"
						class="menu-item-wrap"
						@mouseenter="openSubmenu = 'tier'"
						@mouseleave="openSubmenu = null"
					>
						<button class="menu-item" @click="openSubmenu = openSubmenu === 'tier' ? null : 'tier'">
							Assign to tier
							<span class="menu-arrow">&rsaquo;</span>
						</button>
						<div v-if="openSubmenu === 'tier'" :ref="positionSubmenu" class="submenu">
							<div class="submenu-inner">
								<button
									v-for="tier in tierCounts"
									:key="tier.name"
									class="menu-item"
									@click="assignToTier(frame, tier.name)"
								>
									<span class="tier-dot" :style="{ background: tier.color }" />
									{{ tier.name }}
									<span class="menu-detail">{{ tier.count }}</span>
								</button>
							</div>
						</div>
					</div>

					<div
						class="menu-item-wrap"
						@mouseenter="openSubmenu = 'card'"
						@mouseleave="openSubmenu = null"
					>
						<button class="menu-item" @click="openSubmenu = openSubmenu === 'card' ? null : 'card'">
							Assign to card
							<span class="menu-arrow">&rsaquo;</span>
						</button>
						<div v-if="openSubmenu === 'card'" :ref="positionSubmenu" class="submenu">
							<div class="submenu-inner">
								<button
									v-for="card in cards"
									:key="card.id"
									class="menu-item"
									@click="assignToCard(frame, card.id)"
								>
									{{ card.name }}
								</button>
							</div>
						</div>
					</div>

					<div
						class="menu-item-wrap"
						@mouseenter="openSubmenu = 'env'"
						@mouseleave="openSubmenu = null"
					>
						<button class="menu-item" @click="openSubmenu = openSubmenu === 'env' ? null : 'env'">
							Environment
							<span class="menu-detail">{{ resolveEnvironmentLabel(frame.environment) ?? 'Auto' }}</span>
							<span class="menu-arrow">&rsaquo;</span>
						</button>
						<div v-if="openSubmenu === 'env'" :ref="positionSubmenu" class="submenu">
							<div class="submenu-inner">
								<button
									class="menu-item"
									:class="{ selected: (frame.environment ?? 'auto') === 'auto' }"
									@click="updateFrameEnvironment(frame, 'auto')"
								>
									Auto
								</button>
								<template v-for="cat in ENVIRONMENT_CATEGORIES" :key="cat.label">
									<span class="submenu-category">{{ cat.label }}</span>
									<button
										v-for="preset in cat.presets"
										:key="preset.id"
										class="menu-item"
										:class="{ selected: (frame.environment ?? 'auto') === preset.id }"
										@click="updateFrameEnvironment(frame, preset.id)"
									>
										{{ preset.label }}
									</button>
								</template>
							</div>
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

.assign-panel {
	position: absolute;
	left: 0;
	right: 0;
	z-index: 10;
	padding: 4px;
	background: #1a1a1e;
	border: 1px solid #333;
	border-radius: 6px;
	display: flex;
	flex-direction: column;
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

.menu-item-wrap {
	position: relative;
}

.menu-item {
	display: flex;
	align-items: center;
	gap: 6px;
	width: 100%;
	padding: 7px 10px;
	border: none;
	border-radius: 4px;
	background: transparent;
	color: #a0a0a8;
	font-size: 12px;
	cursor: pointer;
	text-align: left;
	white-space: nowrap;
}

.menu-item:hover {
	background: #2a2a30;
	color: #e4e4e7;
}

.menu-item.selected {
	color: #d4a832;
}

.menu-arrow {
	margin-left: auto;
	font-size: 14px;
	color: #555;
}

.menu-detail {
	margin-left: auto;
	font-size: 11px;
	color: #555;
}

.menu-item .menu-detail + .menu-arrow {
	margin-left: 4px;
}

.submenu {
	position: absolute;
	left: 100%;
	padding-left: 6px;
	z-index: 11;
}

.submenu-inner {
	padding: 4px;
	background: #1a1a1e;
	border: 1px solid #333;
	border-radius: 6px;
	display: flex;
	flex-direction: column;
	min-width: 160px;
	max-height: 280px;
	overflow-y: auto;
}

.submenu-category {
	font-size: 9px;
	color: #555;
	text-transform: uppercase;
	letter-spacing: 0.5px;
	padding: 6px 10px 2px;
}

.tier-dot {
	width: 8px;
	height: 8px;
	border-radius: 50%;
	flex-shrink: 0;
}

.empty-msg {
	font-size: 13px;
	color: #6b7280;
	margin: 0;
}
</style>
