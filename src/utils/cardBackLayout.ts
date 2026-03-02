import type { CardRule, BackCardLayout } from '../types/card.types'

const MAX_FONT_SIZE = 11
const MIN_FONT_SIZE = 8

// Card internal height 476px (480 - 4px border)
// Header: ~34px (padding 10+6, title 15px, border 1px)
// Footer: ~26px (padding 6+6, text 11px, border 1px)
// Rules list padding: 16px (8+8)
// Available for rule entries: 476 - 34 - 26 - 16 = 400px
const RULES_AREA_HEIGHT = 400
const OVERFLOW_INDICATOR_HEIGHT = 20
const CONTAINER_WIDTH = 308 // 336 - 4 border - 24 padding

function estimateRuleHeight(rule: CardRule, fontSize: number): number {
	const charsPerLine = Math.floor(CONTAINER_WIDTH / (fontSize * 0.52))
	const labelLines = Math.ceil(rule.label.length / charsPerLine)
	const descLines = Math.ceil(rule.description.length / charsPerLine)
	const lineHeight = fontSize * 1.4
	const gap = 7
	return labelLines * (fontSize * 1.3) + descLines * lineHeight + gap
}

function fitRulesInHeight(rules: CardRule[], fontSize: number, availableHeight: number): number {
	let totalHeight = 0

	for (let i = 0; i < rules.length; i++) {
		totalHeight += estimateRuleHeight(rules[i]!, fontSize)
		if (totalHeight > availableHeight) return i
	}

	return rules.length
}

export function computeBackLayout(rules: CardRule[]): BackCardLayout {
	if (rules.length === 0) {
		return { rules: [], fontSize: MAX_FONT_SIZE, overflow: 0 }
	}

	// Try fitting all rules by reducing font size
	for (let fontSize = MAX_FONT_SIZE; fontSize >= MIN_FONT_SIZE; fontSize--) {
		const count = fitRulesInHeight(rules, fontSize, RULES_AREA_HEIGHT)
		if (count >= rules.length) {
			return { rules, fontSize, overflow: 0 }
		}
	}

	// At minimum font size, fit what we can (reserving space for overflow indicator)
	const available = RULES_AREA_HEIGHT - OVERFLOW_INDICATOR_HEIGHT
	const count = fitRulesInHeight(rules, MIN_FONT_SIZE, available)
	const fitted = rules.slice(0, Math.max(count, 1))

	return { rules: fitted, fontSize: MIN_FONT_SIZE, overflow: rules.length - fitted.length }
}
