import { beforeEach, describe, expect, it } from 'vitest'
import { readFavoriteIds, writeFavoriteIds } from './favorites'

const KEY = 'campus-cart:favorites'

beforeEach(() => {
  localStorage.clear()
})

describe('favorites storage', () => {
  it('starts with no saved listings', () => {
    expect(readFavoriteIds()).toEqual([])
  })

  it('round-trips saved ids', () => {
    writeFavoriteIds([3, 1])

    expect(readFavoriteIds()).toEqual([3, 1])
  })

  it('ignores malformed JSON and invalid entries', () => {
    localStorage.setItem(KEY, 'not json')
    expect(readFavoriteIds()).toEqual([])

    localStorage.setItem(KEY, JSON.stringify([2, 'x', -1, 0, 2.5, null, 7]))

    expect(readFavoriteIds()).toEqual([2, 7])
  })

  it('writes each id only once', () => {
    writeFavoriteIds([1, 1, 2, 2])

    expect(JSON.parse(localStorage.getItem(KEY) ?? '[]')).toEqual([1, 2])
  })
})
