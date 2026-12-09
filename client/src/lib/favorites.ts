const STORAGE_KEY = 'campus-cart:favorites'

type ReadableStorage = Pick<Storage, 'getItem'>
type WritableStorage = Pick<Storage, 'setItem'>

// Never trust browser storage: it can be edited, full, or blocked entirely.
export function readFavoriteIds(
  storage: ReadableStorage = localStorage,
): number[] {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return [
      ...new Set(
        parsed.filter(
          (value): value is number => Number.isInteger(value) && value > 0,
        ),
      ),
    ]
  } catch {
    return []
  }
}

export function writeFavoriteIds(
  ids: number[],
  storage: WritableStorage = localStorage,
): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]))
  } catch {
    // Storage can be unavailable (private mode, quota). Saving is best effort.
  }
}
