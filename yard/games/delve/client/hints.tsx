// The first-time hints (the G2 architect, 2026-12-12; screens.json, First-time hints: "Hints inside the first night's
// fight and the first dig. Each goes when done and never shows again on that device"). A hint is one short plain
// sentence a person would say (WORDS.md), drawn on the fight page with the shell's parts, never a control and never over
// the hand's cards in reach (screen.hand-veiled) or a control (screen.covered). Its words count at rest, so the fight's
// page stays inside its budget with a hint shown (targets.ts screen.words-at-rest-fight), and it holds fewer than five,
// since a fight at rest shows no block of five words (L74: sentences sit behind a hover; the shell's gfx/facts.ts
// `wordsProblems`: "Drag a card from your hand onto a block." failed it on its first drawing). Each goes when the player
// has done what it says: `lay` once a card is laid, `work` once a Work is pressed, `dig` once a card digs the seam's face
// (read off each step, `hintsAfter`). They show only in the run's first fight, the first dig being that fight's seam.
// The slice keeps what is done (`Local.hintsDone`) on the device, across runs and reloads (`Slice.device`; ask
// G2-device-flags).
//
// The shell's guide draws them (client/wiki.tsx `tutorial`, the YARD kit's design 2.5): these are its moments and words,
// and the page draws no hint of its own (delve-wiki, 2026-12-21).

import { useLayoutEffect, useRef, useState } from "react";
import { STANDS, boardsAt } from "../../../packages/shell/src/app/Boards.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Committed } from "../../../packages/shell/src/game.ts";
import { drawn } from "../../../packages/shell/src/wiki/Tutorial.tsx";
import type { Observation } from "../../../packages/core/src/index.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import { COURSE } from "../mechanics/types.ts";
import type { DelveEvent, DelveObs, GuideId, Hint, HintId, Model, Shape } from "./shape.tsx";
import { HINT_IDS } from "./shape.tsx";
import { pageObs } from "./table.tsx";

/** Each hint's words and where it points, by id (shape.tsx `GuideId`), in the order they show. */
export const HINTS: Readonly<Record<GuideId, Omit<Hint, "id">>> = {
  lay: { words: "Drag cards onto blocks.", at: { block: 0 } },
  work: { words: "Then press Work.", at: "work" },
  // The card is the one in the hand that digs now (`digWords`): a Pick in the starter.
  dig: { words: digWords("Pick"), at: "face" },
};

/** The dig hint's words for the card in the hand that digs: "Dig with a Pick." */
export function digWords(card: string): string {
  return `Dig with ${/^[AEIOU]/i.test(card) ? "an" : "a"} ${card}.`;
}

/**
 * Whether the run stands in its first fight: Act 1's cold open, the act map's first row (content/map.ts: the first row is
 * the cold open alone, and the run goes straight into it from the first morning's choice).
 */
export function firstFightOf(o: Observation): boolean {
  const map = o.run.map;
  if (o.run.act !== 1 || map === undefined || map.at === null) return false;
  return map.stops.find((s) => s.id === map.at)?.row === 0;
}

/** Whether a card laid in the row lies on the seam's face (the course's last block). */
function faceTaken(o: DelveObs): boolean {
  const turn = o.turn;
  const face = turn?.course.blocks.find((b) => b.face);
  if (turn === null || turn === undefined || face === undefined) return false;
  return o.row.some((l) => l.at <= face.at && face.at <= l.at + (turn.widths[l.uid] ?? 1) - 1);
}

/**
 * Whether the row is one to press Work on: two cards lie, or one does and no other fits. As asked, 2026-12-23, after a
 * stranger whom the lesson told to press Work after one card: its second step waits till then, and nothing is said meanwhile.
 */
export const rowReady = (o: DelveObs): boolean => o.row.length > 1 || (o.row.length === 1 && !o.legal.some((l) => l.action.t === "lay"));

/**
 * A hint by its id when this is its moment, else null. `opening`: the first fight's first turn, before any Work (a turn
 * past it was reached by a Work, so the hints to lay and to press Work are done by then whatever the save kept).
 */
function momentOf(id: GuideId, o: DelveObs, opening: boolean): Hint | null {
  switch (id) {
    case "lay":
      return opening && o.row.length === 0 ? { id, ...HINTS.lay } : null;
    case "work":
      return opening && rowReady(o) ? { id, ...HINTS.work } : null;
    case "dig": {
      // A card in the hand digs the face laid alone (the course's own `reach`: none while the face is covered or frozen;
      // one that needs others laid to its left first is not named), the seam holds ore, and no card laid lies on the face
      // yet. A card laid on the face itself is named before a wide one laid from the block before.
      const course = o.turn?.course;
      if (course === undefined || course.seam.ore <= 0 || faceTaken(o)) return null;
      const alone = course.reach.filter((r) => (r.after ?? []).length === 0);
      const face = course.blocks.find((b) => b.face)?.at ?? course.len - 1;
      const card = alone.find((r) => r.at === face) ?? alone[0];
      return card === undefined ? null : { id, words: digWords(card.name), at: HINTS.dig.at };
    }
  }
}

/**
 * The hint the fight's page shows now, or null: the first not done whose moment this is. None while a Work plays, none
 * off a fight's player turn, and none past the run's first fight (screens.json: "Hints inside the first night's fight
 * and the first dig", the first dig being that fight's seam): `lay` and `work` on its first turn, `dig` once a card in
 * the hand can dig. `again`: the player asked for the guide again (Settings), so any fight shows them, done or not.
 */
export function hintNow(m: Pick<Model, "obs" | "shown" | "view" | "hintsDone">, again = false): Hint | null {
  const o = pageObs(m);
  if (o === null || o.turn === null || (m.view?.fired ?? 0) > 0 || (!again && !firstFightOf(o.inner))) return null;
  const done = again ? [] : (m.hintsDone ?? []);
  const screen = o.inner.screen;
  const opening = screen.view === "encounter" && screen.turn <= 1;
  for (const id of HINT_IDS) {
    if (id === "dark" || done.includes(id)) continue;
    const h = momentOf(id, o, opening);
    if (h !== null) return h;
    if (id === "work" && opening && o.row.length > 0) return null;
  }
  return null;
}

/**
 * What the dark does on the meadow, said once in this browser (as asked, 2026-12-23: "the odd rule is said once, at the first
 * dark foe in this browser, in the place of the lesson's sentence, until the first card is laid").
 */
export const DARK_SAID = "In the dark you can't see a foe's next move, and it hits past Guard.";

/** Whether the page says `DARK_SAID` now: a foe stands in the meadow's dark (elsewhere, and with a Hard Hat, Guard meets its hits), no card is laid, and the guide has nothing to say. */
export function saysDark(m: Pick<Model, "obs" | "shown" | "view" | "hintsDone">): boolean {
  const o = pageObs(m), turn = o?.turn ?? null;
  if (o === null || turn === null || o.row.length > 0 || (m.view?.fired ?? 0) > 0 || (m.hintsDone ?? []).includes("dark") || hintNow(m) !== null) return false;
  return turn.course.place === "fell" && turn.course.foes.some((f) => !f.lit) && !o.inner.run.relics.some((r) => r.relic === keepsakeId("hardhat"));
}

/**
 * `DARK_SAID` where the lesson's sentence stands: under the bar, `top` down, clear of who stands there. The signs over the
 * heads come in after it, so it looks again while the page is up, and moves only off what stands under it. On a phone it is
 * as narrow as the lesson's (its first still there, 2026-12-23: it lay over the "?" it speaks of).
 */
export function DarkSaid({ top }: { readonly top: number }) {
  const phone = useForm() === "phone", ref = useRef<HTMLDivElement>(null), [x, setX] = useState<number | null>(null);
  const y = top + (phone ? 4 : 12);
  useLayoutEffect(() => {
    const place = (): void => {
      const el = ref.current, box = el?.offsetParent as HTMLElement | null | undefined;
      if (el === null || box === null || box === undefined || box.offsetWidth === 0) return;
      const w = el.offsetWidth, h = el.offsetHeight, stands = drawn(box, box.getBoundingClientRect().width / box.offsetWidth, STANDS);
      const covers = (at: number): boolean => stands.some((s) => s.x < at + w && at < s.x + s.w && s.y < y + h && y < s.y + s.h);
      setX((at) => (at !== null && !covers(at) ? at : Math.round(boardsAt({ w, h }, y, box.offsetWidth, stands))));
    };
    place();
    const timer = setInterval(place, 250);
    return () => clearInterval(timer);
  }, [y]);
  return (
    <div ref={ref} role="status" data-dark-said="" data-words="line" className="tip" style={{ position: "absolute", left: x ?? 0, top: y, visibility: x === null ? "hidden" : "visible", width: "max-content", padding: phone ? "4px 8px" : "8px 16px", border: "var(--stroke) solid var(--line)", borderRadius: "var(--radius)", boxShadow: "var(--shadow-hard)", pointerEvents: "none", zIndex: "var(--z-live)", ...(phone ? { fontSize: 15, lineHeight: 1.15, maxWidth: 176, textWrap: "balance" } : { fontSize: "var(--fs-xl)", lineHeight: 1.2, whiteSpace: "nowrap" }) }}>
      {DARK_SAID}
    </div>
  );
}

/** Every event of a step's log, depth first. */
const events = (log: Committed<Shape>["shown"]): DelveEvent[] => log.flatMap((x) => ("children" in x ? events(x.children) : [x as DelveEvent]));

/** A card on the face dug (the course's `dug`, or `quiet` for a dig made quiet). */
const isDig = (e: DelveEvent): boolean => e.e === "mech" && e.by === COURSE && (e.ev === "dug" || e.ev === "quiet");

/** The hints done once a step is taken: those done before, and each this step did. */
export function hintsAfter(step: Pick<Committed<Shape>, "action" | "shown"> & Partial<Pick<Committed<Shape>, "before">>, done: readonly HintId[]): readonly HintId[] {
  const did = (id: HintId): boolean =>
    id === "lay" ? step.action.t === "lay" || step.action.t === "move"
    : id === "work" ? step.action.t === "work"
    : id === "dig" ? events(step.shown).some(isDig)
    : step.action.t === "lay" && step.before !== undefined && saysDark({ obs: step.before, shown: null, view: null, hintsDone: done });
  return HINT_IDS.filter((h) => done.includes(h) || did(h));
}
