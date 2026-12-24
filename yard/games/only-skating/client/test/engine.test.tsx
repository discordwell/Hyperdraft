// The engine the page plays (T7 r1, unit engine, 2026-12-14; brought to the T4 r4 rules by unit client, 2026-12-20):
// every end of the turn is offered, and each is priced by what its own step does (turn.tsx), so a page drawn from `turn`
// says what the engine will do (B5.29-page-says), and each says the line's own words for it (promises 3 and 4). The
// fights are the pack's, built by the game's own test helpers; each turn's hand is planted from the pack's tricks of a
// kind (test/pack.tsx), every play and every end is the engine's. A card's upgrades are the faces its tiers become
// (`upgradesOf`, LN528; T7 r5, the fight unit).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cardId, endTurnPlan, topTier } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight, part } from "../../content/keys.ts";
import { lineOf } from "../../mechanics/state.ts";
import { edit, endTurn, fightOf, lineIn, read } from "../../test/helpers/fight.ts";
import { engine } from "../engine.tsx";
import type { End, SkateObs } from "../shape.tsx";
import { END, HUB, mechOf, offerOf, planHides, readHub } from "../shape.tsx";
import { slice } from "../slice.tsx";
import { godsOf, turnOf, upgradesOf } from "../turn.tsx";
import { blessingOfGod, lay, owing, plainCards, tricksOf, uidOf } from "./pack.tsx";

// ---- fights -------------------------------------------------------------------------------------------------------------

const endOf = (s: GameState, key: string): End => turnOf(s)!.ends.find((e) => e.key === key)!;

/** Three troopers of the Levy on the stairs, a line of two plain cards and no Block. */
const troopersWithALine = (): GameState => {
  const plain = plainCards()[0] ?? "ollie";
  return lay(fightOf(game, fight("a1-first-boots"), STARTER), [plain, plain, "brace", "brace", "boneless"], [plain, plain], 3);
};

/** The troopers again, with a spin trick and a Hands trick in the line: Grip held, two kinds on the bar. */
const troopersWithTricks = (): GameState => {
  const spin = tricksOf("spin")[0]!;
  const hands = tricksOf("hands")[0]!;
  return lay(fightOf(game, fight("a1-first-boots"), STARTER), [spin, hands, "ollie", "brace", "brace"], [spin, hands]);
};

/** A Greedygut on his second turn: she is Grabbed, he will bite and mend; a line of plain cards. */
function grabbedByTheGreedygut(): GameState {
  const s = endTurn(game, fightOf(game, fight("a2-first-scouts"), STARTER, { act: 2 }), "ride").state;
  const plain = plainCards()[0] ?? "ollie";
  return lay(s, [plain, plain, plain, "brace", "brace"], [plain, plain, plain], 3);
}

/** Two Long Masks, the Forewarned: a line ridden through their turn, and more added. */
function forewarnedAfterARide(): { readonly fresh: GameState; readonly ridden: GameState } {
  const flip = tricksOf("flip")[0]!;
  const fresh = lay(fightOf(game, fight("a3-masks"), STARTER, { act: 3, hp: 400 }), [flip, flip, "ollie", "brace", "brace"], [flip, flip]);
  const ridden = lay(endTurn(game, fresh, "ride").state, ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie"]);
  return { fresh, ridden };
}

/** The troopers' fight while she owes a debt of the Carver's: his Bailiff walks in on the first turn. */
const owingTheCarver = (): GameState => fightOf(game, fight("a1-first-boots"), STARTER, { debt: (r) => owing(r, [blessingOfGod("spin")]) });

// ---- what a step does ------------------------------------------------------------------------------------------------------

/** What stepping a key does to her health and coin and to each foe's health, read off the states before and after. */
function stepped(s: GameState, key: string) {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} refused: ${r.reason}`);
  const before = read(game, s).enc.enemies;
  const after = r.state.screen.screen === "encounter" ? read(game, r.state).enc.enemies : [];
  const foes = before.map((e) => {
    const now = after.find((x) => x.uid === e.uid);
    return { uid: e.uid as number, down: e.hp - (now?.hp ?? 0), falls: now === undefined };
  });
  return { state: r.state, hp: s.run.hp - r.state.run.hp, gold: s.run.gold - r.state.run.gold, foes };
}

/** An end's numbers held to its step: each foe it takes from is down that much, every other is not down; her health and coin. */
function heldToStep(s: GameState, e: End): void {
  const r = stepped(s, e.key);
  for (const f of r.foes) {
    const t = e.took.find((x) => x.uid === f.uid);
    if (t === undefined) expect({ uid: f.uid, down: Math.max(0, f.down) }, e.key).toEqual({ uid: f.uid, down: 0 });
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

/** A new run played by a plain player until `done`: every card played, each line landed on the foe it fells or the first; any other page by its first act. */
function played(done: (s: GameState) => boolean): { readonly keys: readonly string[]; readonly state: GameState } {
  let s = engine.newRun(SETUP, engine.profiles.fresh);
  const keys: string[] = [];
  for (let i = 0; !done(s); i++) {
    if (i > 600) throw new Error("the run never came to the page asked for");
    const obs = engine.observe(s);
    const keyNow = engine.legal(obs).map((l) => l.key as string);
    const lands = obs.turn?.ends.filter((e) => e.kind === "land") ?? [];
    const key = keyNow.find((k) => k.startsWith("play:")) ?? (lands.find((e) => e.took.some((t) => t.falls)) ?? lands[0])?.key ?? (obs.turn === null ? keyNow[0]! : END.ride);
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(`${key}: ${r.reason}`);
    keys.push(key);
    s = r.state;
  }
  return { keys, state: s };
}
/** Through its first fight, to the reward. */
const firstFight = () => played((s) => s.screen.screen !== "encounter");

// ---- the tests ---------------------------------------------------------------------------------------------------------------

describe("the ends of the turn, priced by their own step", () => {
  it("prices a landing at what the line's view says it deals, in the line's words, and holds it to the step", () => {
    const s = troopersWithTricks();
    const view = mechOf(engine.observe(s))!.line;
    const lands = turnOf(s)!.ends.filter((e) => e.kind === "land");
    expect(lands.length).toBe(read(game, s).enc.enemies.length);
    for (const e of lands) {
      const price = view.lands.find((x) => x.foe === e.foe)!;
      expect(e.deals, e.key).toBe(price.landing.deals);
      expect(e.words, e.key).toBe(price.words);
      expect(e.letsGo).toBe(price.letsGo);
      expect(e.name).toBe(engine.name(engine.observe(s), e.key));
      heldToStep(s, e);
    }
    const ride = endOf(s, END.ride);
    expect(ride).toMatchObject({ kind: "ride", foe: null, deals: null, took: [], ultimates: [] });
    expect(ride.words).toBe(view.ride.words);
  });

  it("holds each end's numbers to what stepping its key does", () => {
    const states = [troopersWithALine(), troopersWithTricks(), grabbedByTheGreedygut(), forewarnedAfterARide().fresh, owingTheCarver(), fightOf(game, fight("a1-first-boots"), STARTER)];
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
  // Greedygut is down all the landing dealt; he mends in his turn, so a page's `hits` claim on his health would fail the
  // step the sweep takes (B5.29-page-says).
  it("reads a foe that mends in their turn by what he is down when the step ends", () => {
    const s = grabbedByTheGreedygut();
    const brute = uidOf(s, "brute");
    const land = endOf(s, END.land(brute));
    expect(land.deals).toBeGreaterThan(0);
    heldToStep(s, land);
  });

  // LN501 (2026-12-19): riding on never loses the line. The step's price of a ride names the Grip a hit spends and the
  // wipe-out it makes with none, and the line keeps every card through both.
  it("prices a ride's Grip and wipe-out as the step goes, and keeps the line", () => {
    const s = troopersWithALine();
    const cards = lineIn(game, s).cards.length;
    const noGrip = edit(game, s, (es) => {
      lineIn(game, es.state).grip = 0;
    });
    const wipes = endOf(noGrip, END.ride);
    expect(wipes.after?.takes).toBeGreaterThan(0);
    expect(wipes.after).toMatchObject({ grip: 0, wipeOut: true });
    expect(lineIn(game, stepped(noGrip, END.ride).state).cards).toHaveLength(cards);
    const gripped = edit(game, s, (es) => {
      lineIn(game, es.state).grip = 2;
    });
    const holds = endOf(gripped, END.ride);
    expect(holds.after).toMatchObject({ grip: 1, wipeOut: false });
    const after = lineIn(game, stepped(gripped, END.ride).state);
    expect(after.grip).toBe(1);
    expect(after.cards).toHaveLength(cards);
    // A landing is never a wipe-out.
    for (const e of turnOf(s)!.ends) if (e.kind === "land") expect(e.after?.wipeOut ?? false).toBe(false);
  });

  it("says nothing of their turn while a Forewarned intent is hidden, as core's own plan says it cannot know", () => {
    const { fresh, ridden } = forewarnedAfterARide();
    // A fresh line: their moves are shown, so a ride's turn is known.
    for (const e of turnOf(fresh)!.ends) {
      expect(planHides(endTurnPlan(game, fresh, e.key.slice("endTurn:".length)))).toBe(false);
      expect(e.after).not.toBeNull();
    }
    // The line has ridden: their moves are hidden, so no end says what their turn takes.
    expect(lineIn(game, ridden).closing).toBe(1);
    const ends = turnOf(ridden)!.ends;
    expect(ends.some((e) => e.kind === "ride")).toBe(true);
    for (const e of ends) {
      expect(planHides(endTurnPlan(game, ridden, e.key.slice("endTurn:".length)))).toBe(true);
      expect(e.after, e.key).toBeNull();
    }
  });

  it("nor tells by a ride's Grip whether she lives through a hidden move", () => {
    const { ridden } = forewarnedAfterARide();
    const grip = (hp: number) => endOf(edit(game, ridden, (es) => {
      es.run.hp = hp;
      es.enc.player.block = 0;
      lineIn(game, es.state).grip = 1;
    }), "endTurn:ride").bill.parts.filter((p) => p.why === "grip");
    expect(grip(400)).toEqual([{ why: "grip", n: 1 }]);
    expect(grip(6)).toEqual(grip(400));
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
    for (const k of keys.filter((x) => x.startsWith("endTurn:"))) expect(engine.name(obs, k as ActionKey)).not.toContain(k);
  });

  // 2.1: with nothing in the line she can only stay on, and it counts the same (the line's `none` is the ride).
  it("puts the ride on the sticker with a line open or none, and offers no landing on an empty line", () => {
    const empty = fightOf(game, fight("a1-first-boots"), STARTER);
    expect(turnOf(empty)).toMatchObject({ sticker: END.ride, noRide: null });
    expect(turnOf(empty)!.ends.map((e) => e.key)).toEqual([END.ride]);
    expect(turnOf(troopersWithALine())).toMatchObject({ sticker: END.ride, noRide: null });
  });

  it("says who loses his turn by the ride, and that a landing leaves it to them", () => {
    const s = edit(game, troopersWithALine(), (es) => {
      es.run.relics = [part("provosts_whistle")];
      lineIn(game, es.state).ridden = 1; // it is blown as a line rides on a second time
    });
    const { ends } = turnOf(s)!;
    expect(ends.find((e) => e.kind === "ride")!.stops).toEqual(read(game, s).enc.enemies.map((e) => e.uid as number));
    expect(ends.filter((e) => e.kind === "land" && e.stops !== undefined)).toEqual([]);
  });

  it("lands on the grabber alone while she is Grabbed, and rides on out of it at the price the sticker says; Whistled draws the sticker off and says why", () => {
    const t = turnOf(grabbedByTheGreedygut())!;
    expect(t.sticker).toBe(END.ride);
    expect(t.ends.map((e) => e.kind)).toEqual(["land", "ride"]);
    expect(t.ends.find((e) => e.kind === "ride")!.words).toMatch(/You drag him along|You tear loose/); // the first: what this fight's place makes of a ride out of his hold
    const whistled = edit(game, troopersWithALine(), (es) => {
      lineIn(game, es.state).whistled = true;
    });
    expect(turnOf(whistled)).toMatchObject({ sticker: null, noRide: "You are Whistled: you can't ride on this turn." });
  });

  it("observes without changing the state, and has no turn off a fight's player turn", () => {
    const s = troopersWithTricks();
    const before = JSON.stringify(s);
    engine.observe(s);
    expect(JSON.stringify(s)).toBe(before);
    const { state } = firstFight();
    expect(state.screen.screen).not.toBe("encounter");
    expect(turnOf(state)).toBeNull();
    expect(engine.observe(state).turn).toBeNull();
  });
});

describe("the run's gods and a recorded run", () => {
  it("reads the gods off the fight while one stands, a Bailiff standing for the debt, and off the run between fights", () => {
    const s = owingTheCarver();
    const inFight = godsOf(s);
    expect(inFight.owed).toHaveLength(1);
    expect(inFight.owed[0]).toMatchObject({ god: "spin", stands: expect.any(Number) });
    expect(inFight.places).toHaveLength(8);
    expect(inFight.places.filter((p) => p.blessing !== null).map((p) => p.blessing!.god)).toEqual(["spin"]);
    // The gods first offer on the map once her second fight is won, and nothing before (2026-12-23: a run's first map asks one thing).
    expect(offerOf(engine.observe(firstFight().state))).toEqual([]);
    const { state } = played((x) => x.screen.screen === "board" && offerOf(engine.observe(x)).length > 0);
    const obs: SkateObs = engine.observe(state);
    expect(obs.gods.owed).toEqual([]);
    expect(obs.gods.places.every((p) => p.blessing === null && !p.dark)).toBe(true);
    const offer = offerOf(obs);
    const take = offer.find((h) => readHub(h.key as string)?.t === "take")!;
    expect(take).toBeDefined();
    const r = engine.step(state, take.key as string as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const gods = engine.observe(r.state).gods;
    expect(gods.owed).toHaveLength(1);
    const held = gods.places.filter((p) => p.blessing !== null);
    expect(held.map((p) => p.act)).toEqual([1]);
    expect(HUB.take(held[0]!.blessing!.id)).toBe(take.key);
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
    expect(local).toEqual({ aim: inHand, rest: null, scene: 0, said: null, seam: null });
    expect(slice.cancel!(local)).toEqual({ aim: null, rest: null, scene: 0, said: null, seam: null });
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

// LN528 (2026-12-19): wherever a card is offered or chosen, a right click shows its upgrades, each as the card it becomes.
describe("a card's upgrades", () => {
  it("shows a card at its first tier as the face it becomes at each tier up to the top, and none at the top or for Junk", () => {
    const s = fightOf(game, fight("a1-first-boots"), STARTER);
    const ollie = engine.observe(s).run.deck.find((c) => c.card === cardId("ollie"))!;
    expect(ollie.tier).toBe(0);
    const ups = upgradesOf(ollie);
    expect(ups).toHaveLength(topTier(game) - ollie.tier);
    const next = ups[0]!;
    expect(next.tier).toBe(1);
    expect(next.upgraded).toBe(true);
    expect(next.card).toBe(ollie.card);
    // The face it becomes is the card's own printed upgrade (core's peek).
    expect(next.text).toBe(ollie.upgrade!.to.text);
    expect(next.cost).toBe(ollie.upgrade!.to.cost);
    expect(next.tierMark).not.toEqual(ollie.tierMark);
    // At the top tier, nothing more.
    const top = edit(game, s, (es) => {
      for (const c of Object.values(es.run.deck)) if (c.card === cardId("ollie")) (c as { tier: number }).tier = topTier(game);
    });
    const raised = engine.observe(top).run.deck.find((c) => c.card === cardId("ollie"))!;
    expect(raised.tier).toBe(topTier(game));
    expect(upgradesOf(raised)).toEqual([]);
    expect(upgradesOf({ ...ollie, type: "junk", upgrade: null })).toEqual([]);
  });

  it("says of the Inspector's free copies that they cost nothing, wherever her deck is shown, and as what they become", () => {
    const s = fightOf(game, fight("a1-first-boots"), STARTER);
    const flip = engine.observe(s).run.deck.find((c) => c.cost !== null && c.cost > 0)!;
    const stamped = edit(game, s, (es) => void (lineOf(es)!.company = { ...lineOf(es)!.company, stamped: [flip.uid as number] }));
    const deck = engine.observe(stamped).run.deck;
    const free = deck.find((c) => c.uid === flip.uid)!;
    expect(free).toMatchObject({ cost: 0, text: `Free. ${flip.text}` });
    expect(upgradesOf(free)[0]!.cost).toBe(0);
    expect(deck.filter((c) => c.text.startsWith("Free. "))).toHaveLength(1);
  });

  it("gives every card of the pool at its first tier an upgrade that changes what it says or costs", () => {
    const s = fightOf(game, fight("a1-first-boots"), STARTER);
    const o = engine.observe(s);
    let seen = 0;
    for (const c of o.run.deck) {
      const up = upgradesOf(c)[0];
      if (up === undefined) continue;
      seen++;
      expect(up.text !== c.text || up.cost !== c.cost, c.name).toBe(true);
    }
    expect(seen).toBeGreaterThan(0);
  });
});
