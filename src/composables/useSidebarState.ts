import { ref } from 'vue'

const MOBILE_BREAKPOINT = 768

const collapsed = ref(window.innerWidth < MOBILE_BREAKPOINT)

function toggle() {
	collapsed.value = !collapsed.value
}

function collapse() {
	collapsed.value = true
}

function isMobile() {
	return window.innerWidth < MOBILE_BREAKPOINT
}

export function useSidebarState() {
	return { collapsed, toggle, collapse, isMobile }
}
