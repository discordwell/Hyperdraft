import { calmer, flat, living, type Piece } from '../alive.ts'
import { blue } from './blue.ts'
import { bottom } from './bottom.ts'
import { frame } from './frame.ts'
import { asSheIs, inked, lit, type Picture } from './kit.ts'
import { sparks } from './sparks.ts'

/** Each act's pictures, drawn with the outline of its depth. */
const acts = { blue, sparks, bottom } as const

/** An Unknown's picture, by its piece in the story (bible/story.ts), as `lay` lays its parts; none for a piece that is no Unknown. */
function laid(piece: string, lay: (pieces: readonly Piece[]) => string): string | undefined {
  for (const act of ['blue','sparks','bottom'] as const) {
    const picture: Picture | undefined = acts[act][piece]
    if (picture) return inked(act,() => lay(picture()))
  }
  return undefined
}
/** The picture an Unknown opens on. */
export const unknownArt = (piece: string): string | undefined => laid(piece,pieces => lit(flat(pieces)))
/** The last one drawn alive: a page asks for its own again each time it is drawn. */
let last: { readonly of: string, readonly html: string } | null = null
/** The same alive, in the px of `frame` (alive.ts `living`), with so much of her arms `lost` (skin/arms.ts `lostOf`); null for a piece that is no Unknown. */
export function unknownAlive(piece: string, level: 'light' | 'lively', lost = 0): { readonly w: number, readonly h: number, readonly html: string } | null {
  const of = `${piece} ${level} ${lost}`
  if (last?.of !== of) {
    const html = asSheIs(lost,() => laid(piece,pieces => living(piece,level === 'light' ? calmer(pieces) : pieces,frame.w,frame.h)))
    if (html === undefined) return null
    last = { of, html }
  }
  return { w: frame.w, h: frame.h, html: last.html }
}
