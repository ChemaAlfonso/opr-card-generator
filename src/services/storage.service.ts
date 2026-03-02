import type { StoredArmy, StoredArmyBook, StoredCard, StoredFrame } from '../types/storage.types'

const DB_NAME = 'opr-cards-db'
const DB_VERSION = 2

function openDb(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION)

		request.onupgradeneeded = () => {
			const db = request.result
			if (!db.objectStoreNames.contains('armies')) {
				db.createObjectStore('armies', { keyPath: 'listId' })
			}
			if (!db.objectStoreNames.contains('cards')) {
				db.createObjectStore('cards', { keyPath: ['armyListId', 'id'] })
			}
			if (!db.objectStoreNames.contains('frames')) {
				db.createObjectStore('frames', { keyPath: 'id', autoIncrement: true })
			}
			if (!db.objectStoreNames.contains('settings')) {
				db.createObjectStore('settings')
			}
			if (!db.objectStoreNames.contains('armyBooks')) {
				db.createObjectStore('armyBooks', { keyPath: 'id' })
			}
		}

		request.onsuccess = () => resolve(request.result)
		request.onerror = () => reject(request.error)
	})
}

function tx<T>(storeName: string, mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
	return openDb().then(db => {
		return new Promise<T>((resolve, reject) => {
			const store = db.transaction(storeName, mode).objectStore(storeName)
			const request = operation(store)
			request.onsuccess = () => resolve(request.result)
			request.onerror = () => reject(request.error)
		})
	})
}

function txAll<T>(storeName: string, operation: (store: IDBObjectStore) => IDBRequest<T[]>): Promise<T[]> {
	return openDb().then(db => {
		return new Promise<T[]>((resolve, reject) => {
			const store = db.transaction(storeName, 'readonly').objectStore(storeName)
			const request = operation(store)
			request.onsuccess = () => resolve(request.result ?? [])
			request.onerror = () => reject(request.error)
		})
	})
}

// Armies
export function saveArmy(army: StoredArmy): Promise<IDBValidKey> {
	return tx('armies', 'readwrite', store => store.put(army))
}

export function getArmy(listId: string): Promise<StoredArmy | undefined> {
	return tx<StoredArmy | undefined>('armies', 'readonly', store => store.get(listId))
}

export function getAllArmies(): Promise<StoredArmy[]> {
	return txAll('armies', store => store.getAll())
}

export function deleteArmy(listId: string): Promise<undefined> {
	return tx('armies', 'readwrite', store => store.delete(listId))
}

// Cards
export function saveCard(card: StoredCard): Promise<IDBValidKey> {
	return tx('cards', 'readwrite', store => store.put(card))
}

export function getCardsByArmy(armyListId: string): Promise<StoredCard[]> {
	return txAll<StoredCard>('cards', store => store.getAll()).then(
		all => all.filter(c => c.armyListId === armyListId)
	)
}

export function deleteCardsByArmy(armyListId: string): Promise<void> {
	return openDb().then(db => {
		return new Promise<void>((resolve, reject) => {
			const store = db.transaction('cards', 'readwrite').objectStore('cards')
			const request = store.openCursor()
			request.onsuccess = () => {
				const cursor = request.result
				if (cursor) {
					const card = cursor.value as StoredCard
					if (card.armyListId === armyListId) cursor.delete()
					cursor.continue()
				} else {
					resolve()
				}
			}
			request.onerror = () => reject(request.error)
		})
	})
}

// Frames
export function saveFrame(frame: StoredFrame): Promise<IDBValidKey> {
	return tx('frames', 'readwrite', store => store.put(frame))
}

export function getAllFrames(): Promise<StoredFrame[]> {
	return txAll('frames', store => store.getAll())
}

export function deleteFrame(id: number): Promise<undefined> {
	return tx('frames', 'readwrite', store => store.delete(id))
}

// Army Books
export function saveArmyBook(book: StoredArmyBook): Promise<IDBValidKey> {
	return tx('armyBooks', 'readwrite', store => store.put(book))
}

export function getArmyBook(id: string): Promise<StoredArmyBook | undefined> {
	return tx<StoredArmyBook | undefined>('armyBooks', 'readonly', store => store.get(id))
}

export function getAllArmyBooks(): Promise<StoredArmyBook[]> {
	return txAll('armyBooks', store => store.getAll())
}

export function deleteArmyBook(id: string): Promise<undefined> {
	return tx('armyBooks', 'readwrite', store => store.delete(id))
}

// Settings
export function saveSetting(key: string, value: unknown): Promise<IDBValidKey> {
	return tx('settings', 'readwrite', store => store.put(value, key))
}

export function getSetting<T>(key: string): Promise<T | undefined> {
	return tx<T | undefined>('settings', 'readonly', store => store.get(key))
}
