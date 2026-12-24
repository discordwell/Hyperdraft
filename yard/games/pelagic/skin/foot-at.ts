// The drawing of a slope (slope.ts) in its window, and where in it the one waits whom the act ends on: what the map laid on
// it reads too, before anything is drawn.

/** The drawing's height. */
export const HIGH = 1400
/** How wide the drawing is for a window of `w` by `h`; a narrow column (the map's drawer) is the narrowest squeezed. */
export const wideFor = (w: number, h: number) => Math.max(900,Math.round(HIGH*w/h/10)*10)
/** Who waits hangs in the open water beside the rock's foot, larger where there is more of it: his middle, and `k` times his size. */
export function footAt(wide: number) {
  const k = Math.min(1.7,Math.max(1,1+(wide-1024)/1000))
  return { x: Math.round(Math.min(wide*.825,wide-226*k)), y: 1200, k }
}
/** How deep the dead whale lies in the drawing where nothing moves: at its foot. The page has her higher, as deep as she has sunk (client/slope.tsx). */
export const WHALE_LIES = 1296
