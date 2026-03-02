<script setup lang="ts">
import { ref } from 'vue'
import type { UnitCard } from '../types/card.types'
import UnitCardFront from './UnitCardFront.vue'
import UnitCardBack from './UnitCardBack.vue'

defineProps<{ card: UnitCard; showTierBorders?: boolean }>()

const flipped = ref(false)

function toggle() {
	flipped.value = !flipped.value
}
</script>

<template>
	<div class="flip-container" @click="toggle">
		<div class="flip-inner" :class="{ flipped }">
			<div class="flip-face flip-front">
				<UnitCardFront :card="card" :show-tier-borders="showTierBorders ?? true" />
			</div>
			<div class="flip-face flip-back">
				<UnitCardBack :card="card" />
			</div>
		</div>
	</div>
</template>

<style scoped>
.flip-container {
	width: var(--card-width);
	height: var(--card-height);
	cursor: pointer;
	user-select: none;
	perspective: 800px;
}

.flip-inner {
	width: 100%;
	height: 100%;
	position: relative;
	transform-style: preserve-3d;
	transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.flip-inner.flipped {
	transform: rotateY(180deg);
}

.flip-face {
	position: absolute;
	inset: 0;
	backface-visibility: hidden;
}

.flip-back {
	transform: rotateY(180deg);
}
</style>
