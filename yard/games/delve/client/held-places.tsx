// The places that take the card in her hand, told apart where it matters, from the moment it is picked up (2026-12-24, as
// asked: "we should show highlights of the acceptable positions"). Every block that takes it has its frame (course.tsx
// `Aimed`). One where a foe's blow comes down has it in the colour of harm; one where the card would come to more than
// elsewhere shows the ledge a lifted card stands on (lifts.tsx) with the number it would come to; and the ore's block says
// what a card that digs would leave of it. All of it is read off the turn as it would be with the card laid there
// (engine.tsx `whatIf`), so it is what the page shows once the card is over that block.

import { Fragment, useEffect, useMemo, useReducer } from "react";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { rowFace } from "./course.tsx";
import { enamel } from "./enamel.ts";
import { isReckoned, whatIf } from "./engine.tsx";
import { MossTag, RAISED } from "./lifts.tsx";
import type { DelveObs, Model } from "./shape.tsx";
import { SEAM_TAKEN_W, type Sign, signsOf, spanOf } from "./signs.tsx";
import { INK } from "./skin.tsx";
import type { CourseBox } from "./table.tsx";
import { cellAt, oreOut } from "./table.tsx";

/** What of a foe's lands on a block, and on whatever lies there. */
const BLOWS: ReadonlySet<Sign["kind"]> = new Set<Sign["kind"]>(["pick", "rolls", "treads", "bite", "spear", "stretch", "erupts", "heaves", "stomps", "bursts"]);

/** A place where the held card would come to more: its first block, how many it takes, and what it would come to ("9", "5×2"), or how many levels it would gain. */
export type Gain = { readonly at: number; readonly width: number; readonly says: string };
/** `harm`: the blocks a blow comes down on. `leaves`: what is left of the ore with the card on the ore's block, where it digs there. */
export type HeldPlaces = { readonly harm: ReadonlySet<number>; readonly gains: readonly Gain[]; readonly leaves: number | null };
const NONE: HeldPlaces = { harm: new Set(), gains: [], leaves: null };

/** The number a card's first sentence is about, all its times together, and as it is written. */
function worthOf(face: CardFace | undefined): { readonly word: string; readonly sum: number; readonly says: string } | null {
  const m = /^([A-Z][a-z]*) (\d+)(?:×(\d+))?/.exec(face?.first ?? "");
  return m === null ? null : { word: m[1]!, sum: Number(m[2]) * Number(m[3] ?? 1), says: m[3] === undefined ? m[2]! : `${m[2]}×${m[3]}` };
}

/** Each place that takes the card, by its first block, with the page as it would be. */
function placed(o: DelveObs, uid: number): readonly { readonly at: number; readonly then: DelveObs }[] {
  const { turn } = o;
  // Where a laid card lies now takes it as it is.
  return ((turn?.moves[uid] ?? turn?.spots[uid]) ?? []).flatMap((s, at) => {
    const then = s === null ? o : "key" in s ? whatIf(o, s.key) : null;
    return then === null ? [] : [{ at, then }];
  });
}

/** What tells the places apart that take this card (`uid`), as the row lies in `m`. */
export function heldPlaces(m: Model, uid: number): HeldPlaces {
  const o = m.obs, turn = o?.turn ?? null;
  if (o === null || turn === null || m.view === null || m.view.fired > 0) return NONE;
  const width = turn.widths[uid] ?? 1, all = placed(o, uid).map(({ at, then }) => ({ at, then, worth: worthOf(rowFace(then, uid)?.face), blows: blowsOn({ ...m, shown: then, view: { ...m.view!, row: then.row } }, uid, at, width) }));
  const harm = new Set(turn.course.blocks.map((b) => b.at).filter((b) => {
    const over = all.filter((x) => x.at <= b && b < x.at + width);
    return over.some((x) => x.blows.on.has(b)) || (over.length > 0 && over.every((x) => x.blows.card || x.blows.on.size > 0) && over.some((x) => x.blows.card));
  }));
  const least = new Map<string, number>();
  for (const { worth: w } of all) if (w !== null) least.set(w.word, Math.min(w.sum, least.get(w.word) ?? Infinity));
  const gains = all.flatMap(({ at, then, worth: w }): readonly Gain[] => {
    if (w !== null && w.sum > least.get(w.word)!) return [{ at, width, says: w.says }];
    const levels = then.turn!.lifts.filter((l) => l.to === uid).reduce((n, l) => n + l.n, 0);
    return levels === 0 ? [] : [{ at, width, says: `+${levels}` }];
  });
  const digs = turn.course.seam.all === true ? [] : all.filter(({ then }) => (then.turn!.dug[uid] ?? []).some((n) => n > 0));
  return { harm, gains, leaves: digs.length === 0 ? null : Math.max(0, turn.course.seam.ore - Math.max(...digs.map(({ then }) => oreOut(then.turn!)))) };
}

/** The blocks of the card's own a blow comes down on with it laid at `at`, and whether one comes down on the card with no block of it told apart. */
function blowsOn(m: Model, uid: number, at: number, width: number): { readonly on: ReadonlySet<number>; readonly card: boolean } {
  const signs = signsOf(m), on = new Set<number>(), its = (b: number): boolean => b >= at && b < at + width;
  let card = false;
  for (const s of signs) {
    if (!BLOWS.has(s.kind)) continue;
    const span = spanOf(s);
    if (span !== null) for (let b = span[0]; b <= span[1]; b++) if (its(b)) on.add(b);
    if (!("card" in s.on) || s.on.card !== uid) continue;
    // Which of a wide card's blocks: the one that foe is at.
    const his = signs.flatMap((x) => (x.foe === s.foe && "block" in x.on && its(x.on.block) ? [x.on.block] : []));
    if (width === 1) on.add(at);
    else if (his.length > 0) for (const b of his) on.add(b);
    else card = true;
  }
  return { on, card };
}

/** How long a page may take over the places it does not know yet, in ms: the rest of them come with the next ones. */
const SLICE_MS = 5;

/**
 * `heldPlaces` for the card held now, or for none. The page looks at each place ahead (offered.tsx), so they are told apart as
 * the card is picked up; where it had no time to, they are over the next frames, all at once, and the card waits for none of it.
 */
export function useHeldPlaces(m: Model, uid: number | null): HeldPlaces {
  const [n, again] = useReducer((x: number) => x + 1, 0);
  const places = useMemo((): HeldPlaces | null => {
    const o = m.obs, from = performance.now();
    if (uid === null || o === null) return NONE;
    // A page made as text has no next frame.
    const ends = typeof requestAnimationFrame === "function" ? from + SLICE_MS : Infinity;
    for (const s of (o.turn?.moves[uid] ?? o.turn?.spots[uid]) ?? []) {
      if (s === null || !("key" in s) || isReckoned(o, s.key)) continue;
      if (performance.now() > ends) return null;
      whatIf(o, s.key);
    }
    return heldPlaces(m, uid);
  }, [m.obs, m.view, uid, n]);
  useEffect(() => {
    if (places !== null) return;
    const id = requestAnimationFrame(again);
    return () => cancelAnimationFrame(id);
  }, [places, n]);
  return places ?? NONE;
}

/** The frame of a block that takes the held card: her own colour, or that of harm where a blow comes down on it. */
export const frameOf = (harm: boolean): string => `var(--stroke-heavy) solid ${harm ? INK.rose : "var(--focus)"}`;

/** How high the ledge is under a place that takes the card, in px: it is seen over the foot of that place's frame. */
const LEDGE = { desk: RAISED.desk + 3, phone: RAISED.phone + 3 } as const;

/**
 * The ledge under each place where the held card would come to more, and that number on it, in the middle of the place, where
 * the card's own middle goes. On a phone the number stands before the ledge and not on it: higher up it lay on the sign of a
 * blow, which is wider than its block there. `lies`: the blocks the card lies on now, which it says itself.
 */
export function Gains(props: { readonly gains: readonly Gain[]; readonly lies: { readonly at: number; readonly width: number } | null; readonly course: CourseBox & { readonly gap: number }; readonly phone: boolean }) {
  const { course, lies, phone } = props, up = LEDGE[phone ? "phone" : "desk"];
  return props.gains.map((g) => {
    const r = cellAt(course, g.at, g.width), mid = g.at + g.width / 2, y = r.y + r.h - up;
    return (
      <Fragment key={g.at}>
        <span aria-hidden="true" style={{ ...place({ x: r.x, y, w: r.w, h: up }), background: INK.moss, zIndex: 1, pointerEvents: "none" }} />
        {(lies === null || mid <= lies.at || mid >= lies.at + lies.width) && (
          <span style={{ ...place({ x: r.x + r.w / 2, y: phone ? r.y + r.h : y + 1, w: 0, h: 0 }), zIndex: 4, pointerEvents: "none" }}>
            <span style={{ position: "absolute", left: 0, bottom: 0, translate: "-50% 0" }}><MossTag says={g.says} phone={phone} attrs={{ "data-gains": g.at }} /></span>
          </span>
        )}
      </Fragment>
    );
  });
}

/** What the held card would leave of the ore, beside the ore's own number. */
export const OreLeft = (props: { readonly n: number }) => (
  <span data-ore-left={props.n} aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", width: SEAM_TAKEN_W, height: 20, ...enamel("moss"), fontSize: 16, lineHeight: 1, pointerEvents: "none" }}>
    {`→${props.n}`}
  </span>
);
