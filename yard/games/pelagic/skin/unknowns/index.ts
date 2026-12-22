import { blue } from './blue.ts'
import { bottom } from './bottom.ts'
import { H, inked, W, type Picture } from './kit.ts'
import { sparks } from './sparks.ts'

/** Each act's pictures, drawn with the outline of its depth. */
const acts = { blue, sparks, bottom } as const

export const size = { w: W, h: H }
/** The picture an Unknown opens on, by its piece in the story (bible/story.ts); none for a piece that is no Unknown. */
export function unknownArt(piece: string): string | undefined {
  for (const act of ['blue','sparks','bottom'] as const) {
    const picture: Picture | undefined = acts[act][piece]
    if (picture) return inked(act,picture)
  }
  return undefined
}
