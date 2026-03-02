import { ref } from 'vue'

const STORAGE_KEY = 'opr-cards-onboarding-seen'

const showOnboarding = ref(false)

function triggerOnboarding() {
	if (!localStorage.getItem(STORAGE_KEY)) {
		showOnboarding.value = true
	}
}

function dismissOnboarding() {
	localStorage.setItem(STORAGE_KEY, '1')
	showOnboarding.value = false
}

export function useOnboarding() {
	return { showOnboarding, triggerOnboarding, dismissOnboarding }
}
