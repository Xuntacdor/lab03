import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Node 22+ ship their own `localStorage` global that is `undefined` unless the
// process starts with --localstorage-file. Vitest only copies a jsdom window key
// onto globalThis when it does not already exist, so on newer Node versions the
// built-in (undefined) value wins and `localStorage.clear()` throws.
// Install a deterministic in-memory implementation so tests behave like a browser.
function createMemoryStorage(): Storage {
  const data = new Map<string, string>()

  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key: string) => data.get(key) ?? null,
    key: (index: number) => [...data.keys()][index] ?? null,
    removeItem: (key: string) => {
      data.delete(key)
    },
    setItem: (key: string, value: string) => {
      data.set(key, String(value))
    },
  } as Storage
}

Object.defineProperty(globalThis, 'localStorage', {
  value: createMemoryStorage(),
  configurable: true,
  writable: true,
})

afterEach(() => {
  cleanup()
})
