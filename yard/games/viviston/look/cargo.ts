// Her cargo is moved by her arms, wherever one of her containers goes or comes (asked for so, 2026-12-23). Whoever wants it asks `haul` of her (`client/ship.ts`), says which container, from where and to where, and hides it on her as long as it is on its way.
// The way of it is `lift.ts`, its picture `loads.ts`. It is a picture only: nothing waits for it, and `hurry` brings it home at once.
import type { Haul, Hauling } from '../client/ship.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import type { Room } from './bays.ts';
import { type End, HELD, lasts } from './lift.ts';
import { type Load, loadsOn } from './loads.ts';

/** How fast one goes, and one that is to be out of the way. */
const PACE = 0.8, HURRIES = 4;
/** What is asked of her, in the window's pixels and as she lies when no blow has moved her: the sheets go with her. */
type Asks = {
  /** Where this container stands in her, or would. */ readonly place: (box: string) => (Room & { readonly deck: boolean }) | null;
  /** Where that arm grows out of her, and where over her back its hand rests, and half of its palm. */ readonly arm: (arm: Haul['arm']) => { readonly root: Spot; readonly rests: Spot; readonly palm: number } | null;
  /** Whether she has it in its place in the picture that is seen of her now. */ readonly has: (box: string) => boolean;
  readonly look: (box: string) => Load['look'] | null; /** a dot of her picture */ readonly dot: () => number;
};
export type Cargo = { readonly sheets: readonly HTMLCanvasElement[]; haul(what: Haul): Hauling | null };

export async function cargoOn(host: HTMLElement, before: Element, asks: Asks): Promise<Cargo> {
  const loads = await loadsOn(host, before), all = new Map<string, { load: Load; readonly stands: () => void; readonly done: () => void }>(); let frame = 0, count = 0;
  const seconds = (): number => performance.now() / 1000;
  const step = (): void => {
    for (const { id, is } of loads.step(seconds(), [...all.values()].map((q) => q.load))) { const q = all.get(id)!; if (is.stands) q.stands(); if (is.done) { all.delete(id); q.done(); } }
    if (all.size > 0) frame = requestAnimationFrame(step); else { frame = 0; loads.step(seconds(), []); }
  };
  return {
    sheets: loads.sheets,
    haul({ box, from, to, arm, rests, palm, held = false }) {
      const stood = asks.place(box), own = asks.arm(arm), look = asks.look(box), k = asks.dot(); if (stood === null || own === null || look === null) return null;
      const { wide, high } = stood;
      const at = (p: Spot): End => ({ x: p.x, y: p.y, out: { x: p.x, y: p.y - 0.5 * high } }), hand = rests ?? own.rests, way = { from: at(from ?? stood), to: at(to ?? stood), high, before: hand, after: hand }, inside = stood.deck ? 0 : 1;
      const id = `${box} ${++count}`, skips = held ? HELD : 0, now = seconds(); let stands = (): void => undefined, done = (): void => undefined;
      const load: Load = { id, way, root: own.root, began: now - skips / PACE, born: now, quick: PACE, look, wide, palm: palm ?? own.palm, k, shade: [from === null ? inside : 0, to === null ? inside : 0], hers: () => to === null && asks.has(box) };
      const told = { stands: new Promise<void>((r) => { stands = r; }), done: new Promise<void>((r) => { done = r; }) }; all.set(id, { load, stands, done }); if (frame === 0) frame = requestAnimationFrame(step);
      const end = (): void => { all.delete(id); stands(); done(); };
      return { ...told, end, hurry: () => { const q = all.get(id); if (q === undefined || q.load.quick === HURRIES) return; const t = (seconds() - q.load.began) * q.load.quick; if (t >= lasts(way).all) return end(); q.load = { ...q.load, quick: HURRIES, began: seconds() - t / HURRIES }; } };
    },
  };
}
