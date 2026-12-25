// What beasts of the later rooms do that is no blow in its turn, each set off by what a strong hand does on turns 1 and 2: the
// Barber-Surgeon sews up whoever ends a turn in Shell, the Master Gunner fires as it falls, the Thumb-splitter's arm comes down at her
// first card, the Headsman cuts whoever is hurt the worst, the Petitioner fastens on a thick shell. Of each: the rule, its sign, and that what the page says it costs is what it costs.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { actionId, createLog, encSim, legalActions, newRun, observe, seed, showMove, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { costAfter, endCost } from "../mechanics/ends.ts";
import { beastsIn } from "../mechanics/beasts.ts";
import type { MoultView } from "../mechanics/moult.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
/** A fight, her deck these cards, all in her hand, so much Shell on her and more health than anything here takes. */
function facing(fight: string, cards: readonly string[], shell = 30, n = 4): GameState {
  const state = newRun(game, { seed: seed(n), difficulty: "hard", deck: cards.map((card) => ({ card, upgraded: false })) } as never);
  Object.assign(state.run, { act: Number(fight[1]), relics: [], hp: 200, maxHp: 200 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight as never, soured: false, street: null });
  // The foes have the health of Hard, and nobody comes in or hits once more: a rule is the same on both.
  Object.assign(state.run, { difficulty: "regular" });
  Object.assign(enc(state).player, { energy: 9, block: shell });
  Object.assign(enc(state), { waves: [] });
  return state;
}
const foe = (state: GameState, kind: string) => enc(state).enemies.find((e) => (e.enemy as string).startsWith(kind))!;
const seen = (state: GameState) => {
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen;
};
/** The signs that stand on it, and what it is about to do. */
const signs = (state: GameState, kind: string): readonly string[] => { const e = seen(state).enemies.find((x) => (x.enemy as string).startsWith(kind))!; return (e.traits ?? []).map((t) => t.id as string); };
const shows = (state: GameState, kind: string): string => foe(state, kind).intent!.action as string;
type Which = (a: ReturnType<typeof legalActions>[number]["action"]) => boolean;
function does(state: GameState, which: Which): GameState {
  const found = legalActions(game, state).find(({ action }) => which(action));
  if (found === undefined) throw new Error("not to be done");
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
}
const card = (state: GameState, name: string, uid?: number): Which => (a) => a.t === "play" && state.run.deck[a.card]!.card === (name as never) && (uid === undefined || a.target === uid);
const play = (state: GameState, name: string, uid?: number): GameState => does(state, card(state, name, uid));
const MOULTS: Which = (a) => a.t === "mech", ENDS: Which = (a) => a.t === "endTurn";
const moult = (state: GameState): GameState => does(state, MOULTS);
const ended = (state: GameState): GameState => does(state, ENDS);
/** What the page says it costs her to do this and end her turn, and what it costs. */
function cost(state: GameState, which: Which): { readonly said: number; readonly is: number } {
  const said = costAfter(game, state, legalActions(game, state).find(({ action }) => which(action))!.key)!;
  expect(said.least).toBe(said.most);
  return { said: said.most, is: state.run.hp - ended(does(state, which)).run.hp };
}

describe("The Stag", () => {
  /** In the turn it throws her, with so much Shell on. */
  const thrown = (shell: number): GameState => {
    const state = facing("a1_stag", ["plate", "plate", "plate", "plate"], shell);
    const stag = foe(state, "stag");
    // Its third move, as its order has it.
    stag.cursor.taken = 3;
    showMove(encSim({ game, state, log: createLog(false) }), stag.uid, actionId("throws"));
    return state;
  };
  const cast = (state: GameState): number => (enc(state).mech!["moult"] as unknown as { cast: number }).cast;

  it("throws at her the shell she has moulted out of, and it hits for what is in it", () => {
    const worn = thrown(20), out = moult(worn);
    expect([shows(worn, "stag"), shows(out, "stag"), cast(out)]).toEqual(["throws", "tosses", 20]);
    expect(cost(worn, MOULTS)).toEqual({ said: 20, is: 20 });
    // New Shell stops it as it stops any blow, and the old one is gone.
    const least = cost(out, card(out, "plate"));
    expect([least.is, least.said]).toEqual([20 - enc(play(out, "plate")).player.block, least.is]);
    expect(cast(ended(out))).toBe(0);
  });

  it("throws her when she wears as much as lies there", () => {
    const out = moult(thrown(12)), dressed = play(play(out, "plate"), "plate"), on = enc(dressed).player.block;
    expect([on >= 12, shows(dressed, "stag"), dressed.run.hp - ended(dressed).run.hp]).toEqual([true, "throws", on]);
  });
});

describe("Barber-Surgeon", () => {
  const start = (shell: number) => facing("a3_chair", ["cut", "plate", "plate"], shell);
  const button = (state: GameState) => (seen(state).mech!["moult"] as unknown as MoultView).moult, costs = (state: GameState): number => button(state).health, gives = (state: GameState): number => button(state).might;
  /** She has ended her turn, and has so much Shell on in the next. */
  const next = (state: GameState, shell = 60): GameState => { const after = ended(state); Object.assign(enc(after).player, { energy: 9, block: shell }); return after; };

  it("sews her up as she ends a turn with Shell on, and the next moult costs 1 health for each Might it gives, once", () => {
    const sewn = next(start(60)), torn = moult(sewn);
    expect([shows(start(60), "barber"), signs(sewn, "barber").includes("sewn"), costs(sewn)]).toEqual(["sews", true, gives(sewn)]);
    expect([sewn.run.hp - torn.run.hp, enc(torn).player.statuses.grit, signs(torn, "barber").includes("sewn")]).toEqual([gives(sewn), gives(sewn), false]);
  });

  it("has nothing to sew on one who ends her turn Soft: a moult on turn 1 answers it", () => {
    const soft = moult(start(60)), after = next(soft);
    // It does not smell the moult either.
    expect([shows(soft, "barber"), costs(after), after.run.hp - moult(after).run.hp]).toEqual(["trims", 0, 0]);
  });

  it("costs nothing once it is dead, and she is sewn up once in a fight", () => {
    const sewn = next(start(60));
    foe(sewn, "barber").hp = 1;
    const freed = play(sewn, "cut", foe(sewn, "barber").uid);
    expect([costs(freed), freed.run.hp - moult(freed).run.hp]).toEqual([0, 0]);
    const twice = next(next(start(60))), after = next(moult(twice));
    expect([costs(twice), twice.run.hp - moult(twice).run.hp]).toEqual([gives(twice), gives(twice)]);
    expect([shows(after, "barber"), costs(after)]).toEqual(["trims", 0]);
  });

  it("sews on each limb it takes and hits once more a turn for it, and with one hand when it uses the razor", () => {
    const blows = (state: GameState): number => seen(state).enemies.find((e) => (e.enemy as string).startsWith("barber"))!.intent!.parts.reduce((n, p) => n + (p.part === "hit" ? p.hits : 0), 0);
    let state = moult(start(60)); const was: (readonly [string, number])[] = [];
    for (let i = 0; i < 4; i++) { was.push([shows(state, "barber"), blows(state)]); state = next(state, 200); state.run.hp = 200; }
    // She has a limb left when it has taken all but one, and grows none back unless she moults.
    expect(was).toEqual([["trims", 1], ["trims", 2], ["trims", 3], ["razor", 1]]);
    const grown = next(moult(state), 200);
    expect([shows(grown, "barber"), blows(grown), signs(grown, "barber").includes("sewnOn")]).toEqual(["trims", 5, true]);
  });

  it("is counted in what a moult is said to cost her", () => {
    const sewn = next(start(60)), { said, is } = cost(sewn, MOULTS);
    expect(said).toBe(is);
    expect(is - cost(next(moult(start(60))), MOULTS).is).toBe(gives(sewn));
  });
});

describe("Master Gunner", () => {
  const gunner = (state: GameState): number => foe(state, "master_gunner").uid;
  /** Before it, so much Shell on her and Might: it has loaded once as she comes in, or twice more with each turn she lets go by. */
  const start = (cards: readonly string[], shell: number, turns = 0): GameState => {
    let state = facing("a3_embrasure", cards, 200, 1);
    for (let i = 0; i < turns; i++) { state = ended(state); }
    foe(state, "doorhead").hp = 0.5;
    enc(state).enemies = enc(state).enemies.filter((e) => (e.enemy as string) === "master_gunner");
    foe(state, "master_gunner").hp = 1;
    Object.assign(enc(state).player, { energy: 9, block: shell });
    // Nothing is healed for the fight that is won here.
    Object.assign(state.run, { difficulty: "hard" });
    return state;
  };
  const loaded = (state: GameState): number => seen(state).enemies[0]!.traits!.find((t) => (t.id as string) === "loaded")!.n!;

  it("fires as it falls in the turn it is to fire, and Shell stops of it what it can", () => {
    const full = start(["cut", "plate"], 45, 2);
    expect([shows(full, "master"), signs(full, "master").includes("primed"), loaded(full)]).toEqual(["fires", true, 60]);
    const dead = step(game, full, legalActions(game, full).find(({ action }) => card(full, "cut", gunner(full))(action))!.action);
    expect(dead.ok && full.run.hp - dead.state.run.hp).toBe(15);
  });

  it("does not on a turn it loads; and does once a moult has made it fire", () => {
    const loads = start(["cut", "plate"], 45);
    expect([shows(loads, "master"), signs(loads, "master").includes("primed")]).toEqual(["loads", false]);
    const shed = moult(loads), n = loaded(shed);
    expect([shows(shed, "master"), signs(shed, "master").includes("primed")]).toEqual(["lunge", true]);
    for (const [state, lost] of [[loads, 0], [shed, n]] as const) {
      const dead = step(game, state, legalActions(game, state).find(({ action }) => card(state, "cut", gunner(state))(action))!.action);
      expect(dead.ok && state.run.hp - dead.state.run.hp).toBe(lost);
    }
  });
});

describe("Master Gunner and her old shell", () => {
  const fires = (state: GameState): number => seen(state).enemies.find((e) => (e.enemy as string) === "master_gunner")!.intent!.parts.reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0);
  const claw = (state: GameState): number => seen(state).enemies.find((e) => (e.enemy as string) === "master_gunner")!.traits!.find((t) => (t.id as string) === "loaded")!.n!;

  it("fires at once with half of what she throws off, and with nothing of it once she has used it up", () => {
    const state = facing("a3_battery", ["topple", "plate"], 30), full = claw(state), shed = moult(state);
    expect([shows(shed, "master"), claw(shed) - full, fires(shed)]).toEqual(["lunge", 15, full + 15]);
    const used = play(shed, "topple");
    expect([claw(used), fires(used)]).toEqual([full, full]);
  });

  it("loads an old shell that still lies there as her turn ends", () => {
    const state = facing("a3_battery", ["plate"], 0);
    (enc(state).mech as unknown as Record<string, { cast: number }>)["moult"]!.cast = 21;
    const full = claw(state), after = ended(state);
    // Half of 21, and 20 of its own beside it.
    expect([claw(after) - full, (enc(after).mech as unknown as Record<string, { cast: number }>)["moult"]!.cast]).toEqual([20, 0]);
    // With nothing lying there it loads its own, and says how much.
    const bare = facing("a3_battery", ["plate"], 0), { text, nothing } = seen(bare).enemies.find((e) => (e.enemy as string) === "master_gunner")!.intent!;
    expect([full, text, nothing]).toEqual([claw(bare) + 10, `Loads: ${claw(bare)} in the claw`, null]);
  });
});

/** The owner, 2026-12-24: the best play has to be fun. Nothing that is kept past a fight is worth more to whoever stays in one that is won. */
describe("Staying in a fight that is won", () => {
  const held = (state: GameState): Record<string, number> => (enc(state).mech as unknown as Record<string, Record<string, number>>)["moult"]!;
  it("heals nothing by Eat the Old Shell but what the last blows took", () => {
    const whole = facing("a2_men", ["eat"], 0);
    whole.run.hp = 100;
    Object.assign(held(whole), { cast: 60, dusk: 100 });
    expect(play(whole, "eat").run.hp).toBe(100);
    for (const [hurt, cast, back] of [[14, 60, 14], [14, 9, 9]] as const) {
      const bitten = facing("a2_men", ["eat"], 0);
      bitten.run.hp = 100;
      Object.assign(held(bitten), { cast, dusk: 100 + hurt });
      expect(play(bitten, "eat").run.hp).toBe(100 + back);
    }
  });

  it("heals nothing by the Barber-Surgeon, however many limbs he takes", () => {
    let state = facing("a3_stall", ["plate"], 200);
    state.run.hp = 100;
    for (let i = 0; i < 2; i++) { state = ended(state); Object.assign(enc(state).player, { block: 200 }); }
    expect(state.run.hp).toBeLessThanOrEqual(100);
  });

  it("is paid by the Shell Buyer's Token for the first moult, and for no greater one after it", () => {
    const paid = (after: number): number => {
      const state = facing("a1_watchman", ["cut", "plate"], 20);
      state.run.relics = ["token"] as never;
      const out = moult(state), gold = out.run.gold;
      if (after > 0) Object.assign(held(out), { shedMost: after });
      enc(out).enemies.forEach((e) => { e.hp = 1; });
      const foes = enc(out).enemies;
      expect(foes).toHaveLength(1);
      return does(out, card(out, "cut", foes[0]!.uid)).run.gold - gold;
    };
    expect(paid(60)).toBe(paid(0));
  });
});

describe("Thumb-splitter", () => {
  /** Its arm is back, and she has so much Shell on. */
  const back = (shell: number, cards: readonly string[] = ["cut", "plate", "plate"]): GameState => {
    const state = ended(facing("a2_thumb", cards, 0));
    Object.assign(enc(state).player, { energy: 9, block: shell });
    Object.assign(state.run, { hp: 200 });
    return state;
  };
  const thumb = (state: GameState): number => foe(state, "thumb_splitter").uid;

  it("says on turn 1 that the first card of the next brings the arm down", () => {
    const first = facing("a2_thumb", ["cut", "plate"]);
    expect([shows(first, "thumb"), signs(first, "thumb").includes("atFirst")]).toEqual(["folds", true]);
    // Then nothing she does sets it off.
    const played = play(first, "cut", thumb(first));
    expect([shows(played, "thumb"), first.run.hp - played.run.hp]).toEqual(["folds", 0]);
    expect([shows(back(60), "thumb"), signs(back(60), "thumb").includes("atFirst")]).toEqual(["blow", true]);
  });

  it("brings it down at the first card, when that is done, and not again as the turn ends", () => {
    // Fist 26, bang 26: the Shell of the card itself is on before the fist lands (30, all she holds), and 4 are left for the bang.
    const state = back(25), hit = play(state, "plate");
    expect([enc(hit).player.block, hit.run.hp, signs(hit, "thumb").includes("atFirst")]).toEqual([0, 178, false]);
    expect([play(hit, "plate").run.hp, ended(hit).run.hp]).toEqual([178, 178]);
  });

  it("waits for a card: a moult brings nothing down, and the first card after it does, on the Soft body it leaves", () => {
    const state = back(25), shed = moult(state);
    expect([state.run.hp - shed.run.hp, shows(shed, "thumb"), signs(shed, "thumb").includes("atFirst")]).toEqual([0, "blow", true]);
    expect(shed.run.hp - play(shed, "cut", thumb(shed)).run.hp).toBe(52);
  });

  // Hand players, 2026-12-24: fed, it was given two more cards and then a moult, and the arm came down at once where the page had said that the other fist would come.
  it("is not set off by what she plays while it eats: a moult that calls the meal off brings nothing down but what the page says", () => {
    const state = back(25, ["chew", "cut", "plate", "plate"]), fed = play(play(play(state, "chew", thumb(state)), "cut", thumb(state)), "plate");
    expect(fed.run.hp).toBe(200);
    expect(seen(fed).enemies[0]!.traits!.find((t) => t.id === "smells_moult")!.says).toBe("If you moult this turn, it stops eating and makes its move after all: Fist, bang, 52 damage.");
    const shed = moult(fed);
    expect([shed.run.hp, shows(shed, "thumb"), ended(shed).run.hp]).toEqual([200, "blow", 148]);
    const { said, is } = cost(fed, MOULTS);
    expect(said).toBe(is);
  });

  it("does nothing sooner to one who does nothing, and is dead before it falls if her first card kills it", () => {
    const state = back(200);
    expect(ended(state).run.hp).toBe(200);
    const weak = back(0);
    foe(weak, "thumb_splitter").hp = 1;
    const done = step(game, weak, legalActions(game, weak).find(({ action }) => card(weak, "cut", thumb(weak))(action))!.action);
    expect(done.ok && done.state.run.hp).toBe(200);
  });

  it("is counted, before she lets go of the card, in what the card costs her", () => {
    for (const shell of [0, 10, 25]) for (const which of [(s: GameState) => card(s, "plate"), (s: GameState) => card(s, "cut", thumb(s)), () => MOULTS]) {
      const state = back(shell);
      if (which(state) === MOULTS && shell === 0) continue;
      const { said, is } = cost(state, which(state));
      expect(said).toBe(is);
    }
  });
});

describe("Headsman", () => {
  const start = (hp: number, shell = 25): GameState => { const state = facing("a3_chair", ["cut", "cut", "plate"], shell); state.run.hp = hp; return state; };
  const on = (state: GameState) => { const { cuts } = beastsIn(seen(state))!; return cuts === null ? null : [cuts.on === "her" ? "her" : foe(state, "barber").uid === cuts.on ? "barber" : "?", cuts.n]; };
  const barber = (state: GameState): number => foe(state, "barber").uid;

  it("cuts her as it sways where nobody has lost any health, past her Shell, and says so", () => {
    const state = start(200);
    expect([shows(state, "headsman"), on(state)]).toEqual(["sways", ["her", 14]]);
    // The 9 of each of them stay on her Shell.
    expect(ended(state).run.hp).toBe(186);
  });

  it("cuts the foe beside it where that one has lost more than she has", () => {
    const state = start(198), hit = play(state, "cut", barber(state)), after = ended(hit);
    expect([shows(state, "headsman"), shows(hit, "headsman"), on(hit)]).toEqual(["sways", "spares", ["barber", 14]]);
    expect([after.run.hp, foe(hit, "barber").hp - foe(after, "barber").hp]).toEqual([198, 14]);
  });

  it("cuts her where both have lost as much, and itself it does not count", () => {
    const even = play(start(194), "cut", foe(start(194), "barber").uid), own = play(start(194), "cut", foe(start(194), "headsman").uid);
    for (const state of [even, own]) expect([shows(state, "headsman"), on(state)]).toEqual(["sways", ["her", 14]]);
  });

  it("holds to whom it said as the turn ends, whatever the others then do to her", () => {
    // Bare, the Barber's 9 come first and make hers the deeper wound.
    const state = start(196, 0), hit = play(state, "cut", barber(state)), after = ended(hit);
    expect([on(hit)![0], foe(hit, "barber").hp - foe(after, "barber").hp]).toEqual(["barber", 14]);
  });

  it("is counted in what a card is said to cost her", () => {
    for (const hp of [200, 197, 190]) {
      const state = start(hp), { said, is } = cost(state, card(state, "cut", barber(state)));
      expect(said).toBe(is);
    }
  });
});

describe("Petitioner", () => {
  const start = (shell: number): GameState => facing("a3_petitions", ["cut", "cut", "plate"], shell);
  /** What the Courser's run leaves of her in so much Shell, and no more than that. */
  const ran = (shell: number): number => Math.max(0, 27 - shell);

  it("fastens on her as she ends a turn in 25 Shell or more, and drinks at once, past it; its sign says so as soon as she wears it", () => {
    const thin = start(24), thick = play(thin, "plate"), after = ended(thick), worn = enc(thick).player.block;
    expect(worn).toBeGreaterThanOrEqual(25);
    expect([shows(thin, "petitioner"), shows(thick, "petitioner"), shows(after, "petitioner")]).toEqual(["waves", "sucks", "sucks"]);
    expect([thick.run.hp - after.run.hp - ran(worn), signs(thick, "petitioner").includes("deep"), signs(after, "petitioner").includes("fast"), signs(after, "petitioner").includes("deep")]).toEqual([12, true, true, false]);
  });

  it("leaves her alone in 24", () => {
    const thin = start(24), after = ended(thin);
    expect([thin.run.hp - after.run.hp - ran(24), shows(after, "petitioner"), signs(after, "petitioner").includes("deep")]).toEqual([0, "waves", true]);
  });

  it("alone with her it does not come of itself, and killed it is off her", () => {
    const state = start(10); foe(state, "courser").hp = 1;
    const alone = play(state, "cut", foe(state, "courser").uid);
    expect([enc(alone).enemies.length, shows(ended(alone), "petitioner")]).toEqual([1, "waves"]);
    const on = ended(play(start(24), "plate")); foe(on, "petitioner").hp = 1;
    expect(enc(play(on, "cut", foe(on, "petitioner").uid)).enemies.map((e) => e.enemy as string)).toEqual(["courser"]);
  });
});

describe("A cast that stands in front of her", () => {
  /** Hers stands, and she has nothing on; the one looked at makes this move. */
  function behind(fight: string, kind: string, move: string): GameState {
    const state = play(moult(facing(fight, ["rope", "cut", "cut"], 60)), "rope");
    Object.assign(foe(state, kind).intent!, { action: move, hesitate: false });
    return state;
  }
  const takes = (state: GameState): number => (seen(state).mech!["moult"] as unknown as MoultView).stand!.hp;
  const costs = (state: GameState) => { const { least, most } = endCost(game, state)!, after = ended(state); return { said: [least, most], is: state.run.hp - after.run.hp, cast: takes(state) - takes(after) }; };

  it("takes nothing of what the Vinegaroon sprays, and all of what its claws do", () => {
    const own = (move: string) => { const state = behind("a3_kennels", "vinegaroon", move); foe(state, "courser").hp = 1; return costs(play(state, "cut", foe(state, "courser").uid)); };
    expect(own("sprays")).toEqual({ said: [45, 45], is: 45, cast: 0 });
    expect(own("claws")).toEqual({ said: [0, 0], is: 0, cast: 39 });
  });

  it("takes nothing of what the Petitioner drinks", () => {
    const state = behind("a3_petitions", "petitioner", "sucks"); foe(state, "courser").hp = 1;
    expect(costs(play(state, "cut", foe(state, "courser").uid))).toEqual({ said: [12, 12], is: 12, cast: 0 });
  });
});
