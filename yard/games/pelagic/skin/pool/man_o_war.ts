import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import type { Made } from './make.ts'

function stub({ body }: Rig) {
  body.oval(p.ink, 0, 0, 0, 80, 60, 40)
}

export const manOWar = {
  war_sail: { home: 'blue', make: stub },
  war_mouth: { home: 'blue', make: stub },
  war_sting: { home: 'blue', make: stub },
  war_brood: { home: 'blue', make: stub },
} satisfies Record<string, Made>
