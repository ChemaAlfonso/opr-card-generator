import { GoogleGenAI } from '@google/genai'
import {
	DEFAULT_TEXT_MODEL,
	GAME_SYSTEMS,
	ILLUSTRATION_ASPECT_RATIO,
	FRAME_ASPECT_RATIO,
	GEMINI_IMAGE_SIZE,
	TRANSLATION_LANGUAGES,
	TIERS
} from '../config/constants'
import type { UnitCard, CardTranslation } from '../types/card.types'

export async function validateApiKey(apiKey: string): Promise<boolean> {
	const ai = new GoogleGenAI({ apiKey })
	try {
		await ai.models.get({ model: DEFAULT_TEXT_MODEL })
		return true
	} catch {
		return false
	}
}

function isApiKeyError(error: unknown): boolean {
	const message = String((error as { message?: string })?.message ?? error).toLowerCase()
	const status = (error as { status?: number })?.status
	return status === 401 || status === 403 || message.includes('api key') || message.includes('permission denied')
}

export function classifyGeminiError(error: unknown): string {
	if (isApiKeyError(error)) {
		return 'Your API key is invalid or has been revoked. Please update it in Settings.'
	}
	const message = (error as { message?: string })?.message ?? 'Unknown error'
	return `Gemini API error: ${message}`
}

interface GeminiPart {
	text?: string
	inlineData?: { mimeType: string; data: string }
}

function extractImageFromParts(parts: GeminiPart[]): string | null {
	for (const part of parts) {
		if (part.inlineData) {
			return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`
		}
	}
	return null
}

// Only gemini-3.1-flash-image supports 512px (0.5K); newer models default to 1K ($0.034/img) and reject 512px
function buildImageConfig(aspectRatio: string, model: string) {
	return model === 'gemini-3.1-flash-image'
		? { aspectRatio, imageSize: GEMINI_IMAGE_SIZE }
		: { aspectRatio }
}

export async function generateUnitIllustration(
	apiKey: string,
	unitName: string,
	weaponNames: string[],
	gameSystem: string,
	userPhotoBase64: string | null,
	model: string,
	environmentHint = '',
	tierHint = ''
): Promise<string | null> {
	const ai = new GoogleGenAI({ apiKey })

	const system = GAME_SYSTEMS[gameSystem]
	const aesthetic = system?.aesthetic ?? 'fantasy'

	const promptText = [
		'Generate a landscape illustration for a tabletop wargame unit card.',
		`Unit: ${unitName}, armed with ${weaponNames.join(', ')}.`,
		`Style: ${aesthetic}, dramatic lighting, painterly, detailed.`,
		tierHint ? `Visual quality tier: ${tierHint}.` : '',
		environmentHint ? `Setting: ${environmentHint}.` : '',
		'The image should be a wide scene showing the unit character or squad.',
		'Do NOT include any text, logos, borders, or card frames.',
		'Dark or blurred background preferred for compositing.',
	].filter(Boolean).join(' ')

	const contents: GeminiPart[] = []

	if (userPhotoBase64) {
		const mimeMatch = userPhotoBase64.match(/^data:(image\/\w+);base64,/)
		const mimeType = mimeMatch?.[1] ?? 'image/png'
		const data = userPhotoBase64.replace(/^data:image\/\w+;base64,/, '')

		contents.push({ inlineData: { mimeType, data } })
		contents.push({ text: `Using this miniature photo as visual reference. ${promptText}` })
	} else {
		contents.push({ text: promptText })
	}

	try {
		const response = await ai.models.generateContent({
			model,
			contents,
			config: {
				responseModalities: ['TEXT', 'IMAGE'],
				imageConfig: buildImageConfig(ILLUSTRATION_ASPECT_RATIO, model),
			},
		})

		const parts = (response.candidates?.[0]?.content?.parts ?? []) as GeminiPart[]
		return extractImageFromParts(parts)
	} catch (error) {
		console.error('Gemini image generation failed:', error)
		if (isApiKeyError(error)) throw error
		return null
	}
}

export async function generateCardFrame(
	apiKey: string,
	gameSystem: string,
	armyName: string,
	tier: string,
	model: string,
	environmentHint = ''
): Promise<string | null> {
	const ai = new GoogleGenAI({ apiKey })

	const system = GAME_SYSTEMS[gameSystem]
	const aesthetic = system?.aesthetic ?? 'fantasy'
	const tierDef = TIERS.find(t => t.name === tier)
	const visualHint = tierDef?.visualHint ?? ''

	const promptText = [
		`Generate an atmospheric card background for a ${tier.toLowerCase()} tier ${aesthetic} unit card.`,
		`Army theme: ${armyName}.`,
		visualHint ? `Tier visual quality: ${visualHint}.` : '',
		environmentHint ? `Environment: ${environmentHint}.` : '',
		'Style: moody, atmospheric, textured background with subtle effects.',
		'Should work as a background behind semi-transparent data overlays.',
		'Do NOT include any text, characters, units, logos, or card frames.',
		'Abstract atmospheric texture only.',
	].filter(Boolean).join(' ')

	try {
		const response = await ai.models.generateContent({
			model,
			contents: [{ text: promptText }],
			config: {
				responseModalities: ['TEXT', 'IMAGE'],
				imageConfig: buildImageConfig(FRAME_ASPECT_RATIO, model),
			},
		})

		const parts = (response.candidates?.[0]?.content?.parts ?? []) as GeminiPart[]
		return extractImageFromParts(parts)
	} catch (error) {
		console.error('Gemini frame generation failed:', error)
		if (isApiKeyError(error)) throw error
		return null
	}
}

export async function translateCardTexts(
	apiKey: string,
	cards: UnitCard[],
	targetLanguage: string,
	model: string
): Promise<Map<string, CardTranslation>> {
	const ai = new GoogleGenAI({ apiKey })

	const cardsPayload = cards.map(card => ({
		id: card.id,
		name: card.name,
		weapons: card.weapons.map(w => ({ name: w.name, specialRules: w.specialRules })),
		equipment: card.equipment.map(e => ({ name: e.name, grants: e.grants })),
		rules: card.rules.map(r => ({ label: r.label, description: r.description }))
	}))

	const languageName = TRANSLATION_LANGUAGES.find(l => l.code === targetLanguage)?.name ?? targetLanguage

	const prompt = [
		`Translate the following tabletop wargame card texts to ${languageName}.`,
		'Keep all stat values, dice notation (A3, AP(1), etc.), and numeric values unchanged.',
		'IMPORTANT: Do NOT translate rule labels (e.g. "Hero", "Tough(3)", "Strider", "Fear(2)"). Rule labels are game mechanic identifiers and must remain in English exactly as given. Only translate rule descriptions.',
		'Translate: unit names, weapon names, equipment names, rule descriptions, and flavor text.',
		'Do NOT translate: rule labels, specialRules values, grants values.',
		'Return ONLY a valid JSON array with the same structure, no markdown formatting.',
		'Each element must have: id, name, weapons (array of {name, specialRules}), equipment (array of {name, grants}), rules (array of {label, description}).',
		'',
		JSON.stringify(cardsPayload)
	].join('\n')

	try {
		const response = await ai.models.generateContent({
			model,
			contents: [{ text: prompt }],
		})

		const text = response.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
		const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
		const translated = JSON.parse(cleaned) as Array<{
			id: string
			name: string
			weapons: Array<{ name: string; specialRules: string }>
			equipment: Array<{ name: string; grants: string }>
			rules: Array<{ label: string; description: string }>
		}>

		const map = new Map<string, CardTranslation>()
		for (const item of translated) {
			map.set(item.id, {
				language: targetLanguage,
				name: item.name,
				weapons: item.weapons,
				equipment: item.equipment,
				rules: item.rules
			})
		}
		return map
	} catch (error) {
		console.error('Gemini translation failed:', error)
		if (isApiKeyError(error)) throw error
		return new Map()
	}
}
