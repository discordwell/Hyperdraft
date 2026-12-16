// The engine the page plays (T7 r1, unit engine, 2026-12-14): every end of the turn is offered, and each is priced by
// what its own step does (turn.tsx), so a page drawn from `turn` says what the engine will do (B5.29-page-says). The
// fights are the pack's, built by the game's own test helpers; each turn's hand is planted, every play and every end is
// the engine's.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { endTurnPlan } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { seedsOf } from "../../../../packages/sim/src/seeds.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight, foe } from "../../content/keys.ts";
import type { DebtRun } from "../../mechanics/types.ts";
import { edit, endTurn, fightOf, flat, lineIn, play, read } from "../../test/helpers/fight.ts";
import { handUid, plantHand } from "../../test/helpers/fixture.ts";
import { engine } from "../engine.tsx";
import type { End, SkateObs } from "../shape.tsx";
import { END, HUB, offerOf, planHides } from "../shape.tsx";
import { slice } from "../slice.tsx";
import { owedOf, turnOf } from "../turn.tsx";

// ---- fights -------------------------------------------------------------------------------------------------------------

/** A turn: the hand planted, the cards played in order. */
function lay(s0: GameState, hand: readonly CardKey[], plays: readonly CardKey[]): GameState {
  let s = plantHand(game, s0, hand, read(game, s0).enc.player.energy);
  for (const k of plays) s = play(game, s, handUid(game, s, k)).state;
  return s;
}

const uidOf = (s: GameState, k: Parameters<typeof foe>[0]): number => read(game, s).enc.enemies.find((e) => e.enemy === foe(k))!.uid;
const endOf = (s: GameState, key: string): End => turnOf(s)!.ends.find((e) => e.key === key)!;

/** Section 9's fight to the moment before turn 3's landing: Wind Up, Kick Turn and 360 in the line, the debt for Speed owed. */
function sectionNineTurnThree(): GameState {
  const deck: readonly CardKey[] = [...STARTER, "three_sixty", "frontside_180", "kick_turn", "wind_up", "pop_out", "fifty_fifty", "boardslide", "stalefish"];
  const debt = (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: 1, gift: "speed", from: "stash" }], nextId: 2 });
  let s = fightOf(game, fight("a1-boss"), deck, { seed: seedsOf("dev", 1)[0]!, parts: ["slate_grip_tape"], act: 1, debt });
  s = endTurn(game, lay(s, ["ollie", "ollie", "ollie", "pop_out"], ["ollie", "ollie", "ollie"]), `land:${uidOf(s, "pay_wagon")}`).state;
  s = endTurn(game, lay(s, ["brace", "brace", "boardslide", "stalefish"], ["boardslide", "brace", "brace"]), `land:${uidOf(s, "bailiff")}`).state;
  return lay(s, ["three_sixty", "kick_turn", "wind_up", "boneless"], ["wind_up", "kick_turn", "three_sixty"]);
}

/** Three troopers of the Levy on the stairs, two Ollies in the line and no Block. */
const troopersWithALine = (): GameState => lay(fightOf(game, fight("a1-first-boots"), STARTER), ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie", "ollie"]);

/** A Greedygut on his second turn: she is Grabbed, he will bite and mend; three Ollies in the line. */
function grabbedByTheGreedygut(): GameState {
  const s = endTurn(game, fightOf(game, fight("a2-first-scouts"), STARTER, { act: 2 }), "").state;
  return lay(s, ["ollie", "ollie", "ollie", "brace", "brace"], ["ollie", "ollie", "ollie"]);
}

/** Two Long Masks, the Forewarned: a line of two Stalefish ridden through their turn, its Hold spent on their hits, and Ollies added. */
function forewarnedAfterARide(): { readonly fresh: GameState; readonly ridden: GameState } {
  const fresh = lay(fightOf(game, fight("a3-masks"), [...STARTER, "stalefish", "stalefish"], { act: 3 }), ["stalefish", "stalefish", "ollie", "brace", "brace"], ["stalefish", "stalefish"]);
  const ridden = lay(endTurn(game, fresh, "ride").state, ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie"]);
  return { fresh, ridden };
}

// ---- what a step does ------------------------------------------------------------------------------------------------------

/** What stepping a key does to her health and coin and to each foe's health, read off the states before and after. */
function stepped(s: GameState, key: string) {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} refused: ${r.reason}`);
  const before = read(game, s).enc.enemies;
  const after = r.state.screen.screen === "encounter" ? read(game, r.state).enc.enemies : [];
  // A Bailiff a 720 lets off walks off the board unhurt.
  const fled = new Set(flat(r.log as never).flatMap((x) => (x.e === "defeated" && x.how === "fled" ? [x.enemy as number] : [])));
  const foes = before.map((e) => {
    const now = after.find((x) => x.uid === e.uid);
    return { uid: e.uid as number, down: e.hp - (now?.hp ?? (fled.has(e.uid) ? e.hp : 0)), falls: now === undefined && !fled.has(e.uid) };
  });
  return { state: r.state, hp: s.run.hp - r.state.run.hp, gold: s.run.gold - r.state.run.gold, foes };
}

/** An end's numbers held to its step: each foe it takes from is down that much, every other is not down; her health and coin. */
function heldToStep(s: GameState, e: End): void {
  const r = stepped(s, e.key);
  for (const f of r.foes) {
    const t = e.took.find((x) => x.uid === f.uid);
    if (t === undefined) expect({ uid: f.uid, down: Math.max(0, f.down), falls: f.falls }, e.key).toEqual({ uid: f.uid, down: 0, falls: false });
    else if (t.falls) expect(f.falls, `${e.key}: foe ${f.uid} falls`).toBe(true);
    else expect({ uid: f.uid, down: f.down }).toEqual({ uid: t.uid, down: t.hp });
  }
  // A landing that wins the fight ends the step on the reward, whose pay is no part of the end.
  if (e.after !== null && r.state.screen.screen === "encounter") {
    expect(r.hp, `${e.key}: her health`).toBe(e.after.takes);
    expect(r.gold, `${e.key}: her coin`).toBe(e.after.coin);
  }
}

// ---- a plain player through a run ------------------------------------------------------------------------------------------

const SETUP = { seed: 7, difficulty: "regular", variant: null } as const;

/** A new run played by a plain player through its first fight to the reward: every card played, each line landed on the foe it fells or the first. */
function firstFight(): { readonly keys: readonly string[]; readonly state: GameState } {
  let s = engine.newRun(SETUP, engine.profiles.fresh);
  const keys: string[] = [];
  for (let i = 0; i < 300 && s.screen.screen === "encounter"; i++) {
    const obs = engine.observe(s);
    const keyNow = engine.legal(obs).map((l) => l.key as string);
    const lands = obs.turn?.ends.filter((e) => e.kind === "land") ?? [];
    const key = keyNow.find((k) => k.startsWith("play:")) ?? (lands.find((e) => e.took.some((t) => t.falls)) ?? lands[0])?.key ?? END.empty;
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(`${key}: ${r.reason}`);
    keys.push(key);
    s = r.state;
  }
  return { keys, state: s };
}

// ---- the tests ---------------------------------------------------------------------------------------------------------------

describe("the ends of the turn, priced by their own step", () => {
  it("prices section 9's turn 3 landing at 28, a 720, and lets the debt for Speed go", () => {
    const s = sectionNineTurnThree();
    const wagon = uidOf(s, "pay_wagon");
    const land = endOf(s, END.land(wagon));
    expect(land).toMatchObject({ kind: "land", foe: wagon, deals: 28, half: 4, letsGo: { gift: "speed" }, took: [{ uid: wagon, hp: 28, falls: false }] });
    // The wagon's hit of 5 meets Kick Turn's 3 Block, and its strongbox takes 10 of her coin.
    expect(land.after).toEqual({ takes: 2, coin: 10, meets: null });
    expect(land.name).toBe(engine.name(engine.observe(s), land.key));
    const ride = endOf(s, END.ride);
    expect(ride).toMatchObject({ kind: "ride", foe: null, deals: null, half: 0, took: [], letsGo: null });
  });

  it("holds each end's numbers to what stepping its key does", () => {
    const states = [sectionNineTurnThree(), troopersWithALine(), grabbedByTheGreedygut(), forewarnedAfterARide().fresh, fightOf(game, fight("a1-first-boots"), STARTER)];
    let held = 0;
    for (const s of states) {
      for (const e of turnOf(s)!.ends) {
        heldToStep(s, e);
        held++;
      }
    }
    expect(held).toBeGreaterThanOrEqual(12);
  });

  // Regression (T7 r1, unit engine): the contract read a foe by the landing's own health events alone, which says the
  // Greedygut is down all the landing dealt; he mends in his turn (3 since T5's finding 1, 6 before), so a page's `hits`
  // claim on his health would fail the step the sweep takes (B5.29-page-says).
  it("reads a foe that mends in their turn by what he is down when her next turn starts", () => {
    const s = grabbedByTheGreedygut();
    const brute = uidOf(s, "brute");
    const land = endOf(s, END.land(brute));
    expect(land.deals).toBe(18);
    expect(land.took).toEqual([{ uid: brute, hp: 18 - 3, falls: false }]);
    heldToStep(s, land);
  });

  it("names the bail and whose hit when a ride meets a hit past her Block, and the Hold when one is spent", () => {
    const s = troopersWithALine();
    const first = read(game, s).enc.enemies[0]!.uid;
    const bails = endOf(s, END.ride);
    expect(bails.after?.meets).toEqual({ what: "bail", by: first });
    expect(lineIn(game, stepped(s, END.ride).state).tricks).toHaveLength(0);
    const held = edit(game, s, (es) => {
      lineIn(game, es.state).hold = 3;
    });
    const holds = endOf(held, END.ride);
    expect(holds.after?.meets).toEqual({ what: "hold", by: first });
    // One Hold spent keeps the line through the rest of their turn (T5 finding 12): two left, the tricks kept.
    const after = lineIn(game, stepped(held, END.ride).state);
    expect(after.hold).toBe(2);
    expect(after.tricks.length).toBeGreaterThan(0);
    // A landing is never at risk.
    for (const e of turnOf(s)!.ends) if (e.kind === "land") expect(e.after?.meets).toBeNull();
  });

  it("says nothing of their turn while a Forewarned intent is hidden, as core's own plan says it cannot know", () => {
    const { fresh, ridden } = forewarnedAfterARide();
    // A fresh line: their moves are shown, so a ride's turn is known.
    for (const e of turnOf(fresh)!.ends) {
      expect(planHides(endTurnPlan(game, fresh, e.key.slice("endTurn:".length)))).toBe(false);
      expect(e.after).not.toBeNull();
    }
    // The line has ridden: their moves are hidden, so no end says what their turn takes.
    expect(lineIn(game, ridden).ridden).toBe(1);
    const ends = turnOf(ridden)!.ends;
    expect(ends.map((e) => e.kind).sort()).toEqual(["land", "land", "ride"]);
    for (const e of ends) {
      expect(planHides(endTurnPlan(game, ridden, e.key.slice("endTurn:".length)))).toBe(true);
      expect(e.after, e.key).toBeNull();
    }
  });
});

describe("the controls the turn offers", () => {
  it("offers a landing on every foe and the ride, each named by the pack", () => {
    const s = troopersWithALine();
    const obs = engine.observe(s);
    const keys = engine.legal(obs).map((l) => l.key as string);
    const foes = read(game, s).enc.enemies.map((e) => e.uid);
    for (const uid of foes) expect(keys).toContain(END.land(uid));
    expect(keys).toContain(END.ride);
    expect(obs.turn?.ends.map((e) => e.key)).toEqual(keys.filter((k) => k.startsWith("endTurn:")));
    expect(engine.name(obs, END.ride)).toBe("Ride on");
    expect(engine.name(obs, END.land(foes[0]!))).toMatch(/^Land on .+ for \d+$/);
  });

  it("puts the ride on the sticker while a line is open and the empty end while it is empty", () => {
    const empty = fightOf(game, fight("a1-first-boots"), STARTER);
    expect(turnOf(empty)).toMatchObject({ sticker: END.empty, noRide: null });
    expect(turnOf(empty)!.ends.map((e) => e.key)).toEqual([END.empty]);
    expect(turnOf(troopersWithALine())).toMatchObject({ sticker: END.ride, noRide: null });
  });

  it("draws the sticker off while she is Grabbed, and says why in a person's words", () => {
    const s = grabbedByTheGreedygut();
    const t = turnOf(s)!;
    expect(t.sticker).toBeNull();
    expect(t.ends.map((e) => e.kind)).toEqual(["land"]);
    expect(t.noRide).toMatch(/^Greedygut.* has you Grabbed: land on him to get free\.$/);
    const whistled = edit(game, troopersWithALine(), (es) => {
      lineIn(game, es.state).whistled = true;
    });
    expect(turnOf(whistled)).toMatchObject({ sticker: null, noRide: "You are Whistled: you can't ride on this turn." });
  });

  it("observes without changing the state, and has no turn off a fight's player turn", () => {
    const s = sectionNineTurnThree();
    const before = JSON.stringify(s);
    engine.observe(s);
    expect(JSON.stringify(s)).toBe(before);
    const { state } = firstFight();
    expect(state.screen.screen).not.toBe("encounter");
    expect(turnOf(state)).toBeNull();
    expect(engine.observe(state).turn).toBeNull();
  });
});

describe("the run's debts and a recorded run", () => {
  it("reads the debts off the fight while one stands and off the run between fights", () => {
    expect(owedOf(sectionNineTurnThree())).toEqual({ owed: [{ id: 1, gift: "speed", from: "stash" }], free: [] });
    const { state: card } = firstFight();
    // The gods' first offer stands beside the stash, the run's opening choice after the first fight's card, and not on
    // the card's screen (T5 finding 15, core HubAt).
    expect(offerOf(engine.observe(card))).toEqual([]);
    const skipped = engine.step(card, "skipCard" as ActionKey);
    if (!skipped.ok) throw new Error(skipped.reason);
    const state = skipped.state;
    const obs: SkateObs = engine.observe(state);
    expect(obs.owed).toEqual({ owed: [], free: [] });
    const offer = offerOf(obs);
    expect(offer.length).toBeGreaterThan(0);
    const take = offer.find((h) => (h.key as string) !== HUB.walk)!;
    const r = engine.step(state, take.key as string as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const owed = engine.observe(r.state).owed;
    expect(owed.owed).toHaveLength(1);
    expect(HUB.take(owed.owed[0]!.gift!)).toBe(take.key);
  });

  it("replays the keys recorded from a new run to the same state", () => {
    const { keys, state } = firstFight();
    expect(keys.some((k) => k.startsWith("endTurn:land:"))).toBe(true);
    let s = engine.newRun(SETUP, engine.profiles.fresh);
    for (const k of keys) {
      const r = engine.step(s, k as ActionKey);
      if (!r.ok) throw new Error(`${k}: ${r.reason}`);
      s = r.state;
    }
    expect(s).toEqual(state);
  });
});

describe("the slice", () => {
  it("holds a pick until it is dropped or its card leaves the hand, and nothing a reload keeps", () => {
    const s = troopersWithALine();
    const inHand = read(game, s).enc.piles.hand[0]!.uid as number;
    const local = slice.update(slice.init(), { t: "aim", card: inHand }, null);
    expect(local).toEqual({ aim: inHand, rest: null, scene: 0, said: null, answer: null, seam: null, owes: false });
    expect(slice.cancel!(local)).toEqual({ aim: null, rest: null, scene: 0, said: null, answer: null, seam: null, owes: false });
    expect(slice.cancel!(slice.init())).toBeNull();
    const obs = engine.observe(s);
    expect(slice.onSettle!(obs, local).aim).toBe(inHand);
    expect(slice.onSettle!(obs, { ...local, aim: 999 }).aim).toBeNull();
    // A reload keeps only a seam between acts not yet gone through (T7 r2): core keeps it in the step's log alone.
    expect(slice.kept!.write(local)).toEqual({ seam: null });
    const seam = [{ picture: "scene/a1-close", lines: [{ by: null, text: "Off they go." }] }];
    expect(slice.kept!.read({ seam })).toMatchObject({ aim: null, seam });
    expect(slice.kept!.read({ seam: "nonsense" })).toMatchObject({ seam: null });
  });
});
