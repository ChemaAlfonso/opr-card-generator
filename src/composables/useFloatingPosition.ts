import { type Ref, ref, watch, nextTick } from 'vue'

type Placement = 'below' | 'above'

const VIEWPORT_MARGIN = 16

export function useFloatingPosition(activeId: Ref<number | null>) {
	const placement = ref<Placement>('below')

	watch(activeId, async newId => {
		if (!newId) return

		await nextTick()
		const thumb = document.querySelector('.frame-thumb.active') as HTMLElement | null
		if (!thumb) return

		const rect = thumb.getBoundingClientRect()
		const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_MARGIN
		const panel = thumb.querySelector('.assign-panel') as HTMLElement | null
		const panelHeight = panel?.scrollHeight ?? 120

		placement.value = spaceBelow >= panelHeight ? 'below' : 'above'
	})

	return { placement }
}
