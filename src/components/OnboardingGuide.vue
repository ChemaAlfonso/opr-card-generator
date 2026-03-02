<script setup lang="ts">
import { Library, Layers, Printer } from 'lucide-vue-next'

const emit = defineEmits<{
	dismiss: []
}>()

const steps = [
	{
		icon: Library,
		title: 'My Library',
		description:
			'Open your army on <a href="https://army-forge.onepagerules.com" target="_blank" rel="noopener noreferrer">army-forge.onepagerules.com</a>, tap Share, and copy the link. Paste it here to import your units.'
	},
	{
		icon: Layers,
		title: 'Deck',
		description: 'Optionally upload a photo of each miniature as art reference, then hit Generate Card Art.'
	},
	{
		icon: Printer,
		title: 'Export & Print',
		description: 'Print your cards or translate them to another language before exporting.'
	}
]
</script>

<template>
	<Teleport to="body">
		<Transition name="modal">
			<div class="onboarding-backdrop" @click.self="emit('dismiss')">
				<div class="onboarding-card">
					<div class="onboarding-brand">
						<img src="/favicon.svg" alt="OPR" class="brand-logo" />
						<span class="brand-text">OPR Card Generator</span>
					</div>

					<div class="onboarding-steps">
						<div v-for="(step, idx) in steps" :key="idx" class="step">
							<div class="step-number">{{ idx + 1 }}</div>
							<div class="step-icon">
								<component :is="step.icon" :size="20" />
							</div>
							<div class="step-content">
								<h3 class="step-title">{{ step.title }}</h3>
								<p class="step-description" v-html="step.description"></p>
							</div>
						</div>
					</div>

					<button class="btn-got-it" @click="emit('dismiss')">Got it</button>
				</div>
			</div>
		</Transition>
	</Teleport>
</template>

<style scoped>
.onboarding-backdrop {
	position: fixed;
	inset: 0;
	z-index: 200;
	display: flex;
	align-items: center;
	justify-content: center;
	background: rgba(0, 0, 0, 0.75);
	backdrop-filter: blur(4px);
}

.onboarding-card {
	width: 100%;
	max-width: 460px;
	padding: 36px 32px;
	background: #1a1a1e;
	border: 1px solid #333;
	border-radius: 16px;
	display: flex;
	flex-direction: column;
	gap: 28px;
}

.onboarding-brand {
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

.onboarding-steps {
	display: flex;
	flex-direction: column;
	gap: 20px;
}

.step {
	display: flex;
	align-items: flex-start;
	gap: 12px;
}

.step-number {
	width: 24px;
	height: 24px;
	border-radius: 50%;
	background: #d4a832;
	color: #1a1508;
	font-size: 13px;
	font-weight: 700;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	margin-top: 1px;
}

.step-icon {
	color: #9ca3af;
	flex-shrink: 0;
	margin-top: 1px;
}

.step-content {
	display: flex;
	flex-direction: column;
	gap: 4px;
}

.step-title {
	font-size: 14px;
	font-weight: 600;
	color: #e4e4e7;
	margin: 0;
}

.step-description {
	font-size: 13px;
	color: #9ca3af;
	line-height: 1.5;
	margin: 0;
}

.step-description :deep(a) {
	color: #d4a832;
	text-decoration: none;
}

.step-description :deep(a:hover) {
	text-decoration: underline;
}

.btn-got-it {
	padding: 10px 24px;
	border-radius: 8px;
	border: none;
	background: #d4a832;
	color: #1a1508;
	font-weight: 600;
	font-size: 14px;
	cursor: pointer;
	align-self: flex-end;
}

.btn-got-it:hover {
	background: #e0b840;
}

.modal-enter-active,
.modal-leave-active {
	transition: opacity 0.2s ease;
}

.modal-enter-active .onboarding-card,
.modal-leave-active .onboarding-card {
	transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
	opacity: 0;
}

.modal-enter-from .onboarding-card,
.modal-leave-to .onboarding-card {
	transform: scale(0.95);
}

@media (max-width: 767px) {
	.onboarding-card {
		margin: 16px;
		padding: 28px 20px;
	}
}
</style>
