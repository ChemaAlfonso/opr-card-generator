import { ref } from 'vue'

const plain = ref(false)

export function usePrintMode() {
	function printWithBackgrounds() {
		plain.value = false
		requestAnimationFrame(() => window.print())
	}

	function printWithoutBackgrounds() {
		plain.value = true
		requestAnimationFrame(() => window.print())
	}

	return {
		plain,
		printWithBackgrounds,
		printWithoutBackgrounds
	}
}
