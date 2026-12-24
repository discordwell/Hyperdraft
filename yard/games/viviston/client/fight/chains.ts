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
/** From the middle of the ship to the mouth of its press, in sizes of the ship, as it is painted and as it is drawn plainly. */
const MOUTH = { painted: { x: -2.86, y: 0.88 }, plain: { x: -1, y: 0.75 } } as const;
/** Our hands take it in the middle of what is out, and never nearer to her than this, in lengths. */
const NEAR = 0.85;

/** Where the ship and the middle of the chain are. `far`: where the ship hangs with all of it out; `r`: how large it is; `left`: so many lengths are out. `one`: how long a length is. */
export function linked(hook: Spot, far: Spot, r: number, left: number, of: number, painted: boolean): { readonly ship: Spot; readonly chain: Spot; readonly one: number } {
  const mouth = MOUTH[painted ? "painted" : "plain"], x = (far.x + mouth.x * r - hook.x) / of, y = (far.y + mouth.y * r - hook.y) / of, at = (n: number): Spot => ({ x: hook.x + x * n, y: hook.y + y * n }), end = at(left);
  return { ship: { x: end.x - mouth.x * r, y: end.y - mouth.y * r }, chain: at(Math.max(NEAR, left / 2)), one: Math.hypot(x, y) };
}
