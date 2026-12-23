// What moves of the rules of the Bottom's hunts besides the animals (the owner, 2026-12-21: "I want to make the mechanic
// something that a human will infer, without text, simply from how the visual elements work"): the claws the Wavers hold
// up before the crab, and what of a strike is left past each of them; the arms with hooks that keep hold of a guard; the
// slime on whoever has struck the Hagfish Knot. State and motion only, as scene.ts is; what they look like is
// skin-bottom.ts's.

import { FIG } from "../shape.tsx";
import type { Board, Fish, Hunter } from "./board.ts";
import type { Pt, Way } from "./measure.ts";
import { reachX } from "./measure.ts";
import type { Moving, Scene } from "./scene.ts";
import { follow } from "./scene.ts";
import { struckAt, waves } from "./stand.ts";

/** One Waver's claw in the hedge before the crab: its place there, 0 the nearest to the crab, how far up it is, and how hard it has just been struck. */
export type Claw = Moving & { readonly place: number; open: number; hit: number };
/** The slime on one of hers: how much of it hangs, how much more the plan has the hunter throw on it, and how loose it is while it eats. */
export type Slime = Moving & { hangs: number; soon: number; loose: number };
export type BottomNow = {
  readonly claws: Map<number, Claw>;
  readonly slime: Map<number, Slime>;
  /** Who has been slimed or has eaten it off, as far as the replay has told. */
  readonly told: Map<number, boolean>;
};
export const newBottom = (): BottomNow => ({ claws: new Map(), slime: new Map(), told: new Map() });

const wordOf = (h: Pick<Hunter, "own"> | null): string | undefined => h?.own?.word;
/** One that stands so high that only a strong one gets up to it: the rest swim through between its legs. */
export const tall = (h: Pick<Hunter, "own"> | null): boolean => wordOf(h) === "tall";
/** One that rolls up when it is hurt; and whether it is rolled up now. */
export const curls = (h: Pick<Hunter, "own"> | null): boolean => wordOf(h) === "curls";
export const curled = (h: Pick<Hunter, "own"> | null): boolean => curls(h) && h!.own!.wears === 1;
/** One whose kin hold their claws up before it. */
export const warded = (h: Pick<Hunter, "own"> | null): boolean => wordOf(h) === "wards";

/** What a strike of `throws` has left past each claw it meets, the first it meets first: the last of these is what lands on the crab. */
export function leftPast(throws: number, lands: number, takes: number, claws: number): readonly number[] {
  const met = takes <= 0 ? 0 : Math.min(claws, Math.ceil((throws - lands) / takes));
  return Array.from({ length: met }, (_, i) => Math.max(lands, throws - takes * (i + 1)));
}

/** How far apart the claws stand, and how far before the crab the first of them. */
const HEDGE = { first: 94, gap: 45 } as const;
/** Where the claw in that place of the hedge stands, across the water, and the middle of what comes at it there. */
export function clawAt(s: Pick<Scene, "board" | "m">, w: number, place: number): Pt {
  const at = struckAt(s.board, s.m, w * 0.38);
  return { x: at.x - HEDGE.first - HEDGE.gap * place, y: at.y };
}

/** A place along a strike's way where it loses some of itself: what is left past it, and whose claw does it. */
export type Step = { readonly s: number; readonly left: number; readonly kin: number };
/** Where her strike at the crab loses size, along its way; none for any other hunter. Those that will not have sunk by then take from it first. */
export function stepsOf(s: Pick<Scene, "board" | "m" | "bottom">, f: Pick<Fish, "cut" | "strike">, way: Way, w: number): readonly Step[] {
  const own = s.board.hunter?.own ?? null;
  if (!warded(s.board.hunter) || f.cut === null || f.strike === null || own === null || own.wears === 0) return [];
  const up = [...s.bottom.claws].filter(([, c]) => c.open > 0.4);
  const left = leftPast(f.cut, f.strike.n, own.count!.n / own.wears, up.length);
  const goes = (kin: number): boolean => s.board.kin.find((k) => k.uid === kin)?.dies === "end";
  return up
    .sort(([a], [b]) => Number(goes(a)) - Number(goes(b)))
    .slice(0, left.length)
    .sort(([, a], [, b]) => b.place - a.place)
    .map(([kin, c], i) => ({ s: reachX(way, clawAt(s, w, c.place).x), left: left[i]!, kin }));
}

/** Whom its hooks hold: each guard they will have by the plan, and each they have had since her turn began. */
export const heldBy = (b: Pick<Board, "fish" | "hunter">): readonly number[] => (b.hunter?.tail?.by !== "hooks" ? [] : [...new Set([...b.hunter.tail.on, ...b.fish.filter((f) => f.view.kept).map((f) => f.id)])]);

export function stepBottom(s: Scene, dt: number): void {
  const { board: b, bottom: now, past } = s;
  if (!b.playing && !s.telling()) now.told.clear();
  if (warded(b.hunter)) {
    const stands = new Set<number>();
    for (const k of b.kin) {
      const a = s.actor(k.fig);
      if (!waves(k) || a === undefined || a.gone || a.out || past.dead.has(k.fig)) continue;
      stands.add(k.uid);
      if (now.claws.has(k.uid)) continue;
      const taken = new Set([...now.claws.values()].map((c) => c.place));
      let place = 0;
      while (taken.has(place)) place++;
      now.claws.set(k.uid, { v: {}, place, open: 0, hit: 0 });
    }
    for (const [uid, c] of now.claws) {
      follow(c, "open", stands.has(uid) ? 1 : 0, stands.has(uid) ? 7 : 5, dt);
      follow(c, "hit", 0, 9, dt);
      // Its place stays empty behind it.
      if (!stands.has(uid) && c.open < 0.03) now.claws.delete(uid);
    }
  } else now.claws.clear();
  if (wordOf(b.hunter) !== "slimes") return now.slime.clear();
  for (const f of b.fish) {
    const has = now.told.get(f.id) ?? f.view.slimed;
    const soon = b.planning && f.slimes !== null && !has;
    let q = now.slime.get(f.id);
    if (q === undefined && !has && !soon) continue;
    if (q === undefined) now.slime.set(f.id, (q = { v: {}, hangs: 0, soon: 0, loose: 0 }));
    follow(q, "hangs", has ? 1 : 0, has ? 7 : 4.5, dt);
    follow(q, "soon", soon ? 1 : 0, 8, dt);
    follow(q, "loose", b.planning && has && f.order.kind === "e" ? 1 : has ? 0 : q.loose, 7, dt);
    if (!has && !soon && q.hangs < 0.03 && q.soon < 0.03) now.slime.delete(f.id);
  }
  for (const id of now.slime.keys()) if (!b.fish.some((f) => f.id === id) || past.dead.has(FIG.follower(id))) now.slime.delete(id);
}
