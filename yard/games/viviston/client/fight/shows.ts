// What can be seen on a ship of how far on it is with what it does: read off the acts the board shows, never off anything it does not say. `how` is one number; `marks` are the places on its
// picture (`marks` in `art/index.json`, in that order). A ship that is not here shows only what is common to all: its wounds, her hands on it, and that it is about to fire.
import { metIt, open } from "../../content/foes/act3.ts";
import { panes } from "../../content/foes/glasshouse.ts";
import type { Act, Fight, Foe, Thing } from "./seam.ts";

/** `down`: where the loose pieces of a ship of the Court are (look/stone.ts). */
export type Shows = { readonly how?: number; readonly marks?: readonly number[]; readonly down?: readonly number[] };
const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const first = (f: Foe, t: string): Act | undefined => f.acts.find((a) => a.t === t);
const shots = (f: Foe): readonly Act[] => f.acts.filter((a) => a.t === "shot");
const standing = (v: Fight, kind: string): number => (v.foes.some((f) => f.kind === kind) ? 1 : 0);
/** So many of `of` places, from the first. */
const row = (n: number, of: number): readonly number[] => Array.from({ length: of }, (_, i) => clamp(n - i));
/** What our open wounds bleed. */
const bleeding = (v: Fight): number => v.wounds.reduce((n, w, rib) => n + (v.arms.some((a) => a.on === `w${rib}`) ? 0 : w.n), 0);

const SHOWS: Readonly<Record<string, (f: Foe, v: Fight) => Shows>> = {
  // It makes ready in one turn and fires in the next.
  picket: (f) => ({ how: shots(f).some((a) => (a.in ?? 0) <= 0) ? 1 : 0.15 }),
  // It comes nearer to going up by the turn.
  fireship: (f) => ({ how: clamp(1 - (first(f, "blast")?.in ?? 0) / 3) }),
  // It is stronger by each wreck it has taken.
  wrecker: (f) => ({ how: clamp(((shots(f)[0]?.n ?? 8) - 8) / 9) }),
  // Its shot doubles: one step more each time.
  kettle: (f) => ({ how: clamp(Math.log2(Math.max(1, (shots(f)[0]?.n ?? 6) / 6)) / 3) }),
  // Its great blow is a thicker spar.
  properDistance: (f) => ({ how: clamp((Math.max(0, ...shots(f).map((a) => a.n ?? 0)) - 11) / 11) }),
  // Its press stands the wider open the fewer lengths of its chain are out.
  capstan: (_f, v) => { const it = v.foes.find((q) => q.kind === "chain"); return { how: it === undefined ? 0 : clamp(1 - (it.hull - 1) / Math.max(1, it.max - 1)) }; },
  // Its nine panes, whole, cracked or gone.
  glasshouse: (f) => ({ marks: panes(f.hull) }),
  // It has a hand of hers, which hangs in its loop.
  pressBoat: (f) => ({ how: typeof f.memo?.["card"] === "string" && f.memo["card"] !== "" ? 1 : 0 }),
  // Six places that fill: it drinks what our open wounds bleed. And it burns her every turn it is there, held or not: its four tanks are fuller by half a one each time (asked for so, 2026-12-23).
  tick: (_f, v) => ({ how: clamp((v.turn - 1) / 8), marks: row(bleeding(v) / 4, 6) }),
  // A place for every shot that is coming. And one of its ten cubes is down for each more than the one that comes anyway (asked for so, 2026-12-24).
  thankYouForWaiting: (f) => ({ marks: row(shots(f).length, 10), down: row(shots(f).length - 1, 10) }),
  // A light for each of its four guard ships that still stands, and the last is its own.
  // And with each of them that broke one more of its eight slabs comes down (asked for so, 2026-12-24).
  knowYourStation: (f, v) => ({ how: clamp((4 + Number(f.memo?.["broke"] ?? 0)) / 8), marks: [...["turretA", "turretB", "turretC", "turretD"].map((kind) => standing(v, kind)), 1] }),
  turretA: () => ({ marks: [1] }), turretB: () => ({ marks: [1] }), turretC: () => ({ marks: [1] }), turretD: () => ({ marks: [1] }),
  // The way of its disc over its window: every second turn it is there and a light goes out, and in the turn before that it sets out (asked for so, 2026-12-24).
  monitor: (f) => ({ how: clamp(1 - (first(f, "load")?.in ?? 0) / 3), down: [clamp(1 - ((first(f, "load")?.in ?? 0) + 1) / 2)] }),
  // Its slab stands at the one end of its groove, and has set out in the turn in which it passes over her (asked for so, 2026-12-24).
  wipeYourFeet: (f) => ({ down: [first(f, "tidy") === undefined ? 0 : 0.2] }),
  // Open, or shut.
  // And its upper half lies on the lower one for as long as nothing hurts it (asked for so, 2026-12-24).
  oyster: (f) => ({ how: shots(f).length > 0 ? 1 : 0, down: [open(f) ? 0 : 1] }),
  // Its light burns for as long as it waits: it has no work yet (asked for so, 2026-12-24).
  relief: (f) => ({ how: typeof f.memo?.["job"] === "string" ? 1 : 0 }),
  // The bar is before its channel once a hand has been near it this turn (asked for so, 2026-12-24).
  duellist: (f, v) => ({ down: [metIt(v.did ?? [], f.id) ? 1 : 0] }),
  ram: (f) => ({ how: clamp(1 - (shots(f)[0]?.in ?? 0) / 3) }),
  // The shutter that is down is what may not be done.
  // And its slab stands before that (asked for so, 2026-12-24).
  weDontDoThatHere: (f) => { const marks = ["noThrowing", "noHolding", "noSqueezing"].map((t) => (first(f, t) === undefined ? 0 : 1)); return { marks, down: [marks.indexOf(1) + 1] }; },
  // He stands behind this shutter, or comes to it next, or is elsewhere.
  station: (f) => ({ how: shots(f).some((a) => (a.in ?? 0) <= 0) ? 1 : first(f, "load") !== undefined || shots(f).length > 0 ? 0.3 : 0 }),
};
/** Whether it has torn itself out of our hands and stands open since, until its great blow has fallen: this turn it only did that, `rams` it strikes now (asked for so, 2026-12-23). */
export const torn = (f: Foe, v: Pick<Fight, "turn">): "tears" | "rams" | null => { const at = f.memo?.["torn"]; return at === v.turn ? "tears" : at === v.turn - 1 ? "rams" : null; };
export const shows = (f: Foe, v: Fight): Shows => SHOWS[f.kind]?.(f, v) ?? {};
/** What of ours lies in a ship. The Successor has the wreck of the ship whose work it does, also when that did not come to it: its hollow is empty only while it waits. As long as a hand of hers holds that wreck it is seen there, and not here as well (asked for so, 2026-12-24). */
export function has(f: Foe, v: Pick<Fight, "things" | "arms" | "foes">): Thing | undefined {
  const last = f.has?.at(-1), of = f.memo?.["job"]; if (typeof of !== "string") return last;
  const own = (q: Thing): boolean => q.kind === "wreck" && q.of === of, held = v.things.some((q) => own(q) && v.arms.some((a) => a.on === q.id));
  return f.has?.find(own) ?? last ?? (held ? undefined : v.things.find((q) => nestOf(q, v) === f) ?? { id: `${f.id}.job`, kind: "wreck", of, n: 0, rib: null, home: null, left: null });
}
/** Whose hollow a wreck goes into that nobody holds: that of the Successor which does the work of that ship and has no wreck yet. It is seen on its way there and does not drift off, and she can take it out again for as long as it would have drifted (asked for so, 2026-12-24). */
export const nestOf = (q: Thing, v: Pick<Fight, "things" | "arms" | "foes">): Foe | undefined => q.kind !== "wreck" || q.home !== null || (q.land ?? null) !== null || v.arms.some((a) => a.on === q.id) ? undefined
  : v.foes.find((f) => f.memo?.["job"] === q.of && (f.has ?? []).length === 0 && v.things.find((x) => x.kind === "wreck" && x.of === q.of && x.home === null && (x.land ?? null) === null && !v.arms.some((a) => a.on === x.id)) === q);
