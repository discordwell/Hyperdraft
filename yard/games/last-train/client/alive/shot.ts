// What a painting's life is told in. Every place is in px of the painting laid at 1672 x 941 (`panel/home_cab`, a little
// lower than the others, is stretched to that first, as the page stretches it). Angles are in degrees, 0 to the right, and
// grow clockwise, as y grows downward. Speeds are those once the life has come up.

import type { INK } from "../skin.tsx";

export type P = readonly [x: number, y: number];

/** Where a part is: inside `at`, outside each of `not` (what stands before it), its edge `soft` px wide on both sides of the line. */
export type Area = { readonly at: readonly P[]; readonly not?: readonly (readonly P[])[]; readonly soft: number };

/** To and fro, once in `every` ms. `calm`: the share of its time that it is at rest, in spells of about `spell` ms (0, and 4000). */
export type Beat = { readonly every: number; readonly phase?: number; readonly calm?: number; readonly spell?: number };

/** A bend out from a root: the `tip` goes `by` px each way, what lies between them less, and `lag` of a turn later than the root. */
export type Bend = { readonly root: P; readonly tip: P; readonly by: P; readonly beat: Beat; readonly lag?: number };

/** What stands in the place of a thing that goes away: the painting so many px beside it, its light and colour brought to meet what is round that place on every side; or only those, run together ("round": a sky, a plain wall). */
export type Behind = P | "round";

/** How a thing cut out of the painting goes. */
export type Goes =
  | ({ readonly how: "bend" } & Bend)
  /** Turned about where it hangs, `deg` each way. */
  | { readonly how: "swing"; readonly pivot: P; readonly deg: number; readonly beat: Beat }
  /** Up, down or across, `by` px each way. */
  | { readonly how: "bob"; readonly by: P; readonly beat: Beat }
  /** Carried round on a crank of `r` px, `speed` degrees a second, never turning itself (a coupling rod). It lies on the wheels' middles in the painting: it goes out to its circle as the wheels gather way. */
  | { readonly how: "crank"; readonly r: number; readonly speed: number; readonly from?: number };

/** Flickers as a fire does; burns as a lamp does, with a dip now and then; has a loose contact; is out, and tries to come on now and then; in a wave that runs to the right over the bulbs, `wave` px long, one in `every` ms; goes out for good after so many ms; twinkles, each star or bulb for itself, where they stand about `twinkle` px apart. */
export type Like = "fire" | "lamp" | "loose" | "tries" | { readonly wave: number; readonly every: number } | { readonly out: number } | { readonly twinkle: number };

export type Part =
  /**
   * Carried along: smoke, steam, dust, and the land under a train. `spine` is the way it goes, with half the width it has
   * there: what is carried grows with that width, and goes faster by as much. `speed`: px a second where the spine begins.
   * What comes in at the beginning is what has gone out at the end. `from`: the stretch of the spine, as shares of it, that is
   * clean, and is shown all along it. `seam`: the share of that stretch in which its end runs into its beginning.
   * `churn`: how far each bit of it is pushed about (0: rigid; 0.05: smoke, which then never comes twice in the same shape).
   * `edge`: the share of its half width that runs out into what stands beside it: tell that wide enough for whatever sticks
   * out, for what is not carried stands still. `fade`: the shares of the spine in which it comes in and goes out. `level`: it
   * is smoke before a sky (nothing else is carried), and so far takes on the light of the sky it comes to. `hard`: that smoke
   * is painted with an outline all round, not running out: all beside it is sky, clouds and the glow of a lamp too.
   */
  | { readonly kind: "run"; readonly spine: readonly (readonly [x: number, y: number, half: number])[]; readonly in: Area; readonly speed: number; readonly from?: readonly [number, number]; readonly seam?: number; readonly churn?: number; readonly edge?: number; readonly fade?: readonly [number, number]; readonly level?: number; readonly hard?: true }
  /** Bent where it is, the painting round it giving a little: hair, grass, cloth, a tail that goes less far than a third of `in.soft`. */
  | ({ readonly kind: "sway"; readonly in: Area } & Bend)
  /** Cut out along its own outline (`of`, `soft` about 1.5) and moved over what is `behind` it (`patch`), a little wider than itself; none where a `run` before it goes by there. `goesOn`: what has a hard edge there (a wall's end) goes on behind it: a piece of the painting, once more `by` px beside where it is. */
  | { readonly kind: "cut"; readonly of: Area; readonly behind?: Behind; readonly goesOn?: { readonly of: Area; readonly by: P }; readonly goes: Goes }
  /** What is behind a thing that goes away. */
  | { readonly kind: "patch"; readonly in: Area; readonly from: Behind }
  /** A wheel, drawn whole from one clean sector of it, which begins at `clean` degrees and is 360 / `spokes` wide. `lie`: a circle seen at an angle, its two half axes as shares of `r`, and how that is turned. `hub`: the radius of its hub, which is drawn as rings, from the middle of that sector outward. */
  | { readonly kind: "wheel"; readonly c: P; readonly hub?: number; readonly r: readonly [inner: number, outer: number]; readonly spokes: number; readonly clean: number; readonly speed: number; readonly lie?: readonly [x: number, y: number, deg: number]; readonly in?: Area }
  /** Flames, heat over a fire, a thread of steam: every bit of it is pushed up to `by` px about by something `size` px large that climbs at `speed` px a second. */
  | { readonly kind: "lick"; readonly in: Area; readonly by: number; readonly size: number; readonly speed: number }
  /** The painting's own light, `more` of it at its brightest and `less` at its darkest (shares). `bright`: only where the painting is light itself. */
  | { readonly kind: "light"; readonly in: Area; readonly more: number; readonly less: number; readonly like: Like; readonly bright?: true; readonly beat?: number }
  /** A spark in about every `every` ms, that lives `lasts` ms, goes `to` px in that time, spread by `spread` px, and falls by `falls` px. */
  | { readonly kind: "sparks"; readonly at: P; readonly to: P; readonly spread: number; readonly every: number; readonly lasts: number; readonly size: number; readonly ink: keyof typeof INK; readonly falls?: number };

/** One painting's life: its parts, drawn one over the other. */
export type Shot = readonly Part[];
