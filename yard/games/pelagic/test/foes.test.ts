// The hunt (T4 unit fall-hunt, 2026-12-19): promises 8, 24 and 25 of bible/plan.ts, each an example written as a
// function of the game it plays, so a deliberate break runs the same example on a planted copy and sees it fail. The
// hunt's other rules (its words for a hit, what it tells is coming, who must fall, the Eat skipped over an empty fall,
// Blot, Hollow Stone's cost, F1's deck foe) and `foesCheck` are tested beside them.

import { describe, expect, it, vi } from "vitest";
import type { CaseDef, EncSim, EnemyDef, EnemyState, EnemyUid, Game, GameEvent, GameState, Json } from "../../../packages/core/src/index.ts";
import { actionId, changeStacks, enemyId, intentHidden, observe } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { BASIC, STARTER, STATUS } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { foePowerOf, kinSizeOf } from "../mechanics/fall/floor.ts";
import { drawHunt, fallComing, fallEnemyOp, fallFellToWin, fallHitWords, fallIntentHidden, foesCheck } from "../mechanics/fall/foes.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallState, FallTuning, Follower } from "../mechanics/types.ts";
import { FALL, FALL_EV, HIT_FLAGS } from "../mechanics/types.ts";
import { act, edit, endTurn, fallIn, fightOf, flat, inHand, mechEvents, play, read } from "./helpers/fight.ts";
import { failsItsCheck, game as fixture, ids, withFallModule } from "./helpers/fixture.ts";
import { FOES, call, eat, foe, grow, guard, hunt, strike, testKey, withTestFoes } from "./helpers/foes.ts";

// F1's deck foe is the rival unit's; here its hand always plays a Strike 5, so the hunt's draw can be read alone.
vi.mock("../mechanics/fall/rival.ts", async (actual) => ({
  ...(await actual<typeof import("../mechanics/fall/rival.ts")>()),
  rivalIntents: () => [{ op: "attack", amount: 5, times: 1 }],
}));

const game = withTestFoes(fixture);

/** Drift sources and Rockfish: no card that wounds a foe, so only strikes and the Bite reach the hunter. */
const PLAIN_DECK = ids([BASIC.drift, BASIC.drift, BASIC.drift, BASIC.drift, "rockfish", "rockfish", "rockfish", "rockfish", "rockfish", "rockfish"]);
/** Four Glow sources among six Rockfish: the seven cards of turn one hold a Glow source and are never all sources. */
const GLOW_DECK = ids([BASIC.glow, BASIC.glow, BASIC.glow, BASIC.glow, "rockfish", "rockfish", "rockfish", "rockfish", "rockfish", "rockfish"]);
/** The starter's cards, for the fights a searching player plays out. */
const STARTER_DECK = ids(STARTER);

// ---- reading a fight -------------------------------------------------------------------------------------------------

const foeIn = (es: EncSim, key: string): EnemyState => {
  const e = es.enc.enemies.find((x) => x.enemy === enemyId(testKey(key)));
  if (e === undefined) throw new Error(`no ${key} in this fight`);
  return e;
};
const uidOf = (g: Game, s: GameState, key: string): EnemyUid => foeIn(read(g, s), key).uid;
const grownOn = (g: Game, s: GameState, uid: EnemyUid): number => (read(g, s).enc.enemies.find((e) => e.uid === uid)?.statuses as unknown as Record<string, number> | undefined)?.[STATUS.grown] ?? 0;

/** What a foe's shown strike lands at now, before Block, as the observation shows it (rule 47). */
function shownStrike(g: Game, s: GameState, uid: EnemyUid): number | null {
  const v = observe(g, s).screen;
  if (v.view !== "encounter") throw new Error("not in a fight");
  const hit = v.enemies.find((e) => e.uid === uid)?.intent?.parts.find((p) => p.part === "hit");
  return hit === undefined || hit.part !== "hit" ? null : hit.perHit;
}

/** A game with the fall's tuning changed (a fork's arm, set by path as T5 sets it). */
function tuned(g: Game, fall: Partial<FallTuning>): Game {
  const t = g.content.tuning as typeof g.content.tuning & { readonly mech?: Readonly<Record<string, Json>> };
  const mech = { ...(t.mech ?? {}), [FALL]: { ...((t.mech?.[FALL] as object | undefined) ?? {}), ...fall } };
  return { ...g, content: { ...g.content, tuning: { ...t, mech } as typeof g.content.tuning } };
}

/** Plants ready followers of no card (fry, 1/1 Shoal) on her side. */
function plantFry(s: FallState, n: number): void {
  for (let i = 0; i < n; i++) {
    const f: Follower = { id: s.nextId, card: null, kind: "fry", tier: 0, joined: s.joins, isNew: false, rested: false, bites: 0, damage: 0, pump: { power: 0, toughness: 0 }, eatsIfLives: 0 };
    s.followers.push(f);
    s.nextId += 1;
    s.joins += 1;
  }
}

/** `g` with more foes and fights beside its own. */
function planted(g: Game, enemies: readonly EnemyDef[], cases: readonly CaseDef[]): Game {
  const more = <T extends { readonly id: string }>(xs: readonly T[]) => Object.fromEntries(xs.map((x) => [x.id, x]));
  return { ...g, content: { ...g.content, enemies: { ...g.content.enemies, ...more(enemies) }, cases: { ...g.content.cases, ...more(cases) } } } as Game;
}

// ---- promise 8 -------------------------------------------------------------------------------------------------------

/**
 * Promise 8's example: the eater's fight opens on 6 in the fall, the hunter (wounded by 8 first, so a heal would show)
 * shows Eat 3 and its kin Eat 2. After her empty turn the hunt eats: the fall is down to 1, the hunter is Grown 3 and
 * its Strike 2 now lands 5, the kin is Grown 2 and 2/4 (its health and most health both 2 more), and no foe's health
 * came back. A Grow 2 makes the grower's Strike 2 land 4.
 */
function huntEatsAfterYou(g: Game): void {
  const opened = fightOf(g, testKey("eats"), PLAIN_DECK, { hp: 60 });
  const hunter = uidOf(g, opened, "eater");
  const kin = uidOf(g, opened, "small");
  const s0 = edit(g, opened, (es) => {
    foeIn(es, "eater").hp -= 8;
  });
  const before = read(g, s0);
  const hunterHp = foeIn(before, "eater").hp;
  const kinBefore = { hp: foeIn(before, "small").hp, maxHp: foeIn(before, "small").maxHp };
  expect(fallIn(g, s0).fall).toBe(6);

  const { state: s1, events } = endTurn(g, s0, "");
  const f = fallIn(g, s1);
  expect(f.fall).toBe(1);
  expect([f.grown[String(hunter)], grownOn(g, s1, hunter)]).toEqual([3, 3]);
  expect([f.grown[String(kin)], grownOn(g, s1, kin)]).toEqual([2, 2]);
  const after = read(g, s1);
  expect({ hp: foeIn(after, "small").hp, maxHp: foeIn(after, "small").maxHp }).toEqual({ hp: kinBefore.hp + 2, maxHp: kinBefore.maxHp + 2 });
  // Nothing heals: the hunter's health is where it was, and no foe's health came back. The one rise is the kin's
  // toughness, a bite a point of health and most health together (the health event the screen folds).
  expect(foeIn(after, "eater").hp).toBe(hunterHp);
  const rises = flat(events as never).filter((e: GameEvent) => e.e === "hp" && e.unit.unit === "enemy" && e.delta > 0) as (GameEvent & { readonly e: "hp" })[];
  expect(rises.map((e) => [e.unit.unit === "enemy" ? e.unit.uid : null, e.delta])).toEqual([[kin, 2]]);
  expect(mechEvents(events).filter((e) => e.ev === FALL_EV.huntEats).map((e) => e.n)).toEqual([3, 2]);
  // The hunter's strikes grow 1 a bite: its Strike 2 shows 5.
  expect(shownStrike(g, s1, hunter)).toBe(5);

  // A Grow adds to the hunter's Grown.
  const g0 = fightOf(g, testKey("grows"), PLAIN_DECK, { hp: 60 });
  const grower = uidOf(g, g0, "grower");
  const g1 = endTurn(g, g0, "").state;
  expect([fallIn(g, g1).grown[String(grower)], grownOn(g, g1, grower)]).toEqual([2, 2]);
  expect(shownStrike(g, g1, grower)).toBe(4);
}

describe("promise 8: the hunt eats after you", () => {
  it("promise 8: a kin grows +1/+1 a bite, the hunter's strikes grow 1 a bite, a Grow adds to the hunter's Grown, and nothing heals in a fight", () => {
    huntEatsAfterYou(game);
  });

  it("promise 8: the strike the Grown hunter shows is the strike that lands", () => {
    const s0 = fightOf(game, testKey("eats"), PLAIN_DECK, { hp: 60 });
    const s1 = endTurn(game, s0, "").state;
    const hunter = uidOf(game, s1, "eater");
    expect(shownStrike(game, s1, hunter)).toBe(5);
    const hp = s1.run.hp;
    const s2 = endTurn(game, s1, "").state;
    // The kin's Strike 1 grew to 3 with its 2 bites: 5 and 3, unguarded and not inked.
    expect(hp - s2.run.hp).toBe(8);
  });

  it("promise 8: a kin's bites count once in its size: the Small that ate 2 is 3/4, size 7, as the block rule reads it", () => {
    const s0 = fightOf(game, testKey("eats"), PLAIN_DECK, { hp: 60 });
    const s1 = endTurn(game, s0, "").state;
    const es = read(game, s1);
    const small = foeIn(es, "small");
    expect([foePowerOf(es, fallIn(game, s1), small), small.hp]).toEqual([3, 4]);
    expect(kinSizeOf(es, fallIn(game, s1), small)).toBe(7);
  });

  it("break: a hunter that heals, caught by promise 8's example", () => {
    huntEatsAfterYou(game);
    failsItsCheck(() => huntEatsAfterYou(tuned(game, { hunterFeed: { form: "heals", heal: 3 } })));
  });

  it("promise 8: the fall's check refuses a foe that mends, so no foe of a pack heals in a fight", () => {
    expect(foesCheck(game)).toEqual([]);
    const mender = foe("mender", "Test Mender", 20, { role: "hunter", family: "teeth", power: 2 }, [
      { id: actionId("mend"), name: "Mend", effect: [{ op: "mend", amount: 4, target: { sel: "self" } }] },
    ]);
    expect(foesCheck(planted(game, [mender], [hunt("mends", mender)])).map((x) => x.code)).toEqual(["fall.heal"]);
  });
});

// ---- promise 24 ------------------------------------------------------------------------------------------------------

/**
 * Promise 24's example: the dark hunter's Strike 3 shows no number while the floor is dark and shows 3 once a Glow source
 * is laid; its Eat shows in the dark, and a hunter that is not dark shows its strike in the dark.
 */
function darkShowsAtGlow(g: Game): void {
  const s0 = fightOf(g, testKey("dark"), GLOW_DECK, { hp: 60 });
  const dark = uidOf(g, s0, "dark");
  expect(intentHidden(read(g, s0), dark)).toBe(true);
  const glow = inHand(g, s0, idOf(BASIC.glow))[0];
  if (glow === undefined) throw new Error("no Glow source in the opening hand");
  const lit = play(g, s0, glow).state;
  expect(fallIn(g, lit).glowing).toBe(true);
  expect(intentHidden(read(g, lit), dark)).toBe(false);
  expect(shownStrike(g, lit, dark)).toBe(3);

  // Nothing else is hidden: the dark hunter's Eat, and the strike of a hunter that is not dark.
  const eating = edit(g, s0, (es) => {
    foeIn(es, "dark").intent = { action: eat(2).id, hesitate: false };
  });
  expect(intentHidden(read(g, eating), dark)).toBe(false);
  const other = fightOf(g, testKey("through"), GLOW_DECK, { hp: 60 });
  expect(intentHidden(read(g, other), uidOf(g, other, "through"))).toBe(false);
}

describe("promise 24: a dark hunter's strike shows its number once the floor glows", () => {
  it("promise 24: a dark hunter's strike shows its number once the floor glows this round; nothing else is hidden", () => {
    darkShowsAtGlow(game);
  });

  it("break: a hidden number on a lit floor, caught by promise 24's example", () => {
    // The fall's rule with its glow left out: a dark foe's strike hidden whatever the floor.
    const hidesAlways = (es: EncSim, s: FallState, enemy: EnemyUid): boolean => fallIntentHidden(es, { ...s, glowing: false }, enemy);
    darkShowsAtGlow(game);
    failsItsCheck(() => darkShowsAtGlow(withFallModule(game, { intentHidden: hidesAlways })));
  });
});

// ---- promise 25 ------------------------------------------------------------------------------------------------------

/** The turn by which a planted fight must have ended: the test's own bound, far past the fixture's fights. */
const TURN_BOUND = 30;

/** Plays the fight out with the searching player; the events of every step. Throws past the bound. */
function playOut(g: Game, s0: GameState): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const bot = makeBot(g, { bot: "t2" });
  bot.reset();
  let s = s0;
  const events: GameEvent[] = [];
  while (s.screen.screen === "encounter") {
    if (s.screen.enc.turn > TURN_BOUND) throw new Error(`the fight did not end by turn ${TURN_BOUND}`);
    const r = act(g, s, bot.decide(observe(g, s), publicModel(g, s)).key);
    events.push(...flat(r.events as never));
    s = r.state;
  }
  return { state: s, events };
}

const mechOf = (events: readonly GameEvent[], ev: string): number => events.filter((e) => e.e === "mech" && e.by === FALL && e.ev === ev).length;

describe("promise 25: every state the hunt can drive the floor into has an answer the player always holds", () => {
  it("promise 25: a wall of six kin that block every striker: the Bite reaches the hunter, and a searching player wins", () => {
    const s0 = edit(game, fightOf(game, testKey("wall"), PLAIN_DECK, { hp: 60 }), (es) => {
      foeIn(es, "plain").hp = 3;
    });
    const { state, events } = playOut(game, s0);
    expect(state.run.lastEncounter?.result).toBe("victory");
    expect(mechOf(events, FALL_EV.bite)).toBeGreaterThan(0);
  });

  it("promise 25: a full fall under the hunter's Eat: her followers eat first, and a searching player wins", () => {
    const s0 = edit(game, fightOf(game, testKey("full-fall"), STARTER_DECK, { hp: 60 }), (es) => {
      plantFry(fallOf(es)!, 2);
    });
    expect(fallIn(game, s0).fall).toBe(10);
    const { state, events } = playOut(game, s0);
    expect(state.run.lastEncounter?.result).toBe("victory");
    expect(mechOf(events, FALL_EV.eat)).toBeGreaterThan(0);
  });

  it("promise 25: an empty floor under a strike of 6: ink halves it, and a searching player wins", () => {
    const s0 = fightOf(game, testKey("alone"), STARTER_DECK, { hp: 30 });
    expect(fallIn(game, s0).followers).toEqual([]);
    const { state } = playOut(game, s0);
    expect(state.run.lastEncounter?.result).toBe("victory");
  });

  it("promise 25: a hunter Bold three times: a strike or the Bite, and a searching player wins", () => {
    const s0 = edit(game, fightOf(game, testKey("plain"), STARTER_DECK, { hp: 60 }), (es) => {
      const s = fallOf(es)!;
      s.bold = 3;
      s.boldSum = 6;
      changeStacks(es, { unit: "enemy", uid: foeIn(es, "plain").uid }, STATUS.bold, 6);
      plantFry(s, 2);
    });
    const { state, events } = playOut(game, s0);
    expect(state.run.lastEncounter?.result).toBe("victory");
    expect(mechOf(events, FALL_EV.strike) + mechOf(events, FALL_EV.bite)).toBeGreaterThan(0);
  });
});

// ---- the hunt's other rules ------------------------------------------------------------------------------------------

describe("the hunt's words, what it tells, and who must fall", () => {
  it("each hit word is its term's name, and At glow on an unlit floor says it misses", () => {
    expect(HIT_FLAGS.map((f) => fallHitWords(game, f))).toEqual(["Through", "Beckon", "Gape", "At glow"]);
    expect(fallHitWords(game, "batter")).toBeNull();
    const s0 = fightOf(game, testKey("at-glow"), GLOW_DECK, { hp: 60 });
    const at = { es: read(game, s0), enemy: uidOf(game, s0, "at-glow") };
    expect(fallHitWords(game, "atGlow", at)).toBe("At glow: misses unless the floor glows");
    const lit = play(game, s0, inHand(game, s0, idOf(BASIC.glow))[0]!).state;
    expect(fallHitWords(game, "atGlow", { es: read(game, lit), enemy: at.enemy })).toBe("At glow");
  });

  it("the intent says the hit word after the strike", () => {
    const s0 = fightOf(game, testKey("through"), PLAIN_DECK, { hp: 60 });
    const v = observe(game, s0).screen;
    if (v.view !== "encounter") throw new Error("not in a fight");
    expect(v.enemies[0]?.intent?.text).toContain("(Through)");
  });

  it("Eat, Grow and Guard each say what they do", () => {
    expect(["eat", "grow", "guard"].map((ev) => fallEnemyOp.text(ev, 2))).toEqual(["eats up to 2 from the fall", "its strikes grow by 2", "steps in front of your biggest striker"]);
    expect(() => fallEnemyOp.text("heal", 2)).toThrow();
  });

  it("a Call shown tells one kin coming, and none once six of them stand", () => {
    const s0 = fightOf(game, testKey("calls"), PLAIN_DECK, { hp: 60 });
    const es = read(game, s0);
    expect(fallComing(es, fallIn(game, s0))).toBe(1);
    const full = edit(game, s0, (x) => {
      const small = x.enc.enemies[0]!;
      for (let i = 0; i < 6; i++) x.enc.enemies.push({ ...structuredClone(small), uid: (900 + i) as EnemyUid, enemy: enemyId(testKey("small")), intent: null });
    });
    expect(fallComing(read(game, full), fallIn(game, full))).toBe(0);
  });

  it("the hunter alone is named as the foe whose fall wins the fight", () => {
    const s0 = fightOf(game, testKey("eats"), PLAIN_DECK, { hp: 60 });
    expect(fallFellToWin(read(game, s0), fallIn(game, s0))).toEqual([uidOf(game, s0, "eater")]);
  });
});

describe("the hunt's intents as her turn starts", () => {
  it("an Eat shown over an empty fall shows the foe's next act instead; over food it stays", () => {
    const s0 = edit(game, fightOf(game, testKey("dark"), PLAIN_DECK, { hp: 60 }), (es) => {
      foeIn(es, "dark").intent = { action: eat(2).id, hesitate: false };
    });
    const empty = edit(game, s0, (es) => drawHunt(es, fallOf(es)!));
    expect(foeIn(read(game, empty), "dark").intent?.action).toBe(strike(3).id);
    const fed = edit(game, s0, (es) => {
      fallOf(es)!.fall = 2;
      drawHunt(es, fallOf(es)!);
    });
    expect(foeIn(read(game, fed), "dark").intent?.action).toBe(eat(2).id);
  });

  it("in play, the dark hunter's Eat comes round over an empty fall and its strike shows again", () => {
    const s0 = fightOf(game, testKey("dark"), PLAIN_DECK, { hp: 60 });
    const s1 = endTurn(game, s0, "").state;
    expect(fallIn(game, s1).fall).toBe(0);
    expect(foeIn(read(game, s1), "dark").intent?.action).toBe(strike(3).id);
  });

  it("under F1's deck foe, the hunter shows the action its hand plays", () => {
    const rival = tuned(game, { foe: "rival" });
    const s0 = fightOf(rival, testKey("two-strikes"), PLAIN_DECK, { hp: 60 });
    const drawn = edit(rival, s0, (es) => drawHunt(es, fallOf(es)!));
    expect(foeIn(read(rival, drawn), "two-strikes").intent?.action).toBe(strike(5).id);
  });
});

describe("the hunt's eats under keepsakes", () => {
  it("Blot: on an inked turn the hunt does not eat (she inks as turn 1 ends), and on a turn she does not ink it eats", () => {
    const s0 = fightOf(game, testKey("eats"), PLAIN_DECK, { hp: 60, keepsakes: ["blot"] });
    expect(fallIn(game, endTurn(game, s0, ";ink").state).fall).toBe(6);
    expect(fallIn(game, endTurn(game, s0, "").state).fall).toBeLessThan(6);
  });

  it("Hollow Stone: the hunt's Eats take twice as much under its cost, and as written under F14's other arm", () => {
    const s0 = fightOf(game, testKey("eats"), PLAIN_DECK, { hp: 60, keepsakes: [idOf("hollow-stone")] });
    const hunter = uidOf(game, s0, "eater");
    expect(fallIn(game, endTurn(game, s0, "").state).grown[String(hunter)]).toBe(6);
    const free = tuned(game, { keepsPlace: "free" });
    const f0 = fightOf(free, testKey("eats"), PLAIN_DECK, { hp: 60, keepsakes: [idOf("hollow-stone")] });
    expect(fallIn(free, endTurn(free, f0, "").state).grown[String(hunter)]).toBe(3);
  });
});

describe("foesCheck", () => {
  const codes = (enemies: readonly EnemyDef[], cases: readonly CaseDef[] = []): string[] => foesCheck(planted(game, enemies, cases)).map((f) => f.code);
  const kin = { role: "kin", family: "flashes", power: 1 } as const;
  const hunter = { role: "hunter", family: "teeth", power: 2 } as const;

  it("reads the test foes and their fights clean", () => {
    expect(foesCheck(game)).toEqual([]);
  });

  it("refuses each foe's fault in its own words", () => {
    expect(codes([foe("kin-grows", "Kin Grows", 3, kin, [grow(1)])])).toEqual(["fall.foe-op"]);
    expect(codes([foe("hunter-guards", "Hunter Guards", 20, hunter, [guard])])).toEqual(["fall.foe-op"]);
    expect(codes([foe("eats-none", "Eats None", 20, hunter, [eat(0)])])).toEqual(["fall.foe-op"]);
    expect(codes([foe("calls-hunter", "Calls Hunter", 20, hunter, [call("plain")])])).toEqual(["fall.call"]);
    const unbounded = foe("calls-ever", "Calls Ever", 20, hunter, [{ ...call("small"), effect: [{ op: "summon", enemy: enemyId(testKey("small")), count: 1, upTo: null }] }]);
    expect(codes([unbounded])).toEqual(["fall.call"]);
    const batter = foe("batters", "Batters", 20, hunter, [{ ...strike(2), effect: [{ op: "attack", amount: 2, times: 1, flags: ["batter"] }] }]);
    expect(codes([batter])).toEqual(["fall.hit-word"]);
    expect(codes([foe("strong-kin", "Strong Kin", 3, kin, [strike(3)])])).toEqual(["fall.kin-strike"]);
    const { mech: _, ...plain } = FOES.plain;
    const bare: EnemyDef = { ...plain, id: enemyId(testKey("bare")) };
    expect(codes([bare])).toEqual(["fall.foe"]);
    const shapeless: EnemyDef = { ...plain, id: enemyId(testKey("shapeless")), mech: { fall: { role: "boss", family: "teeth", power: 2 } } };
    expect(codes([shapeless])).toEqual(["fall.foe"]);
  });

  it("refuses a hunt of two hunters, or of none", () => {
    expect(codes([], [hunt("two", FOES.plain, [FOES.heavy])])).toEqual(["fall.hunter"]);
    expect(codes([], [hunt("kin-only", FOES.small)])).toEqual(["fall.hunter"]);
  });
});
