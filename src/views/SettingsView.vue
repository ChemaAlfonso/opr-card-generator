<script setup lang="ts">
import { useApiKey } from '../composables/useApiKey'
import { useGeminiModels } from '../composables/useGeminiModels'
import { GEMINI_IMAGE_MODELS, GEMINI_TEXT_MODELS } from '../config/constants'
import ApiKeyInput from '../components/ApiKeyInput.vue'

const { apiKey, validating, validationError, saveAndValidate } = useApiKey()
const { imageModel, textModel } = useGeminiModels()

async function onKeyUpdate(key: string) {
	await saveAndValidate(key)
}
</script>

<template>
	<section class="step settings">
		<ApiKeyInput :model-value="apiKey" :loading="validating" :error="validationError" @update:model-value="onKeyUpdate" />
		<p class="api-hint">
			Get a free API key at
			<a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a>
		</p>

		<div class="model-section">
			<label class="label" for="image-model">Image Model</label>
			<select id="image-model" v-model="imageModel" class="model-select">
				<option v-for="m in GEMINI_IMAGE_MODELS" :key="m.id" :value="m.id">
					{{ m.name }} — {{ m.priceHint }}
				</option>
			</select>
		</div>

		<div class="model-section">
			<label class="label" for="text-model">Text Model</label>
			<select id="text-model" v-model="textModel" class="model-select">
				<option v-for="m in GEMINI_TEXT_MODELS" :key="m.id" :value="m.id">
					{{ m.name }} — {{ m.priceHint }}
				</option>
			</select>
		</div>
	</section>
</template>

<style scoped>
.settings {
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.api-hint {
	font-size: 12px;
	color: #6b7280;
	margin: -8px 0 0;
}

.api-hint a {
	color: #d4a832;
	text-decoration: none;
}

.api-hint a:hover {
	text-decoration: underline;
}

.model-section {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.label {
	font-size: 13px;
	font-weight: 600;
	color: #a0a0a8;
}

.model-select {
	padding: 8px 12px;
	border-radius: 8px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	font-size: 13px;
	outline: none;
}

.model-select:focus {
	border-color: #d4a832;
}
</style>
