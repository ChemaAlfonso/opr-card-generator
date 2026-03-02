import { ref, watch } from 'vue'
import { validateApiKey } from '../services/gemini.service'

const STORAGE_KEY = 'opr-cards-gemini-key'

function encode(value: string): string {
	return btoa(value)
}

function decode(value: string): string {
	try {
		return atob(value)
	} catch {
		return ''
	}
}

const stored = localStorage.getItem(STORAGE_KEY)
const apiKey = ref(stored ? decode(stored) : '')
const validated = ref(!!apiKey.value)
const validating = ref(false)
const validationError = ref('')
const apiError = ref('')

watch(apiKey, newKey => {
	if (newKey) {
		localStorage.setItem(STORAGE_KEY, encode(newKey))
	} else {
		localStorage.removeItem(STORAGE_KEY)
		validated.value = false
	}
})

async function saveAndValidate(key: string): Promise<boolean> {
	const trimmed = key.trim()
	if (!trimmed) {
		validationError.value = 'Please enter an API key.'
		return false
	}

	validating.value = true
	validationError.value = ''

	const isValid = await validateApiKey(trimmed)

	if (isValid) {
		apiKey.value = trimmed
		validated.value = true
		validating.value = false
		return true
	}

	validationError.value = 'Invalid API key. Please check your key and try again.'
	apiKey.value = ''
	validating.value = false
	return false
}

export function useApiKey() {
	return { apiKey, validated, validating, validationError, apiError, saveAndValidate }
}
