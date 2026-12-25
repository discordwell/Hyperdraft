// Encounter v2's waves and the way through by fighting (rules 176-182; audit.md
// 5.6 tests 4, 5 and 6), on what a player sees or a call returns. The owner,
// 2026-12-04: "Maybe around turn 5, more or harder enemies show up. If you
// beat them you don't get anything extra but you can pass just by fighting."

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, EncounterView, Game, GameEvent, GameState, LegalAction, LogEntry, Observation } from "@yard/core";
import { cardId, caseId, cloneState, goldBounds, indexById, observe, parseSpendPayload, publicSample, rngKeys, seed, spendAction, step } from "@yard/core";
import { caseStory, noir, noirStory } from "@yard/content-noir";
import type { EncounterSetup, Policy } from "../src/index.ts";
import { InvariantError, encounterState, playEncounter, rand, tier0Step } from "../src/index.ts";

/** A deck of upgraded Jabs: a blow for 1 energy that comes back to the hand, and nothing to spend but boots. */
const JABS = Array.from({ length: 10 }, () => ({ card: cardId("jab"), upgraded: true }));

/** A deck of wilds, for spending. */
const WILD = Array.from({ length: 10 }, () => ({ card: cardId("bathtub_gin"), upgraded: false }));

function setup(c: string, deck: EncounterSetup["deck"] = JABS, hp = 70): EncounterSetup {
  return { caseId: caseId(c), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp };
}

/** Attacks while it can, then spends as many cards as it may. */
const attackThenSpend: Policy = (r, legal, state, game) => {
  const size = (l: LegalAction) => (l.action.t === "endTurn" ? parseSpendPayload(l.action.payload)!.spend.length : 0);
  const next = attackOnly(r, legal, state, game);
  return next.action.t === "play" ? next : legal.filter((l) => l.action.t === "endTurn").reduce((a, b) => (size(b) > size(a) ? b : a));
};

/** Attacks only: each play is an Attack on the enemy with the least HP (the leftmost on a tie); with none left to play, ends the turn spending nothing. */
const attackOnly: Policy = (_r, legal, state) => {
  const enc = state.screen.screen === "encounter" ? state.screen.enc : null;
  const hp = (l: LegalAction) => (l.action.t === "play" && l.action.target !== null ? (enc?.enemies.find((e) => e.uid === (l.action as { target: number }).target)?.hp ?? 0) : Infinity);
  const plays = legal.filter((l) => l.action.t === "play" && l.action.target !== null).sort((a, b) => hp(a) - hp(b));
  return plays[0] ?? legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0)!;
};

const flat = (entries: readonly LogEntry[], out: GameEvent[] = []): GameEvent[] => {
  for (const e of entries) {
    if ("block" in e) flat(e.children, out);
    else out.push(e);
  }
  return out;
};

/** Plays a policy with every Tier 0 check, keeping the events. */
function playLogged(start: GameState, policy: Policy, cap = 400): { readonly final: GameState; readonly events: GameEvent[] } {
  const events: GameEvent[] = [];
  const r = rand(1);
  let state = start;
  for (let i = 0; i < cap && state.screen.screen === "encounter"; i++) {
    const legal = observe(noir, state).legal;
    const result = tier0Step(noir, state, policy(r, legal, state, noir), false);
    events.push(...flat(result.events));
    state = result.state;
  }
  return { final: state, events };
}

const view = (s: GameState): EncounterView => {
  const v = observe(noir, s).screen;
  if (v.view !== "encounter") throw new Error("not in an encounter");
  return v;
};

const endTurn = (s: GameState): GameState => {
  const r = step(noir, s, spendAction([]));
  if (!r.ok) throw new Error("rejected");
  return r.state;
};

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("not in an encounter");
  return s.screen.enc;
};

/** The state with a wave's coin stated (rule 178): 0 for the earlier turn, 1 for the later. */
function withCoin(s: GameState, wave: number, index: 0 | 1): GameState {
  const out = cloneState(s);
  out.run = { ...out.run, forced: { ...out.run.forced, [rngKeys.coin(enc(s).key, wave)]: { forced: "index", index } } };
  return out;
}

describe("rule 181: an ordinary case is passed by fighting", () => {
  /** Whether somebody there takes the hero's health for his own (the Funhouse): whoever hits him hits himself, so attacks alone are no way through. */
  const trades = (c: CaseDef): boolean => JSON.stringify(c).includes('"op":"trade"');
  // A case one stays shut in is not passed: its own test is below.
  const ordinary = Object.values(noir.content.cases).filter((c) => c.tier === "normal" && c.enemies.length > 0 && c.shut !== true && !trades(c));
  /** Whether a step fills by what attacks do (a man left on so little health): attacks alone may then crack the case. */
  const stepByFighting = (c: CaseDef): boolean => c.beats.some((b) => b.steps.some((s) => s.goals.some((g) => g.goal !== "symbols")));
  const waysOf = (c: CaseDef): readonly string[] => ["passed", ...(stepByFighting(c) ? ["cracked"] : []), ...(endsUnpaid(c) ? ["unpaid"] : [])];

  // Lint 1's Tier 0 check, its fighting half (encounter v2 3.4), in two tests. The rule itself is held in every act with
  // the hero's health put aside, so that a case made harder leaves it green: until 2026-12-22 one test played Acts 1 and 2
  // from 70 HP, and it went red as Act 2 was made to hit harder. How hard a case is, the simulated players measure.
  const HEALTH = 9999;
  const hardy: Game = { ...noir, content: { ...noir.content, economy: { ...noir.content.economy, maxHp: HEALTH } } };
  /** Whether it can end first and pay nothing: somebody there closes it or takes the hero away, or its story says what is said then. */
  const endsUnpaid = (c: CaseDef): boolean => {
    const there = [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((s) => noir.content.enemies[s.enemy]);
    return caseStory(noirStory, c.id)?.unpaid !== undefined || /"op":"(getOut|cuff)"/.test(JSON.stringify([c, there]));
  };
  const fightThrough = (game: Game, id: CaseId, hp: number, policy = attackOnly, deck = JABS) => playEncounter(game, encounterState(game, setup(id, deck, hp), 1), rand(1), { cap: 2000, deep: false, policy });
  /**
   * Whether somebody there is not the hero's to hit (content EnemyDef `untouchable`) and so never falls: attacks alone
   * may then leave the case open for good, and what is held is that a deck half of wilds ends it once it spends too.
   */
  const outOfReach = (c: CaseDef): boolean => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].some((s) => noir.content.enemies[s.enemy]?.untouchable === true);

  /** Whether everybody is whole again every few turns (Around the Block): this deck never has them all down in time. */
  const startsOver = (c: CaseDef): boolean => JSON.stringify(c.mech ?? null).includes('"id":"laps"');
  const mustSpend = (c: CaseDef): boolean => outOfReach(c) || startsOver(c);

  it.each(ordinary.map((c) => [c.name, mustSpend(c) ? "attacks and what they spend" : "attacks alone", c] as const))("%s: %s, given the time, end it", (_name, _by, c) => {
    const r = mustSpend(c) ? fightThrough(hardy, c.id, HEALTH, attackThenSpend, [...JABS.slice(5), ...WILD.slice(5)]) : fightThrough(hardy, c.id, HEALTH);
    expect(r.outcome).toBe("victory");
    expect([...waysOf(c), ...(mustSpend(c) ? ["cracked"] : [])]).toContain(r.final.run.lastEncounter?.way);
  });

  /** Whether what you still hold hurts you (the Dance's ruler): spending nothing is then the one way to lose. */
  const holdingHurts = (c: CaseDef): boolean => c.enemies.some((s) => JSON.stringify(noir.content.enemies[s.enemy]!.pattern).includes('"count":"held"'));
  // Ten upgraded Jabs at a new run's health is a deck that meets Act 1.
  it.each(ordinary.filter((c) => c.act === 1 && !holdingHurts(c)).map((c) => [c.name, c] as const))("an attack-only bot passes Act 1's %s from a new run's health", (_name, c) => {
    const r = fightThrough(noir, c.id, noir.content.economy.maxHp);
    expect(r.outcome).toBe("victory");
    expect(waysOf(c)).toContain(r.final.run.lastEncounter?.way);
  });

  /** Whether each man down is a knock on the door (Knock Three Times): three of them open it. */
  const headsKnock = (c: CaseDef): boolean => JSON.stringify(c.mech ?? null).includes('"id":"knocks"');
  // Regression: the simulated players stopped with an error on the first turn after they beat the man on the lid.
  // Stays: Harrow: an error with nobody left in the room, 22 December 2026.
  it.each(Object.values(noir.content.cases).filter((c) => c.shut === true && c.enemies.length > 0 && !headsKnock(c)).map((c) => [c.name, c.id] as const))("%s: beating everybody closes nothing, and the empty room plays on", (_name, id) => {
    const { final, events } = playLogged(encounterState(noir, setup(id, JABS, 70), 1), attackOnly, 60);
    const beaten = events.findIndex((e) => e.e === "defeated");
    expect(beaten).toBeGreaterThan(-1);
    expect(events.slice(beaten).some((e) => e.e === "turnStarted" || e.e === "hp")).toBe(true);
    // Air runs out from turn 8 on, and he comes up with nothing: the one end an empty room may have by itself.
    const ended = events.some((e) => e.e === "encounterEnded" && e.result === "victory");
    expect(ended ? final.run.lastEncounter?.way : "unpaid").toBe("unpaid");
    expect(final.run.lastEncounter?.way).not.toBe("passed");
  });

  /** Closes `c` with `deck` under `policy` from 60 HP and returns what the player sees as it closes: the end of the encounter, then the reward. */
  function close(c: string, deck: EncounterSetup["deck"], policy: Policy, flags: EncounterSetup["flags"] = []) {
    const start = encounterState(noir, { ...setup(c, deck, 60), flags }, 1);
    const { final, events } = playLogged(start, policy);
    const ended = events.find((e): e is Extract<GameEvent, { e: "encounterEnded" }> => e.e === "encounterEnded")!;
    const healed = events.reduce((n, e) => n + (e.e === "hp" && e.cause === "heal" ? e.delta : 0), 0);
    const o: Observation = observe(noir, final);
    return {
      way: ended.way,
      gold: final.run.gold - 99,
      healed,
      reward: o.screen.view === "reward" ? o.screen.choice.choice : null,
      offered: o.screen.view === "reward" && o.screen.choice.choice === "card" ? o.screen.choice.options.length : 0,
      flags: [...final.run.flags].sort(),
    };
  }

  /** Spends only: each turn ends spending the first legal set of two cards, or one, playing nothing. */
  const spendOnly: Policy = (_r, legal) => {
    const ends = legal.filter((l) => l.action.t === "endTurn" && !parseSpendPayload(l.action.payload)!.optionalFirst);
    return [...ends].sort((a, b) => (b.action.t === "endTurn" ? parseSpendPayload(b.action.payload)!.spend.length : 0) - (a.action.t === "endTurn" ? parseSpendPayload(a.action.payload)!.spend.length : 0))[0]!;
  };
  it("an attack-only line passes Somebody's Been in Her Room with the heal, gold and card reward cracking it gives", () => {
    const passed = close("somebodys_been_in_her_room", JABS, attackOnly);
    const cracked = close("somebodys_been_in_her_room", WILD, spendOnly);
    expect(passed.way).toBe("passed");
    expect(cracked.way).toBe("cracked");
    expect({ ...passed, way: null }).toEqual({ ...cracked, way: null });
    const { gold, healAfterCase, offerSize } = noir.content.economy;
    const { min, max } = goldBounds(gold.normal);
    expect(passed.gold).toBeGreaterThanOrEqual(min);
    expect(passed.gold).toBeLessThanOrEqual(max);
    expect(passed).toMatchObject({ healed: healAfterCase.regular, reward: "card", offered: offerSize });
  });

  it("passing the Anchor by fighting sets letter_found, its on-close flag (the owner's docks route: \"beat it out of him\")", () => {
    const passed = close("closing_time_at_the_anchor", JABS, attackOnly);
    expect(passed.way).toBe("passed");
    expect(passed.flags).toEqual(["letter_found"]);
  });

  it("an optional step left unfilled pays nothing: passing the Jungle never sets tuesday_taught", () => {
    const { final } = playLogged(encounterState(noir, setup("the_jungle_under_the_viaduct"), 1), attackOnly);
    expect(final.run.lastEncounter?.way).toBe("passed");
    expect(final.run.flags).not.toContain("tuesday_taught");
  });
});

describe("rule 182: an elite's last wave comes back, so its case is never passed", () => {
  it("the attack-only line at the payday window, the crowd untouched, brings the Peacoat in, puts him down, and brings his men back without closing", () => {
    const { final, events } = playLogged(encounterState(noir, setup("twelve_dollars_and_a_watch", JABS, 70), 1), attackOnly, 120);
    const why = events.flatMap((e) => (e.e === "waveIn" ? [e.why] : []));
    // Both pickpockets down clears the room: the Peacoat comes in (rule 180), and the attacks put him down.
    const him = events.find((e) => e.e === "arrived" && e.def === "peacoat");
    expect(why[0]).toBe("cleared");
    expect(him).toBeDefined();
    expect(events.some((e) => e.e === "defeated" && him?.e === "arrived" && e.enemy === him.enemy)).toBe(true);
    expect(why.filter((w) => w === "again").length).toBeGreaterThanOrEqual(2);
    expect(events.some((e) => e.e === "encounterEnded" && e.result === "victory")).toBe(false);
    // Never an empty board while it is open (rule 180): every Tier 0 step above checked it.
    if (final.screen.screen === "encounter") expect(enc(final).enemies.length).toBeGreaterThan(0);
  });
});

describe("rules 176-180: a cleared room brings only the next wave, and the last keeps its own turn", () => {
  // The break model-rules had (encounter-v2 1.3): kill the first picker on turn 1 and the hard wave walks in at the end of turn 1.
  it.each([
    [0, 4],
    [1, 5],
  ] as const)("killing the first Ragpicker on turn 1 brings only wave 2; the last wave, its coin at %i, comes in on turn %i", (coin, turn) => {
    let s = withCoin(encounterState(noir, setup("somebodys_been_in_her_room"), 1), 1, coin);
    const before = enc(s).enemies[0]!.uid;
    while (enc(s).enemies.some((e) => e.uid === before)) {
      const r = step(noir, s, { t: "play", card: enc(s).piles.hand[0]!.uid, target: enc(s).enemies[0]!.uid });
      if (!r.ok) throw new Error("rejected");
      s = r.state;
    }
    expect(enc(s).turn).toBe(1);
    // Wave 2 is in, at once and alone (rule 180), and shows its intent for this enemy turn (rule 54).
    expect(view(s).enemies.map((e) => e.enemy)).toEqual(["ragpicker"]);
    expect(view(s).enemies[0]!.intent).not.toBeNull();
    const seen: number[] = [];
    while (enc(s).turn < turn) {
      s = endTurn(s);
      seen.push(view(s).enemies.length);
    }
    // One picker until the last wave's own turn, then that picker, a second and the Ragman's yard man.
    expect(seen).toEqual([...Array<number>(turn - 2).fill(1), 3]);
  });
});

// Ruling 14 (2026-12-04): "At most one wave comes in on a turn, in the engine and not only in the lint: on Hard with a
// soured lead the later wave waits a turn, and the tell names exactly who comes." Her Room's second picker is due on
// turn 2 and its last wave on turn 4 or 5; Hard and souring move both 2 earlier, never before turn 2, so before the
// ruling the coin's heads brought both in on turn 2 under one tell that counted both (core2-check 6, item 3).
describe("rule 177: one wave a turn, on Hard with a soured lead", () => {
  const ducks = Array.from({ length: 10 }, () => ({ card: cardId("duck"), upgraded: false }));
  it.each([1, 2, 3, 4, 5, 6, 7, 8])("seed %i: the second picker is told on turn 1 and in on turn 2, the last wave told alone on turn 2 and in on turn 3", (sd) => {
    let s = encounterState(noir, { ...setup("somebodys_been_in_her_room", ducks), difficulty: "hard", soured: true }, sd);
    expect(view(s).scene.tell?.text).toBe("1 Ragpicker comes in");
    s = endTurn(s);
    expect(view(s).enemies.map((e) => e.enemy)).toEqual(["ragpicker", "ragpicker"]);
    expect(view(s).scene.tell?.text).toBe("1 Ragpicker and the Ragman's man come in");
    s = endTurn(s);
    expect(view(s).enemies.map((e) => e.enemy)).toEqual(["ragpicker", "ragpicker", "ragpicker", "mugger"]);
  });
});

describe("rule 178: the coin's result is not on the screen before its tell", () => {
  it("both falls of the coin show the same screen until the intents of the turn before the first, and then only the earlier one shows its tell", () => {
    const start = encounterState(noir, setup("closing_time_at_the_anchor", Array.from({ length: 10 }, () => ({ card: cardId("duck"), upgraded: false }))), 1);
    // Wave 1 is the dockers at closing (wave 0 the barman the calendar brings from day 9, rule 185).
    let early = withCoin(start, 1, 0);
    let late = withCoin(start, 1, 1);
    const shown: [EncounterView, EncounterView][] = [];
    for (let t = 1; t <= 4; t++) {
      shown.push([view(early), view(late)]);
      early = endTurn(early);
      late = endTurn(late);
    }
    // Turns 1 and 2: nothing tells them apart, and no tell shows.
    for (const [a, b] of shown.slice(0, 2)) {
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
      expect(a.scene.tell).toBeNull();
    }
    // Turn 3: the coin was tossed as its intents showed. Heads (turn 4) tells; tails (turn 5) shows nothing.
    expect(shown[2]![0].scene.tell?.text).toBe("1 Mugger and 1 Pickpocket come in");
    expect(shown[2]![1].scene.tell).toBeNull();
    // Turn 4: heads is in the room (Haller, his friend and the two dockers); tails tells now.
    expect(shown[3]![0].enemies).toHaveLength(4);
    expect(shown[3]![1].scene.tell?.text).toBe("1 Mugger and 1 Pickpocket come in");
  });

  // Found by the check (core2-check.md): tossing the coin a turn early changed nothing a test read, since the screen
  // never shows a wave's turn, but a bot's sample of the state would have carried the result a turn before its tell.
  it("a bot's public sample is the same whichever way the coin will fall, until the coin is tossed as the intents of the turn before the first show", () => {
    const start = encounterState(noir, setup("closing_time_at_the_anchor", Array.from({ length: 10 }, () => ({ card: cardId("duck"), upgraded: false }))), 1);
    let early = withCoin(start, 1, 0);
    let late = withCoin(start, 1, 1);
    const sample = (s: GameState) => JSON.stringify(publicSample(noir, s, seed(7)));
    // Turns 1 and 2: the coin of a wave due on turn 4 or 5 is not tossed yet.
    for (let t = 1; t <= 2; t++) {
      expect(sample(early)).toBe(sample(late));
      early = endTurn(early);
      late = endTurn(late);
    }
    // Turn 3: tossed as its intents showed; the screen tells heads and shows nothing for tails, so the sample may differ.
    expect(view(early).scene.tell).not.toBeNull();
    expect(sample(early)).not.toBe(sample(late));
  });

  it("an observation's JSON holds no wave's turn: two states whose only difference is a later wave's due turn observe the same", () => {
    const s = encounterState(noir, setup("closing_time_at_the_anchor"), 1);
    const other = cloneState(s);
    enc(other).waves[0]!.due = 5;
    const own = cloneState(s);
    enc(own).waves[0]!.due = [4, 5];
    expect(JSON.stringify(observe(noir, other))).toBe(JSON.stringify(observe(noir, own)));
  });
});

describe("rule 180's Tier 0 check: no enemy turn starts on an empty board in a case with enemies", () => {
  it("catches an elite case with no wave left to bring, whose cleared room stays empty", () => {
    const sal = noir.content.cases[caseId("big_sals_back_office")]!;
    const bare: CaseDef = { ...sal, id: "t_bare_elite" as CaseId, enemies: [{ enemy: sal.enemies[0]!.enemy, cast: null, ownStep: null }], waves: [] };
    const game = { ...noir, content: { ...noir.content, cases: { ...noir.content.cases, ...indexById([bare]) } } };
    let s = encounterState(game, setup("t_bare_elite"), 1);
    while (enc(s).enemies.length > 0) {
      const r = step(game, s, { t: "play", card: enc(s).piles.hand[0]!.uid, target: enc(s).enemies[0]!.uid });
      if (!r.ok) throw new Error("rejected");
      s = r.state;
    }
    expect(enc(s).turn).toBe(1);
    const end = observe(game, s).legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0)!;
    expect(() => tier0Step(game, s, end, false)).toThrow(InvariantError);
  });
});
