// Step 4: every sentence of the wiki's "Order of play" page (rules 13, 21,
// 40, 51, 52, 53, 65, 68, 69, 95, 96, 115, 138, 140), each with the smallest
// state whose result differs between the stated order and a plausible wrong
// one. Where no state can tell them apart, the test says so.

import { describe, expect, it } from "vitest";
import type { EnemyDef, Game, GameState } from "@yard/core";
import { actionId, createLog, enemyId, newRun, seed, startDay, stepKey } from "@yard/core";
import { BITER, caseOf, DUMMY, gameWith, POST, start, sym, symbolsGoal } from "../verify/helpers.ts";
import { A1_1B, A1_3B, A1_8B, A1_9 } from "../../src/index.ts";
import { cases as v4cases, fillers, GRABBER, v4enemies } from "./fixture.ts";
import { flat } from "./enemy-sim.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const one = (key: string, s: (typeof ALL)[number], n = 1, onFill: unknown[] = []) => ({ key, goals: [symbolsGoal(n, s)] as never, onFill: onFill as never });

function enemy(id: string, hp: number, effect: unknown[], triggers: unknown[] = []): EnemyDef {
  const a = { id: actionId("act"), name: id, effect };
  return { id: enemyId(id), name: id, acts: [1], role: "test", hp, pattern: { actions: [a], opener: [], then: { kind: "cycle", order: [a.id] }, swaps: [] }, triggers } as never;
}
const WATCHER = enemyId("o_watcher");
const BLEEDER = enemyId("o_bleeder");
const SHAKY = enemyId("o_shaky");
const enemies = [
  enemy("o_watcher", 200, [], [{ on: "anyStepFilled", when: null, effect: [{ op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "player" } }] }]),
  enemy("o_bleeder", 4, [{ op: "attack", amount: 10, times: 1 }]),
  enemy("o_shaky", 200, [{ op: "attack", amount: 8, times: 1 }]),
  enemy("o_grabber", 200, [{ op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "player" } }]),
];
const FRAIL = enemyId("v4_frail");
const smoke = (dmg: number) => ({ name: "Smoke", pattern: { actions: [{ id: actionId("s"), name: "Smoke", effect: [{ op: "damage", amount: dmg, times: 1, target: { sel: "player" } }] }], opener: [], then: { kind: "cycle", order: [actionId("s")] }, swaps: [] } });
const callRat = { name: "Door", pattern: { actions: [{ id: actionId("s"), name: "Door", effect: [{ op: "summon", enemy: BITER, count: 1, upTo: null }] }], opener: [], then: { kind: "cycle", order: [actionId("s")] }, swaps: [] } };
const cases = [
  ...v4cases,
  caseOf("o_heat2", { enemies: [BITER], steps: [big], heatTurn: 2 }),
  caseOf("o_grab_bite", { enemies: [GRABBER, BITER], steps: [big] }),
  caseOf("o_bite_grab", { enemies: [BITER, GRABBER], steps: [big] }),
  caseOf("o_scene_door", { enemies: [POST], steps: [big], scene: callRat as never }),
  caseOf("o_empty", { enemies: [], steps: [big], heatTurn: 2, scene: { name: "Quiet", pattern: null } }),
  caseOf("o_bleeder", { enemies: [enemyId("o_bleeder")], steps: [big] }),
  caseOf("o_shaky", { enemies: [SHAKY], steps: [big] }),
  caseOf("o_survive", { enemies: [POST], steps: [{ key: "sv", goals: [{ goal: "survive", turns: 2 }] as never }, big] }),
  caseOf("o_defeat_then", { enemies: [FRAIL, POST], steps: [{ key: "d", goals: [{ goal: "defeat", enemy: FRAIL }] as never }, one("l", "lips"), big] }),
  caseOf("o_defeat_all", { enemies: [FRAIL], steps: [{ key: "d", goals: [{ goal: "defeat", enemy: "all" }] as never }] }),
  caseOf("o_rewrite", {
    enemies: [POST],
    steps: [one("a", "lips", 1, [{ op: "rewriteStep", step: { step: "key", key: stepKey("b") }, to: { name: "b2", goals: [symbolsGoal(1, "key")], onFill: [], startProgress: [] } }]), one("b", "boot", 2), big],
  }),
  caseOf("o_watch", { enemies: [WATCHER, POST], steps: [one("a", "lips", 1, [{ op: "flee", target: { sel: "named", enemy: WATCHER } }]), big] }),
  caseOf("o_watch_plain", { enemies: [WATCHER, POST], steps: [one("a", "lips"), big] }),
  caseOf("o_close", { enemies: [POST], steps: [one("a", "book")] }),
];
const G: Game = gameWith({ cases: cases as never, enemies: [...v4enemies, ...enemies] as never, cards: fillers });

const PAD = Array(12).fill("f_none");
const begin = (c: string, first: (string | { card: string; upgraded: boolean })[], opts: { relics?: string[]; hp?: number } = {}): GameState =>
  start(G, { case: c, deck: [...first, ...PAD], relics: opts.relics ?? [], hp: opts.hp ?? 70 });
import { cardUid, enemyUid, step } from "@yard/core";
const act = (s: GameState, a: Parameters<typeof step>[2]) => { const r = step(G, s, a); if (!r.ok) throw new Error(JSON.stringify(r.rejected)); return r; };
const play = (s: GameState, c: number, t: number | null = null) => act(s, { t: "play", card: cardUid(c), target: t === null ? null : enemyUid(t) }).state;
const endR = (s: GameState, spend: number[] = []) => act(s, { t: "endTurn", spend: spend.map(cardUid).sort((a, b) => a - b), optionalFirst: false });
const end = (s: GameState, spend: number[] = []) => endR(s, spend).state;
const enc = (s: GameState) => { if (s.screen.screen !== "encounter") throw new Error(s.screen.screen); return s.screen.enc; };
const hp = (s: GameState, u: number) => enc(s).enemies.find((e) => e.uid === u)?.hp;
const placed = (s: GameState) => enc(s).progress.steps.map((x) => (x.filled ? "done" : x.placed));

describe("rule 13: your turn starts in order", () => {
  it("Block gained on turn 1 is gone at the start of turn 2; encounter-start Block lasts through turn 1", () => {
    const s = end(play(begin("v4_post", ["duck"]), 1));
    expect(enc(s).player.block).toBe(0);
    const u = begin("v4_post", [], { relics: ["umbrella"] });
    expect(enc(u).player.block).toBe(8);
  });
  it("Bleeding is lost before the draw: bleeding to 0 HP ends the run without a turn 2 hand", () => {
    // You can only get Bleeding from an enemy (Mack's Razor). A 2-HP player with 2 Bleeding dies at turn start.
    const s = edit(begin("v4_post", [], { hp: 2 }), (e) => { (e.player.statuses as Record<string, number>)["bleeding"] = 2; });
    const t = end(s);
    expect(t.screen.screen).toBe("over");
  });
  it("draw comes before start-of-turn relics: Union Card's draw is a sixth card", () => {
    expect(enc(begin("v4_dummies", [], { relics: ["union_card"] })).piles.hand.length).toBe(6);
  });
  // D1, fixed: a trigger's condition is read when it runs, after the triggers before it.
  it("DEFECT (fixed): start-of-turn relics run in the order you got them: Union Card then Index Box sees the drawn fifth symbol", () => {
    const first = ["f_boot", "f_lens", "f_lips", "f_key", "f_none", "f_book"];
    const a = begin("v4_dummies", first, { relics: ["union_card", "index_box"] });
    expect(enc(a).piles.hand.length).toBe(6);
    expect(enc(a).turnState.nextPlayHasBoth).toBe(true);
  });
  it("D1 fixed: the order you got them matters; Index Box got first reads the hand before Union Card draws", () => {
    const first = ["f_boot", "f_lens", "f_lips", "f_key", "f_none", "f_book"];
    expect(enc(begin("v4_dummies", first, { relics: ["index_box", "union_card"] })).turnState.nextPlayHasBoth).toBe(false);
    expect(enc(begin("v4_dummies", first, { relics: ["union_card", "index_box"] })).turnState.nextPlayHasBoth).toBe(true);
  });
  it("stored next-turn effects come after start-of-turn relics (part 4's rule 13 addition; the wiki sentence does not say where they go)", () => {
    // Loose Thread spent: next turn draw 2. Index Box reads the hand before those draws.
    const first = ["loose_thread", "f_none", "f_none", "f_none", "f_none", "f_boot", "f_lens", "f_lips", "f_key", "f_none", "f_book"];
    let s = start(G, { case: "v4_post", deck: [...first, ...PAD], relics: ["index_box"] });
    s = end(s, [1]);
    expect(enc(s).piles.hand.length).toBe(7);
    expect(enc(s).turnState.nextPlayHasBoth).toBe(false);
  });
});

describe("rule 21: your turn ends in order", () => {
  it("Hunch is checked before placing, so its wild places with the spent symbols", () => {
    // canvass (lens, lips) + cross_reference (lens, key, book): 4 kinds -> 1 wild.
    const s = end(begin("v4_three_small", ["canvass", "cross_reference"]), [1, 2]);
    expect(s.screen.screen).toBe("reward");
  });
  it("the Floor is checked after placing: a Hunch wild that lands means no Floor", () => {
    const { events } = endR(begin("v4_boot3", ["canvass", "cross_reference"]), [1, 2]);
    const ev = flat(events);
    expect(ev.some((e) => e.e === "hunch")).toBe(true);
    expect(ev.some((e) => e.e === "floor")).toBe(false);
  });
  it("the rest of the hand is discarded except Pocket cards", () => {
    const s = end(begin("v4_post", ["f_none", "sleeve_card", "f_none"]));
    expect(enc(s).piles.hand[0]!.uid).toBe(2);
    expect(enc(s).piles.discard).toEqual(expect.arrayContaining([1, 3].map(cardUid)));
  });
  it("your Exposed drops at the end of your turn, before the enemy turn: Exposed 1 does not boost the Bite", () => {
    const s0 = edit(begin("v4_biter", [], { hp: 70 }), (e) => { (e.player.statuses as Record<string, number>)["exposed"] = 1; });
    expect(end(s0).run.hp).toBe(67);
    const s1 = edit(begin("v4_biter", [], { hp: 70 }), (e) => { (e.player.statuses as Record<string, number>)["exposed"] = 2; });
    expect(end(s1).run.hp).toBe(66);
  });
});

describe("rule 40: victory is checked after every hit, step and defeat", () => {
  it("Flurry's first hit kills the last enemy of a Defeat-all case: the encounter ends, no later hit", () => {
    const { events, state } = act(begin("o_defeat_all", ["flurry"]), { t: "play", card: cardUid(1), target: enemyUid(1) });
    const ev = flat(events);
    const endAt = ev.findIndex((e) => e.e === "encounterEnded");
    expect(endAt).toBeGreaterThan(-1);
    expect(ev.filter((e) => e.e === "hit").length).toBe(1);
    expect(state.screen.screen).toBe("reward");
  });
  it("a step filled mid-effect ends it: Sacramental Wine's Fill closes the case and its Drink 2 never happens", () => {
    const { events } = act(begin("o_close", ["sacramental_wine"]), { t: "play", card: cardUid(1), target: null });
    const ev = flat(events);
    const endAt = ev.findIndex((e) => e.e === "encounterEnded");
    expect(ev.slice(0, endAt).some((e) => e.e === "drunk")).toBe(false);
  });
});

describe("rule 51: the enemy turn goes in order", () => {
  it("from the Heat turn on every enemy gains 1 Grit before acting: Bite 3 then 4", () => {
    let s = begin("o_heat2", [], { hp: 70 });
    s = end(s);
    expect(s.run.hp).toBe(67);
    s = end(s);
    expect(s.run.hp).toBe(63);
  });
  it("enemies act left to right: a Grab on the left boosts the Bite on its right, not the other way round", () => {
    expect(end(begin("o_grab_bite", [], { hp: 70 })).run.hp).toBe(70 - 4);
    expect(end(begin("o_bite_grab", [], { hp: 70 })).run.hp).toBe(70 - 3);
  });
  it("the Scene acts after the enemies: its arrival does not act this turn", () => {
    const s = end(begin("o_scene_door", [], { hp: 70 }));
    expect(s.run.hp).toBe(70);
    expect(enc(s).enemies.length).toBe(2);
  });
  it("Stalling is checked last: with no enemy, the Heat turn costs 1 HP, the next 2", () => {
    let s = begin("o_empty", [], { hp: 70 });
    s = end(s);
    expect(s.run.hp).toBe(70);
    s = end(s);
    expect(s.run.hp).toBe(69);
    s = end(s);
    expect(s.run.hp).toBe(67);
  });
});

describe("rule 52: each enemy acts in order", () => {
  it("its Block is removed when it acts, so Block it gained lasts through your turn", () => {
    let s = begin("v4_post", ["jab", "f_none", "f_none", "f_none", "f_none", "jab"]);
    s = edit(s, (e) => { e.enemies[0]!.block = 8; });
    s = play(s, 1, 1);
    expect([hp(s, 1), enc(s).enemies[0]!.block]).toEqual([200, 2]);
    s = end(s);
    expect(enc(s).enemies[0]!.block).toBe(0);
  });
  it("Bleeding before its intent: a 4-HP attacker with 4 Bleeding dies before it attacks", () => {
    const s = end(play(begin("o_bleeder", ["mark"], { hp: 70 }), 1, 1));
    expect(s.run.hp).toBe(70);
  });
});

describe("rule 53: after Stalling, Survive steps, then enemy statuses drop, then intents", () => {
  it("a Survive step gains 1 at the end of each enemy turn", () => {
    let s = begin("o_survive", []);
    s = end(s);
    expect(enc(s).progress.steps[0]!.survived).toBe(1);
    s = end(s);
    expect(enc(s).progress.steps[0]!.filled).toBe(true);
  });
  it("an enemy's Shaken lasts through its own act and then drops: 1 Shaken makes its 8 a 6, then it is gone", () => {
    let s = play(begin("o_shaky", ["sweet_talk"], { hp: 70 }), 1, 1);
    s = edit(s, (e) => { (e.enemies[0]!.statuses as Record<string, number>)["shaken"] = 1; });
    s = end(s);
    expect(s.run.hp).toBe(64);
    expect((enc(s).enemies[0]!.statuses as Record<string, number>)["shaken"] ?? 0).toBe(0);
  });
});

describe("rule 65: each hit in order", () => {
  it("Grit is added before Exposed multiplies: Jab with 2 Grit on an Exposed target is (6+2) x 1.5 = 12, not 11", () => {
    let s = play(begin("v4_post", ["knuckle_up", "jab"]), 1);
    s = edit(s, (e) => { (e.enemies[0]!.statuses as Record<string, number>)["exposed"] = 1; });
    expect(hp(play(s, 2, 1), 1)).toBe(188);
  });
  it("rounding happens once, after both multipliers: Rough Up 9 from a Shaken you on an Exposed target is 10, not 9", () => {
    let s = begin("v4_post", ["rough_up"]);
    s = edit(s, (e) => { (e.enemies[0]!.statuses as Record<string, number>)["exposed"] = 1; (e.player.statuses as Record<string, number>)["shaken"] = 1; });
    expect(hp(play(s, 1, 1), 1)).toBe(190);
  });
  it("Block absorbs last: 12 against 5 Block takes 7", () => {
    let s = play(begin("v4_post", ["knuckle_up", "jab"]), 1);
    s = edit(s, (e) => { (e.enemies[0]!.statuses as Record<string, number>)["exposed"] = 1; e.enemies[0]!.block = 5; });
    expect(hp(play(s, 2, 1), 1)).toBe(193);
  });
});

describe("rule 68: an effect's parts in order; several targets left to right as the part starts", () => {
  it("Sucker Punch applies Exposed before its hits: 4 + 4", () => {
    expect(hp(play(begin("v4_post", ["sucker_punch"]), 1, 1), 1)).toBe(192);
  });
  it("Bar Brawl with Lead Pipe: each kill's Grit lands before the next target is hit", () => {
    // [frail 3, frail 3, post]: hit 1 kills frail A (+1 Grit), hits frail B for 5 (+1 Grit), hits the post for 6; hit 2 hits the post for 6.
    const s = play(begin("v4_frail", ["bar_brawl"], { relics: ["lead_pipe"] }), 1);
    expect(hp(s, 3)).toBe(200 - 6 - 6);
  });
});

describe("rule 69: after each hit, 0 HP, then defeats and Defeat steps, then victory", () => {
  it("a kill fills its Defeat step before the rest of the effect: Throw Him Out's Fill lands on the next step", () => {
    const s = play(begin("o_defeat_then", ["throw_him_out"]), 1, 1);
    expect(placed(s)).toEqual(["done", "done", 0]);
  });
  it("'first checks whether you are at 0 HP': at 0 HP, a hit that defeats the last enemy and so closes the case still loses", () => {
    const kill = (hp: number) => {
      const s = JSON.parse(JSON.stringify(begin("o_defeat_all", ["jab"]))) as GameState;
      s.run.hp = hp;
      return act(s, { t: "play", card: cardUid(1), target: enemyUid(1) }).state.run.lastEncounter?.result;
    };
    expect(kill(70)).toBe("victory");
    expect(kill(0)).toBe("loss");
  });
});

describe("rule 95: an encounter starts in order", () => {
  it("start-of-encounter effects come before the first intents: Blank Check's Grit shows in the Biter's Bite 4", () => {
    const s = begin("v4_biter", [], { relics: ["blank_check"] });
    const v = (await_obs(s)).enemies[0]!.intent as { attack: { perHit: number } };
    expect(v.attack.perHit).toBe(4);
  });
  it("Drunk is cleared before start-of-encounter effects: Gin Mill's 4 survives, dropping to 3 as turn 1 starts", () => {
    expect(enc(begin("v4_post", [], { relics: ["gin_mill"] })).player.drunk).toBe(3);
  });
});

describe("rule 96: closing a case in order", () => {
  it("heal 5, gold, then the card choice; Pawn Ticket's gold and Shoeshine's heal come with them", () => {
    const { events, state } = endR(begin("o_close", ["f_book"], { hp: 40, relics: ["shoeshine_kit", "pawn_ticket"] }), [1]);
    const ev = flat(events).filter((e) => e.e === "hp" || e.e === "gold");
    // V27: the caseClosed hook runs after the heal and before the gold.
    expect(ev.map((e) => `${e.e}:${e["delta"]}`)).toEqual(["hp:5", "hp:3", "gold:10", "gold:15"]);
    expect(state.run.hp).toBe(48);
    expect(state.run.gold).toBe(99 + 15 + 10);
    expect(state.screen.screen).toBe("reward");
  });
});

describe("rule 115: each day from day 3, cold leads first, then the new lead", () => {
  it("a sour-on-cold elite past its last day sours before the day's lead arrives (so it is not pushed out unsoured)", () => {
    const s = newRun(G, { seed: seed(5), difficulty: "regular", forced: {} });
    s.screen = { screen: "board" };
    s.run.day = 5;
    s.run.leads = [
      { lead: A1_9, lastDay: 4, soured: false },
      { lead: A1_1B, lastDay: 7, soured: false },
      { lead: A1_3B, lastDay: 8, soured: false },
      { lead: A1_8B, lastDay: 9, soured: false },
    ];
    s.run.offered = [A1_9, A1_1B, A1_3B, A1_8B];
    const log = createLog(true);
    startDay({ game: G, state: s, log });
    const ev = flat(log.take() as never);
    const gone = ev.filter((e) => e.e === "leadGone").map((e) => `${e["lead"]}:${e["why"]}`);
    expect(gone[0]).toBe(`${A1_9}:sour`);
  });
});

describe("rule 138: a step's on-fill happens before your remaining symbols move on", () => {
  it("a Rewrite of the next step on fill: the key moving on lands on the rewritten 1-of-key step", () => {
    const s = end(begin("o_rewrite", ["f_lips", "f_key"]), [1, 2]);
    expect(placed(s)).toEqual(["done", "done", 0]);
  });
});

describe("rule 140: 'when any step fills' reactions come after the step's own on-fill", () => {
  it("a step whose on-fill makes the watcher flee: the watcher is gone before it can react", () => {
    const s = end(begin("o_watch", ["f_lips"]), [1]);
    expect((enc(s).player.statuses as Record<string, number>)["exposed"] ?? 0).toBe(0);
  });
  it("control: without the flee the watcher reacts (2 Exposed, 1 after your end-of-turn drop... applied after it)", () => {
    const { events } = endR(begin("o_watch_plain", ["f_lips"]), [1]);
    expect(flat(events).some((e) => e.e === "status" && e["status"] === "exposed" && (e["unit"] as { unit: string }).unit === "player" && (e["delta"] as number) === 2)).toBe(true);
  });
});

import { observe } from "@yard/core";
function await_obs(s: GameState) {
  return observe(G, s).screen as unknown as { enemies: { intent: unknown }[] };
}
function edit(s: GameState, fn: (e: ReturnType<typeof enc>) => void): GameState {
  const c = JSON.parse(JSON.stringify(s)) as GameState;
  fn(enc(c));
  return c;
}
void [DUMMY, sym];
