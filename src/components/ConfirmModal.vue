<script setup lang="ts">
defineProps<{
	title: string
	message: string
	confirmLabel?: string
	danger?: boolean
}>()

const emit = defineEmits<{
	confirm: []
	cancel: []
}>()
</script>

<template>
	<Teleport to="body">
		<Transition name="modal">
			<div class="modal-backdrop" @click.self="emit('cancel')">
				<div class="modal-card">
					<h3 class="modal-title">{{ title }}</h3>
					<p class="modal-message">{{ message }}</p>
					<div class="modal-actions">
						<button class="btn btn-cancel" @click="emit('cancel')">Cancel</button>
						<button
							class="btn btn-confirm"
							:class="{ danger }"
							@click="emit('confirm')"
						>
							{{ confirmLabel ?? 'Confirm' }}
						</button>
					</div>
				</div>
			</div>
		</Transition>
	</Teleport>
</template>

<style scoped>
.modal-backdrop {
	position: fixed;
	inset: 0;
	z-index: 100;
	display: flex;
	align-items: center;
	justify-content: center;
	background: rgba(0, 0, 0, 0.6);
	backdrop-filter: blur(4px);
}

.modal-card {
	background: #1a1a1e;
	border: 1px solid #333;
	border-radius: 12px;
	padding: 24px;
	max-width: 360px;
	width: calc(100% - 32px);
}

.modal-title {
	margin: 0 0 8px;
	font-size: 16px;
	font-weight: 700;
	color: #e4e4e7;
}

.modal-message {
	margin: 0 0 20px;
	font-size: 13px;
	color: #9ca3af;
	line-height: 1.5;
}

.modal-actions {
	display: flex;
	gap: 8px;
	justify-content: flex-end;
}

.btn {
	padding: 8px 16px;
	border-radius: 6px;
	border: none;
	font-size: 13px;
	font-weight: 600;
	cursor: pointer;
}

.btn-cancel {
	background: #2a2a30;
	color: #9ca3af;
}

.btn-cancel:hover {
	background: #333;
	color: #e4e4e7;
}

.btn-confirm {
	background: #d4a832;
	color: #1a1508;
}

.btn-confirm:hover {
	background: #e0b840;
}

.btn-confirm.danger {
	background: #dc2626;
	color: #fff;
}

.btn-confirm.danger:hover {
	background: #ef4444;
}

.modal-enter-active,
.modal-leave-active {
	transition: opacity 0.15s ease;
}

.modal-enter-from,
.modal-leave-to {
	opacity: 0;
}
</style>
