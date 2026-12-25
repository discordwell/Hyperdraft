// The bosses' own rules, each played: what its sign, the card held and End turn say is what happens. Every number here is read off
// the page before the play and off the fight after it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, createLog, dealtAct, newRun, relicId, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { BACK, beastsIn } from "../../mechanics/beasts.ts";
import type { Tried } from "../engine.tsx";
import { engine } from "../engine.tsx";
import { STARTS } from "../starts.ts";
import { intentOf, traitChips } from "../table.tsx";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
/** At the boss, with ten of one card and more health than anything here takes. */
function facing(fight: string, card = "cut", more: Partial<GameState["run"]> = {}): GameState {
  const state = newRun(game, { seed: seed(3), difficulty: "hard", relics: [], deck: Array.from({ length: 10 }, () => ({ card, upgraded: false })) } as never);
  Object.assign(state.run, { act: Number(fight[1]), hp: 900, maxHp: 900, relics: [], ...more });
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight as never, soured: false, street: null });
  // The boss alone, without who comes in on Hard.
  Object.assign(enc(state), { waves: [] });
  // Every fight begins in some Shell; what the blows take is counted off her health.
  enc(state).player.block = 0;
  return state;
}
const page = (state: GameState): Tried => engine.observe(state) as Tried;
const seen = (state: GameState) => {
  const { screen } = page(state);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen;
};
const does = (state: GameState, key: Parameters<typeof engine.step>[1]): GameState => {
  const r = engine.step(state, key);
  if (!r.ok) throw new Error(`refused: ${key}`);
  return r.state;
};
const keyOf = (state: GameState, which: "endTurn" | "play") => engine.legal(page(state)).find((l) => l.action.t === which)!.key;
const plays = (state: GameState): GameState => does(state, keyOf(state, "play"));
const ends = (state: GameState): GameState => does(state, keyOf(state, "endTurn"));
/** The same, with this much Might and energy for as many cards as it takes. */
const strong = (state: GameState, might: number): GameState => {
  enc(state).player.statuses.grit = might;
  enc(state).player.energy = 9;
  return state;
};
const hp = (state: GameState): number => enc(state).enemies[0]!.hp;

describe("the Dor and its ball", () => {
  const ball = (state: GameState) => beastsIn(seen(state))!.ball!;
  const moves = (state: GameState): string => seen(state).enemies[0]!.intent!.action as string;

  it("a card shows where it leaves the ball, and leaves it there", () => {
    let state = strong(facing("a1_dor"), 0);
    for (let n = 0; n < 4; n++) {
      const key = keyOf(state, "play"), had = ball(state), before = hp(state), said = page(state), to = said.balls![key as string]!;
      state = does(state, key);
      expect(hp(state)).toBe(said.tries![key as string]![1]);
      expect(ball(state).n).toBe(to);
      expect(had.n - to).toBe(Math.min(had.n, before - hp(state)));
    }
  });

  it("with the last of the way done the ball goes over it once that turn, and the card says for how much", () => {
    let state = strong(facing("a1_dor"), 40);
    const key = keyOf(state, "play"), { weight } = ball(state), said = page(state), was = hp(state);
    expect(said.heeds![key as string]).toMatchObject({ sign: "ball", n: weight });
    state = does(state, key);
    expect(hp(state)).toBe(said.tries![key as string]![1]);
    const first = was - hp(state), then = hp(state);
    state = plays(state);
    expect(first - (then - hp(state))).toBe(weight);
  });

  it("it comes back every turn, heavier, and over her if she left it: End turn and what it means to do say so", () => {
    let state = facing("a1_dor");
    const weights: number[] = [];
    for (let n = 0; n < 4; n++) {
      const { back, far, n: at, weight } = ball(state), reaches = at + back >= far, was = state.run.hp;
      const hits = seen(state).enemies[0]!.intent!.parts.filter((p) => p.part === "hit"), costs = page(state).ends!(null)!;
      expect(hits.some((p) => p.part === "hit" && p.perHit === weight)).toBe(reaches);
      state = ends(state);
      expect(was - state.run.hp).toBe(hits.reduce((sum, p) => sum + (p.part === "hit" ? p.perHit * p.hits : 0), 0));
      expect([costs.least, costs.most]).toEqual([was - state.run.hp, was - state.run.hp]);
      expect(ball(state).n).toBe(Math.min(far, at + back));
      weights.push(weight);
    }
    expect(weights).toEqual([...weights].sort((a, b) => a - b));
    expect(new Set(weights).size).toBe(4);
  });

  it("enough damage before the turn ends and it does not reach her: the move over its head is another one at once", () => {
    let state = strong(facing("a1_dor"), 6);
    expect(moves(state)).toBe("over");
    state = plays(plays(state));
    expect(moves(state)).toBe("rolls");
    const was = state.run.hp;
    expect(ends(state).run.hp).toBe(was);
  });
});

describe("Forty-legs", () => {
  const left = (state: GameState): number => seen(state).enemies[0]!.traits!.find((t) => (t.id as string) === "pairsLeft")!.n!;
  const blow = (state: GameState) => seen(state).enemies[0]!.intent!.parts.find((p) => p.part === "hit");
  const move = (state: GameState): string => seen(state).enemies[0]!.intent!.action as string;

  it.each([["a pinch", 0], ["a great blow", 60]])("%s takes off one pair, and the card says how many are left", (_, might) => {
    let state = strong(facing("a1_forty"), might);
    const all = left(state);
    for (const n of [all - 1, all - 2, all - 3]) {
      const key = keyOf(state, "play");
      expect(page(state).heeds![key as string]).toMatchObject({ sign: "pairs", n });
      state = does(state, key);
      expect(left(state)).toBe(n);
      expect(blow(state)).toMatchObject({ hits: n });
    }
  });

  it("it hits her once for each pair, as its sign says and End turn", () => {
    let state = facing("a1_forty");
    for (let n = 0; n < 6; n++) {
      const hit = blow(state), was = state.run.hp, { least, most } = page(state).ends!(null)!;
      if (hit?.part === "hit") expect(hit.hits).toBe(left(state));
      state = ends(state);
      expect(was - state.run.hp).toBe(hit?.part === "hit" ? hit.hits * hit.perHit : 0);
      expect([least, most]).toEqual([was - state.run.hp, was - state.run.hp]);
      state = strong(state, 0);
      state = plays(plays(state));
    }
  });

  it("with none left it does not attack, and sheds: as many grow back as the sign says", () => {
    let state = facing("a1_forty");
    for (let n = 0; n < 40 && left(state) > 0; n++) {
      state = strong(state, 0);
      state = enc(state).piles.hand.length === 0 ? ends(state) : plays(state);
      enc(state).enemies[0]!.hp = 300;
    }
    expect(move(state)).toBe("sheds");
    const part = seen(state).enemies[0]!.intent!.parts.find((p) => p.part === "mech"), was = state.run.hp;
    state = ends(state);
    expect(state.run.hp).toBe(was);
    expect(left(state)).toBe(part!.part === "mech" ? part!.n : -1);
  });
});

describe("the Upholsterer and the Shell she names", () => {
  const wants = (state: GameState): number | null => beastsIn(seen(state))!.measure?.n ?? null;
  const names = (state: GameState): number => seen(state).enemies[0]!.intent!.parts.flatMap((p) => (p.part === "mech" && p.ev === "names" ? [p.n] : []))[0]!;
  const wearing = (state: GameState, shell: number): GameState => { enc(state).player.block = shell; return state; };

  it("what her move names stands for the end of the next turn, and nothing for the first", () => {
    let state = facing("a2_upholsterer");
    expect(wants(state)).toBeNull();
    for (let n = 0; n < 4; n++) {
      const named = names(state);
      state = ends(state);
      expect(wants(state)).toBe(named);
    }
  });

  it.each([0, 9, -5])("%i Shell off what she named costs that much health beside her blow", (off) => {
    let state = ends(facing("a2_upholsterer"));
    const has = wants(state)! + off;
    state = wearing(state, has);
    const blow = seen(state).enemies[0]!.intent!.parts.reduce((sum, p) => sum + (p.part === "hit" ? p.perHit * p.hits : 0), 0), cost = page(state).ends!(null)!, was = state.run.hp;
    expect(cost.misfit ?? 0).toBe(Math.abs(off));
    expect(was - ends(state).run.hp).toBe(Math.max(0, blow - has) + Math.abs(off));
    expect(cost.least).toBe(was - ends(state).run.hp);
  });

  it("a card held shows what is still missing after it, and it is so", () => {
    let state = wearing(ends(facing("a2_upholsterer", "plate")), 0);
    for (let n = 0; n < 3; n++) {
      const key = keyOf(state, "play"), then = page(state).ends!([key])!.misfit ?? 0;
      state = plays(state);
      expect(page(state).ends!(null)!.misfit ?? 0).toBe(then);
      expect(then).toBe(Math.abs(enc(state).player.block - wants(state)!));
    }
  });
});

describe("the Porter and her relics", () => {
  const ALL = ["wedge", "horn", "blanket", "shirt", "fare"].map(relicId), HIS = ALL.filter((r) => r !== "fare");
  const met = (card = "cut", relics = ALL): GameState => facing("a2_porter", card, { relics: [...relics], hp: 400 });
  const off = (state: GameState): readonly string[] => page(state).run.relics.filter((r) => r.off === true).map((r) => r.relic);
  const backs = (state: GameState) => engine.legal(page(state)).filter((l) => l.action.t === "mech" && l.action.payload.startsWith(BACK));
  const takes = (state: GameState, relic: string): GameState => does(state, backs(state).find((l) => l.action.t === "mech" && l.action.payload === `${BACK}${relic}`)!.key);
  const holds = (state: GameState): number => (enc(state).mech!["moult"] as unknown as { readonly holds: number }).holds;
  const lost = (state: GameState): number => enc(state).enemies[0]!.maxHp - hp(state);

  it("he has all of them on from the start but the one her cards are made by, and they are still hers", () => {
    const state = met();
    expect(off(state)).toEqual(HIS);
    expect(beastsIn(seen(state))!.carried).toMatchObject({ relics: HIS, owes: 0 });
    expect(state.run.relics).toEqual(ALL);
    // Horn is off her: her shell holds what it holds without it.
    expect(holds(state)).toBe(holds(met("cut", [])));
    expect(backs(state)).toEqual([]);
  });

  it("a card says how much is left to the next one, and it is so; the damage that does it gets her one", () => {
    let state = strong(met(), 8), each = seen(state).enemies[0]!.traits!.find((t) => (t.id as string) === "toNext")!.n!, got = 0;
    for (let n = 0; n < 5; n++) {
      const key = keyOf(state, "play"), said = page(state).heeds![key as string]!;
      state = does(state, key);
      const now = Math.floor(lost(state) / each);
      expect(said).toMatchObject(now > got ? { sign: "loosens", n: now - got } : { sign: "carries", n: each * (now + 1) - lost(state) });
      got = now;
      expect(beastsIn(seen(state))!.carried!.owes).toBe(got);
      expect(backs(state)).toHaveLength(got > 0 ? HIS.length : 0);
    }
    expect(got).toBeGreaterThan(0);
  });

  it("the one she takes is the one that works again, and no other can be taken until he owes her one more", () => {
    let state = strong(met(), 30);
    const without = holds(state);
    state = takes(plays(state), "horn");
    expect(off(state)).toEqual(HIS.filter((r) => r !== "horn"));
    expect(holds(state)).toBe(holds(facing("a2_upholsterer", "cut", { relics: [relicId("horn")] })));
    expect(holds(state)).not.toBe(without);
    expect(backs(state)).toEqual([]);
  });

  it("one great blow gets her as many as it is deep, and never more than he has", () => {
    const state = plays(strong(met(), 300));
    expect(beastsIn(seen(state))!.carried!.owes).toBe(HIS.length);
    expect(seen(state).enemies[0]!.traits!.some((t) => (t.id as string) === "toNext")).toBe(false);
  });

  it("when he falls they are all hers again, and what a won fight pays by them is paid", () => {
    const won = (relics: readonly string[]): number => { const state = met("cut", relics.map(relicId)); enc(state).enemies[0]!.hp = 1; const then = plays(state); expect(then.screen.screen).not.toBe("encounter"); expect(then.run.relics).toEqual(relics); return then.run.hp; };
    expect(won(["wedge", "shirt"])).toBeGreaterThan(won(["wedge"]));
  });
});

describe("Loy, card for card", () => {
  it.each(["cut", "plate", "crusher", "under"])("the sign with a card pointed at is the sign once it is played: %s", (card) => {
    const state = facing("a3_loy_you", card), key = keyOf(state, "play");
    const told = page(state).after!(key)!.enemies[0]!.intent;
    expect(told).toEqual(seen(plays(state)).enemies[0]!.intent);
    expect(told).not.toEqual(seen(state).enemies[0]!.intent);
  });
});

describe("Loy, your squire", () => {
  const signs = (e: ReturnType<typeof seen>["enemies"][number]) => intentOf(e.intent, false, e.traits)!.chips.map((c) => `${c.glyph} ${c.n}`);
  it("how hard turn five will be stands over Loy from the first turn on, and with the card pointed at as it would be then", () => {
    const state = facing("a3_loy_squire");
    enc(state).player.block = 60;
    const key = engine.legal(page(state)).find((l) => l.action.t === "play" && (state.run.deck[l.action.card]!.card as string) === "offer")!.key;
    const now = signs(seen(state).enemies[0]!), told = page(state).after!(key)!.enemies[0]!;
    expect(now.slice(-2)[0]).toBe("inTurns 4");
    expect(signs(told)).toEqual(signs(seen(does(state, key)).enemies[0]!));
    expect(signs(told).at(-1)).not.toBe(now.at(-1));
  });
  it("what she has handed over is one sign at Loy's feet, with its number", () => {
    const state = facing("a3_loy_squire");
    enc(state).player.block = 60;
    const key = engine.legal(page(state)).find((l) => l.action.t === "play" && (state.run.deck[l.action.card]!.card as string) === "offer")!.key;
    const at = (s: GameState) => traitChips(seen(s).enemies[0]!).filter((c) => c.glyph === "offers").map((c) => c.n), after = does(state, key);
    expect([at(state), at(after)]).toEqual([[0], [60 - enc(after).player.block]]);
  });
});

it("every boss has a way to be opened at his door: ?start=", () => {
  const doors = Object.values(STARTS).map((opens) => { const { run } = opens(1), at = run.map!.stops.find((x) => x.id === run.map!.at)!; expect(run.map!.stops.find((x) => x.id === at.to[0])!.kind).toBe(LAST_STOP); return dealtAct(game.content.acts.find((a) => a.act === run.act)!, run).boss.fallback; });
  expect(doors.sort()).toEqual(Object.values(game.content.cases).filter((c) => c.tier === "boss").map((c) => c.id).sort());
});
