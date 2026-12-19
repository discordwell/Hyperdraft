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
// Where a hint stands (the G2 fight unit, 2026-12-12): on the ground right of Work, on the course's row, the one room of
// the fight's page that holds no figure, number, card or control while the course is shorter than its cap. What each
// names stands to its left on that row (the blocks, Work, the seam's face on the last block), and its arrow points there.
// A fight with no room there (a course at its cap) shows none.

import type { ReactNode } from "react";
import type { Committed, Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import type { Observation } from "../../../packages/core/src/index.ts";
import { COURSE } from "../mechanics/types.ts";
import type { DelveEvent, DelveObs, Hint, HintId, Model, Shape } from "./shape.tsx";
import { HERO, HINT_IDS } from "./shape.tsx";
import type { FightLayout } from "./table.tsx";
import { EDGE, pageObs } from "./table.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { sayFor } from "./phone/words.tsx";

/** Each hint's words and where it points, by id (shape.tsx `HINT_IDS`), in the order they show. */
export const HINTS: Readonly<Record<HintId, Omit<Hint, "id">>> = {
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
 * A hint by its id when this is its moment, else null. `opening`: the first fight's first turn, before any Work (a turn
 * past it was reached by a Work, so the hints to lay and to press Work are done by then whatever the save kept).
 */
function momentOf(id: HintId, o: DelveObs, opening: boolean): Hint | null {
  switch (id) {
    case "lay":
      return opening && o.row.length === 0 ? { id, ...HINTS.lay } : null;
    case "work":
      return opening && o.row.length > 0 ? { id, ...HINTS.work } : null;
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
 * the hand can dig.
 */
export function hintNow(m: Pick<Model, "obs" | "shown" | "view" | "hintsDone">): Hint | null {
  const o = pageObs(m);
  if (o === null || o.turn === null || (m.view?.fired ?? 0) > 0 || !firstFightOf(o.inner)) return null;
  const done = m.hintsDone ?? [];
  const screen = o.inner.screen;
  const opening = screen.view === "encounter" && screen.turn <= 1;
  for (const id of HINT_IDS) {
    if (done.includes(id)) continue;
    const h = momentOf(id, o, opening);
    if (h !== null) return h;
  }
  return null;
}

/** Every event of a step's log, depth first. */
const events = (log: Committed<Shape>["shown"]): DelveEvent[] => log.flatMap((x) => ("children" in x ? events(x.children) : [x as DelveEvent]));

/** A card on the face dug (the course's `dug`, or `quiet` for a dig made quiet). */
const isDig = (e: DelveEvent): boolean => e.e === "mech" && e.by === COURSE && (e.ev === "dug" || e.ev === "quiet");

/** The hints done once a step is taken: those done before, and each this step did. */
export function hintsAfter(step: Pick<Committed<Shape>, "action" | "shown">, done: readonly HintId[]): readonly HintId[] {
  const did = (id: HintId): boolean => (id === "lay" ? step.action.t === "lay" : id === "work" ? step.action.t === "work" : events(step.shown).some(isDig));
  return HINT_IDS.filter((h) => done.includes(h) || did(h));
}

/** The gap from Work to a hint, and a hint's least and most width. */
const HINT_GAP = 16;
export const HINT_W = { least: 160, most: 300 } as const;

/**
 * Where a hint stands on the fight's page: the ground right of Work, on the course's row, from the cells' top to their
 * foot; null where that room is narrower than a hint (a course at its cap).
 */
export function hintRoom(l: Pick<FightLayout, "work" | "course" | "size">): Rect | null {
  const x = l.work.x + l.work.w + HINT_GAP;
  const w = Math.min(HINT_W.most, l.size.w - EDGE - x);
  return w < HINT_W.least ? null : { x, y: l.course.y + l.course.marks, w, h: l.course.cell };
}

/** The arrow toward what a hint names: the blocks, Work and the seam's face stand at the room's left, the hand under it. */
const ARROW: Readonly<Record<"hand" | "work" | "face" | "block", string>> = { hand: "↓", work: "←", face: "←", block: "←" };
/** On a phone the hint stands between the course's last block and Work (phone/fight.tsx `hint`): Work is on its right. */
const PHONE_ARROW: Readonly<Record<"hand" | "work" | "face" | "block", string>> = { ...ARROW, work: "→" };

/**
 * A hint drawn in its room (`hintRoom`, which the fight's layout gives), its arrow toward what it names: a note in the
 * tooltip's inks, which takes no press and holds no control. As a fight opens it waits for Wren and fades in with her
 * parts, on the shell's own clock (presence.ts `arrivedStyle`), so it never pops in and the page rests once it is in: a
 * fade of its own (the Web Animations API) still ran when the frames photographed the page, and two photographs of one
 * page differed (the G2 fight unit, 2026-12-12).
 */
export function HintMark(props: { readonly hint: Hint; readonly at: Rect }): ReactNode {
  const arrived = useArrived(HERO);
  const phone = useForm() === "phone";
  const kind = useInputKind();
  const { at, hint } = props;
  const arrow = (phone ? PHONE_ARROW : ARROW)[typeof hint.at === "string" ? hint.at : "block"];
  return (
    <div data-hint-room={hint.id} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, display: "flex", alignItems: "center", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      <div role="note" data-hint={hint.id} style={{ display: "inline-flex", alignItems: "center", gap: 8, maxWidth: "100%", boxSizing: "border-box", padding: "6px 12px", background: "var(--tip)", color: "var(--on-tip)", border: "var(--stroke-hair) solid var(--line)", borderRadius: 8, fontSize: "var(--fs-md)", lineHeight: 1.3, ...(phone ? { padding: "4px 8px", gap: 6, fontSize: 13 } : {}), ...arrivedStyle(arrived) }}>
        <span aria-hidden="true" style={{ flex: "none", fontSize: "var(--fs-lg)", lineHeight: 1 }}>
          {arrow}
        </span>
        <span aria-hidden="true" style={{ flex: "none", display: "inline-flex" }}>
          <Glyph name="hint" size={18} />
        </span>
        <span>{sayFor(kind, hint.words)}</span>
      </div>
    </div>
  );
}
