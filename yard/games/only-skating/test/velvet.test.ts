// Velvet at the Last Park (unit line-ride; synthesis 2.10, 3; promises 31 and 32): hit at 1, the Receiver stands up out of
// her at full health in the same fight; *Skate with her* is listed only while she stands at 1, with the 8x4 landed or in the line and eight
// blessings free and clear after its feats, and choosing it wins the fight with the secret ending.
//
// The fight is a Last Park of this file's own on the fixture game (test/helpers/fixture.ts): a rails' Bailiff, Velvet,
// and a Receiver in the content to stand up. The line and the gods' state are planted, so the examples read the end of
// the turn alone.

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, EnemyId, EventBlock, Game, GameState, Json, Op } from "../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, indexById, legalActions } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { landPrice } from "../mechanics/line/observe.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { lineOf } from "../mechanics/state.ts";
import type { Bar, Blessing, CaseLine, Debt, DebtRun, FoeLine, LineState } from "../mechanics/types.ts";
import { BLESSINGS, DEBT, DEBT_EV, KINDS, LINE, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, mechEvents, read } from "./helpers/fight.ts";
import { fixture } from "./helpers/fixture.ts";

// ---- the game: a Last Park of this file's own ------------------------------------------------------------------------

const hit = (n: number): Op => ({ op: "attack", amount: n, times: 1 });

function foeDef(key: string, name: string, effect: readonly Op[], hp: number, data: FoeLine): EnemyDef {
  const move = { id: actionId(`${key}_move`), name, effect, how: "fist" as const };
  return { id: enemyId(key), name, acts: [1], role: "regular", hp, pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [LINE]: data as unknown as Json } };
}

const FOES: readonly EnemyDef[] = [
  foeDef("park_fx_rails", "Rails Bailiff", [hit(3)], 20, { party: "collectors", role: "rails" }),
  foeDef("park_fx_velvet", "Velvet", [hit(1)], 60, { party: "collectors", role: "velvet" }),
  foeDef("park_fx_receiver", "Receiver", [hit(10)], 900, { party: "collectors", role: "receiver" }),
];
const PARK: CaseLine = { spot: "bowl", kinds: KINDS, ultimate: "always", park: true };
const FX = { park: "park_fx_park" } as const;

function gameOf(base: Game): Game {
  const template = Object.values(base.content.cases)[0]!;
  const park: CaseDef = { ...template, id: caseId(FX.park), name: FX.park, tier: "boss", enemies: ["park_fx_rails", "park_fx_velvet"].map((f) => ({ enemy: enemyId(f), cast: null, ownStep: null })), waves: [], beats: [], mech: { [LINE]: PARK as unknown as Json } };
  return { ...base, content: { ...base.content, enemies: { ...base.content.enemies, ...indexById(FOES) }, cases: { ...base.content.cases, ...indexById([park]) } } };
}
const G = gameOf(fixture);

const roleOf = (game: Game, enemy: EnemyId): string | undefined => (game.content.enemies[enemy]?.mech?.[LINE] as unknown as FoeLine | undefined)?.role;
const foeOf = (game: Game, s: GameState, role: string) => read(game, s).enc.enemies.find((e) => roleOf(game, e.enemy) === role);
const evs = (events: readonly EventBlock[], ev: string, by: string = LINE): number[] => mechEvents(events).filter((e) => e.by === by && e.ev === ev).map((e) => e.n);
const listed = (game: Game, s: GameState): string[] => legalActions(game, s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : []));
const all = (n: number): Bar => ({ spin: n, grind: n, hands: n, flip: n });

/** A planted line: one card of `points` trick points and the bar given; Velvet's health set where given. */
function plant(game: Game, s: GameState, points: number, bar: Partial<Bar> = {}, velvetHp?: number): GameState {
  return edit(game, s, (es) => {
    const l = lineOf(es)! as LineState;
    const uid = Object.values(es.run.deck)[0]!.uid as number;
    l.cards = [{ uid, key: "ollie", tier: 0, points, plain: false, put: emptyBar() }];
    l.trickPoints = points;
    l.plainPoints = 0;
    l.bar = { ...emptyBar(), ...bar };
    if (velvetHp !== undefined) es.enc.enemies.find((e) => roleOf(game, e.enemy) === "velvet")!.hp = velvetHp;
  });
}

// ---- promise 31 ----------------------------------------------------------------------------------------------------------

describe("Velvet hit at 1", () => {
  it("promise 31: hit at 1, the Receiver comes out at full health in the same fight", () => {
    const s0 = fightOf(G, FX.park, STARTER, { act: 4 });
    const velvet = foeOf(G, s0, "velvet")!.uid as number;
    // A landing that does not reach her brings no one: the rails' Bailiff stands in front.
    const rails = foeOf(G, s0, "rails")!.uid as number;
    const short = endTurn(G, plant(G, s0, 6, {}, 1), `land:${rails}`).state;
    expect(foeOf(G, short, "receiver"), "a landing that stops at the rails reaches no one past him").toBeUndefined();
    // Hit at 1: the Receiver stands up out of her, at full health, and the fight goes on.
    const r = endTurn(G, plant(G, s0, 6, {}, 1), `land:${velvet}`);
    expect(r.state.screen.screen).toBe("encounter");
    const receiver = foeOf(G, r.state, "receiver");
    expect(receiver, "the Receiver came out").toBeDefined();
    expect(receiver!.hp).toBe(receiver!.maxHp);
    expect(foeOf(G, r.state, "velvet"), "Velvet is gone with what was in her").toBeUndefined();
    expect(evs(r.events, "receiver")).toEqual([receiver!.uid as number]);
    // A landing that fells the rails' Bailiff carries on into Velvet at 1, and she is hit.
    const through = endTurn(G, plant(G, s0, 40, {}, 1), `land:${rails}`).state;
    expect(foeOf(G, through, "receiver"), "a carried landing hits her too").toBeDefined();
  });

  it("promise 30 then 31: a landing above 1 stops her at 1 and brings no one; the next hit brings the Receiver; a landing on her is always listed", () => {
    const s0 = fightOf(G, FX.park, STARTER, { act: 4 });
    const velvet = foeOf(G, s0, "velvet")!.uid as number;
    const down = endTurn(G, plant(G, s0, 200), `land:${velvet}`);
    expect(foeOf(G, down.state, "velvet")!.hp).toBe(lineTuning(G).velvetFloor);
    expect(foeOf(G, down.state, "receiver")).toBeUndefined();
    expect(evs(down.events, "velvet")).toEqual([lineTuning(G).velvetFloor]);
    const atOne = plant(G, down.state, 6);
    expect(listed(G, atOne), "Hit is always on the menu at 1").toContain(`land:${velvet}`);
    expect(foeOf(G, endTurn(G, atOne, `land:${velvet}`).state, "receiver")).toBeDefined();
  });

  it("promise 30: the Land button says a landing that stops her at her floor leaves her standing there, never at 0", () => {
    // T4 r4 integrator: the button said "Velvet stands at 0." for a landing the step stops at 1.
    const s0 = fightOf(G, FX.park, STARTER, { act: 4 });
    const velvet = foeOf(G, s0, "velvet")!.uid as number;
    const es = read(G, plant(G, s0, 200));
    const words = landPrice(es, lineOf(es)! as LineState, velvet).words;
    expect(words).toContain(`stops at ${lineTuning(G).velvetFloor}, and nothing carries on past her.`);
    expect(words).not.toMatch(/(stands|stops) at 0\b/);
    const after = endTurn(G, plant(G, s0, 200), `land:${velvet}`).state;
    expect(foeOf(G, after, "velvet")!.hp).toBe(lineTuning(G).velvetFloor);
  });
});

// ---- promise 32 ----------------------------------------------------------------------------------------------------------

/** Her gods' run state: `held` blessings, and `owed` of them still owed, the newest last. */
function gods(held: number, owed: number): (r: DebtRun) => DebtRun {
  return (r) => {
    const ids = BLESSINGS.slice(0, held);
    const blessings: Blessing[] = ids.map((id, i) => ({ id, god: KINDS[i % 4]!, act: 1 + Math.floor(i / 2), debt: i + 1 }));
    const debts: Debt[] = blessings.slice(held - owed).map((b) => ({ id: b.debt, god: b.god, blessing: b.id, act: b.act, from: "rest" }));
    return { ...r, blessings, owed: debts, letGo: blessings.slice(0, held - owed).map((b) => b.debt), nextId: held + 1 };
  };
}

const parkWith = (game: Game, debt: (r: DebtRun) => DebtRun): GameState => fightOf(game, FX.park, STARTER, { act: 4, debt });
const skates = (game: Game, s: GameState): boolean => listed(game, s).some((p) => p.startsWith("skate:"));

describe("Skate with her", () => {
  it("promise 32: it is listed only while Velvet stands at 1, with the 8x4 in the line and eight blessings free and clear after its feats; choosing it wins the fight with the secret ending", () => {
    const clear = parkWith(G, gods(8, 0));
    const open = plant(G, clear, 120, all(8), 1);
    const velvet = foeOf(G, open, "velvet")!.uid as number;
    expect(listed(G, open), "at 1, the 8x4 and eight paid for").toContain(`skate:${velvet}`);
    expect(skates(G, plant(G, clear, 120, all(8))), "not while she stands above 1").toBe(false);
    expect(skates(G, plant(G, clear, 120, all(4), 1)), "one Groove is not the 8x4").toBe(false);
    expect(skates(G, plant(G, parkWith(G, gods(7, 0)), 120, all(8), 1)), "seven blessings").toBe(false);
    const r = endTurn(G, open, `skate:${velvet}`);
    expect(r.state.screen.screen === "encounter" ? r.state.screen.enc.outcome : "won").not.toBe(null);
    expect(evs(r.events, "skated")).toEqual([velvet]);
  });

  // The secret was listed only BEFORE Velvet stood at 1, where the owner asked for it "instead of attacking Velvet in her
  // 1 HP stage": a run that landed the 8x4 on her and put her down was left with nothing but the hit.
  it("promise 32: the 8x4 that puts Velvet at 1 opens it for the turns after, with an empty line; a smaller landing does not", () => {
    const s0 = parkWith(G, gods(8, 2));
    const velvet = foeOf(G, s0, "velvet")!.uid as number;
    // The older of the two is on the board; the other walks in as she rides on.
    const both = endTurn(G, edit(G, s0, (es) => void (es.enc.player.block = 999)), "ride").state;
    const down = endTurn(G, plant(G, both, 120, all(8)), `land:${velvet}`);
    expect(foeOf(G, down.state, "velvet")!.hp).toBe(lineTuning(G).velvetFloor);
    expect(evs(down.events, DEBT_EV.turned, DEBT).sort(), "the 8x4 brought the last two over as it landed").toEqual([7, 8]);
    expect(listed(G, down.state)).toContain(`skate:${velvet}`);
    expect(evs(endTurn(G, down.state, `skate:${velvet}`).events, "skated")).toEqual([velvet]);
    const small = endTurn(G, plant(G, parkWith(G, gods(8, 0)), 120, all(4)), `land:${velvet}`).state;
    expect(foeOf(G, small, "velvet")!.hp).toBe(lineTuning(G).velvetFloor);
    expect(skates(G, small)).toBe(false);
  });

  /** The Last Park after `n` rides, every Bailiff's hit stopped: one more of those she owes has walked in at the end of each. */
  const ridden = (s0: GameState, n: number): GameState => {
    let s = s0;
    for (let k = 0; k < n; k++) s = endTurn(G, edit(G, s, (es) => void (es.enc.player.block = 9999)), "ride").state;
    return s;
  };

  it("promise 32: it is listed while the 8x4 in the line would itself let the last two debts go, their Bailiffs standing; with three owed it is not", () => {
    const two = ridden(parkWith(G, gods(8, 2)), 1);
    expect(skates(G, plant(G, two, 120, all(8), 1)), "the 8x4 lets the two owed debts go").toBe(true);
    const three = ridden(parkWith(G, gods(8, 3)), 2);
    expect(skates(G, plant(G, three, 120, all(8), 1)), "the 8x4 lets two go, one stays").toBe(false);
  });

  it("promise 32: skating with her lands the line's feats for the gods, so the 8x4 lets the last two debts go", () => {
    const open = plant(G, ridden(parkWith(G, gods(8, 2)), 1), 120, all(8), 1);
    const velvet = foeOf(G, open, "velvet")!.uid as number;
    const r = endTurn(G, open, `skate:${velvet}`);
    expect(evs(r.events, DEBT_EV.letGo, DEBT).sort(), "both owed debts go").toEqual([7, 8]);
    expect(evs(r.events, "skated")).toEqual([velvet]);
  });

  it("no Bailiff on her side takes Velvet's last health: at 1 she still stands, and the Receiver stays where he is", () => {
    const s0 = parkWith(G, gods(8, 0));
    const velvet = foeOf(G, s0, "velvet")!.uid as number;
    const down = endTurn(G, plant(G, s0, 200, all(8)), `land:${velvet}`);
    expect(evs(down.events, DEBT_EV.helps, DEBT).length, "they hit").toBeGreaterThan(0);
    expect(foeOf(G, down.state, "velvet")!.hp).toBe(lineTuning(G).velvetFloor);
    expect(foeOf(G, down.state, "receiver")).toBeUndefined();
  });
});
