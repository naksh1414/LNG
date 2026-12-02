import { describe, expect, it } from 'vitest'
import manifest from './manifest.json'
import { findFlipbookByCode } from './find'

describe('findFlipbookByCode', () => {
  const { id, tokens } = manifest[0]
  it('finds a book by its token, ignoring case and spaces', () => {
    expect(findFlipbookByCode(tokens[0])?.id).toBe(id)
    expect(findFlipbookByCode(` ${tokens[0].toLowerCase()} `)?.id).toBe(id)
  })
  it('finds a book when the QR holds a link ending in the token', () => {
    expect(findFlipbookByCode(`https://example.com/x?code=${tokens[0]}`)?.id).toBe(id)
  })
  it('returns nothing for unknown or empty codes', () => {
    expect(findFlipbookByCode('ZZZZZZ')).toBeUndefined()
    expect(findFlipbookByCode('')).toBeUndefined()
  })
})
