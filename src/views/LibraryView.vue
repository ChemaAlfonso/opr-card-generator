<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDeckOrchestration } from '../composables/useDeckOrchestration'
import LibraryPanel from '../components/LibraryPanel.vue'
import ArmyListInput from '../components/ArmyListInput.vue'
import ArmyBookList from '../components/ArmyBookList.vue'

const router = useRouter()
const {
	armies,
	armyBooks,
	loadingLibrary,
	refreshLibrary,
	loadArmyAndRefresh,
	loadFromJsonAndRefresh,
	handleRestoreArmy,
	handleRemoveArmy,
	removeArmyBook,
	refreshSingleArmyBook
} = useDeckOrchestration()

const activeTab = ref<'armies' | 'books'>('armies')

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
	<div class="tab-bar">
		<button
			class="tab-btn"
			:class="{ active: activeTab === 'armies' }"
			@click="activeTab = 'armies'"
		>
			Armies
		</button>
		<button
			class="tab-btn"
			:class="{ active: activeTab === 'books' }"
			@click="activeTab = 'books'"
		>
			Books
		</button>
	</div>

	<template v-if="activeTab === 'armies'">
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

	<template v-if="activeTab === 'books'">
		<section class="step">
			<ArmyBookList
				:books="armyBooks"
				:loading="loadingLibrary"
				@refresh="refreshSingleArmyBook"
				@remove="removeArmyBook"
			/>
		</section>
	</template>
</template>

<style scoped>
.tab-bar {
	display: flex;
	gap: 4px;
	padding: 0 0 8px;
	border-bottom: 1px solid #2a2a30;
	margin-bottom: 16px;
}

.tab-btn {
	padding: 8px 16px;
	border: none;
	border-radius: 6px 6px 0 0;
	background: none;
	color: #6b7280;
	font-size: 14px;
	font-weight: 600;
	cursor: pointer;
	transition: color 0.15s, background 0.15s;
	border-bottom: 2px solid transparent;
}

.tab-btn:hover {
	color: #e4e4e7;
}

.tab-btn.active {
	color: #d4a832;
	border-bottom-color: #d4a832;
}
</style>
