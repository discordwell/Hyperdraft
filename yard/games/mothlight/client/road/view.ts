// What the road's pages read beside core's observation: what the lantern shows on the chart, the choice in front of the
// run with its answers, what waits in the fights ahead, and the way kept for the last page.

import type { CardFaceView, CardId, Game, GameState, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, offerView, relicView, stopAt } from "../../../../packages/core/src/index.ts";
import type { AnswerView as Answers, Passed, Sum, Told } from "../../mechanics/road.ts";
import { answersAt, carried, chartDrawn, choiceAt, choiceHere, foesOf, lightRow, reachOf, roadIn, roadOf, sees, waitingAt, wayOf } from "../../mechanics/road.ts";
import { heldRule, lanternOf, shortHand } from "../../mechanics/wick.ts";

/** An answer's line with the card or the relic it names, whole, so the page can show it. */
export type LineView = Omit<Told, "card" | "relic"> & { readonly card?: CardFaceView; readonly relic?: { readonly relic: RelicId; readonly name: string; readonly text: string } };
export type AnswerView = Omit<Answers, "lines"> & { readonly lines: readonly LineView[] };
export type ChoiceView = { readonly stop: string; readonly kind: "dark" | "wreck"; readonly id: string; readonly name: string; readonly line: string; readonly answers: readonly AnswerView[] };
export type WayView = { readonly act: number; readonly stops: readonly Passed[]; /** Its beacon is lit. */ readonly lit: boolean };
export type RoadView = {
  /** The farthest row the lantern has shown on this act's chart, and how many rows ahead it shows now. */
  readonly row: number;
  readonly reach: number;
  /** A relic keeps the lantern from ever staying lit. */
  readonly never: boolean;
  /** Dark, it takes a card of the next first hand. */
  readonly short: boolean;
  /** What this act's chart is drawn from, the same from its first look to its last. */
  readonly drawn: { readonly seed: number; readonly ways: readonly (readonly [string, string])[] };
  /** What waits in the fights ahead: its signs, and its words for under the pointer. */
  readonly omens: readonly { readonly text: string; readonly sums: readonly Sum[]; readonly bad: boolean }[];
  readonly choice: ChoiceView | null;
  /** The last answer given to such a choice, and the stop it was given at. */
  readonly given: { readonly act: number; readonly stop: string; readonly answer: string } | null;
  /** Who waits at each fight the run knows of, and who comes after, by stop: always the beacon's, the others by the lantern's light. */
  readonly foes: Readonly<Record<string, string>>;
  /** The choice at each dark stop the lantern has shown, by stop. */
  readonly dark: Readonly<Record<string, string>>;
  /** The acts gone through and the one under way. */
  readonly way: readonly WayView[];
  /** Lights the shops have bought. */
  readonly sold: number;
  /** Who won the last fight, on a run that is lost: their ids, which their pictures go by, and their names. */
  readonly lostTo: { readonly foes: readonly string[]; readonly names: readonly string[] } | null;
};

function wayView(game: Game, run: RunState): WayView[] {
  const past = roadOf(run).way.map(w => ({ ...w, lit: true }));
  const map = run.map;
  if (map === undefined || past.some(w => w.act === map.act)) return past;
  return [...past, { act: map.act, stops: wayOf(map), lit: false }];
}

export function roadView(game: Game, state: GameState): RoadView {
  const run = state.run;
  const r = run.mech?.["wick"] ?? null;
  const map = run.map;
  const here = map === undefined ? null : stopAt(map);
  const choosing = state.screen.screen === "board" ? choiceHere(run, r) : null;
  const last = run.lastEncounter;
  return {
    row: lightRow(run, r), reach: reachOf(lanternOf(run).lit), never: heldRule(game, run, "neverLit") !== null, short: shortHand(game, run, roadIn(r).omens.filter((o) => o.fights !== "beacon" || here?.kind === LAST_STOP)), drawn: chartDrawn(run), omens: carried(r, state.screen.screen !== "encounter" ? null : here?.kind === LAST_STOP ? "beacon" : "before", game),
    choice: choosing === null || here === null ? null : {
      stop: here.id, kind: here.kind === "wreck" ? "wreck" : "dark", id: choosing.choice.id, name: choosing.choice.name, line: choosing.choice.line,
      answers: answersAt(game, run, r, here, choosing.choice).map(answer => ({ ...answer, lines: answer.lines.map(({ card, relic, ...line }): LineView => ({
        ...line,
        ...(card === undefined ? {} : { card: offerView(game, { card: card.id as CardId, tier: card.tier }, new Set(), run) }),
        ...(relic === undefined ? {} : { relic: relicView(game, relic as RelicId) }),
      })) })),
    },
    given: roadOf(run).done.at(-1) ?? null,
    foes: Object.fromEntries((map?.stops ?? []).flatMap(stop => { const foes = waitingAt(game, run, r, stop); return foes === null ? [] : [[stop.id, foes]]; })),
    dark: Object.fromEntries((map?.stops ?? []).flatMap(stop => { const choice = stop.kind === "dark" && sees(game, run, r, stop) ? choiceAt(run, stop) : null; return choice === null ? [] : [[stop.id, choice.id]]; })),
    way: wayView(game, run), sold: roadOf(run).sold ?? 0,
    lostTo: state.screen.screen === "over" && run.hp <= 0 && last !== null ? { foes: [...new Set(game.content.cases[last.case]?.enemies.map(slot => slot.enemy))], names: foesOf(game, last.case) } : null,
  };
}
