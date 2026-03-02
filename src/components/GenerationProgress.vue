<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
	current: number
	total: number
	unitName: string
}>()

const percentage = computed(() => {
	if (props.total === 0) return 0
	return Math.round((props.current / props.total) * 100)
})
</script>

<template>
	<div class="progress-section">
		<div class="progress-header">
			<span class="progress-label">Generating art...</span>
			<span class="progress-count">{{ current }}/{{ total }}</span>
		</div>
		<div class="progress-bar-track">
			<div class="progress-bar-fill" :style="{ width: `${percentage}%` }" />
		</div>
		<p v-if="unitName" class="progress-unit">{{ unitName }}</p>
	</div>
</template>

<style scoped>
.progress-section {
	display: flex;
	flex-direction: column;
	gap: 6px;
	padding: 16px;
	border-radius: 8px;
	background: #1a1a1e;
	border: 1px solid #2a2a30;
}

.progress-header {
	display: flex;
	justify-content: space-between;
	font-size: 13px;
}

.progress-label {
	font-weight: 600;
	color: #d4a832;
}

.progress-count {
	color: #6b7280;
}

.progress-bar-track {
	height: 6px;
	border-radius: 3px;
	background: #2a2a30;
	overflow: hidden;
}

.progress-bar-fill {
	height: 100%;
	border-radius: 3px;
	background: linear-gradient(90deg, #d4a832, #8b6914);
	transition: width 0.3s ease;
}

.progress-unit {
	font-size: 12px;
	color: #6b7280;
	margin: 0;
}
</style>
