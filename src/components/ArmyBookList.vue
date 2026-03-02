<script setup lang="ts">
import { ref } from 'vue'
import { ChevronRight, ChevronDown, RefreshCw, Trash2 } from 'lucide-vue-next'
import KebabMenu from './KebabMenu.vue'
import ConfirmModal from './ConfirmModal.vue'
import type { MenuItem } from './KebabMenu.vue'
import type { StoredArmyBook } from '../types/storage.types'
import { GAME_SYSTEMS } from '../config/constants'

defineProps<{
	books: StoredArmyBook[]
	loading: boolean
}>()

const emit = defineEmits<{
	refresh: [id: string, gameSystem: string]
	remove: [id: string]
}>()

const expandedBookId = ref<string | null>(null)
const pendingRemove = ref<StoredArmyBook | null>(null)

const menuItems: MenuItem[] = [
	{ key: 'refresh', label: 'Refresh', icon: RefreshCw },
	{ key: 'delete', label: 'Delete', icon: Trash2, danger: true }
]

function toggleExpand(id: string) {
	expandedBookId.value = expandedBookId.value === id ? null : id
}

function onMenuSelect(key: string, book: StoredArmyBook) {
	if (key === 'refresh') emit('refresh', book.id, book.gameSystem)
	if (key === 'delete') pendingRemove.value = book
}

function confirmRemove() {
	if (pendingRemove.value) {
		emit('remove', pendingRemove.value.id)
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
	<div class="book-list">
		<h3 class="panel-title">Libros guardados</h3>

		<div v-if="loading" class="loading-msg">Loading books...</div>

		<div v-else-if="books.length === 0" class="empty-msg">
			No cached army books yet. Load an army list and its book rules will be cached here automatically.
		</div>

		<div v-else class="entries">
			<div v-for="book in books" :key="book.id" class="book-entry">
				<div class="book-header">
					<div class="book-info" @click="toggleExpand(book.id)">
						<div class="book-title-row">
							<component
								:is="expandedBookId === book.id ? ChevronDown : ChevronRight"
								:size="14"
								class="chevron"
							/>
							<span class="book-name">{{ book.name }}</span>
						</div>
						<span class="book-meta">
							{{ systemName(book.gameSystem) }} &middot; {{ book.specialRules.length }} rules
							&middot; Cached {{ formatDate(book.cachedAt) }}
						</span>
					</div>
					<KebabMenu :items="menuItems" @select="key => onMenuSelect(key, book)" />
				</div>

				<Transition name="expand">
					<div v-if="expandedBookId === book.id" class="rules-list">
						<div v-for="rule in book.specialRules" :key="rule.id" class="rule-item">
							<span class="rule-name">{{ rule.name }}<template v-if="rule.hasRating">(X)</template></span>
							<span class="rule-desc">{{ rule.description }}</span>
						</div>
						<div v-if="book.specialRules.length === 0" class="empty-rules">No special rules.</div>
					</div>
				</Transition>
			</div>
		</div>

		<ConfirmModal
			v-if="pendingRemove"
			title="Delete Army Book"
			:message="`Delete &quot;${pendingRemove.name}&quot;? The cached rules will be removed.`"
			confirm-label="Delete"
			danger
			@confirm="confirmRemove"
			@cancel="pendingRemove = null"
		/>
	</div>
</template>

<style scoped>
.book-list {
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

.entries {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.book-entry {
	border-radius: 8px;
	background: #1a1a1e;
	border: 1px solid #2a2a30;
}

.book-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 10px 14px;
}

.book-info {
	display: flex;
	flex-direction: column;
	gap: 2px;
	flex: 1;
	cursor: pointer;
}

.book-title-row {
	display: flex;
	align-items: center;
	gap: 6px;
}

.chevron {
	color: #6b7280;
	flex-shrink: 0;
}

.book-name {
	font-weight: 600;
	font-size: 14px;
}

.book-meta {
	font-size: 11px;
	color: #6b7280;
	padding-left: 20px;
}

.rules-list {
	padding: 0 14px 12px 34px;
	display: flex;
	flex-direction: column;
	gap: 6px;
	overflow: hidden;
}

.rule-item {
	font-size: 12px;
	line-height: 1.4;
	color: #9ca3af;
}

.rule-name {
	font-weight: 600;
	color: #d1d5db;
}

.rule-desc::before {
	content: ' — ';
	color: #4b5563;
}

.empty-rules {
	font-size: 12px;
	color: #4b5563;
	font-style: italic;
}

.expand-enter-active,
.expand-leave-active {
	transition: opacity 0.2s ease, max-height 0.2s ease;
	max-height: 500px;
}

.expand-enter-from,
.expand-leave-to {
	opacity: 0;
	max-height: 0;
}
</style>
