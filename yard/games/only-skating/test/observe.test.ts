// What a player sees of the line (unit line-view; synthesis 2.3, 2.4, 2.6; promises 3, 4 and 22): the view, the Land
// button, the Ride on button and the counter under the bar, each read from the observation as a screen reads it and
// held against what the engine then does. Each promise's example is a function of the game and a state, so a break runs
// the same example on a planted copy (`failsAsExample`).
//
// Played on the line's fixture game (test/helpers/fixture.ts): its foes' moves are fixed, so the words are known.

import { describe, expect, it } from "vitest";
import type { EncSim, EventBlock, Game, GameEvent, GameState, Json, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { legalAction, observe, step, wordsOf } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, fight } from "../content/keys.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { counterWords, settle } from "../mechanics/feats.ts";
import { featsInput } from "../mechanics/state.ts";
import { line } from "../mechanics/line/index.ts";
import { lineNarrate, lineTell } from "../mechanics/line/observe.ts";
import type { BarRead, DebtRun, DebtState, LineState, LineView } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, KINDS, LINE, LINE_EV, emptyBar, packBar } from "../mechanics/types.ts";
import { act, edit, fightOf, inHand, mechEvents, play, read } from "./helpers/fight.ts";
import { FX, NO_ADDS, failsAsExample, fixture as packFixture, foesOn, lineState, plantHand, withLine, withTuning } from "./helpers/fixture.ts";

// The page's examples read with the line's additions off (helpers/fixture.ts `NO_ADDS`; T5 r7, LN665).
const fixture = withTuning(NO_ADDS, packFixture);
import { testFight, withTestFoes } from "./helpers/foes.ts";

// ---- helpers ---------------------------------------------------------------------------------------------------------

/** The line's view in the observation, as a screen reads it. */
function viewOf(game: Game, s: GameState): LineView {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("not in a fight");
  return o.screen.mech![LINE] as unknown as LineView;
}

/** The state after playing these cards from the hand, in order. */
function playAll(game: Game, s: GameState, keys: readonly string[]): GameState {
  let x = s;
  for (const k of keys) x = play(game, x, inHand(game, x, k)[0]!).state;
  return x;
}

/** A fight of `fight` with `keys` played from a planted hand (the rest of `hand` stays in it), on `energy`. */
function lined(game: Game, fight: string, deck: readonly string[], keys: readonly string[], o: { readonly hand?: readonly string[]; readonly energy?: number; readonly hp?: number; readonly debt?: (r: DebtRun) => DebtRun } = {}): GameState {
  const s = fightOf(game, fight, deck, { ...(o.hp === undefined ? {} : { hp: o.hp }), ...(o.debt === undefined ? {} : { debt: o.debt }) });
  return playAll(game, plantHand(game, s, [...keys, ...(o.hand ?? [])], o.energy ?? 9), keys);
}

/** What a step changes that the buttons speak of: her health, each foe's health and Block, the line, the debts owed. */
type Snap = { readonly hp: number; readonly foes: ReadonlyMap<number, { readonly hp: number; readonly block: number }>; readonly line: LineState; readonly owed: readonly number[] };

function snap(es: EncSim): Snap {
  const d = es.enc.mech?.[DEBT] as unknown as DebtState | undefined;
  return {
    hp: es.run.hp,
    foes: new Map(es.enc.enemies.map((e) => [e.uid as number, { hp: e.hp, block: e.block }])),
    line: JSON.parse(JSON.stringify(es.enc.mech![LINE])) as LineState,
    owed: (d?.owed ?? []).map((x) => x.id),
  };
}

/** The events of a step's turn's end, before their turn: those in its `endTurn` block. */
function atTurnEnd(events: readonly EventBlock[]): GameEvent[] {
  const out: GameEvent[] = [];
  const walk = (xs: readonly LogEntry[], inEnd: boolean): void => {
    for (const x of xs) {
      if ("block" in x) walk(x.children, inEnd || x.block === "endTurn");
      else if (inEnd) out.push(x);
    }
  };
  walk(events as readonly LogEntry[], false);
  return out;
}

/** One end of the turn taken through the engine: the fight before it, at the turn's end before their turn (null where the turn's end won the fight), and after her next turn's start. */
function stepped(game: Game, s: GameState, payload: string): { readonly before: Snap; readonly mid: Snap | null; readonly after: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, `endTurn:${payload}`);
  if (l === null) throw new Error(`endTurn:${payload} is not legal`);
  let mid: Snap | null = null;
  const r = step(game, s, l.action, { events: true, betweenTurns: (es) => void (mid = snap(es)) });
  if (!r.ok) throw new Error(`endTurn:${payload} was refused: ${r.rejected.reason}`);
  return { before: snap(read(game, s)), mid, after: r.state, events: r.events };
}

const twoDebts = (r: DebtRun): DebtRun => ({
  ...r,
  blessings: [
    { id: "more", god: "flip", act: 1, debt: 1 },
    { id: "frenzy", god: "spin", act: 1, debt: 2 },
  ],
  owed: [
    { id: 1, god: "flip", blessing: "more", act: 1, from: "stash" },
    { id: 2, god: "spin", blessing: "frenzy", act: 1, from: "stash" },
  ],
  nextId: 3,
});

/** 7.1's deck and turn 1 at the stair set: the 360, Hang On and the Kickflip played, owing the Kick and the Carver, 52 health. */
const DECK_71 = [...STARTER, "kickflip", "three_sixty", "hang_on", "frontside_180", "five_forty", "boardslide"];
const stair71 = (game: Game = fixture): GameState => lined(game, FX.stair, DECK_71, ["three_sixty", "hang_on", "kickflip"], { hand: ["brace", "ollie"], energy: 3, hp: 52, debt: twoDebts });

/** 7.1's line a turn on, the Carver's Bailiff in as well. */
const stair71Late = (game: Game = fixture): GameState => {
  const met = edit(game, fightOf(game, FX.stair, DECK_71, { hp: 52, debt: twoDebts }), (es) => void (es.enc.player.block = 999));
  const s = act(game, met, "endTurn:ride").state;
  return playAll(game, plantHand(game, s, ["three_sixty", "hang_on", "kickflip", "brace", "ollie"], 3), ["three_sixty", "hang_on", "kickflip"]);
};

/** 7.2 at the bowl: the 540 and Kick Turn played against the lord's 11, no Grip. */
const DECK_72 = [...STARTER, "five_forty", "kick_turn", "wind_up", "three_sixty"];
const bowl72 = (game: Game = fixture): GameState => lined(game, FX.boss, DECK_72, ["five_forty", "kick_turn"], { energy: 3 });

/** 7.3 at the floor: Hang On and Indy played against the sergeant's 9 and the private's 6. */
const DECK_73 = [...STARTER, "hang_on", "indy", "tail_grab", "madonna", "kickflip"];
const floor73 = (game: Game = fixture): GameState => lined(game, FX.floor, DECK_73, ["hang_on", "indy"], { energy: 3 });
/** 7.3's turn 2: after the ride, Tail Grab and Madonna played. */
const floor73b = (game: Game = fixture): GameState => playAll(game, plantHand(game, stepped(game, floor73(game), "ride").after, ["tail_grab", "madonna"], 3), ["tail_grab", "madonna"]);

// ---- promise 3: the Land button ---------------------------------------------------------------------------------------

/**
 * Promise 3 as a function of the game: on every foe the Land button lists, the landing deals what the button shows,
 * fells the foes it names, leaves the foe it does not fell at what it says, lands what Dead Hang held as it says, and
 * lets go the debts it says.
 */
function landsAsShown(game: Game, s: GameState): number {
  const v = viewOf(game, s);
  expect(v.lands.map((l) => l.foe)).toEqual(foesOn(game, s));
  for (const price of v.lands) {
    const l = price.landing;
    // The words' sum ends on what it deals.
    expect(price.words, "the sum ends on what it deals").toMatch(new RegExp(`(^|[=:] )${l.deals}[.,]`));
    const { before, mid, events } = stepped(game, s, price.payload);
    if (mid === null) throw new Error("the landing won the fight: pick a state where a foe stands");
    // The turn's end, before their turn: the line's hits on the foes, the foes it killed, and its hits on her (what Dead
    // Hang held). A Bailiff whose debt goes leaves (fled), which is no landing's.
    const end = atTurnEnd(events);
    const dealt = end.filter((e) => e.e === "hit" && e.target.unit === "enemy").reduce((n, e) => n + (e.e === "hit" ? e.amount : 0), 0);
    const fell = end.flatMap((e) => (e.e === "defeated" && e.how === "killed" ? [e.enemy as number] : []));
    const onHer = end.filter((e) => e.e === "hit" && e.target.unit === "player").reduce((n, e) => n + (e.e === "hit" ? e.amount : 0), 0);
    expect(dealt, price.words).toBe(l.deals);
    expect([...fell].sort(), price.words).toEqual([...l.fells].sort());
    expect(onHer, price.words).toBe(l.heldLands);
    expect(before.owed.length - mid.owed.length, price.words).toBe(price.letsGo);
    const target = mid.foes.get(price.foe);
    if (target !== undefined && target.hp > 0) expect(price.words).toContain(`stands at ${target.hp}.`);
  }
  return v.lands.length;
}

describe("promise 3: what the Land button shows a landing would deal, item by item, is what it deals", () => {
  it("promise 3: 7.1's first turn, 17 × 1.5 = 25 on each foe, and the Kick lets one go", () => {
    const s = stair71();
    expect(landsAsShown(fixture, s)).toBe(3);
    const [first] = viewOf(fixture, s).lands;
    expect(first!.words).toBe("17 × 1.5 = 25. Fells Fixture Sister. The Kick lets one go.");
    expect(first!.landing.items.map((i) => i.what)).toEqual(["tricks", "spin"]);
  });

  it("promise 3: a 720, item by item: 14 × 4 = 56, a 720", () => {
    // 7.1's second turn on a fresh fight: Frontside 180, the 540 and the Boardslide, owing nothing.
    const s = lined(fixture, FX.hard, [...DECK_71], ["frontside_180", "five_forty", "boardslide"], { energy: 3 });
    expect(lineState(fixture, s).bar).toEqual({ spin: 4, grind: 1, hands: 0, flip: 0 });
    expect(viewOf(fixture, s).lands[0]!.words).toMatch(/^14 × 4 = 56, a 720\./);
    landsAsShown(fixture, s);
    // At a spin spot spin's step is a third: the same line at the bowl.
    const bowl = lined(fixture, FX.boss, [...DECK_71], ["frontside_180", "five_forty", "boardslide"], { energy: 3 });
    expect(viewOf(fixture, bowl).lands[0]!.words).toMatch(/^14 × 4\.67 = 65, a 720\./);
    landsAsShown(fixture, bowl);
  });

  it("promise 3: a plain card's points add after spin: 10 × 4 + 6 = 46", () => {
    const s = lined(fixture, FX.hard, [...DECK_71], ["frontside_180", "five_forty", "ollie"], { energy: 3 });
    const words = viewOf(fixture, s).lands.map((l) => l.words);
    expect(words[0]).toMatch(/^10 × 4 \+ 6 = 46, a 720\./);
    expect(landsAsShown(fixture, s)).toBe(2);
  });

  it("promise 3: 7.3's bill: 26. The sergeant stands at 44. The 2 hanging lands on you.", () => {
    const s = floor73b();
    const [sergeant] = viewOf(fixture, s).lands;
    expect(sergeant!.words).toBe("26. Fixture Sergeant stands at 44. The 2 hanging lands on you.");
    landsAsShown(fixture, s);
  });

  it("promise 3: the marks come off last, and the button says each: sand and the Bought's mark", () => {
    const s = edit(fixture, lined(fixture, FX.carry, [...DECK_71], ["kickflip", "ollie"], { energy: 3 }), (es) => {
      const t = es.enc.mech![LINE] as unknown as LineState;
      t.sand = 4;
      t.marked = true;
    });
    expect(viewOf(fixture, s).lands[0]!.words).toBe("9 + 6 = 15. The mark takes 3: 12. Sand takes 4: 8. Fixture Trooper stands at 32.");
    landsAsShown(fixture, s);
  });
});

// ---- promise 4: the Ride on button ---------------------------------------------------------------------------------------

/**
 * Promise 4 as a function of the game: what the Ride on button shows their turn would take is what the engine does: the
 * health from her turn's end to her next turn's start, the Grip spent, the wipe-out, the symbols decay takes, what Dead
 * Hang holds and the god trick, the closing-in hit, and the debts a line landing as they hit lets go.
 */
function ridesAsShown(game: Game, s: GameState): LineView["ride"] {
  const price = viewOf(game, s).ride;
  const { before, mid, after, events } = stepped(game, s, "ride");
  if (mid === null) throw new Error("the ride ended the fight");
  const end = lineState(game, after);
  const heard = mechEvents(events).filter((e) => e.by === LINE);
  expect(before.hp - after.run.hp, price.words).toBe(price.takes);
  expect(before.line.grip - end.grip, price.words).toBe(price.grip);
  expect(heard.some((e) => e.ev === LINE_EV.wipedOut), price.words).toBe(price.wipeOut);
  // Decay is what her next turn's start takes off the bar: the line's own count of it, and, where no foe took a trick
  // off the line in their turn, each kind's.
  const decayed = heard.filter((e) => e.ev === LINE_EV.decayed).reduce((n, e) => n + e.n, 0);
  expect(KINDS.reduce((n, k) => n + price.decay[k], 0), price.words).toBe(decayed);
  if (end.cards.length === mid.line.cards.length) {
    const decay = emptyBar();
    for (const k of KINDS) decay[k] = Math.max(0, mid.line.bar[k] - end.bar[k]);
    expect(decay, price.words).toEqual(price.decay);
  }
  expect(end.held, price.words).toBe(price.held);
  expect(mid.line.riding, price.words).toBe(price.godTrick);
  const held = mid.line.held - before.line.held;
  const dealt = heard.find((e) => e.ev === LINE_EV.rode)?.n ?? 0;
  expect(price.godTrick === "deadHang" ? held : dealt, price.words).toBe(price.closingHit);
  expect(before.owed.length - snap(read(game, after)).owed.length, price.words).toBe(price.letsGo);
  return price;
}

describe("promise 4: what the Ride on button shows their turn would take is what happens", () => {
  it("promise 4: 7.1's ride: their hits, a Grip spent and decay; the Kick's Bailiff only shows his hit on turn 1", () => {
    const price = ridesAsShown(fixture, stair71());
    expect(price.words).toBe("Ride on: you take 3 and spend 1 Grip. Decay takes a flip.");
    // Two Grip at a hand trick spot take the closing-in hit's 2 off.
    expect(price.closingHit).toBe(0);
  });

  it("promise 4: 7.2's ride: no Grip, so a wipe-out, 4 more and 2 energy next turn, and the line is kept", () => {
    const s = bowl72();
    const price = ridesAsShown(fixture, s);
    expect(price.words).toBe("Ride on: you take 10 and wipe out: 4 more, and 2 energy next turn. Decay takes a spin.");
    expect(price).toMatchObject({ takes: 14, wipeOut: true, closingHit: 2 });
    const after = stepped(fixture, s, "ride").after;
    expect(read(fixture, after).enc.player.energy).toBe(2);
    expect(lineState(fixture, after).trickPoints).toBe(13);
  });

  it("promise 4: 7.3's rides: Dead Hang hangs the closing-in hit over her, 2 and then 4, 6 hanging", () => {
    const first = ridesAsShown(fixture, floor73());
    expect(first.words).toBe("Ride on: you take 15 and spend 1 Grip. Your hand tricks hold off the closing-in hit: Dead Hang, 2 hanging. Decay takes a hand trick.");
    expect(first).toMatchObject({ godTrick: "deadHang", held: 2, closingHit: 2 });
    const second = ridesAsShown(fixture, floor73b());
    expect(second.words).toBe("Ride on: you take 11 and spend 1 Grip. Your hand tricks hold off the closing-in hit: Dead Hang, 4 more hanging, 6 in all. Decay takes a grind and a hand trick.");
  });

  it("promise 4: what Dead Hang held lands when she rides without hand tricks leading, and the button says so", () => {
    const held = stepped(fixture, floor73(), "ride").after;
    const s = playAll(fixture, plantHand(fixture, held, ["kickflip"], 3), ["kickflip"]);
    const price = ridesAsShown(fixture, s);
    expect(price.godTrick).toBeNull();
    expect(price.words).toContain("The 2 hanging lands on you.");
    expect(price.held).toBe(0);
  });

  it("promise 4: with nothing in the line she can only ride on, and they close in all the same", () => {
    const s = plantHand(fixture, fightOf(fixture, FX.rail, STARTER), ["brace", "brace"], 3);
    const covered = playAll(fixture, s, ["brace", "brace"]);
    const price = ridesAsShown(fixture, covered);
    expect(price.words).toBe("Ride on: they close in for 2.");
    expect(price.takes).toBe(0);
    const bare = ridesAsShown(fixture, s);
    expect(bare.words).toBe("Ride on: they close in for 2, and you take 8.");
  });

  it("promise 4: Death Grip's first wipe-out costs nothing, and the button says so", () => {
    const s = edit(fixture, lined(fixture, FX.rail, [...DECK_73, "handplant"], ["handplant"], { energy: 3 }), (es) => void ((es.enc.mech![LINE] as unknown as LineState).grip = 0));
    const price = ridesAsShown(fixture, s);
    expect(price.wipeOut).toBe(true);
    expect(price.words).toContain("wipe out, at no cost this time");
  });

  it("promise 4: a ride she may not take is priced as refused, and the menu lists none", () => {
    const s = edit(fixture, bowl72(), (es) => void ((es.enc.mech![LINE] as unknown as LineState).whistled = true));
    const v = viewOf(fixture, s);
    expect(v.ride.words).toMatch(/you cannot ride on/);
    expect(legalAction(fixture, s, "endTurn:ride")).toBeNull();
  });

  it("promise 4: a foe's polish in their turn is said: the line loses its last trick, and decay takes what is left", () => {
    const foes = withTestFoes(fixture);
    const s = lined(foes, testFight("polish"), DECK_72, ["three_sixty", "kick_turn"], { energy: 3 });
    const price = ridesAsShown(foes, s);
    expect(price.words).toContain("The line loses Kick Turn.");
    expect(lineState(foes, stepped(foes, s, "ride").after).cards.map((c) => c.key)).toEqual(["three_sixty"]);
  });

  // Regression (2026-12-24, the wiki's answers played again): riding on Kick Out paid the debt, and the button said nothing of it.
  it("promise 4: a line that lands as they hit pays a debt, and the button says it in the landing's own words", () => {
    const owes = (...ks: readonly (typeof KINDS)[number][]) => (r: DebtRun): DebtRun => ({ ...r, blessings: [], owed: ks.map((god, i) => ({ id: i + 1, god, blessing: null, act: 1 as const, from: "stash" as const })), nextId: ks.length + 1 });
    const at = (keys: readonly string[], ...ks: readonly (typeof KINDS)[number][]): GameState => edit(game, lined(game, fight("a1-first-boots"), [...STARTER, ...keys], keys, { debt: owes(...ks) }), (es) => es.enc.enemies.forEach((e) => void (e.hp = e.maxHp = 900)));
    const rides = (s: GameState): LineView["ride"] => {
      const { before, after } = stepped(game, s, "ride"), price = viewOf(game, s).ride;
      expect(before.owed.length - snap(read(game, after)).owed.length, price.words).toBe(price.letsGo);
      return price;
    };
    const pays = at(["kick_out", "hang_on"], "hands"), said = "The Catch lets one go.";
    expect(rides(pays)).toMatchObject({ letsGo: 1, gone: said, words: expect.stringContaining(` ${said} `) });
    expect(viewOf(game, pays).lands[0]).toMatchObject({ letsGo: 1, gone: said, words: expect.stringContaining(said) });
    // One hand trick short, and with nothing to land it as they hit: the landing alone pays, or nothing does.
    const [short, stays] = [rides(at(["kick_out", "nose_grab"], "hands")), rides(at(["hang_on", "hang_on"], "hands"))];
    for (const price of [short, stays]) expect([price.letsGo, price.gone, price.words.includes("lets one go")]).toEqual([0, undefined, false]);
    // Two of them at once, as a landing says it.
    const two = at(["kick_out", "hang_on", "kickflip", "kickflip", "kickflip", "kickflip"], "hands", "flip"), price = rides(two);
    expect([price.letsGo, price.gone]).toEqual([2, viewOf(game, two).lands[0]!.gone]);
    // A move of theirs is hidden (a Long Mask's, after a ride with a trick up): whether they hit at all is not known, and nothing is promised.
    const masks = fightOf(game, fight("a3-masks"), [...STARTER, "kickflip", "kick_out", "hang_on"], { hp: 400, debt: owes("hands") });
    const hidden = playAll(game, plantHand(game, act(game, playAll(game, plantHand(game, masks, ["kickflip"], 3), ["kickflip"]), "endTurn:ride").state, ["kick_out", "hang_on"], 3), ["kick_out", "hang_on"]);
    expect([viewOf(game, hidden).ride.letsGo, viewOf(game, hidden).lands[0]!.gone]).toEqual([0, said]);
  });

  it("break: a Ride on price that leaves out decay, caught by promise 4's example", () => {
    const m = line as unknown as Mechanic;
    const blind = withLine({ ...m, observe: (es, st) => ({ ...(m.observe!(es, st) as unknown as LineView), ride: { ...(m.observe!(es, st) as unknown as LineView).ride, decay: emptyBar() } }) as unknown as Json });
    ridesAsShown(fixture, bowl72());
    failsAsExample(() => ridesAsShown(blind, bowl72(blind)));
  });
});

// ---- promise 22: the counter under the bar --------------------------------------------------------------------------------

/** A copy of the state whose bar holds `add` more of each kind. */
const withBar = (game: Game, s: GameState, add: BarRead): GameState =>
  edit(game, s, (es) => {
    const t = es.enc.mech![LINE] as unknown as LineState;
    for (const k of KINDS) t.bar[k] += add[k];
  });

/** Debts a landing on the first foe that is no Bailiff lets go, through the engine. */
function letGo(game: Game, s: GameState): number {
  const v = viewOf(game, s);
  const plain = v.lands.find((l) => !String(read(game, s).enc.enemies.find((e) => (e.uid as number) === l.foe)!.enemy).startsWith("bailiff"))!;
  const { before, mid } = stepped(game, s, plain.payload);
  return before.owed.length - (mid?.owed.length ?? 0);
}

/**
 * Promise 22 as a function of the game: the line under the bar says what the settlement will do. Through the engine,
 * landing now lets go what the Land button says; the bar with the outlined symbols added lets one more debt go; and with
 * any one of them short it lets none more (the outlines are the fewest).
 */
function counterAsSettled(game: Game, s: GameState): void {
  const v = viewOf(game, s);
  const now = letGo(game, s);
  expect(now).toBe(v.lands[0]!.letsGo);
  if (v.counter === null) {
    expect(v.missing).toEqual(emptyBar());
    return;
  }
  expect(letGo(game, withBar(game, s, v.missing)), v.counter).toBe(now + 1);
  for (const k of KINDS) {
    if (v.missing[k] === 0) continue;
    const short = { ...v.missing, [k]: v.missing[k] - 1 };
    expect(letGo(game, withBar(game, s, short)), `${v.counter}, a ${k} short`).toBe(now);
  }
}

describe("promise 22: the line under the bar says what the settlement will do", () => {
  it("promise 22: 7.1's line with both Bailiffs in: one debt goes now, and the counter's one more symbol lets the second go too", () => {
    const s = stair71Late();
    const v = viewOf(fixture, s);
    expect(v.counter).toMatch(/^Land 1 more .*to clear both debts$/);
    expect(KINDS.reduce((n, k) => n + v.missing[k], 0)).toBe(1);
    counterAsSettled(fixture, s);
  });

  it("promise 22: the counter's words are the one function's (feats.ts), on the debt's own input", () => {
    const s = stair71Late();
    const v = viewOf(fixture, s);
    const input = featsInput(read(fixture, s), lineState(fixture, s).bar);
    expect(v.counter).toBe(counterWords(settle(input), input.debts.length));
  });

  it("promise 22: owing nothing, the counter says nothing and draws no outline", () => {
    const s = lined(fixture, FX.stair, DECK_71, ["three_sixty", "hang_on", "kickflip"], { energy: 3 });
    const v = viewOf(fixture, s);
    expect(v.counter).toBeNull();
    expect(v.missing).toEqual(emptyBar());
    counterAsSettled(fixture, s);
  });
});

// ---- the view and its words ------------------------------------------------------------------------------------------------

describe("the view carries the line as the screen shows it", () => {
  it("the line's cards, points, bar and lead, Grip beside the bar (LN600), closing in, held, the spot, her marks and the tricks this turn", () => {
    const s = floor73b();
    const v = viewOf(fixture, s);
    const t = lineState(fixture, s);
    expect(v.cards.map((c) => c.name)).toEqual(["Hang On", "Indy", "Tail Grab", "Madonna"]);
    expect(v.points).toEqual({ tricks: t.trickPoints, plain: t.plainPoints });
    expect(v.bar).toEqual(t.bar);
    expect(v.lead).toBe("hands");
    expect(v.grip).toBe(t.grip);
    expect(v.closing).toEqual({ turns: 1, next: 4, anyway: false });
    expect(v.held).toBe(2);
    expect(v.spot).toEqual({ shape: "floor", kinds: ["spin"], ultimate: false, bonus: true, bare: false, counts: true, readBy: { part: false, card: false }, trick: null });
    // T7-penance-sum: the view carries the tricks she has played this turn.
    expect(v.tricksThisTurn).toBe(2);
    expect(v.skate).toBeNull();
  });

  it("the text game's lines say the line, the bar, Grip, closing in, held, the spot and the Ride on price", () => {
    const s = floor73b();
    const lines = lineNarrate(viewOf(fixture, s) as unknown as Json, wordsOf(fixture));
    expect(lines[0]).toBe("The line: Hang On 3, Indy 10, Tail Grab 5, Madonna 8. 26 in tricks.");
    expect(lines).toContain("  The bar: a grind and five hand tricks. Hand tricks lead.");
    expect(lines).toContain("  Hanging: 2.");
    expect(lines.some((x) => x.startsWith("  Ride on: you take 11"))).toBe(true);
  });

  it("the narration names an Ultimate by its own word (LN509): spin's is the 720", () => {
    const w = wordsOf(fixture);
    expect(lineTell({ by: LINE, ev: LINE_EV.ultimate, n: 0 }, w)).toBe("A 720: spin's Ultimate.");
    expect(lineTell({ by: LINE, ev: LINE_EV.ultimate, n: KINDS.indexOf("grind") }, w)).toBe("An Ultimate: four grinds.");
    expect(lineTell({ by: LINE, ev: LINE_EV.landed, n: packBar({ spin: 2, grind: 0, hands: 1, flip: 0 }) }, w)).toBe("You land the line with two spins and a hand trick.");
    expect(lineTell({ by: DEBT, ev: "letGo", n: 1 }, w)).toBeNull();
  });
});
