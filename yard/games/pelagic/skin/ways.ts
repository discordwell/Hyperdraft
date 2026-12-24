// What the title's three starts are pressed on (client/title.tsx): Regular and Hard the two holes of the first slope's
// map, the calm eyes and the teeth, and the tutorial Whisk in a hoop of the yard. Drawn by the build (client/ways.made.ts).
import { actor, at, inked } from './unknowns/kit.ts'
import { crag, flat, stopImage, stopPictures, tuft, type Layers } from './map/stops.ts'
import { bound, hoop } from './stops/things.ts'

/** `swims`: who goes through what `front` closes over. */
export type Way = Layers & { readonly swims?: string }

const HOOP = { x: 6, y: -14, k: .66 } as const
const half = (near: boolean) => at(HOOP.x,HOOP.y,hoop(0,0,42,98,near,bound.blue),0,HOOP.k)

const tutorial = (): Way => inked('blue',() => ({
  back: stopImage(crag('blue',flat,2) + tuft('blue',-86,58,52,-8,3,4) + half(false)),
  swims: stopImage(actor('whisk','blue',HOOP.x,HOOP.y,150,{ angle: -6 })),
  front: stopImage(half(true) + tuft('blue',88,62,46,10,2,5)),
}))

/** Only what the title shows of a stop of the map: nobody leaves it there. */
const lives = ({ gone: _, ...shown }: Way): Way => shown

export const ways = (): { readonly regular: Way; readonly hard: Way; readonly tutorial: Way } => ({
  regular: lives(stopPictures('fight','blue',2)), hard: lives(stopPictures('hard','blue',1)), tutorial: tutorial(),
})
