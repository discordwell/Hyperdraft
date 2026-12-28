// The first turns of a fight (KEPT.md: bug 9, ruling 40): what they may take of him, that a big blow is told before, and that
// the first room of a run can be won unhurt. What a thing winds up for is what it then hits for: as-shown.test.ts.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { encounterState, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { PIECES, pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import { MAY_COST, ROOMS, leastLoss, openingOf } from "../players/openings.ts";
import { act, cageIn, edit, endTurn } from "./helpers/cage-fixture.ts";

const FULL = game.content.economy.maxHp;
/** What a run is dealt: what stands in a room one hand long is asleep and hits nobody. */
const DEALT = PIECES.filter((p) => p.kind !== "probe" && caseDataOf(game, pieceCaseId(p)).oneHand === undefined);
const enter = (key: string, difficulty: "regular" | "hard", seed = 1): GameState =>
  encounterState(game, { caseId: pieceCaseId({ key }), difficulty, soured: false, deck: game.content.starterDeck.map((card) => ({ card, upgraded: false, tier: 0 })), relics: [], flags: [], hp: FULL }, seed);

/** The room with health for every turn of it. */
const long = (key: string, difficulty: "regular" | "hard"): GameState => edit(enter(key, difficulty), (es) => void (es.run.hp = es.run.maxHp = 900), game);

/** What each of a room's first four turns takes of him with nothing played and nothing shut in. */
function takes(key: string, difficulty: "regular" | "hard"): readonly number[] {
  let s = long(key, difficulty);
  const took: number[] = [];
  // One that walks into the cage by itself is out of a burst cage again, and hits harder for it.
  while (took.length < 4 && s.screen.screen === "encounter" && cageIn(s, game).inCage.length === 0) {
    const { hp } = s.run;
    s = endTurn(s, "press", game).state;
    took.push(hp - s.run.hp);
  }
  return took;
}

describe.each(["regular", "hard"] as const)("on %s", (difficulty) => {
  // 2026-12-22 to 12-25: everybody in a room wound up on turn one and struck together on turn two, for 43 to 68 of his 70 health.
  it("no room of Act 3 takes a fifth of his health on turn one, none has a second turn that takes much over half of it, and Act 1's take no more than three eighths on any of their first four", () => {
    const over = DEALT.filter((p) => p.kind !== "boss").flatMap((p) => {
      const took = takes(p.key, difficulty), [one = 0, two = 0] = took;
      return (p.act === 3 && one > FULL / 5) || two > 0.6 * FULL || (p.act === 1 && Math.max(...took) > (3 * FULL) / 8) ? [`${p.key}: ${took}`] : [];
    });
    expect(over).toEqual([]);
  });

  it.each([["SCP-106", "a2_rot"], ["SCP-2662", "a3_first_out"]])("%s says its hardest blow a whole turn before it, in a turn it hits nobody", (name, key) => {
    let s = long(key, difficulty);
    const seen = Array.from({ length: 6 }, () => {
      const { screen } = observe(game, s), parts = screen.view === "encounter" ? screen.enemies.find((e) => e.name === name)!.intent!.parts : [];
      s = endTurn(s, "press", game).state;
      return { hits: parts.reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0), winds: parts.flatMap((p) => (p.part === "mech" && p.ev === "winds" ? [p.n] : []))[0] };
    });
    const most = Math.max(...seen.map((x) => x.hits)), at = seen.findIndex((x) => x.hits === most);
    expect(seen[at - 1]).toEqual({ hits: 0, winds: most });
  });
});

// A blow no play could have stopped does not come on turn one: under the best play a room costs nothing there, and a Hard fight
// what one Duck stops. The Control Room: 2026-12-22, both guards shot on turn one, and seven runs that came in with little ended there.
describe("turn one on Hard", () => {
  const OPENINGS = 5, STATES = 250;

  it.each(ROOMS.filter((p) => p.act === 1 && (takes(p.key, "hard")[0] ?? 0) > 0).map((p) => [p.key, p] as const))("%s takes no health that a play could not have saved", (_, p) => {
    const lost = Array.from({ length: OPENINGS }, (_x, nth) => leastLoss(game, openingOf(game, p, nth, "hard"), STATES, "chosen", MAY_COST(p)).loss);
    expect(lost.filter((n) => n > MAY_COST(p)).length).toBeLessThan(2);
  });

  it("the Control Room leaves a play that loses no more than one Duck stops, a held door's price counted", () => {
    const p = ROOMS.find((x) => x.key === "a2_late")!, duck = 5;
    expect(Array.from({ length: OPENINGS }, (_, nth) => leastLoss(game, openingOf(game, p, nth, "hard"), STATES, "counted", duck).loss).filter((n) => n > duck)).toEqual([]);
  });
});

it.each(game.content.acts[0]!.coldOpens)("a run's first room can be won without a scratch on Hard with the deck he starts with: %s", (id) => {
  const player = makeBot(game, { bot: "t2" });
  const clean = [1, 2, 3, 4, 5, 6].some((seed) => {
    let s = enter(id.slice("beast_".length), "hard", seed);
    player.reset();
    for (let i = 0; i < 400 && s.screen.screen === "encounter"; i++) s = act(s, player.decide(observe(game, s), publicModel(game, s)).key, game).state;
    return s.screen.screen !== "encounter" && s.screen.screen !== "over" && s.run.hp >= FULL;
  });
  expect(clean).toBe(true);
});
