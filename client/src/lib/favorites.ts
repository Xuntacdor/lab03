const STORAGE_KEY = 'campus-cart:favorites'

type ReadableStorage = Pick<Storage, 'getItem'>
type WritableStorage = Pick<Storage, 'setItem'>

// localStorage can be missing entirely (server rendering, some test runners)
// or throw on access (cookies blocked). Resolve it lazily and never let a
// missing global escape as a ReferenceError.
function browserStorage(): Storage | null {
  try {
    return typeof globalThis.localStorage === 'undefined'
      ? null
      : globalThis.localStorage
  } catch {
    return null
  }
}

// Never trust browser storage: it can be edited, full, or blocked entirely.
export function readFavoriteIds(
  storage: ReadableStorage | null = browserStorage(),
): number[] {
  if (!storage) return []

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
  storage: WritableStorage | null = browserStorage(),
): void {
  if (!storage) return

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]))
  } catch {
    // Storage can be unavailable (private mode, quota). Saving is best effort.
  }
}
