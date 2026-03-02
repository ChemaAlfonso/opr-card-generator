import { ref } from 'vue'
import { DEFAULT_ENVIRONMENT, getEnvironmentPreset } from '../config/constants'
import type { DeckConfig } from '../types/storage.types'

const environment = ref(DEFAULT_ENVIRONMENT)
const showTierBorders = ref(true)

export function useDeckConfig() {
	function loadFromStored(config?: DeckConfig) {
		environment.value = config?.environment ?? DEFAULT_ENVIRONMENT
		showTierBorders.value = config?.showTierBorders ?? true
	}

	function toStorable(): DeckConfig {
		return {
			environment: environment.value,
			showTierBorders: showTierBorders.value
		}
	}

	function setEnvironment(id: string) {
		environment.value = id
	}

	function setShowTierBorders(value: boolean) {
		showTierBorders.value = value
	}

	function resolveEnvironmentHints() {
		const preset = getEnvironmentPreset(environment.value)
		return {
			illustrationHint: preset.illustrationHint,
			frameHint: preset.frameHint
		}
	}

	return {
		environment,
		showTierBorders,
		loadFromStored,
		toStorable,
		setEnvironment,
		setShowTierBorders,
		resolveEnvironmentHints
	}
}
