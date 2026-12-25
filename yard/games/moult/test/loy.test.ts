// The last of Perkin Loy, both ways, and the shell he takes of hers. A player on Hard broke the last shell with nothing left
// to hit with, and ended the turn: he is still there on her next, which she has whole, and only then does letting him be
// count (2026-12-23). And Loy got into a cast of 8 where she had shed far bigger ones.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, enemyDef, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { LEFT } from "../content/story.ts";
import type { BeastsView } from "../mechanics/beasts.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
const act = (state: GameState, t: "play" | "mech" | "endTurn"): GameState => {
  const found = legalActions(game, state).find(({ action }) => action.t === t);
  if (found === undefined) throw new Error(`no ${t}`);
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error(`refused: ${t}`);
  return done.state;
};
/** The fight with Loy, her hand all attacks, energy enough, and Loy's health at `hp`. On Regular: on Hard each move of Loy's hits once more. */
function facing(hp: number, relics: readonly string[] = [], jars: readonly string[] = []): GameState {
  const state = newRun(game, { seed: seed(5), difficulty: "regular", relics, deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  Object.assign(state.run, { act: 3, favors: jars });
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a3_loy" as never, soured: false, street: null });
  enc(state).player.energy = 9;
  enc(state).enemies[0]!.hp = hp;
  return state;
}
/** One Cut into the last of his shells. */
function undone(relics: readonly string[] = []): GameState {
  const state = facing(1, relics);
  const { loy } = (enc(state).mech as unknown as { moult: { beasts: { loy: { shells: string[]; at: number } } } }).moult.beasts;
  loy.at = loy.shells.length - 1;
  const after = act(state, "play");
  expect(enc(after).enemies.map((e) => e.enemy)).toEqual(["loy"]);
  return after;
}
const ended = (state: GameState) => ({ over: state.screen.screen !== "encounter", dead: state.run.flags.includes(LEFT.dead), left: state.run.flags.includes(LEFT.alive), health: state.run.hp });

describe("Loy with no shell left", () => {
  it("is still there, if she broke it with her last attack and the turn is over", () => {
    const state = undone();
    enc(state).player.energy = 0;
    const next = act(state, "endTurn");
    expect(enc(next).enemies.map((e) => e.enemy)).toEqual(["loy"]);
    expect(ended(next)).toEqual({ over: false, dead: false, left: false, health: state.run.hp });
  });
  it("goes, if she has a whole turn with him and does not hit him", () => {
    const state = undone(), { hp } = state.run;
    expect(ended(act(act(state, "endTurn"), "endTurn"))).toEqual({ over: true, dead: false, left: true, health: hp });
  });
  it("dies, if she hits him, on that turn or on the one before", () => {
    expect(ended(act(undone(), "play"))).toMatchObject({ over: true, dead: true, left: false });
    expect(ended(act(act(undone(), "endTurn"), "play"))).toMatchObject({ over: true, dead: true, left: false });
  });
  it("is not killed by what comes by itself as her turn ends", () => {
    const state = undone(["lodger"]);
    enc(state).player.block = 20;
    const shed = act(state, "mech");
    expect(ended(act(act(shed, "endTurn"), "endTurn"))).toMatchObject({ over: true, dead: false, left: true });
  });
  it("shows no blow, and on her whole turn with him that he leaves", () => {
    const shown = (state: GameState) => {
      const { screen } = observe(game, state);
      if (screen.view !== "encounter") throw new Error("no fight");
      const [{ intent, traits }] = screen.enemies as unknown as [{ intent: { parts: { text?: string }[] }; traits?: unknown[] }];
      return { says: intent.parts.map((p) => p.text), traits: traits ?? [] };
    };
    const state = undone();
    expect(shown(state)).toEqual({ says: ["Loy is beaten and will not strike again. Next turn you can kill Loy, or let Loy go"], traits: [] });
    expect(shown(act(state, "endTurn"))).toEqual({ says: ["Any hit kills Loy. End your turn without one and Loy goes"], traits: [] });
  });
});

it("Loy takes the biggest cast she has left, not the last", () => {
  let state = act(facing(1), "play");
  expect(enc(state).enemies[0]!.enemy).toBe("loy_open");
  for (const shell of [30, 8]) {
    enc(state).player.block = shell;
    state = act(act(state, "mech"), "endTurn");
  }
  expect(enc(state).enemies[0]).toMatchObject({ enemy: "loy_cast", hp: 30 });
});

it("a cast she has used up is not one she has left: the sign says what lies there, and that is what Loy gets", () => {
  // By hand: "Runs for your old shell, 66 Shell" where 14 lay there (2026-12-23).
  let state = act(facing(1), "play");
  enc(state).player.block = 30;
  state = act(state, "mech");
  const { moult } = enc(state).mech as unknown as { moult: { cast: number; moults: number } };
  expect(moult.cast).toBe(30);
  // Claws broken off it, one after the other.
  moult.cast = 6;
  const signs = (x: GameState): readonly string[] => { const { screen } = observe(game, x); return screen.view === "encounter" ? (screen.enemies[0]!.traits ?? []).map((t) => `${t.name}, ${t.n}`) : []; };
  expect(signs(state)).toContain("Runs for your old shell, 6");
  state = act(state, "endTurn");
  enc(state).player.block = 8;
  state = act(state, "mech");
  expect(signs(state)).toContain("Runs for your old shell, 8");
  expect(enc(act(state, "endTurn")).enemies[0]).toMatchObject({ enemy: "loy_cast", hp: 8 });
});

describe("a cast that stands in front of her", () => {
  type Casts = { stand: { hp: number; of: number } | null; cast: number; shut: { foe: number; hp: number; of: number; open: boolean }[]; beasts: { loy: { shells: string[]; at: number } } };
  const casts = (state: GameState): Casts => (enc(state).mech as unknown as { moult: Casts }).moult;
  /** Out in the open after the King's, all her cards Stand It Up, and this much Shell in the cast before her. */
  const behind = (shell: number, state = act(act(facing(1), "play"), "endTurn")): GameState => {
    enc(state).player.block = shell;
    allOf(state, "stand");
    enc(state).player.energy = 9;
    return act(act(state, "mech"), "play");
  };
  /** The Shell the sign says there will be in the cast as he gets into it; null where he runs for a shell of his own. */
  const told = (state: GameState): number | null => { const s = signsOn(state)["toCast"]; return s?.n ?? null; };

  it("is the one he takes in the open, with all that is in it, and his boathook goes past it to her", () => {
    // She dressed behind 84 Shell on his turn in the open, and he did nothing about it (2026-12-23, by hand).
    const state = behind(84), { hp } = state.run;
    // Soft she would set out the hurdle, and it halves this too.
    expect(told(state)).toBe(84);
    enc(state).player.block = 5;
    expect(casts(state)).toMatchObject({ stand: { hp: 84 }, cast: 0 });
    expect(enc(state).enemies[0]!.intent!.action).toBe("takes_cast");
    expect(signsOn(state)["toCast"]).toMatchObject({ name: "Runs for the old shell in front of you", n: 84, says: "Loy gets into it as this turn ends, with 84 Shell in it." });
    // Over his head the same number stands beside the boathook.
    const { screen } = observe(game, state);
    expect(screen.view === "encounter" && screen.enemies[0]!.intent!.parts).toMatchObject([{ part: "hit", perHit: 30 }, { part: "mech", ev: "takes_cast", n: 84, text: "pulls on your old shell" }]);
    const next = act(state, "endTurn");
    expect(enc(next).enemies[0]).toMatchObject({ enemy: "loy_cast", hp: 84 });
    expect(casts(next).stand).toBeNull();
    expect(next.run.hp).toBe(hp - 25);
  });
  it("comes before one that lies there, and that one is left", () => {
    let state = behind(84);
    casts(state).cast = 90;
    state = act(state, "endTurn");
    expect(enc(state).enemies[0]).toMatchObject({ enemy: "loy_cast", hp: 84 });
    expect(casts(state)).toMatchObject({ stand: null, cast: 90 });
  });
  // The card says that he hits nothing else until it breaks. His first hit came out of it to her for 25 (by hand, 2026-12-24).
  it("holds him in, and his first hit with him", () => {
    const state = facing(300), { hp } = state.run;
    enc(state).player.block = 4;
    casts(state).shut = [{ foe: enc(state).enemies[0]!.uid, hp: 200, of: 200, open: false }];
    const next = act(state, "endTurn");
    expect(next.run.hp).toBe(hp);
    expect(casts(next).shut[0]!.hp).toBeLessThan(200);
  });
  it("is safe while he is in a shell", () => {
    const next = act(behind(84, facing(300)), "endTurn");
    expect(enc(next).enemies[0]!.enemy).toBe("loy_king");
    expect(casts(next).stand).not.toBeNull();
  });
  // On Hard the boathook struck twice as Loy took it, and the second stroke was on it: 60 on the sign, and 40 in it a turn later (2026-12-25).
  it.each((["regular", "hard"] as const).flatMap((difficulty) => ([[0, 20], [0, 60], [0, 90], [0, 200], [1, 60], [1, 130], [1, 131], [1, 260]] as const).map(([at, shell]) => [at, shell, difficulty] as const)))("meets the shell that comes down first, and the sign has counted it: shell %i, %i Shell, %s", (at, shell, difficulty) => {
    let state = facing(1);
    Object.assign(state.run, { hp: 9000, maxHp: 9000 });
    if (at === 1) {
      state = inThird();
      Object.assign(casts(state).beasts.loy, { at });
      const enemy = casts(state).beasts.loy.shells[at]!;
      Object.assign(enc(state).enemies[0]!, { enemy, intent: { action: enemyDef(game.content, enemy as never).pattern.actions.at(-1)!.id, hesitate: false } });
    }
    Object.assign(state.run, { difficulty });
    allOf(state, "cut");
    state = behind(shell, act(state, "play"));
    const says = told(state), [here] = enc(state).enemies;
    expect(here!.enemy).toBe("loy_open");
    let next = act(state, "endTurn");
    // Out of the King's he has the boathook to come, on her next turn.
    if (at === 0) { expect(told(next)).toBe(says); next = act(next, "endTurn"); }
    expect(enc(next).enemies[0]!.enemy === "loy_cast" ? enc(next).enemies[0]!.hp : null).toBe(says);
  });
});

it("Loy in the Porter has her relics on, blows get them back one by one, and when it breaks they are all hers again", () => {
  type Fought = { holds: number; beasts: BeastsView & { loy: { shells: string[] } } };
  let state = facing(1, ["wedge", "horn", "shirt"]);
  Object.assign(state.run, { hp: 900, maxHp: 900 });
  (enc(state).mech as unknown as { moult: Fought }).moult.beasts.loy.shells[1] = "loy_porter";
  const off = (x: GameState): readonly string[] => observe(game, x).run.relics.filter((r) => r.off === true).map((r) => r.relic);
  const holds = (x: GameState): number => (enc(x).mech as unknown as { moult: Fought }).moult.holds, whole = holds(state), hers = [...state.run.relics];
  const cuts = (x: GameState): GameState => { enc(x).player.energy = 9; return act(x, "play"); };
  state = cuts(state);
  expect(off(state)).toEqual([]);
  while (enc(state).enemies[0]!.enemy === "loy_open") state = act(state, "endTurn");
  expect(enc(state).enemies[0]!.enemy).toBe("loy_porter");
  expect(off(state)).toEqual(hers);
  expect(holds(state)).not.toBe(whole);
  enc(state).player.statuses.grit = 15;
  state = act(cuts(state), "mech");
  expect(off(state)).toHaveLength(hers.length - 1);
  enc(state).enemies[0]!.hp = 1;
  state = act(state, "endTurn");
  // He has had his turn in it, so now it breaks.
  Object.assign(enc(state).enemies[0]!, { hp: 1, block: 0 });
  state = cuts(state);
  expect(enc(state).enemies[0]!.enemy).toBe("loy_open");
  expect(off(state)).toEqual([]);
  expect(holds(state)).toBe(whole);
});

it("only the blow that broke a shell is lost on Loy, not the next card's", () => {
  // Met by hand: what she had put off till tomorrow went to Loy with her moult and broke the King's shell, and the Crusher after it did nothing.
  const state = facing(20);
  Object.assign((enc(state).mech as unknown as { moult: object }).moult, { due: 50, dueHurts: true });
  enc(state).player.block = 12;
  const out = act(state, "mech"), hp = enc(out).enemies[0]!.hp;
  expect(enc(out).enemies[0]!.enemy).toBe("loy_open");
  expect(enc(act(out, "play")).enemies[0]!.hp).toBeLessThan(hp);
});

it("between the shells one turn is free, and she meets every one of them", () => {
  // He struck on one turn in three, and a good deck ran him past all but the King's (2026-12-23).
  let state = facing(1);
  Object.assign(state.run, { hp: 900, maxHp: 900 });
  const met: string[] = [], free: string[] = [];
  for (let turn = 0; turn < 12 && state.screen.screen === "encounter" && enc(state).enemies[0]!.enemy !== "loy"; turn++) {
    const [foe] = enc(state).enemies;
    // All she could want to do to him, in his shell and out of it.
    if (foe!.enemy !== "loy_open") { if (met.at(-1) !== foe!.enemy) met.push(foe!.enemy); foe!.hp = 1; foe!.block = 0; }
    enc(state).player.statuses.grit = 200;
    enc(state).player.energy = 9;
    // Into her own he gets the same turn, and that one she meets whole: there these blows of 200 stop.
    while (["loy_open", foe!.enemy].includes(enc(state).enemies[0]!.enemy) && legalActions(game, state).some(({ action }) => action.t === "play")) state = act(state, "play");
    const { screen } = observe(game, state);
    if (screen.view === "encounter" && screen.enemies[0]!.enemy === "loy_open" && !screen.enemies[0]!.intent!.parts.some((p) => p.part === "hit")) free.push(met.at(-1)!);
    if (enc(state).enemies[0]!.enemy !== "loy") state = act(state, "endTurn");
  }
  expect(met).toHaveLength(4);
  expect([met[0], met[3]]).toEqual(["loy_king", "loy_her"]);
  expect(free).toEqual(["loy_king"]);
});

/** He has had a turn in the shell he is in. */
const hadATurn = (state: GameState): void => {
  const { foes } = (enc(state).mech as unknown as { moult: { beasts: { foes: Record<string, { made: Record<string, number> }> } } }).moult.beasts, [foe] = enc(state).enemies;
  foes[foe!.uid]!.made = { [foe!.intent!.action]: 1 };
};
/** He is in the third of his shells, has struck from it, and it is all but broken. */
function inThird(relics: readonly string[] = []): GameState {
  const state = facing(1, relics), [foe] = enc(state).enemies;
  const { loy } = (enc(state).mech as unknown as { moult: { beasts: { loy: { shells: string[]; at: number } } } }).moult.beasts;
  loy.at = 2;
  const { id, pattern } = enemyDef(game.content, loy.shells[2] as never);
  Object.assign(foe!, { enemy: id, intent: { action: pattern.actions[0]!.id, hesitate: false } });
  Object.assign(state.run, { hp: 900, maxHp: 900 });
  hadATurn(state);
  return state;
}

describe("a shell he gets into", () => {
  /** Out of the King's, the open turn spent with no blow, and into this one, which every blow could break. */
  const into = (shell: string): GameState => {
    let state = facing(1);
    Object.assign(state.run, { hp: 9000, maxHp: 9000 });
    const { loy } = (enc(state).mech as unknown as { moult: { beasts: { loy: { shells: string[]; at: number } } } }).moult.beasts;
    loy.shells[1] = shell;
    state = act(act(act(state, "play"), "endTurn"), "endTurn");
    expect(enc(state).enemies[0]).toMatchObject({ enemy: shell });
    return state;
  };
  const beaten = (state: GameState): GameState => { Object.assign(enc(state).player, { energy: 9 }); enc(state).player.statuses.grit = 900; enc(state).enemies[0]!.block = 0; return act(state, "play"); };
  // Robber and Hornet each went to one card before he had had a turn in them, and he cost a good deck 3 health (2026-12-23, five starts by hand).
  it.each(["number_nine", "robber", "victualler", "stag", "wallfish", "hornet", "dor", "forty_legs", "upholsterer", "porter"])("does not break until he has had a turn in it, and that is one turn: %s", (id) => {
    let state = into(`loy_${id}`);
    const { maxHp } = enc(state).enemies[0]!, health = state.run.hp;
    expect(signsOn(state)["keeps"]).toMatchObject({ n: Math.ceil(maxHp / 4), says: `That is ${Math.ceil(maxHp / 4)}.` });
    // What it comes down for is told once it can be broken.
    expect(signsOn(state)["down"]).toBeUndefined();
    state = beaten(beaten(state));
    // Number Nine sits shut on that turn, and nothing reaches it at all.
    expect(enc(state).enemies[0]).toMatchObject({ enemy: `loy_${id}`, hp: id === "number_nine" ? maxHp : Math.ceil(maxHp / 4) });
    state = act(state, "endTurn");
    expect(state.run.hp).toBeLessThan(health);
    expect(signsOn(state)["keeps"]).toBeUndefined();
    expect(signsOn(state)["down"]).toBeDefined();
    expect(enc(beaten(state)).enemies[0]!.enemy).toBe("loy_open");
  });
  it("is hurt by no more than three quarters in the open, so it is never broken there", () => {
    let state = act(act(facing(1), "play"), "endTurn");
    state = beaten(beaten(state));
    const { enemy, hp, maxHp } = enc(state).enemies[0]!;
    expect([enemy, hp]).toEqual(["loy_open", Math.ceil(maxHp / 4)]);
  });
  it("breaks at once where he begins, in the King's", () => {
    const state = facing(enc(facing(1)).enemies[0]!.maxHp);
    expect(signsOn(state)["keeps"]).toBeUndefined();
    expect(enc(beaten(state)).enemies[0]!.enemy).toBe("loy_open");
  });
});
it("her own old shell is met whole, and the one before it still comes down on her", () => {
  // Met by hand: what she did to him in the open had her armour at a quarter, and one card broke the shell the story is about (2026-12-23).
  const state = act(inThird(), "play"), whole = enc(state).enemies[0]!.maxHp;
  expect(enc(state).enemies[0]).toMatchObject({ enemy: "loy_her", hp: whole, intent: { action: "tumbles" } });
  // The next card is met by the shell, and by the half of it that is mended.
  const cut = act(state, "play");
  expect(whole - enc(cut).enemies[0]!.hp).toBe(3);
  enc(cut).player.block = 1;
  const next = act(cut, "endTurn");
  expect(cut.run.hp - next.run.hp).toBe(5 * 13 - 1);
  expect(enc(next).enemies[0]).toMatchObject({ enemy: "loy_her", hp: whole - 3, intent: { action: "cuts" } });
});

it("Loy's first hit each turn comes to her past a miss, a limb and a cast, the rest do not, and the page counts it before", () => {
  // Five of five beat Loy on Hard with 51 to 72 health left: every blow met a miss, a fed limb or a cast (hand players, 2026-12-24).
  type Moult = { slip: number; better: number; stand: { hp: number; of: number } | null; decoys: number[]; lost: number; beasts: { loy: { at: number } } };
  const meets = (shell: string, action: string, has: Partial<Moult> = {}, worn = 0) => {
    const state = facing(1), [foe] = enc(state).enemies, moult = (s: GameState): Moult => (enc(s).mech as unknown as { moult: Moult }).moult;
    if (shell === "loy_her") moult(state).beasts.loy.at = 3;
    Object.assign(foe!, { enemy: shell, intent: { action, hesitate: false } });
    Object.assign(state.run, { hp: 900, maxHp: 900 });
    enc(state).player.block = worn;
    // Not the hurdle she sets out with, which halves them.
    Object.assign(moult(state), { wedge: 0, ...has });
    const { screen } = observe(game, state), after = act(state, "endTurn");
    if (screen.view !== "encounter") throw new Error("no fight");
    expect(screen.incoming.lost).toBe(900 - after.run.hp);
    return { lost: 900 - after.run.hp, slip: moult(after).slip, stand: moult(after).stand?.hp ?? 0, limbs: moult(after).lost };
  };
  const bare = meets("loy_her", "cuts").lost;
  expect(bare % 2).toBe(0);
  expect([1, 2, 9].map((slip) => meets("loy_her", "cuts", { slip }))).toEqual([[bare / 2, 0], [bare / 2, 1], [bare / 2, 8]].map(([lost, slip]) => ({ lost, slip, stand: 0, limbs: 0 })));
  expect(meets("loy_her", "cuts", { better: 9 })).toEqual({ lost: bare / 2, slip: 0, stand: 0, limbs: 1 });
  expect(meets("loy_her", "cuts", { stand: { hp: 500, of: 500 } })).toEqual({ lost: bare / 2, slip: 0, stand: 500 - bare / 2, limbs: 0 });
  // Shell does stop it.
  expect(meets("loy_her", "cuts", {}, 200).lost).toBe(0);
});

it("a shell of his that breaks is a kill to the card that broke it: it is hers to try on, and what was over goes on to him", () => {
  // Try His On broke the Victualler's shell round him and gave nothing: he was out of it and still there, so nobody had been killed (2026-12-23).
  const broken = (card: string, shell = "loy_king", relics: readonly string[] = []): GameState => {
    const state = facing(1, relics), [foe] = enc(state).enemies;
    if (shell === "loy_cast") Object.assign(foe!, { enemy: shell, intent: { action: "pokes", hesitate: false } });
    for (const { uid } of enc(state).piles.hand) Object.assign(state.run.deck[uid]!, { card });
    return act(state, "play");
  };
  const cast = (state: GameState): number => (enc(state).mech as unknown as { moult: { cast: number } }).moult.cast;
  const king = enemyDef(game.content, "loy_king" as never), [plain, tried, behind] = [broken("cut"), broken("tryon"), broken("behind")];
  expect([plain, tried, behind].map((x) => enc(x).enemies.map((e) => e.enemy))).toEqual([["loy_open"], ["loy_open"], ["loy_open"]]);
  expect([cast(plain), cast(tried)]).toEqual([0, king.hardBaseHp ?? king.hp]);
  // 16 into a shell with 1 left; the rest of any other blow is lost on him.
  const lost = (x: GameState): number => enc(x).enemies[0]!.maxHp - enc(x).enemies[0]!.hp;
  expect([lost(plain), lost(tried), lost(behind)]).toEqual([0, 0, 15]);
  // With the Chained Collars that goes for every card: a Cut is 9 on him, met alone and Cracked, and of All Four at Once three hits of 1 are left.
  expect([lost(broken("cut", "loy_king", ["couple"])), lost(broken("four", "loy_king", ["couple"]))]).toEqual([8, 3]);
  // One of her own casts, broken round him, is not hers a second time.
  expect(cast(broken("tryon", "loy_cast"))).toBe(0);
});

/** The jar on her rack, thrown. */
function thrown(state: GameState): GameState {
  const done = step(game, state, legalActions(game, state).find(({ action }) => action.t === "play" && state.run.deck[action.card]?.lifetime === "favor")!.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
}
/** What stands on him, by sign. */
const signsOn = (state: GameState) => { const { screen } = observe(game, state); return screen.view === "encounter" ? Object.fromEntries((screen.enemies[0]!.traits ?? []).map((t) => [t.id, t] as const)) : {}; };
/** Every card in her hand is this one from here on. */
const allOf = (state: GameState, card: string, upgraded = false): void => { for (const { uid } of enc(state).piles.hand) Object.assign(state.run.deck[uid]!, { card, tier: upgraded ? 1 : 0 }); };

describe("her own old shell, the last", () => {
  it.each(["crusher", "four", "behind"])("takes nothing of the blow that broke the one before it, whatever sends the rest on: %s", (card) => {
    // One Crusher for 885, with the Chained Collars, broke the Wallfish and her old shell, and he never had a turn in it (2026-12-23, by hand).
    const state = inThird(["couple"]);
    enc(state).player.statuses.grit = 250;
    allOf(state, card, true);
    const out = step(game, state, legalActions(game, state).find(({ action }) => action.t === "play")!.action);
    if (!out.ok) throw new Error("refused");
    expect(enc(out.state).enemies[0]).toMatchObject({ enemy: "loy_her", hp: enc(out.state).enemies[0]!.maxHp });
    expect(JSON.stringify(out.events)).toContain('"blowStops"');
  });

  it("does not break until he has struck from it: a quarter is left, the sign says so, and then it goes", () => {
    let state = act(inThird(), "play");
    const quarter = Math.ceil(enc(state).enemies[0]!.maxHp / 4);
    const beaten = (x: GameState): GameState => { enc(x).player.statuses.grit = 900; enc(x).player.energy = 9; enc(x).enemies[0]!.block = 0; return act(x, "play"); };
    // On the turn he gets into it, and on her next, when the shell before it has come down and he has not struck yet.
    for (const shows of ["tumbles", "cuts"]) {
      state = beaten(beaten(state));
      expect(enc(state).enemies[0]).toMatchObject({ enemy: "loy_her", hp: quarter, intent: { action: shows } });
      expect(signsOn(state)["keeps"]).toMatchObject({ n: quarter });
      state = act(state, "endTurn");
    }
    expect(signsOn(state)["strikesFirst"]).toBeUndefined();
    expect(enc(beaten(state)).enemies[0]!.enemy).toBe("loy");
  });
});

it("a jar that breaks his shell is over when it is empty: the next card does what it says", () => {
  // Quicklime broke the King's shell, and a Cut that said 25 did nothing (2026-12-23, by hand).
  const out = thrown(facing(10, [], ["lime"])), { enemy, maxHp, hp } = enc(out).enemies[0]!;
  expect([enemy, hp]).toEqual(["loy_open", maxHp]);
  expect(maxHp - enc(act(out, "play")).enemies[0]!.hp).toBe(6);
});
it("a jar that breaks the last of them leaves him to her: the next card finds him", () => {
  const state = facing(1, [], ["lime"]), { loy } = (enc(state).mech as unknown as { moult: { beasts: { loy: { shells: string[]; at: number } } } }).moult.beasts;
  loy.at = loy.shells.length - 1;
  const out = thrown(state);
  expect(enc(out).enemies.map((e) => e.enemy)).toEqual(["loy"]);
  expect(ended(act(out, "play"))).toMatchObject({ over: true, dead: true });
  expect(ended(act(act(out, "endTurn"), "endTurn"))).toMatchObject({ over: true, dead: false, left: true });
});

it("the shell comes down for what its mark said", () => {
  // "Break the shell and it comes down on you", and nowhere for how much: the one thing to be ready for in the last fight (2026-12-23).
  for (const at of [0, 1, 2]) for (const might of [0, 6]) {
    const state = facing(1), { loy } = (enc(state).mech as unknown as { moult: { beasts: { loy: { shells: string[]; at: number } } } }).moult.beasts, foe = enc(state).enemies[0]!;
    Object.assign(foe, { enemy: loy.shells[at], block: 0, intent: { ...foe.intent, action: enemyDef(game.content, loy.shells[at] as never).pattern.actions[0]!.id } });
    Object.assign(foe.statuses, { grit: might, shaken: 1 });
    loy.at = at;
    hadATurn(state);
    const told = signsOn(state)["down"]!, { screen } = observe(game, act(state, "play"));
    if (screen.view !== "encounter") throw new Error("the fight is over");
    expect(told.n).toBeGreaterThan(20);
    expect(told.n, loy.shells[at]).toBe(screen.incoming.total);
  }
});

describe("what comes next turn", () => {
  it("a shell she made him wait with is told as put off, for what it comes down for", () => {
    // Out of Number Nine he showed no blow, and then the shell fell, and the Wallfish struck the turn after (2026-12-23, by hand).
    const state = inThird();
    enc(state).player.statuses.grit = 0;
    (enc(state).mech as unknown as { moult: { beasts: { loy: { at: number } } } }).moult.beasts.loy.at = 1;
    const out = act(state, "play");
    allOf(out, "wait");
    const waits = act(out, "play"), told = signsOn(waits);
    expect(enc(waits).enemies[0]!.intent!.hesitate).toBe(true);
    expect(told["next"]).toMatchObject({ n: 5 * 26, says: "The shell comes down on you: 26 damage, 5 times." });
    expect(told["toNext"]!.says).toBe("Loy gets into it as your next turn ends.");
    const next = act(waits, "endTurn"), { screen } = observe(game, next);
    expect(screen.view === "encounter" && screen.incoming.total).toBe(5 * 26);
  });
  it("the first blow out of the next shell is told while the last one still comes down", () => {
    const out = act(inThird(), "play"), says = signsOn(out)["next"]!.says, next = act(out, "endTurn"), { screen } = observe(game, next);
    const [hit] = screen.view === "encounter" ? screen.enemies[0]!.intent!.parts : [];
    expect(hit).toMatchObject({ part: "hit" });
    if (hit?.part === "hit") expect(says).toBe(`Cut, Cut, Plate: ${hit.perHit} damage, ${hit.hits} times.`);
  });
});

describe("a card that makes him move now", () => {
  // Get It Over With put Loy into the next shell, still showing the move of a man in the open, and the page died at the next look (2026-12-23).
  /** The fight with her hand all of one card, played on till Loy is out on the floor and shows this. */
  const at = (move: string, card: string): GameState => {
    let state = facing(1);
    const pass = () => { state = act(state, "endTurn"); state.run.hp = state.run.maxHp; };
    if (move !== "ropes") { state = act(state, "play"); pass(); }
    if (move === "tumbles") { pass(); pass(); enc(state).enemies[0]!.hp = 1; enc(state).enemies[0]!.block = 0; state = act(state, "play"); }
    if (move === "takes_cast") { enc(state).player.block = 12; state = act(state, "mech"); }
    expect(enc(state).enemies[0]!.intent!.action).toBe(move);
    for (const { uid } of enc(state).piles.hand) Object.assign(state.run.deck[uid]!, { card });
    enc(state).player.energy = 9;
    return state;
  };
  const look = (state: GameState): void => {
    observe(game, state);
    for (const e of enc(state).enemies) if (e.intent !== null) expect(enemyDef(game.content, e.enemy).pattern.actions.map((a) => a.id), `${e.enemy} shows ${e.intent.action}`).toContain(e.intent.action);
  };
  for (const card of ["over", "slab"]) {
    it.each(["ropes", "runs", "tumbles", "takes_cast"])(`${card}, while he shows %s`, (move) => {
      const state = at(move, card);
      // Clear the Slab plays the rest of her hand, and that is this.
      if (card === "slab") for (const { uid } of enc(state).piles.hand.slice(1)) Object.assign(state.run.deck[uid]!, { card: "over" });
      let next = act(state, "play");
      look(next);
      for (let i = 0; i < 2; i++) { next.run.hp = next.run.maxHp; next = act(next, "endTurn"); look(next); }
    });
  }

  /** He is at this move in the King's shell, all but broken, and his hits land on himself. */
  const turnedAt = (move: string): GameState => {
    const state = at("ropes", "over"), [loy] = enc(state).enemies;
    enc(state).player.block = 0;
    Object.assign(loy!, { hp: 12, intent: { action: move, hesitate: false } });
    (enc(state).mech as unknown as { moult: { turned: object[] } }).moult.turned.push({ foe: loy!.uid, might: false });
    return state;
  };
  const stands = (state: GameState) => (observe(game, state).screen as unknown as { mech: { moult: { beasts: BeastsView } } }).mech.moult.beasts.loy.stands;

  it("lets a shell come down that his own blow broke", () => {
    // Through His Legs and then Get It Over With: he fell out, and was in the next shell in the same breath (2026-12-23).
    const out = act(turnedAt("drags"), "play");
    expect(enc(out).enemies[0]).toMatchObject({ enemy: "loy_open", intent: { hesitate: true } });
    expect(stands(out)).toBe("loy_king");
    const next = act(out, "endTurn");
    expect(enc(next).enemies[0]).toMatchObject({ enemy: "loy_open", intent: { action: "tumbles_king" } });
    expect(stands(act(next, "endTurn"))).toBeNull();
  });
  it.each(["drags", "arm"].flatMap((move) => (["play", "endTurn"] as const).map((how) => [move, how] as const)))("breaks off a blow with the shell that strikes it: %s, by %s", (move, how) => {
    const state = turnedAt(move), out = act(state, how);
    expect(enc(out).enemies[0]!.enemy).toBe("loy_open");
    expect(state.run.hp - out.run.hp).toBe(0);
  });
});
