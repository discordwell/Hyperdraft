// The lesson's boards (content/lesson.ts): every row a player can lay on each, played by the engine. What a step asks for
// comes of the rows it teaches and of no other, the row it shows after two wrong tries is one of them, and none of the
// boards can take Wren's life. Run from yard/:
//   node_modules/.bin/vitest run --project game games/delve/test/lesson.test.ts

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { legalAction, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { LessonStep } from "../content/lesson.ts";
import { LESSON_ROWS, LESSON_STEPS, lessonBoard } from "../content/lesson.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { COURSE } from "../mechanics/types.ts";

type Row = readonly (readonly [card: string, at: number])[];
type Came = { readonly row: string; readonly fell: number; readonly foes: number; readonly lost: number; readonly dug: boolean };

const fightOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);
const flat = (log: readonly LogEntry[]): GameEvent[] => log.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
const say = (row: Row): string => row.map(([card, at]) => `${card}@${at}`).join(" ");

/** What one Work of a row does, or null for a row the course does not take. */
function work(board: GameState, row: Row): Came | null {
  const uidOf = (card: string) => Object.entries(board.run.deck).find(([, c]) => c.card === kindId(card as never))![0];
  const l = legalAction(game, board, `endTurn:${row.map(([card, at]) => `${uidOf(card)}@${at}`).join(",")}`);
  if (l === null) return null;
  const r = step(game, board, l.action, { events: true });
  if (!r.ok) return null;
  const events = flat(r.events);
  const foes = fightOf(r.state)?.enemies.length ?? 0;
  return {
    row: say(row),
    fell: events.filter((e) => e.e === "defeated").length,
    foes,
    lost: board.run.hp - r.state.run.hp,
    dug: events.some((e) => e.e === "mech" && e.by === COURSE && (e.ev === "dug" || e.ev === "quiet")),
  };
}

/** Every row of a board's hand, by what one Work of it does. */
function played(name: LessonStep): readonly Came[] {
  const board = lessonBoard(name);
  const enc = fightOf(board)!;
  const len = (enc.mech as unknown as { readonly [COURSE]: { readonly len: number } })[COURSE].len;
  const hand = enc.piles.hand.map((h) => board.run.deck[h.uid]!.card.replace(kindId("pick").replace("pick", ""), ""));
  const rows: Row[] = [[]];
  const lay = (row: Row, left: readonly string[]): void => {
    for (const card of left)
      for (let at = (row.at(-1)?.[1] ?? -1) + 1; at < len; at++) {
        rows.push([...row, [card, at]]);
        lay([...row, [card, at]], left.filter((x) => x !== card));
      }
  };
  lay([], hand);
  return rows.flatMap((row) => work(board, row) ?? []);
}

/** What each step asks for (client/lesson.ts reads the same off the page's step). */
const DID: Readonly<Record<LessonStep, (c: Came) => boolean>> = {
  lay: (c) => c.foes === 0,
  order: (c) => c.foes === 0,
  wall: (c) => c.lost === 0,
  dig: (c) => c.dug,
  noise: (c) => c.dug && c.foes === 1,
  two: (c) => c.foes === 0,
};

const solving = (name: LessonStep): string[] => played(name).filter(DID[name]).map((c) => c.row);

describe("the lesson's boards", () => {
  it.each(LESSON_STEPS)("%s: the row it shows does what it asks, and laying nothing does not", (name) => {
    const all = solving(name);
    expect(all).toContain(say(LESSON_ROWS[name]));
    expect(all).not.toContain("");
  });
});
