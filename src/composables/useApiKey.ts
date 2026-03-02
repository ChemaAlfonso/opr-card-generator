import { ref, watch } from 'vue'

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

watch(apiKey, newKey => {
	if (newKey) {
		localStorage.setItem(STORAGE_KEY, encode(newKey))
	} else {
		localStorage.removeItem(STORAGE_KEY)
	}
})

export function useApiKey() {
	return { apiKey }
}
