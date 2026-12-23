// without.js: #without=sky,town in a toy's address, beside others (#wall#speed#without=sky), leaves these out of the picture. What a picture costs less without one of them is what that one costs.
// Before the wall: sky, ice, wall, air, town, her.
export const left = new Set((/without=([\w,]+)/.exec(globalThis.location?.hash ?? '')?.[1] ?? '').split(',').filter(Boolean))
export const without = (word) => left.has(word)
