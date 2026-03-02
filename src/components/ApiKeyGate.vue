<script setup lang="ts">
import { ref } from 'vue'
import { Eye, EyeOff, Loader2, ExternalLink, Github } from 'lucide-vue-next'
import { useApiKey } from '../composables/useApiKey'
import { useOnboarding } from '../composables/useOnboarding'

const { validating, validationError, saveAndValidate } = useApiKey()
const { triggerOnboarding } = useOnboarding()

const input = ref('')
const visible = ref(false)

async function submit() {
	const success = await saveAndValidate(input.value)
	if (success) {
		triggerOnboarding()
	}
}
</script>

<template>
	<div class="gate-overlay">
		<div class="gate-card">
			<div class="gate-brand">
				<img src="/favicon.svg" alt="OPR" class="brand-logo" />
				<span class="brand-text">OPR Card Generator</span>
			</div>

			<p class="gate-description">
				This app uses Google Gemini to generate card art. Your API key is stored locally in your browser and never
				sent to any server other than Google's API.
			</p>

			<div class="gate-form">
				<label class="label">Gemini API Key</label>
				<div class="input-row">
					<input
						v-model="input"
						:type="visible ? 'text' : 'password'"
						placeholder="Enter your Gemini API key"
						class="key-input"
						:disabled="validating"
						@keyup.enter="submit"
					/>
					<button class="btn-icon" :disabled="validating" @click="visible = !visible">
						<Eye v-if="visible" :size="14" />
						<EyeOff v-else :size="14" />
					</button>
					<button class="btn-save" :disabled="validating" @click="submit">
						<Loader2 v-if="validating" :size="14" class="spinner" />
						<template v-else>Save</template>
					</button>
				</div>

				<p v-if="validationError" class="error-msg">{{ validationError }}</p>
			</div>

			<div class="gate-links">
				<a
					href="https://aistudio.google.com/apikey"
					target="_blank"
					rel="noopener noreferrer"
					class="gate-link"
				>
					Get Free API Key <ExternalLink :size="12" />
				</a>
				<a
					href="https://github.com/ChemaAlfonso/opr-card-generator"
					target="_blank"
					rel="noopener noreferrer"
					class="gate-link gate-link--github"
				>
					<Github :size="14" /> View Source on GitHub
				</a>
			</div>
		</div>
	</div>
</template>

<style scoped>
.gate-overlay {
	position: fixed;
	inset: 0;
	z-index: 9999;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #0e0e10;
}

.gate-card {
	width: 100%;
	max-width: 420px;
	padding: 40px 32px;
	display: flex;
	flex-direction: column;
	gap: 24px;
}

.gate-brand {
	display: flex;
	align-items: center;
	gap: 12px;
}

.brand-logo {
	width: 32px;
	height: 32px;
}

.brand-text {
	font-size: 18px;
	font-weight: 600;
	color: #e4e4e7;
}

.gate-description {
	font-size: 14px;
	color: #9ca3af;
	line-height: 1.6;
	margin: 0;
}

.gate-form {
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

.key-input {
	flex: 1;
	padding: 10px 12px;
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
	padding: 10px;
	border-radius: 8px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	cursor: pointer;
	display: flex;
	align-items: center;
	justify-content: center;
}

.btn-icon:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.btn-save {
	padding: 10px 20px;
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
	font-size: 13px;
	color: #ef4444;
	margin: 0;
}

.gate-links {
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.gate-link {
	font-size: 13px;
	color: #d4a832;
	text-decoration: none;
	display: inline-flex;
	align-items: center;
	gap: 6px;
	align-self: flex-start;
}

.gate-link:hover {
	text-decoration: underline;
}

.gate-link--github {
	color: #9ca3af;
}

.gate-link--github:hover {
	color: #e4e4e7;
}
</style>
