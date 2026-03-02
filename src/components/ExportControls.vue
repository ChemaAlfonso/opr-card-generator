<script setup lang="ts">
import { ref } from 'vue'
import { Package, Printer } from 'lucide-vue-next'
import { exportAllCardsAsZip } from '../utils/exportCard'

defineProps<{ hasCards: boolean }>()

const exporting = ref(false)

async function handleExport() {
	exporting.value = true
	try {
		await exportAllCardsAsZip()
	} finally {
		exporting.value = false
	}
}

function printCards() {
	window.print()
}
</script>

<template>
	<div v-if="hasCards" class="export-controls no-print">
		<button class="btn-export" :disabled="exporting" @click="handleExport">
			<template v-if="exporting">Generating...</template>
			<template v-else><Package :size="14" /> Export ZIP</template>
		</button>
		<button class="btn-print" @click="printCards">
			<Printer :size="14" /> Print Cards
		</button>
	</div>
</template>

<style scoped>
.export-controls {
	display: flex;
	gap: 12px;
	justify-content: center;
}

.btn-export,
.btn-print {
	padding: 10px 20px;
	border-radius: 8px;
	border: 1px solid #333;
	background: #1a1a1e;
	color: #e4e4e7;
	cursor: pointer;
	font-size: 13px;
	font-weight: 600;
	display: inline-flex;
	align-items: center;
	gap: 6px;
}

.btn-export:hover:not(:disabled),
.btn-print:hover {
	border-color: #d4a832;
	color: #d4a832;
}

.btn-export:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}
</style>
