<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, type Component } from 'vue'
import { EllipsisVertical, X } from 'lucide-vue-next'

export interface MenuItem {
	key: string
	label: string
	icon?: Component
	danger?: boolean
	disabled?: boolean
}

defineProps<{
	items: MenuItem[]
}>()

const emit = defineEmits<{
	select: [key: string]
}>()

const open = ref(false)

function toggle() {
	open.value = !open.value
}

function close() {
	open.value = false
}

function onSelect(item: MenuItem) {
	if (item.disabled) return
	emit('select', item.key)
	close()
}

function onDocumentClick() {
	if (open.value) close()
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
	<div class="menu-anchor">
		<button class="menu-trigger" @click.stop="toggle">
			<EllipsisVertical v-if="!open" :size="16" />
			<X v-else :size="16" />
		</button>
		<Transition name="menu">
			<div v-if="open" class="menu-dropdown" @click.stop>
				<button
					v-for="item in items"
					:key="item.key"
					class="menu-item"
					:class="{ 'menu-item--danger': item.danger }"
					:disabled="item.disabled"
					@click="onSelect(item)"
				>
					<component v-if="item.icon" :is="item.icon" :size="14" />
					{{ item.label }}
				</button>
			</div>
		</Transition>
	</div>
</template>

<style scoped>
.menu-anchor {
	position: relative;
}

.menu-trigger {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;
	border-radius: 6px;
	border: 1px solid transparent;
	background: none;
	color: #6b7280;
	cursor: pointer;
	transition: color 0.15s, border-color 0.15s;
}

.menu-trigger:hover {
	color: #e4e4e7;
	border-color: #333;
}

.menu-dropdown {
	position: absolute;
	top: 100%;
	right: 0;
	margin-top: 4px;
	min-width: 160px;
	background: #1a1a1e;
	border: 1px solid #2a2a30;
	border-radius: 8px;
	padding: 4px;
	z-index: 20;
	box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.menu-item {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
	padding: 8px 12px;
	border: none;
	border-radius: 6px;
	background: none;
	color: #9ca3af;
	font-size: 13px;
	cursor: pointer;
	transition: background 0.15s, color 0.15s;
	text-align: left;
}

.menu-item:hover:not(:disabled) {
	background: rgba(255, 255, 255, 0.05);
	color: #e4e4e7;
}

.menu-item--danger:hover:not(:disabled) {
	color: #ef4444;
	background: rgba(239, 68, 68, 0.1);
}

.menu-item:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.menu-enter-active,
.menu-leave-active {
	transition: opacity 0.15s, transform 0.15s;
}

.menu-enter-from,
.menu-leave-to {
	opacity: 0;
	transform: translateY(-4px);
}
</style>
