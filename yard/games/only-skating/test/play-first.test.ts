// What stayed in the line from her last landing lands again only behind a card she plays (`onlyStayed`,
// mechanics/line/payload.ts). The owner, 2026-12-23: "help figure out how to keep the fun but give it some challenge".
import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { PLAY_FIRST } from "../mechanics/line/payload.ts";
import { edit, lineIn } from "./helpers/fight.ts";
import { lineFor, spotFight, viewOf } from "./helpers/spots.ts";
import { legal } from "./helpers/proof.ts";

/** A line whose cards all stayed there from a landing. */
const stayed = (s: GameState): GameState => edit(game, lineFor(s, 40), (es) => void lineIn(game, es.state).cards.forEach((c) => (c.kept = true)));
/** The same, and a card of hers played on top of it. */
const played = (s: GameState): GameState =>
  edit(game, s, (es) => {
    const { cards } = lineIn(game, es.state);
    const { kept: _, ...fresh } = cards[0]!;
    cards.push({ ...fresh, uid: Number(Object.keys(es.run.deck)[1]) });
  });
const endings = (s: GameState): readonly string[] => legal(s).filter((k) => k.startsWith("endTurn:")).map((k) => k.split(":")[1]!);

it("lands what stayed in the line only once she has played a card, and the page says so where a landing would stand", () => {
  const s = stayed(spotFight("a3-seen"));
  expect(new Set(endings(s))).toEqual(new Set(["ride"]));
  expect([viewOf(s).lands, viewOf(s).notYet]).toEqual([[], PLAY_FIRST]);
  const then = played(s);
  expect(new Set(endings(then))).toEqual(new Set(["ride", "land"]));
  expect([viewOf(then).lands.length, viewOf(then).notYet]).toEqual([2, null]);
});
