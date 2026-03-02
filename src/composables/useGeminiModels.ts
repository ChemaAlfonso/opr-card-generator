import { ref, watch } from 'vue'
import { GEMINI_IMAGE_MODELS, GEMINI_TEXT_MODELS, DEFAULT_IMAGE_MODEL, DEFAULT_TEXT_MODEL } from '../config/constants'

const IMAGE_MODEL_KEY = 'opr-cards-gemini-image-model'
const TEXT_MODEL_KEY = 'opr-cards-gemini-text-model'

function loadModel(key: string, fallback: string, validIds: string[]): string {
	const stored = localStorage.getItem(key)
	return stored && validIds.includes(stored) ? stored : fallback
}

const imageModelIds = GEMINI_IMAGE_MODELS.map(m => m.id)
const textModelIds = GEMINI_TEXT_MODELS.map(m => m.id)

const imageModel = ref(loadModel(IMAGE_MODEL_KEY, DEFAULT_IMAGE_MODEL, imageModelIds))
const textModel = ref(loadModel(TEXT_MODEL_KEY, DEFAULT_TEXT_MODEL, textModelIds))

watch(imageModel, value => localStorage.setItem(IMAGE_MODEL_KEY, value))
watch(textModel, value => localStorage.setItem(TEXT_MODEL_KEY, value))

export function useGeminiModels() {
	return { imageModel, textModel }
}
