import { toPng } from 'html-to-image'
import JSZip from 'jszip'

const PIXEL_RATIO = 2

function sanitizeFilename(name: string): string {
	return name.replace(/\s+/g, '-').toLowerCase()
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
	const base64 = dataUrl.split(',')[1]!
	const binary = atob(base64)
	const bytes = new Uint8Array(binary.length)
	for (let i = 0; i < binary.length; i++) {
		bytes[i] = binary.charCodeAt(i)
	}
	return bytes
}

async function captureElement(el: HTMLElement): Promise<string> {
	return toPng(el, { pixelRatio: PIXEL_RATIO })
}

function downloadBlob(blob: Blob, filename: string) {
	const url = URL.createObjectURL(blob)
	const link = document.createElement('a')
	link.download = filename
	link.href = url
	link.click()
	URL.revokeObjectURL(url)
}

async function downloadElementAsPng(el: HTMLElement, filename: string) {
	const dataUrl = await captureElement(el)
	const link = document.createElement('a')
	link.download = `${filename}.png`
	link.href = dataUrl
	link.click()
}

export async function exportCardById(cardId: string, cardName: string) {
	const wrapper = document.querySelector(`[data-card-id="${cardId}"]`)
	if (!wrapper) return

	const front = wrapper.querySelector<HTMLElement>('.card-front')
	const back = wrapper.querySelector<HTMLElement>('.card-back')
	const slug = sanitizeFilename(cardName)

	if (front) await downloadElementAsPng(front, `${slug}-front`)
	if (back) await downloadElementAsPng(back, `${slug}-back`)
}

export async function exportAllCardsAsZip() {
	const wrappers = document.querySelectorAll<HTMLElement>('[data-card-id]')
	if (!wrappers.length) return

	const zip = new JSZip()

	for (const wrapper of wrappers) {
		const name = wrapper.querySelector('.card-name')?.textContent?.trim() ?? 'card'
		const slug = sanitizeFilename(name)

		const front = wrapper.querySelector<HTMLElement>('.card-front')
		const back = wrapper.querySelector<HTMLElement>('.card-back')

		if (front) {
			const dataUrl = await captureElement(front)
			zip.file(`${slug}-front.png`, dataUrlToUint8Array(dataUrl))
		}
		if (back) {
			const dataUrl = await captureElement(back)
			zip.file(`${slug}-back.png`, dataUrlToUint8Array(dataUrl))
		}
	}

	const blob = await zip.generateAsync({ type: 'blob' })
	downloadBlob(blob, 'cards.zip')
}
