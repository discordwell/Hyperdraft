// T5 r7 p1 fixer (2026-12-20): regression tests for the defects the round's fixer mended that the triage's file
// (probes-t5-r7.test.ts) does not hold. Each fails without its fix.
//
// - finding 3 (LN663): Bell-Metal Bearings gave the first spin trick each turn one more spin, so one 540 with nothing
//   arranged was a 720. Built as the owner gave it: the second trick of a kind in a turn puts one more of that kind.
// - finding 14: the codex arm said a blessing "wakes" when its debt went, though a codex blessing works from the taking;
//   and a let-go never named the feat that paid it.
// - finding 16 (ask T7-act3-ending, LN634): a won run ended on "The run is won." with no closing: core's last act plays
//   its `ending`, and the pack gave Act 3 a closing.

import { describe, expect, it } from "vitest";
import type { Game, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER } from "../content/keys.ts";
import type { Bar, DebtRun, Kind } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, barOf } from "../mechanics/types.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { endTurn, fightOf, flat, play } from "./helpers/fight.ts";
import { FX, fixture, foesOn, handUid, lineState, plantFight, plantHand, playIn, withTuning } from "./helpers/fixture.ts";

/** A planted fight of `key` whose hand is these cards, played in order; the bar after. */
function barAfter(cards: readonly string[], opts: FightOpts = {}, key: string = FX.rail, game: Game = fixture): Bar {
  const s: GameState = plantHand(game, plantFight(key, [...STARTER, ...cards], opts, game), cards);
  for (const k of cards) playIn(game, s, handUid(game, s, k));
  return { ...lineState(game, s).bar };
}

describe("finding 3 (LN663): Bell-Metal Bearings gives a third of a kind on the second trick of it in a turn", () => {
  const bearings: FightOpts = { parts: ["bell_metal_bearings"] };

  it("one 540 alone puts three spins with the Bearings: no 720 from one card with nothing arranged", () => {
    expect(barAfter(["five_forty"], bearings)).toEqual(barOf({ spin: 3 }));
  });

  it("two grinds in a turn put a third: the Bearings serve every kind", () => {
    expect(barAfter(["fifty_fifty", "boardslide"], bearings)).toEqual(barOf({ grind: 3 }));
    expect(barAfter(["fifty_fifty", "boardslide"])).toEqual(barOf({ grind: 2 }));
  });

  it("a third trick of the kind adds no more than its own print", () => {
    expect(barAfter(["fifty_fifty", "boardslide", "long_rail"], bearings)).toEqual(barOf({ grind: 6 }));
  });
});

// ---- finding 14: the let-go's words ---------------------------------------------------------------------------------------

/** A debt to the Carver owed, with Frenzy, the blessing it brought. */
const owing = (r: DebtRun): DebtRun => ({
  ...r,
  blessings: [{ id: "frenzy", god: "spin" as Kind, act: 1, debt: 1, awake: false }],
  owed: [{ id: 1, god: "spin" as Kind, blessing: "frenzy", act: 1, from: "stash" }],
  nextId: 2,
});

/** A 900 (four spins: the 720) played and landed on the first foe, owing the Carver; the debt's words of that turn. */
function landedOwing(g: Game): { readonly ev: string; readonly told: string }[] {
  let s = plantHand(g, fightOf(g, FX.rail, ["nine_hundred", "ollie", "ollie", "ollie", "ollie"], { debt: owing }), ["nine_hundred"]);
  s = play(g, s, handUid(g, s, "nine_hundred")).state;
  const r = endTurn(g, s, `land:${foesOn(g, s)[0]}`);
  return flat(r.events as unknown as LogEntry[]).flatMap((e) => (e.e === "mech" && e.by === DEBT ? [{ ev: e.ev, told: e.told ?? "" }] : []));
}

describe("finding 14: a let-go names the feat that paid, and only the session arm says a blessing wakes", () => {
  it("session: the Carver lets the debt go for the 720, and Frenzy wakes", () => {
    const said = landedOwing(fixture);
    expect(said.find((x) => x.ev === DEBT_EV.letGo)?.told).toMatch(/lets the debt go for the 720\./);
    expect(said.some((x) => x.ev === DEBT_EV.woke)).toBe(true);
  });

  it("codex: the debt goes for the 720, and nothing says a blessing wakes (it has worked since she took it)", () => {
    const codex = withTuning({ bargain: "codex" }, fixture, { bargain: "codex" });
    const said = landedOwing(codex);
    expect(said.find((x) => x.ev === DEBT_EV.letGo)?.told).toMatch(/lets the debt go for the 720\./);
    expect(said.some((x) => x.ev === DEBT_EV.woke)).toBe(false);
  });
});

// ---- finding 16 (ask T7-act3-ending): a won run ends on Act 3's closing -----------------------------------------------------

describe("finding 16 (LN634): until core holds a fourth act, Act 3's closing is the run's ending", () => {
  it("the last act carries the seam's closing as its ending, which core plays once its boss closes, and no closing", () => {
    const last = game.content.acts[game.content.acts.length - 1]!;
    expect(last.ending?.length ?? 0).toBeGreaterThan(0);
    expect(last.closing).toBeUndefined();
    expect(game.content.acts[0]!.closing?.length ?? 0, "Act 1 still closes on its own scene").toBeGreaterThan(0);
  });
});
