<script setup lang="ts">
import { useDeckOrchestration } from '../composables/useDeckOrchestration'
import UnitList from '../components/UnitList.vue'
import GenerationProgress from '../components/GenerationProgress.vue'
import CardGallery from '../components/CardGallery.vue'
import FrameGallery from '../components/FrameGallery.vue'
import ExportControls from '../components/ExportControls.vue'

const {
	apiKey,
	cards,
	loading,
	error,
	generating,
	progress,
	totalToGenerate,
	currentUnitName,
	frames,
	translating,
	selectedLanguage,
	armyName,
	hasCards,
	reloadData,
	refreshLibrary,
	handlePhotoUploaded,
	handleGenerate,
	handleRegenerate,
	handleAssignFrame,
	handleAssignFrameByTier,
	handleChangeLanguage,
	handleTranslateCards
} = useDeckOrchestration()
</script>

<template>
	<template v-if="hasCards">
		<section class="step">
			<UnitList
				:cards="cards"
				:army-name="armyName"
				:generating="generating"
				:reloading="loading"
				@photo-uploaded="handlePhotoUploaded"
				@generate="handleGenerate"
				@reload-data="reloadData"
			/>
		</section>

		<section v-if="generating" class="step">
			<GenerationProgress :current="progress" :total="totalToGenerate" :unit-name="currentUnitName" />
		</section>

		<section class="step">
			<CardGallery
				:cards="cards"
				:selected-language="selectedLanguage"
				:translating="translating"
				@regenerate="handleRegenerate"
				@change-language="handleChangeLanguage"
				@translate="handleTranslateCards"
			/>
		</section>

		<section v-if="apiKey" class="step">
			<FrameGallery
				:cards="cards"
				:frames="frames"
				@assign-frame="handleAssignFrame"
				@assign-frame-by-tier="handleAssignFrameByTier"
				@refresh-frames="refreshLibrary"
			/>
		</section>

		<section class="step">
			<ExportControls :has-cards="hasCards" />
		</section>
	</template>

	<template v-else>
		<div class="empty-state">
			<p class="empty-title">No army loaded</p>
			<p class="empty-hint">
				Go to
				<router-link to="/armies" class="empty-link">My Armies</router-link>
				to load or import an army list.
			</p>
		</div>
	</template>

	<div v-if="loading" class="status-msg">Loading army list...</div>
	<div v-if="error" class="status-msg error">{{ error }}</div>
</template>

<style scoped>
.empty-state {
	text-align: center;
	padding: 48px 24px;
	color: #6b7280;
}

.empty-title {
	font-size: 18px;
	font-weight: 600;
	margin: 0 0 8px;
	color: #9ca3af;
}

.empty-hint {
	font-size: 14px;
	margin: 0;
}

.empty-link {
	color: #d4a832;
	text-decoration: none;
}

.empty-link:hover {
	text-decoration: underline;
}

.status-msg {
	text-align: center;
	padding: 12px;
	font-size: 14px;
	color: #d4a832;
}

.status-msg.error {
	color: #ef4444;
}
</style>
