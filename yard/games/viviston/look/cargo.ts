// Her cargo is moved by her arms, wherever one of her containers goes or comes (asked for so, 2026-12-23). Whoever wants it asks `haul` of her (`client/ship.ts`), says which container or which part, from where and to where, and hides it on her as long as it is on its way.
// The way of it is `lift.ts`, its picture `loads.ts`. It is a picture only: nothing waits for it, and `hurry` brings it home at once.
import type { Haul, Hauling } from '../client/ship.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import type { Room } from './bays.ts';
import { type End, HELD, lasts, type Way } from './lift.ts';
import { type Load, loadsOn } from './loads.ts';
import { lying, type Twin } from './pieces.ts';
import { GIVES } from './stand.ts';
import type { Stowed } from './stow.ts';

/** How fast one goes, and one that is to be out of the way. */
const PACE = 1, HURRIES = 4;
/** What goes into her blood, or to wherever it is not seen any more, is so much smaller there, for how high it was. */
const FADES = 0.42;
/** How long the foot of a piece takes to sink into her, in seconds. */
const SINKS = 0.36;
/** Over the line of her back it goes up so far before it swings over, and comes down from there, for its height: as the crate of a crane, straight up out of its place and straight down into it (asked for so, 2026-12-23). */
const CLEARS = 0.9;
/** Where something of hers stands, or would. `deep`: so far its foot goes down into her as it is set in. */
export type Stood = Room & { readonly deck: boolean; readonly deep: number };
/** What is asked of her, in the window's pixels and as she lies when no blow has moved her: the sheets go with her. */
type Asks = {
  readonly place: (what: string) => Stood | null;
  /** Where that arm grows out of her, and where over her back its hand rests, and half of its palm. */ readonly arm: (arm: Haul['arm']) => { readonly root: Spot; readonly rests: Spot; readonly palm: number; /** It is the crane with this number, and stands on her open back; null: it comes from behind the line of that. */ readonly crane: Load['crane'] } | null;
  /** Whether she has it in its place in the picture that is seen of her now. */ readonly has: (what: string) => boolean;
  /** A container by its picture, and a part by its piece. */ readonly look: (what: string) => Pick<Stowed, 'picture' | 'paint'> | { readonly piece: string; readonly twin: Twin } | null; /** a dot of her picture */ readonly dot: () => number;
  /** How high the line of her back is there. */ readonly back: (x: number) => number;
  /** So far the foot of this piece has sunk in; null: it stands there and nothing more is to be said of it. */ readonly sinks: (what: string, how: number | null) => void;
};
export type Cargo = { readonly sheets: readonly HTMLCanvasElement[]; haul(what: Haul): Promise<Hauling | null>; /** All that is on its way is there at once, and its hands are home. */ ends(): void };

const come = new Map<string, Promise<HTMLImageElement>>();
const pictureAt = (src: string): Promise<HTMLImageElement> => { let it = come.get(src); if (it === undefined) { const im = new Image(); im.src = src; come.set(src, (it = im.decode().then(() => im))); } return it; };

export async function cargoOn(host: HTMLElement, before: Element, asks: Asks): Promise<Cargo> {
  type Going = { load: Load; readonly stands: () => void; readonly done: () => void; readonly sinks: ((how: number | null) => void) | null; };
  const loads = await loadsOn(host, before), all = new Map<string, Going & { readonly end: () => void }>(); let frame = 0, count = 0;
  const seconds = (): number => performance.now() / 1000;
  const step = (): void => {
    for (const { id, is } of loads.step(seconds(), [...all.values()].map((q) => q.load))) { const q = all.get(id)!; if (is.stands) { q.sinks?.(Math.max(0.01, is.sunk)); q.stands(); } if (is.done) { all.delete(id); q.sinks?.(null); q.done(); } }
    if (all.size > 0) frame = requestAnimationFrame(step); else { frame = 0; loads.step(seconds(), []); }
  };
  return {
    sheets: loads.sheets,
    ends() { for (const { end } of [...all.values()]) end(); },
    async haul({ what, from, to: goal, large, small, size, arm, rests, palm, held = false, pace = PACE }) {
      const got = what === null ? null : asks.look(what), box = got !== null && 'paint' in got ? got : null, [other, piece] = await Promise.all([large?.src ?? null, got !== null && 'piece' in got ? got.piece : small?.src ?? null].map((src) => (src === null ? null : pictureAt(src))));
      const own = asks.arm(arm), stood = what === null ? null : asks.place(what), /* the place of another one in her */ there = typeof goal === 'string' ? asks.place(goal) : null, to = typeof goal === 'string' ? there : goal; if (typeof goal === 'string' && there === null) return null; if (own === null || (from ?? stood) === null || (to ?? stood) === null) return null;
      // In her, or where it goes into her, it is as large as `inner`, and away from her as `outer`.
      const long = large !== undefined && 'long' in large && other != null ? large.long / Math.max(other.width, other.height) : 0, turn = large !== undefined && 'turn' in large ? large.turn : 0, tall = long * (other?.height ?? 0), far = large === undefined ? 0 : 'high' in large ? large.high : Math.abs(tall * Math.cos(turn)) + Math.abs(long * (other?.width ?? 0) * Math.sin(turn));
      const high = stood?.high ?? small?.high ?? FADES * far, inner = { wide: stood?.wide ?? 0, high }, outer = box === null ? { wide: 0, high: far || high } : size ?? inner, inside = (is: Spot | null, begins: boolean): boolean => is === null || (what === null && begins === (small?.leaves === true)), ends = [inside(from, true), there !== null || inside(to, false)] as const;
      const shown = other == null ? null : { picture: other, ...(long > 0 ? { turn, tall } : {}) }, its = piece == null ? shown : got !== null && 'twin' in got ? lying(piece, got.twin) : { picture: piece }; if (box === null && its === null) return null;
      const look: Load['look'] = box !== null ? { ...box, sizes: [ends[0] ? inner : outer, ends[1] ? inner : outer] } : { ends: [ends[0] ? { ...its!, high } : { ...(shown ?? its!), high: outer.high }, ends[1] ? { ...its!, high } : { ...(shown ?? its!), high: outer.high }], fades: stood === null && small === undefined };
      // The hand has it by its upper edge: that is where it is to be, however high it is there. A piece is set on her a little over its seat.
      const deep = to === null ? stood!.deep : 0, at = (p: Spot, tall: number, hers: boolean): End => { const y = p.y + (high - tall) / 2; return { x: p.x, y, out: { x: p.x, y: hers ? Math.min(y - 0.5 * high, asks.back(p.x) - CLEARS * high) : y - 0.5 * high } }; }, hand = rests ?? own.rests;
      const goes: Way = { from: at(from ?? stood!, ends[0] ? high : outer.high, from === null), to: at(to ?? { x: stood!.x, y: stood!.y - deep }, ends[1] ? high : outer.high, to === null || there !== null), high, before: hand, after: hand, ...(deep > 0 ? { sinks: { deep, long: SINKS } } : {}) }, dim = stood === null || stood.deck || box === null ? 0 : 1;
      const id = `${what} ${++count}`, skips = held ? HELD : 0, now = seconds(); let stands = (): void => undefined, done = (): void => undefined;
      const load: Load = { id, way: goes, root: own.root, began: now - skips / pace, quick: pace, look, crane: own.crane, palm: palm ?? own.palm, close: GIVES[arm[0] % GIVES.length]!, k: asks.dot(), shade: [from === null ? dim : 0, to === null || there?.deck === false ? dim : 0], hers: () => (to === null && asks.has(what!)) || (typeof goal === 'string' && asks.has(goal)) };
      const told = { stands: new Promise<void>((r) => { stands = r; }), done: new Promise<void>((r) => { done = r; }) }, sinks = deep > 0 ? (how: number | null): void => asks.sinks(what!, how) : null; sinks?.(0); const end = (): void => { if (!all.delete(id)) return; sinks?.(null); stands(); done(); };
      all.set(id, { load, stands, done, sinks, end }); if (frame === 0) frame = requestAnimationFrame(step);
      return { ...told, end, hurry: () => { const q = all.get(id); if (q === undefined || q.load.quick === HURRIES) return; const t = (seconds() - q.load.began) * q.load.quick; if (t >= lasts(goes).all) return end(); q.load = { ...q.load, quick: HURRIES, began: seconds() - t / HURRIES }; } };
    },
  };
}
