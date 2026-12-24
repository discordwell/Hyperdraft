import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import type { Made } from './make.ts'

function stub({ body }: Rig) {
  body.oval(p.ink, 0, 0, 0, 80, 60, 40)
}

export const fireBody = {
  fire_body: { home: 'sparks', make: stub },
  fire_half: { home: 'sparks', make: stub },
} satisfies Record<string, Made>
