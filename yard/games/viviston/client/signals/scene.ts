// What a small event beside her is told by. Everything is said by one number, the time since the page stood: so it can be
// cut at any moment, and drawn as it is afterwards at once. Places are in the window's pixels.

/** What is made for an event before it begins takes so long of every picture, ms: none is late for it, and it still begins soon. */
export const SPENDS = 2.5;
export type Spot = { readonly x: number; readonly y: number };
/** Where an arm of hers leaves her, the way out of her there, and how dark her skin has become. */
export type Root = Spot & { readonly nx: number; readonly ny: number; readonly tone: number };
export type G = CanvasRenderingContext2D;

export type Place = {
  /** The room under her that is free for it: nothing is drawn beyond, for there are words and buttons. */
  readonly room: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
  /** How large things are: 1 in a window 1728 wide. */
  readonly k: number;
  /** Where each of her arms leaves her, the first nearest to the bow (right); null while it is not seen. */
  readonly roots: readonly (Root | null)[];
  /** Where a part of her is (`box:3`), or a rib (`rib:0` by the bow to `rib:4`). She moves, so it is asked for every picture. */
  part(id: string): (Spot & { readonly r: number }) | null;
  /** Seconds, for what sways a little afterwards; stands still where nothing is to move. */
  readonly now: number;
  /** The container this is about: its picture is `box/<paint>`. */
  readonly box: { readonly id: string; readonly paint: number };
};
/** A hand of hers at work. Those not named hang under her. */
export type Palm = Spot & {
  /** Which of her arms. */
  readonly arm: number;
  /** Half the width of the palm, in points of `k`: 9 as it hangs on her, up to 26 when it is near to us. */
  readonly size: number;
  /** 0 open to 1 shut. */
  readonly shut: number;
  /** What the fingers go round or point to. */
  readonly on?: Spot & { readonly r: number };
  readonly limp?: number; readonly tired?: number; readonly tremble?: number;
};
/** Draws one moment: `t` ms since the page stood, as drawn at the usual speed, `AFTER` once all is over. `behind` lies under her hands and `before` over them. */
export type Shows = (at: Place, t: number, behind: G, before: G) => readonly Palm[];
export const AFTER = 1e9;

export const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** From 0 to 1 between two moments: softly, or slowly first and then with its whole weight, or fast and caught softly. */
export const soft = (from: number, to: number, t: number): number => { const q = clamp((t - from) / (to - from)); return q * q * (3 - 2 * q); };
export const falls = (from: number, to: number, t: number, weight = 2.2): number => clamp((t - from) / (to - from)) ** weight;
export const comes = (from: number, to: number, t: number): number => 1 - (1 - clamp((t - from) / (to - from))) ** 3;
/** What is left of a blow at `from`: 1, swinging, out after some `ms`. */
export const rings = (from: number, ms: number, t: number, swings = 2.5): number => (t < from || t > from + ms ? 0 : Math.cos(((t - from) / ms) * swings * 2 * Math.PI) * (1 - (t - from) / ms) ** 2);
export const between = (a: Spot, b: Spot, t: number): Spot => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });

/** How whoever comes is seen on the way: where, how large (1 there), and how much of the dark still lies on them. */
export function nears(from: Spot, to: Spot, t: number, there: number): Spot & { readonly size: number; readonly dark: number } {
  const q = comes(0, there + 80, t);
  return { ...between(from, to, q), size: mix(0.34, 1, q), dark: 1 - soft(0, there * 0.62, t) };
}
/** Where a hand hangs that does nothing: under its root, no two alike. */
export function hangs(at: Place, arm: number): Palm | null {
  const root = at.roots[arm];
  if (root == null) return null;
  const some = ((arm * 0.618) % 1) - 0.5, side = arm % 2 === 0 ? 1 : -1;
  return { arm, x: root.x + (9 * side + 3 * Math.sin(at.now * 0.45 + arm * 2.1)) * at.k, y: root.y + (92 + 26 * some + 3 * Math.sin(at.now * 0.6 + arm * 1.3)) * at.k, size: 9, shut: 0.12 };
}
/** The arm that leaves her nearest to this x, and none of `but`. */
export function nearest(at: Place, x: number, but: readonly number[] = []): number {
  let best = -1, least = Infinity;
  at.roots.forEach((r, i) => { const far = r === null ? Infinity : Math.abs(r.x - x); if (far < least && !but.includes(i)) { least = far; best = i; } });
  return best;
}
/** From one way of holding a hand to another. */
export const passes = (a: Palm, b: Palm, t: number): Palm => ({ ...(t < 0.5 ? a : b), x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), size: mix(a.size, b.size, t), shut: mix(a.shut, b.shut, t), limp: mix(a.limp ?? 0, b.limp ?? 0, t), tired: mix(a.tired ?? 0, b.tired ?? 0, t), tremble: mix(a.tremble ?? 0, b.tremble ?? 0, t) });
