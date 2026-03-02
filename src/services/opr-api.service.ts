import { OPR_API_BASE, OPR_ARMY_BOOK_API } from '../config/constants'
import type { OprArmyList, OprRuleDescription } from '../types/opr.types'

export class CorsBlockedError extends Error {
	constructor() {
		super('CORS blocked — paste the JSON manually')
		this.name = 'CorsBlockedError'
	}
}

export function parseListIdFromUrl(url: string): string | null {
	try {
		const parsed = new URL(url)
		return parsed.searchParams.get('id')
	} catch {
		const idMatch = url.match(/[a-zA-Z0-9_-]{8,}/)
		return idMatch?.[0] ?? null
	}
}

export async function fetchArmyList(listId: string): Promise<OprArmyList> {
	const directUrl = `${OPR_API_BASE}?id=${listId}`

	try {
		const response = await fetch(directUrl)
		if (response.ok) return await response.json()
		throw new Error(`API returned ${response.status}`)
	} catch (err) {
		if (err instanceof TypeError) {
			throw new CorsBlockedError()
		}
		throw err
	}
}

export async function fetchArmyBookRules(armyId: string, gameSystem: string): Promise<OprRuleDescription[]> {
	const url = `${OPR_ARMY_BOOK_API}/${armyId}?gameSystem=${gameSystem}`

	try {
		const response = await fetch(url)
		if (!response.ok) return []
		const data = await response.json()
		return data.specialRules ?? []
	} catch {
		return []
	}
}
