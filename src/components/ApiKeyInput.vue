<script setup lang="ts">
import { ref } from 'vue'
import { Eye, EyeOff, Loader2 } from 'lucide-vue-next'

const props = defineProps<{
	modelValue: string
	loading?: boolean
	error?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const visible = ref(false)
const input = ref(props.modelValue)

function save() {
	emit('update:modelValue', input.value.trim())
}
</script>

<template>
	<div class="api-key-section">
		<label class="label">Gemini API Key</label>
		<div class="input-row">
			<input
				v-model="input"
				:type="visible ? 'text' : 'password'"
				placeholder="Enter your Gemini API key"
				class="key-input"
				:disabled="loading"
				@keyup.enter="save"
			/>
			<button class="btn-icon" :disabled="loading" @click="visible = !visible">
				<Eye v-if="visible" :size="14" />
				<EyeOff v-else :size="14" />
			</button>
			<button class="btn-save" :disabled="loading" @click="save">
				<Loader2 v-if="loading" :size="14" class="spinner" />
				<template v-else>Save</template>
			</button>
		</div>
		<p v-if="error" class="error-msg">{{ error }}</p>
		<p v-else-if="modelValue" class="saved-hint">Key stored locally in your browser</p>
	</div>
</template>

<style scoped>
.api-key-section {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.label {
	font-size: 13px;
	font-weight: 600;
	color: #a0a0a8;
}

.input-row {
	display: flex;
	gap: 8px;
}

.key-input {
	flex: 1;
	padding: 8px 12px;
	border-radius: 8px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	font-size: 13px;
	outline: none;
}

.key-input:focus {
	border-color: #d4a832;
}

.key-input:disabled {
	opacity: 0.5;
}

.btn-icon {
	padding: 8px;
	border-radius: 8px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	cursor: pointer;
	font-size: 16px;
	display: flex;
	align-items: center;
	justify-content: center;
}

.btn-icon:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.btn-save {
	padding: 8px 16px;
	border-radius: 8px;
	border: none;
	background: #d4a832;
	color: #1a1508;
	font-weight: 600;
	cursor: pointer;
	font-size: 13px;
	display: flex;
	align-items: center;
	gap: 6px;
}

.btn-save:hover:not(:disabled) {
	background: #e0b840;
}

.btn-save:disabled {
	opacity: 0.7;
	cursor: not-allowed;
}

.spinner {
	animation: spin 1s linear infinite;
}

@keyframes spin {
	from { transform: rotate(0deg); }
	to { transform: rotate(360deg); }
}

.error-msg {
	font-size: 12px;
	color: #ef4444;
	margin: 0;
}

.saved-hint {
	font-size: 11px;
	color: #6b7280;
	margin: 0;
}
</style>
