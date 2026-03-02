<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDeckOrchestration } from '../composables/useDeckOrchestration'
import LibraryPanel from '../components/LibraryPanel.vue'
import ArmyListInput from '../components/ArmyListInput.vue'

const router = useRouter()
const {
	armies,
	loadingLibrary,
	refreshLibrary,
	loadArmyAndRefresh,
	loadFromJsonAndRefresh,
	handleRestoreArmy,
	handleRemoveArmy
} = useDeckOrchestration()

onMounted(refreshLibrary)

async function onLoadUrl(urlOrId: string) {
	await loadArmyAndRefresh(urlOrId)
	router.push('/deck')
}

async function onLoadJson(json: string) {
	await loadFromJsonAndRefresh(json)
	router.push('/deck')
}

async function onRestore(listId: string) {
	await handleRestoreArmy(listId)
	router.push('/deck')
}
</script>

<template>
	<section v-if="armies.length > 0 || loadingLibrary" class="step">
		<LibraryPanel
			:armies="armies"
			:loading="loadingLibrary"
			@restore="onRestore"
			@remove="handleRemoveArmy"
		/>
	</section>

	<section class="step">
		<ArmyListInput @load-url="onLoadUrl" @load-json="onLoadJson" />
	</section>
</template>
