<script setup lang="ts">
import { ref } from 'vue'
import { Check, Camera } from 'lucide-vue-next'
import type { UnitCard } from '../types/card.types'

const props = defineProps<{ card: UnitCard }>()
const emit = defineEmits<{ photoUploaded: [cardId: string, base64: string] }>()

const fileInput = ref<HTMLInputElement | null>(null)

function triggerUpload() {
	fileInput.value?.click()
}

function handleFile(event: Event) {
	const target = event.target as HTMLInputElement
	const file = target.files?.[0]
	if (!file) return

	const reader = new FileReader()
	reader.onload = () => {
		const base64 = reader.result as string
		emit('photoUploaded', props.card.id, base64)
	}
	reader.readAsDataURL(file)
}
</script>

<template>
	<div class="unit-item">
		<div class="unit-info">
			<span class="unit-name">{{ card.name }}</span>
			<span class="unit-meta">
				Q{{ card.quality }}+ / D{{ card.defense }}+ / {{ card.cost }}pts
				<span v-if="card.size > 1"> / x{{ card.size }}</span>
			</span>
		</div>
		<div class="unit-actions">
			<button class="btn-upload" @click="triggerUpload">
				<template v-if="card.userPhotoBase64"><Check :size="14" /> Photo</template>
				<template v-else><Camera :size="14" /> Upload Mini</template>
			</button>
			<input
				ref="fileInput"
				type="file"
				accept="image/*"
				class="hidden"
				@change="handleFile"
			/>
		</div>
	</div>
</template>

<style scoped>
.unit-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 10px 14px;
	border-radius: 8px;
	background: #1a1a1e;
	border: 1px solid #2a2a30;
}

.unit-info {
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.unit-name {
	font-weight: 600;
	font-size: 14px;
}

.unit-meta {
	font-size: 12px;
	color: #6b7280;
}

.btn-upload {
	padding: 6px 12px;
	border-radius: 6px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #a0a0a8;
	cursor: pointer;
	font-size: 12px;
	display: inline-flex;
	align-items: center;
	gap: 4px;
}

.btn-upload:hover {
	border-color: #d4a832;
	color: #d4a832;
}

.hidden {
	display: none;
}
</style>
