// How long Wren takes from one page of the run to the next, on her own feet (2026-12-24, as asked: "never two Wrens"): from
// before the title's gate (skin/title.ts), off the map, and onto the page she goes to (skin/her-ways.ts). ms at Normal.

/** As a run begins the gate is knocked on from within once more, and she is off to her house, out of the picture by its right (2026-12-24, as asked: she moves from one page to the next as one Wren). How long she has for it, ms at Normal, and how far she gets, in her cells. */
export const LEAVES = { ms: 260, far: 84 } as const;
/** On a page that opens she is on her way `after` ms of its first moment, for `ms`; she comes from so many of her cells past its side. ms at Normal. */
export const COMES = { after: 110, ms: 340, off: 15 } as const;
/** From the map's side she goes `after` ms of the press, for `ms`, and is out of the picture by the time her small one sets out (walk.tsx). */
export const GOES = { after: 0, ms: 190 } as const;
