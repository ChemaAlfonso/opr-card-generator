import { computed } from 'vue'
import type { UnitCard } from '../types/card.types'
import { GAME_SYSTEMS, getTierForCost } from '../config/constants'

function hexToRgba(hex: string, alpha: number): string {
	const r = parseInt(hex.slice(1, 3), 16)
	const g = parseInt(hex.slice(3, 5), 16)
	const b = parseInt(hex.slice(5, 7), 16)
	return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function useCardTheme(card: UnitCard) {
	const theme = GAME_SYSTEMS[card.gameSystem]?.cardTheme ?? 'amber'
	const isFantasy = theme === 'amber'
	const hasFrame = computed(() => !!card.frameBase64)
	const tierDef = computed(() => getTierForCost(card.cost))
	const tierGlow = computed(() => hexToRgba(tierDef.value.color, 0.5))

	return { theme, isFantasy, hasFrame, tierDef, tierGlow }
}
