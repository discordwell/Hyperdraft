// The Capstan hangs on its chain (asked for so, 2026-12-23): the hook of it is in her, five lengths go up to the mouth of its press, and with every length that is in
// the ship is nearer by that. So how many are left is seen, and nobody has to read it.
import type { Spot } from "./arms-types.ts";
import type { Fight, Foe } from "./seam.ts";

/** What hangs between her and a ship, and which ship that is. */
export const ROPES: Readonly<Record<string, string>> = { cable: "properDistance", chain: "capstan" };
export const pairOf = (v: Fight): { readonly chain: Foe; readonly ship: Foe } | null => {
  const chain = v.foes.find((f) => f.kind === "chain"), ship = v.foes.find((f) => f.kind === "capstan"); return chain === undefined || ship === undefined ? null : { chain, ship };
};
/** The bay it has its hook in. */
export const bayOf = (chain: Foe): number => Number(chain.memo?.["rib"] ?? 2);
/** From the middle of the ship to the mouth of its press, in sizes of the ship, as it is drawn plainly; as it is painted, that is told. */
const PLAIN: Spot = { x: -1, y: 0.75 };
/** Our hands take it in the middle of what is out, and never nearer to her than this, in lengths. */
const NEAR = 0.85;

/** When each of the four teeth of its drum is over, in seconds since it began to wind: a quarter of a length each, and it stands still at once (`capstan.hauls` in client/sound/capstan.ts). */
const TEETH = [0.24, 0.5, 0.79, 1.08] as const, TOOTH = 0.12, /** So long it takes to run out again. */ RUNS = 0.55;
/** How many lengths more, or fewer, are seen out than there are, so long after it began to wind in, or to run out: `by` is how many it winds in, less than 0 how many run out. */
export const winds = (t: number, by: number): number => {
  const some = (x: number): number => Math.max(0, Math.min(1, x)), done = by > 0 ? TEETH.reduce<number>((sum, at) => sum + some((t - at + TOOTH) / TOOTH) ** 2 / TEETH.length, 0) : 1 - (1 - some(t / RUNS)) ** 2;
  return by * (1 - done);
};

/** Where the i-th of n hands has hold of the chain, from its middle: each a part of its own, from her up to the press. In a knot about the middle nobody told one hand from the other. Null: it is alone there, or so little is out that they stand round it. */
export function apart(i: number, n: number, hook: Spot, middle: Spot, palm: number): Spot | null {
  const x = 2 * (middle.x - hook.x), y = 2 * (middle.y - hook.y), k = (i + 1) / (n + 1) - 0.5; return n < 2 || Math.hypot(x, y) / (n + 1) < 1.1 * palm ? null : { x: x * k, y: y * k };
}

/** Where the ship and the middle of the chain are. `far`: where the ship hangs with all of it out; `r`: how large it is; `left`: so many lengths are out. `one`: how long a length is. */
export function linked(hook: Spot, far: Spot, r: number, left: number, of: number, painted: Spot | null): { readonly ship: Spot; readonly chain: Spot; readonly one: number } {
  const mouth = painted ?? PLAIN, x = (far.x + mouth.x * r - hook.x) / of, y = (far.y + mouth.y * r - hook.y) / of, at = (n: number): Spot => ({ x: hook.x + x * n, y: hook.y + y * n }), end = at(left);
  return { ship: { x: end.x - mouth.x * r, y: end.y - mouth.y * r }, chain: at(Math.max(NEAR, left / 2)), one: Math.hypot(x, y) };
}
