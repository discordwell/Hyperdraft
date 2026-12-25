// Who waits with the act's boss (2026-12-22; dig on; mechanics/noise/waits.ts), in the pack's own acts: what one more
// does, when he comes in and where he stands, what he costs the test players, and that a run saved before him goes on.

import { describe, expect, it } from "vitest";
import type { ActNo, EncSim, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, observe, startEncounter } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { NoiseView } from "../mechanics/noise/index.ts";
import { actSends, noise, oneMore, oneMoreWords, sendAhead, waitsView } from "../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import type { NoiseRun, NoiseState, Wait } from "../mechanics/types.ts";
import { NOISE } from "../mechanics/types.ts";
import { edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const WOLF = "delve_wolf";
const wolf = (level: number): Wait => ({ kind: WOLF, level });

/** A fight of the act entered with `run` as the noise's run state, on a deck of braces. */
function enter(n: number, run: NoiseRun): GameState {
  const deck = Array.from({ length: 20 }, () => ({ card: kindId("brace"), upgraded: false, tier: 1 }));
  const s: GameState = { ...cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 3)), screen: { screen: "board" } };
  s.run.act = run.act as ActNo;
  s.run.mech = { ...s.run.mech, [NOISE]: run as unknown as Json };
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: fightId(n), soured: false, street: null });
  return s;
}

const viewOf = (s: GameState): NoiseView => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("no fight");
  return v.mech![NOISE] as unknown as NoiseView;
};
const kindsOf = (s: GameState): string[] => read(s, game).enc.enemies.map((e) => e.enemy as string);
const runOf = (s: GameState): NoiseRun => s.run.mech![NOISE] as unknown as NoiseRun;
/** The fight one blow from won, with these arrivals told and not in. */
const told = (s: GameState, ...levels: number[]): GameState =>
  edit(s, (es: EncSim) => {
    const n = es.enc.mech![NOISE] as unknown as NoiseState;
    n.told = levels.map((level) => ({ kind: n.sends, level, due: es.enc.turn + 5 }));
  }, game);

describe("who waits with the act's boss (rule noise.waits)", () => {

  // Regression (a fresh player, 2026-12-23): with a Lake Eel waiting for the Mason, a winning Work's tip promised a Crawler
  // beside him ("goes on ahead and waits with the Mason"), and what came was the Eel, heavier: the view named the boss alone.
  it("the page says what each who goes on makes of him who waits, and that is who waits once the fight is won", () => {
    const [one, two, three] = [1, 2, 3].map((level) => waitsView(game, enter(2, { act: 1, count: 0, waits: wolf(level) }).run)!) as [NonNullable<ReturnType<typeof waitsView>>, NonNullable<ReturnType<typeof waitsView>>, NonNullable<ReturnType<typeof waitsView>>];
    const won = (run: NoiseRun, ...levels: number[]) => {
      const s = told(enter(2, run), ...levels);
      const es = read(s, game);
      const then = noise.run!.close!(es, es.enc.mech![NOISE]!, runOf(s) as unknown as Json) as unknown as NoiseRun;
      return { joins: viewOf(s).joins, waits: waitsView(game, { ...s.run, mech: { ...s.run.mech, [NOISE]: then as unknown as Json } }) };
    };
    const first = won({ act: 1, count: 0 }, 1);
    expect([first.joins, first.waits]).toEqual([[null], one]);
    const heavier = won({ act: 1, count: 0, waits: wolf(1) }, 1, 1);
    expect(heavier.joins).toEqual([{ was: one, who: two }, { was: two, who: three }]);
    expect(heavier.waits).toEqual(three);
    expect(won({ act: 1, count: 0 }, 1, 1).joins).toEqual([null, { was: one, who: two }]);
    expect(viewOf(told(enter(7, { act: 1, count: 0 }), 1)).joins).toEqual([]);
  });

  it("one woken between fights stands in the next fight from its first turn, strikes from the second, and is gone from the run once it is won", () => {
    const run = cloneState(enter(2, { act: 1, count: 5, waits: wolf(2) })).run;
    const one = { kind: actSends(game, run), level: 1 };
    expect(oneMoreWords(game, run, oneMore(game, run, one, 2, "next"), "next")).toBe("A Starving Wolf (16 health) goes to wait in the next fight");
    sendAhead(run, one, 2, "next");
    expect(oneMoreWords(game, run, oneMore(game, run, one, 2, "next"), "next")).toBe("The Starving Wolf waiting in the next fight comes with 26 health, not 16, and each hit 4 harder");
    sendAhead(run, one, 2, "next");
    const held = run.mech![NOISE] as unknown as NoiseRun;
    expect(held).toEqual({ act: 1, count: 5, waits: wolf(2), next: wolf(3) });

    // Regression (counted at the doors of whole Hard runs, 2026-12-22): he came in as turn 2 started and struck on turn 3,
    // so a fight won by then never felt what an event had woken.
    const s = enter(2, held);
    expect(viewOf(s).told).toEqual([]);
    expect(kindsOf(s)).toEqual([WOLF, ...kindsOf(enter(2, { act: 1, count: 5 }))]);
    const es = read(s, game);
    expect(noise.run!.close!(es, es.enc.mech![NOISE]!, held as unknown as Json)).toMatchObject({ waits: wolf(2) });
    expect(noise.run!.close!(es, es.enc.mech![NOISE]!, held as unknown as Json)).not.toHaveProperty("next");
  });
});

// 2026-12-23, as asked, from a first player's run (the Mason at 689 fell to the first Work, and the Eel nine digs had fed
// never came in): "who waits with the act's boss steps in front of him at the start of turn 2, as now, OR as soon as the
// boss has lost half his health, in the middle of her Work, whichever comes first."
describe("who waits steps in as soon as the boss has lost half his health (rule noise.waits)", () => {
  const EEL = "delve_eel", MASON = "delve_maren";
  /** A boss with the Eel waiting beside him; each Pick hits for 5. */
  const fight = (boss: Omit<FoePut, "key"> & { readonly key?: string }, row: Row, o: { readonly nobody?: true; readonly before?: (es: EncSim) => void } = {}): FoeFight =>
    foeFight([{ key: "maren", ...boss }], row, { before: (es) => {
      const n = es.enc.mech![NOISE] as unknown as NoiseState;
      if (o.nobody !== true) n.told = [{ kind: EEL, level: 1, due: NOISE_TUNING.waitTurn, waited: "boss" }];
      o.before?.(es);
    } });
  /** The turn as it was shown: whom each hit struck, by its place in the line of those who came, and who stands after it. */
  const played = (f: FoeFight) => {
    const { hits, next, said } = asShown(f);
    const order = [...new Set(hits.map(([foe]) => foe))];
    return { struck: hits.map(([foe]) => (foe === f.foes[0] ? "boss" : `other${order.indexOf(foe)}`)), next, said };
  };
  const PICKS: Row = ["pick", "pick", "pick", "pick"];

  it("at half exactly he steps in, and the rest of the Work lands on him; he acts from the next turn on", () => {
    const { struck, next } = played(fight({ full: 20 }, PICKS));
    expect(struck).toEqual(["boss", "boss", "other1", "other1"]);
    const [eel, mason] = read(next, game).enc.enemies;
    expect([eel!.enemy, mason!.enemy, mason!.hp]).toEqual([EEL, MASON, 10]);
    expect(eel!.maxHp - eel!.hp).toBe(10);
    // Just in as the Work ran, he sat out the foes' turn after it, and strikes in this one.
    expect([read(next, game).enc.turn, eel!.justIn]).toEqual([2, false]);
    expect(viewOf(next).told).toEqual([]);
  });
});
