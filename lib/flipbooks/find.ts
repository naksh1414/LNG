import manifest from './manifest.json'

// Flipbook titles are free text ("English corn 5", "English Corn -2"), so match by case-insensitive substring.
export const findFlipbooks = (q: string) => manifest.filter((b) => b.title.toLowerCase().includes(q.trim().toLowerCase()))

// The QR printed on each book encodes its 6-character token (or a link ending in it).
export const findFlipbookByCode = (code: string) => {
  const token = code.trim().split(/[/?=#&]/).filter(Boolean).pop()?.toUpperCase()
  return token ? manifest.find((b) => b.tokens.includes(token)) : undefined
}
