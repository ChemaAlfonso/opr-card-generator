<script setup lang="ts">
import { ref } from 'vue'
import type { StoredArmy } from '../types/storage.types'
import { GAME_SYSTEMS } from '../config/constants'
import ConfirmModal from './ConfirmModal.vue'

defineProps<{
	armies: StoredArmy[]
	loading: boolean
}>()

const emit = defineEmits<{
	restore: [listId: string]
	remove: [listId: string]
}>()

const pendingRemove = ref<StoredArmy | null>(null)

function requestRemove(army: StoredArmy) {
	pendingRemove.value = army
}

function confirmRemove() {
	if (pendingRemove.value) {
		emit('remove', pendingRemove.value.listId)
		pendingRemove.value = null
	}
}

function formatDate(ts: number): string {
	return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function systemName(gs: string): string {
	return GAME_SYSTEMS[gs]?.name ?? gs
}
</script>

<template>
	<div class="library-panel">
		<h3 class="panel-title">Saved Armies</h3>

		<div v-if="loading" class="loading-msg">Loading library...</div>

		<div v-else-if="armies.length === 0" class="empty-msg">
			No saved armies yet. Load an army list to get started.
		</div>

		<div v-else class="army-list">
			<div
				v-for="army in armies"
				:key="army.listId"
				class="army-entry"
			>
				<div class="army-info" @click="emit('restore', army.listId)">
					<span class="army-name">{{ army.name }}</span>
					<span class="army-meta">
						{{ systemName(army.gameSystem) }} &middot; {{ army.listPoints }}/{{ army.pointsLimit }}pts
						&middot; {{ formatDate(army.loadedAt) }}
					</span>
				</div>
				<button class="btn-delete" @click.stop="requestRemove(army)">
					&times;
				</button>
			</div>
		</div>

		<ConfirmModal
			v-if="pendingRemove"
			title="Delete Army"
			:message="`Delete &quot;${pendingRemove.name}&quot;? All saved cards and illustrations for this army will be lost.`"
			confirm-label="Delete"
			danger
			@confirm="confirmRemove"
			@cancel="pendingRemove = null"
		/>
	</div>
</template>

<style scoped>
.library-panel {
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.panel-title {
	font-size: 15px;
	font-weight: 700;
	margin: 0;
	color: #d4a832;
	text-transform: uppercase;
	letter-spacing: 0.5px;
}

.loading-msg,
.empty-msg {
	font-size: 13px;
	color: #6b7280;
}

.army-list {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.army-entry {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 10px 14px;
	border-radius: 8px;
	background: #1a1a1e;
	border: 1px solid #2a2a30;
}

.army-info {
	display: flex;
	flex-direction: column;
	gap: 2px;
	cursor: pointer;
	flex: 1;
}

.army-info:hover .army-name {
	color: #d4a832;
}

.army-name {
	font-weight: 600;
	font-size: 14px;
	transition: color 0.15s;
}

.army-meta {
	font-size: 11px;
	color: #6b7280;
}

.btn-delete {
	background: none;
	border: none;
	color: #6b7280;
	font-size: 18px;
	cursor: pointer;
	padding: 4px 8px;
	border-radius: 4px;
}

.btn-delete:hover {
	color: #ef4444;
	background: rgba(239, 68, 68, 0.1);
}
</style>
