/**
 * A picture of the story (client/scenes.tsx): `w` by `h`, and what a window of any shape shows of it with nothing over it.
 * A desk narrower than the picture loses its sides; a phone's band covers its foot from `foot` down.
 */
export const frame = { w: 1960, h: 1000, left: 120, right: 1840, top: 60, foot: 760 } as const
