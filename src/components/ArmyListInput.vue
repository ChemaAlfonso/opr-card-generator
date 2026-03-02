<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
	loadUrl: [url: string]
	loadJson: [json: string]
}>()

const url = ref('')
const showPaste = ref(false)
const jsonText = ref('')

function handleLoad() {
	if (url.value.trim()) {
		emit('loadUrl', url.value.trim())
	}
}

function handlePaste() {
	if (jsonText.value.trim()) {
		emit('loadJson', jsonText.value.trim())
	}
}
</script>

<template>
	<div class="army-input-section">
		<label class="label">Army Forge URL or List ID</label>
		<div class="input-row">
			<input
				v-model="url"
				type="text"
				placeholder="https://army-forge.onepagerules.com/share?id=... or just the ID"
				class="url-input"
				@keyup.enter="handleLoad"
			/>
			<button class="btn-load" @click="handleLoad">Load</button>
		</div>

		<button class="btn-text" @click="showPaste = !showPaste">
			{{ showPaste ? 'Hide' : 'Or paste JSON manually' }}
		</button>

		<div v-if="showPaste" class="paste-area">
			<textarea
				v-model="jsonText"
				rows="6"
				placeholder="Paste the full API JSON response here..."
				class="json-textarea"
			/>
			<button class="btn-load" @click="handlePaste">Parse JSON</button>
		</div>
	</div>
</template>

<style scoped>
.army-input-section {
	display: flex;
	flex-direction: column;
	gap: 8px;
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

.url-input {
	flex: 1;
	padding: 8px 12px;
	border-radius: 8px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	font-size: 13px;
	outline: none;
}

.url-input:focus {
	border-color: #d4a832;
}

.btn-load {
	padding: 8px 20px;
	border-radius: 8px;
	border: none;
	background: #d4a832;
	color: #1a1508;
	font-weight: 600;
	cursor: pointer;
	font-size: 13px;
}

.btn-load:hover {
	background: #e0b840;
}

.btn-text {
	background: none;
	border: none;
	color: #6b7280;
	cursor: pointer;
	font-size: 12px;
	text-align: left;
	padding: 0;
}

.btn-text:hover {
	color: #d4a832;
}

.paste-area {
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.json-textarea {
	width: 100%;
	padding: 8px 12px;
	border-radius: 8px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	font-family: monospace;
	font-size: 12px;
	resize: vertical;
	outline: none;
	box-sizing: border-box;
}

.json-textarea:focus {
	border-color: #d4a832;
}
</style>
