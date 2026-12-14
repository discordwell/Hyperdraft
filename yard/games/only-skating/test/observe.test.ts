// What a player sees of the line (unit line-value; 11.1 `observe`, `narrate`, `tell`, `amountNow`), and promise 3:
// what the screen shows a landing would deal, before the end of the turn, is what it deals. Each example is a function
// of the game, so a break runs the same example on a planted copy.
//
// Played on the line's fixture game (test/helpers/fixture.ts) until the pack's whole; promise 3 is read on every state
// of walks through its fights, as `mechanic.contract`'s probe walks them.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Json, LegalAction, Mechanic } from "../../../packages/core/src/index.ts";
import { computeHit, endTurnPlan, hitFactors, legalActions, observe, payloadsOf, statusTableOf, step, wordsOf } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER } from "../content/keys.ts";
import { line } from "../mechanics/line/index.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import type { LineView } from "../mechanics/line/observe.ts";
import { lineAmountNow, lineNarrate, lineObserve, lineTell } from "../mechanics/line/observe.ts";
import { DEBT, LINE, LINE_EV, parsePayload } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { FX, fixture, foesOn, plantHand, withLine } from "./helpers/fixture.ts";

// ---- helpers -------------------------------------------------------------------------------------------------------

/** The line's view in the state's fight, as the observation carries it. */
function viewOf(game: Game, s: GameState): LineView {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("not in a fight");
  return o.screen.mech![LINE] as unknown as LineView;
}

/** The state after playing these cards from the hand, in order (each the first of its key in the hand). */
function playAll(game: Game, s: GameState, keys: readonly CardKey[]): GameState {
  let x = s;
  for (const k of keys) {
    const uid = inHand(game, x, k)[0];
    if (uid === undefined) throw new Error(`no ${k} in the hand`);
    x = play(game, x, uid).state;
  }
  return x;
}

/** A small seeded generator for the random walks. */
function seeded(seed: number): () => number {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 0x100000000;
  };
}

/** A walk's chooser: a legal action of the fight, or null to stop. */
type Choose = (game: Game, s: GameState, legal: readonly LegalAction[]) => string | null;

/** A random walk: any play or end of the turn the fight lists. */
const randomly = (seed: number): Choose => {
  const r = seeded(seed);
  return (_game, _s, legal) => {
    const keys = legal.filter((l) => l.action.t === "play" || l.action.t === "endTurn").map((l) => l.key);
    return keys.length === 0 ? null : keys[Math.floor(r() * keys.length)]!;
  };
};

/** The sim's greedy player. */
const greedily = (game: Game): Choose => {
  const bot = makeBot(game, { bot: "greedy" });
  bot.reset();
  return (g, s) => bot.decide(observe(g, s), publicModel(g, s)).key;
};

/** Every fight state a walk reaches, from a fight's start until it ends or `steps` are taken. */
function walk(game: Game, s0: GameState, choose: Choose, steps = 120): GameState[] {
  const out: GameState[] = [];
  let s = s0;
  for (let i = 0; i < steps && s.screen.screen === "encounter" && s.screen.enc.outcome === null; i++) {
    out.push(s);
    const key = choose(game, s, legalActions(game, s));
    if (key === null) break;
    s = act(game, s, key).state;
  }
  return out;
}

/** The walks the examples read: random and greedy, through the fixture's fights, with decks that spin, read, Rattle and grind. */
const DECKS: readonly (readonly CardKey[])[] = [
  STARTER,
  [...STARTER, "five_forty", "three_sixty", "kick_turn", "wind_up", "pressure_flip", "pop_out", "fifty_fifty", "boardslide"],
  [...STARTER, "roll_away", "kickflip", "heelflip", "pressure_flip", "tail_grab", "stalefish", "hang_on", "mixtape", "carve"],
];
function walkStates(game: Game): GameState[] {
  const out: GameState[] = [];
  let seed = 1;
  for (const fight of [FX.carry, FX.twins, FX.hard, FX.boss]) {
    for (const deck of DECKS) {
      const start = fightOf(game, fight, deck, { seed });
      out.push(...walk(game, start, randomly(seed++)));
      out.push(...walk(game, start, greedily(game)));
    }
  }
  return out;
}

/** Each foe's Block and health, by uid, after a turn's end and before their turn (core `StepOptions.betweenTurns`). */
function foesAfterTurnEnd(game: Game, s: GameState, payload: string): Map<number, number> {
  const out = new Map<number, number>();
  const r = step(game, s, { t: "endTurn", payload }, { events: false, betweenTurns: (es) => es.enc.enemies.forEach((e) => out.set(e.uid, e.block + e.hp)) });
  if (!r.ok) throw new Error(`endTurn:${payload} was refused`);
  return out;
}

/**
 * Promise 3 on one state, as a function of the game: for each landing the menu lists, the number the screen shows for
 * that foe is the `landed` event's in `endTurnPlan`, and the step takes that much from the foe's Block and health and
 * carries what is left on through the foes after it, each through its own Block (a Rattled one at core's reckoning of
 * a hit). The faults found, in words; none where the promise holds.
 */
function shownIsDealt(game: Game, s: GameState): string[] {
  const faults: string[] = [];
  const es = read(game, s);
  const payloads = payloadsOf(game);
  const menu = payloads.menu(es);
  const view = viewOf(game, s);
  for (const p of menu) {
    if (payloads.cards(p).length > 0) faults.push(`${p}: the payload commits cards`);
    const parsed = parsePayload(p);
    if (parsed?.t !== "land") continue;
    const shown = view.lands[String(parsed.foe)];
    const landed = endTurnPlan(game, s, p)?.mech?.find((e) => e.by === LINE && e.ev === LINE_EV.landed);
    if (shown === undefined || landed === undefined || shown !== landed.n) {
      faults.push(`${p}: the screen shows ${shown}, the plan's landing ${landed?.n}`);
      continue;
    }
    // What the step takes, foe by foe: the named foe first, then the rest standing left to right (the grabber alone while Grabbed).
    const after = foesAfterTurnEnd(game, s, p);
    const t = lineIn(game, s);
    const grabbed = t.grabbedBy !== null && es.enc.enemies.some((e) => e.uid === t.grabbedBy);
    const order = [parsed.foe, ...(grabbed ? [] : es.enc.enemies.map((e) => e.uid as number).filter((u) => u !== parsed.foe))];
    let left = shown;
    let first = true;
    for (const uid of order) {
      const e = es.enc.enemies.find((x) => x.uid === uid)!;
      const amount = first ? left : left <= 0 ? 0 : computeHit(left, es.enc.player.statuses, e.statuses, true, hitFactors(game.content.tuning), statusTableOf(game));
      first = false;
      const had = e.block + e.hp;
      const want = Math.min(amount, had);
      const took = had - (after.get(uid) ?? 0);
      if (took !== want) faults.push(`${p}: foe ${uid} lost ${took} of Block and health where the landing of ${shown} takes ${want}`);
      const through = amount - Math.min(e.block, amount);
      left = through >= e.hp ? through - e.hp : 0;
    }
  }
  return faults;
}

// ---- promise 3 -------------------------------------------------------------------------------------------------------

describe("promise 3: what the screen shows the landing would deal, before the end of the turn, is what it deals", () => {
  it("promise 3: on every state the walks reach, each landing's number on the screen is the plan's `landed` and what the step takes, carried on through the next foes' Block", () => {
    const states = walkStates(fixture);
    let landings = 0;
    for (const s of states) {
      expect(shownIsDealt(fixture, s)).toEqual([]);
      landings += Object.keys(viewOf(fixture, s).lands).length;
    }
    expect(states.length).toBeGreaterThan(100);
    expect(landings).toBeGreaterThan(100);
  });

  it("promise 3: a landing on a foe with Block, a Rattled foe, and one that fells its foe and carries on: each shown is dealt", () => {
    // Pressure Flip Rattles the Shield; 540 and two Ollies make a line of 17 at x1.75 (stairs: flips add 2).
    let s = plantHand(fixture, fightOf(fixture, FX.carry, [...STARTER, "five_forty", "pressure_flip"]), ["pressure_flip", "five_forty", "ollie", "ollie"]);
    const [trooper, shield] = foesOn(fixture, s);
    s = edit(fixture, s, (es) => void (es.enc.enemies.find((e) => e.uid === shield)!.block = 5));
    s = play(fixture, s, inHand(fixture, s, "pressure_flip")[0]!, shield!).state;
    s = playAll(fixture, s, ["five_forty", "ollie", "ollie"]);
    const v = viewOf(fixture, s);
    expect(v.line).toBe(7 + 5 + 6 + 6);
    expect(v.lands[String(shield)]).toBeGreaterThan(v.lands[String(trooper)]!);
    expect(shownIsDealt(fixture, s)).toEqual([]);
  });

  it("promise 3: the end of the turn commits no card of the hand (`cards` is empty for every payload), and the line states no forecast", () => {
    expect(line.endTurn!.forecast).toBeUndefined();
    for (const s of walkStates(fixture).slice(0, 40)) for (const p of payloadsOf(fixture).menu(read(fixture, s))) expect(payloadsOf(fixture).cards(p)).toEqual([]);
  });
});

// ---- the view and the text game ---------------------------------------------------------------------------------------

/** The page's line, 11.1: a line of 21 at four half turns on a rail. 540 (+5, three half turns), Kick Turn (+3, one), Ollie, Boneless, Heelflip. */
const seven20 = (game: Game = fixture): GameState => playAll(game, plantHand(game, fightOf(game, FX.rail, [...STARTER, "five_forty", "kick_turn", "heelflip"]), ["five_forty", "kick_turn", "ollie", "boneless", "heelflip"]), ["five_forty", "kick_turn", "ollie", "boneless", "heelflip"]);

describe("what a player sees of the line", () => {
  it("the line, its tricks, spin in degrees with its multiplier, and what it lands for on each foe", () => {
    const s = seven20();
    const v = viewOf(fixture, s);
    expect(v.line).toBe(21);
    expect(v.tricks.map((x) => [x.name, x.kind, x.adds])).toEqual([
      ["540", "spin", 5],
      ["Kick Turn", "spin", 3],
      ["Ollie", null, 6],
      ["Boneless", null, 4],
      ["Heelflip", "flip", 3],
    ]);
    expect([v.half, v.degrees, v.times, v.seven20]).toEqual([4, 720, 4, true]);
    expect(Object.values(v.lands)).toEqual([84]);
    expect(lineNarrate(v as unknown as Json, wordsOf(fixture))).toContain("  Lands for 84 (line 21 ×4, a 720).");
  });

  it("an empty line lands for nothing and the screen names no landing; while Grabbed it prices a landing on the grabber alone", () => {
    const s = fightOf(fixture, FX.twins, STARTER);
    expect(viewOf(fixture, s).lands).toEqual({});
    expect(lineNarrate(viewOf(fixture, s) as unknown as Json, wordsOf(fixture))[0]).toBe("The line: empty.");
    const [a, b] = foesOn(fixture, s);
    const grabbed = edit(fixture, playAll(fixture, plantHand(fixture, s, ["ollie"]), ["ollie"]), (es) => void ((es.enc.mech![LINE] as unknown as { grabbedBy: number }).grabbedBy = b!));
    const v = viewOf(fixture, grabbed);
    expect(Object.keys(v.lands)).toEqual([String(b)]);
    expect(v.grabbedBy).toBe(v.foes[String(b)]);
    expect(v.lands[String(a)]).toBeUndefined();
    expect(lineNarrate(v as unknown as Json, wordsOf(fixture))).toContain(`  Grabbed by ${v.foes[String(b)]}: you cannot ride, and you land only on him.`);
  });

  it("a riding line says what it carries and what closing in adds; Hold left and spent; the spot open, roped off or eaten", () => {
    // Two Braces cover the Trooper's 6 and closing in's 2, under a line of an Ollie, a 360 and a Tail Grab: it rides,
    // and comes through with a half turn unwound.
    let s = plantHand(fixture, fightOf(fixture, FX.rail, [...STARTER, "three_sixty", "tail_grab"]), ["ollie", "three_sixty", "tail_grab", "brace", "brace"]);
    s = endTurn(fixture, playAll(fixture, s, ["ollie", "three_sixty", "tail_grab", "brace", "brace"]), "ride").state;
    const v = viewOf(fixture, s);
    expect([v.ridden, v.closing, v.hold, v.held]).toEqual([1, 2, 1, 0]);
    const text = lineNarrate(v as unknown as Json, wordsOf(fixture));
    expect(text).toContain(`  Rides on with ${v.line} in the line, spin 180: Ridden 1, every hit on you is 2 more.`);
    expect(text).toContain("  Hold: 1 left.");
    expect(text).toContain("  The spot: a rail. Grinds add 2 more.");
    const roped = edit(fixture, s, (es) => {
      const t = es.enc.mech![LINE] as unknown as { spot: { open: boolean; ropedBy: number | null } };
      t.spot.open = false;
      t.spot.ropedBy = es.enc.enemies[0]!.uid;
    });
    expect(lineNarrate(viewOf(fixture, roped) as unknown as Json, wordsOf(fixture))).toContain(`  The spot: a rail, roped off by ${v.foes[String(foesOn(fixture, s)[0])]} until he falls.`);
    const eaten = edit(fixture, s, (es) => void ((es.enc.mech![LINE] as unknown as { spot: { open: boolean } }).spot.open = false));
    expect(lineNarrate(viewOf(fixture, eaten) as unknown as Json, wordsOf(fixture))).toContain("  The spot: a rail, eaten for the fight.");
  });

  it("observe reads the fight and writes nothing", () => {
    for (const s of walkStates(fixture).slice(0, 60)) {
      const before = JSON.stringify(s);
      lineObserve(read(fixture, s), lineIn(fixture, s));
      expect(JSON.stringify(s)).toBe(before);
    }
  });
});

describe("the line's events in the narration", () => {
  const ev = (e: string, n: number) => lineTell({ by: LINE, ev: e, n }, wordsOf(fixture));
  it("each of the line's events in its words; another module's is not the line's to say", () => {
    expect(ev(LINE_EV.trick, 13)).toBe("The line: 13.");
    expect(ev(LINE_EV.landed, 84)).toBe("The line lands for 84.");
    expect(ev(LINE_EV.spun, 4)).toBe("Spun 720.");
    expect(ev(LINE_EV.rides, 2)).toBe("The line rides on: Ridden 2.");
    expect(ev(LINE_EV.held, 1)).toBe("Hold keeps the line: 1 Hold left.");
    expect(ev(LINE_EV.bailed, 40)).toBe("Bail: the line of 40 is lost.");
    expect(lineTell({ by: DEBT, ev: "owed", n: 1 }, wordsOf(fixture))).toBeNull();
  });

  it("a landing in the narration says what it landed for and its spin, the numbers the screen showed", () => {
    const s = seven20();
    const foe = foesOn(fixture, s)[0]!;
    const { events } = endTurn(fixture, s, `land:${foe}`);
    const told = JSON.stringify(events);
    expect(told).toContain("The line lands for 84.");
    expect(told).toContain("Spun 720.");
  });
});

describe("a reader's number now", () => {
  it("Pop Out reads the grinds in the line now; Late Flip its 5 while the line spins; a card that reads no count has none", () => {
    let s = plantHand(fixture, fightOf(fixture, FX.carry, [...STARTER, "pop_out", "fifty_fifty", "boardslide", "late_flip", "frontside_180"]), ["fifty_fifty", "boardslide", "pop_out", "late_flip", "frontside_180"]);
    const es = (x: GameState): EncSim => read(fixture, x);
    const now = (x: GameState, k: CardKey) => lineAmountNow(es(x), lineIn(fixture, x), inHand(fixture, x, k)[0]! as never);
    expect(now(s, "pop_out")).toBe(3);
    expect(now(s, "late_flip")).toBe(4);
    expect(now(s, "fifty_fifty")).toBeNull();
    s = playAll(fixture, s, ["fifty_fifty", "boardslide"]);
    expect(now(s, "pop_out")).toBe(3 + 2 * 6);
    s = playAll(fixture, s, ["frontside_180"]);
    expect(now(s, "late_flip")).toBe(4 + 5);
    // What it reads now is what it adds once it is in the line.
    const popOut = inHand(fixture, s, "pop_out")[0]!;
    const played = play(fixture, s, popOut).state;
    expect(viewOf(fixture, played).tricks.at(-1)!.adds).toBe(15);
  });
});

// ---- the breaks ----------------------------------------------------------------------------------------------------------

describe("the breaks, each caught", () => {
  it("break: the screen shows the line times its spin and not the hit a Rattled foe takes, caught by promise 3's example", () => {
    const plain: Mechanic = {
      ...(line as unknown as Mechanic),
      observe: (es, st) => {
        const v = lineObserve(es, st as never) as unknown as LineView;
        const lands = Object.fromEntries(Object.keys(v.lands).map((uid) => [uid, Math.floor(landingOf(es, st as never, Number(uid)).count * v.times)]));
        return { ...v, lands } as unknown as Json;
      },
    };
    const planted = withLine(plain);
    let s = plantHand(planted, fightOf(planted, FX.carry, [...STARTER, "pressure_flip"]), ["pressure_flip", "ollie"]);
    s = play(planted, s, inHand(planted, s, "pressure_flip")[0]!, foesOn(planted, s)[1]!).state;
    s = playAll(planted, s, ["ollie"]);
    expect(shownIsDealt(fixture, s)).toEqual([]);
    expect(shownIsDealt(planted, s).length).toBeGreaterThan(0);
  });

  it("break: a payload whose `cards` lists a card, caught by promise 3's example", () => {
    const m = line as unknown as Mechanic;
    const committing = withLine({ ...m, endTurn: { ...m.endTurn!, cards: (p) => (p === "" ? [] : [1 as never]) } });
    const s = playAll(committing, plantHand(committing, fightOf(committing, FX.rail, STARTER), ["ollie"]), ["ollie"]);
    expect(shownIsDealt(committing, s).some((f) => f.includes("commits cards"))).toBe(true);
  });
});
