<script setup lang="ts">
import { computed } from 'vue'
import { useDeckOrchestration } from '../composables/useDeckOrchestration'
import UnitList from '../components/UnitList.vue'
import GenerationProgress from '../components/GenerationProgress.vue'
import CardGallery from '../components/CardGallery.vue'
import FrameGallery from '../components/FrameGallery.vue'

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
	environment,
	showTierBorders,
	resolveEnvironmentHints,
	reloadData,
	refreshLibrary,
	handlePhotoUploaded,
	handleGenerate,
	handleRegenerate,
	handleAssignFrame,
	handleAssignFrameByTier,
	handleChangeLanguage,
	handleTranslateCards,
	handleSetEnvironment,
	handleSetShowTierBorders
} = useDeckOrchestration()

const environmentHint = computed(() => resolveEnvironmentHints().frameHint)
const hasAnyArt = computed(() => cards.value.some(c => c.illustrationUrl))
</script>

<template>
	<template v-if="hasCards">
		<section class="step">
			<UnitList
				:cards="cards"
				:army-name="armyName"
				:generating="generating"
				:reloading="loading"
				:environment="environment"
				:has-any-art="hasAnyArt"
				@photo-uploaded="handlePhotoUploaded"
				@generate="handleGenerate"
				@reload-data="reloadData"
				@change-environment="handleSetEnvironment"
			/>
		</section>

		<section v-if="generating" class="step">
			<GenerationProgress :current="progress" :total="totalToGenerate" :unit-name="currentUnitName" />
		</section>

		<section v-if="hasAnyArt" class="step">
			<CardGallery
				:cards="cards"
				:selected-language="selectedLanguage"
				:translating="translating"
				:show-tier-borders="showTierBorders"
				@regenerate="handleRegenerate"
				@change-language="handleChangeLanguage"
				@translate="handleTranslateCards"
				@change-tier-borders="handleSetShowTierBorders"
			/>
		</section>

		<section v-if="apiKey" class="step">
			<FrameGallery
				:cards="cards"
				:frames="frames"
				:environment="environment"
				:environment-hint="environmentHint"
				@assign-frame="handleAssignFrame"
				@assign-frame-by-tier="handleAssignFrameByTier"
				@refresh-frames="refreshLibrary"
				@change-environment="handleSetEnvironment"
			/>
		</section>
	</template>

	<template v-else>
		<div class="empty-state">
			<p class="empty-title">No army loaded</p>
			<p class="empty-hint">
				Go to
				<router-link to="/library" class="empty-link">My Library</router-link>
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
