// What a foe with no Shell and no rule of its own loses to a card is the number on that card times the times it says, with
// every relic, every jar and every lasting card there is. Two players could trust only the sign over the foe (2026-12-23):
// with the Sledgehammer, Clout Him With It read 11 on a phone and took 21, and Hold of a Leg read 12 and took 24.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { cards } from "../content/cards/index.ts";
import type { Fight } from "../mechanics/moult.ts";
import { BLOW, blowSaid, cardWords, perCrack, wordsOver } from "../mechanics/words.ts";
import { begin, game } from "../players/things.ts";

const both = (type: string): readonly string[] => cards.filter((c) => c.type === type).flatMap((c) => [String(c.id), `${c.id}+`]);
const ATTACKS = both("attack");

type With = { readonly relics?: readonly string[]; readonly lasting?: readonly string[]; readonly jar?: string };
const THINGS: readonly With[] = [
  {},
  ...Object.keys(game.content.relics).map((r) => ({ relics: [r] })),
  ...both("habit").map((c) => ({ lasting: [c] })),
  ...Object.keys(game.content.favors ?? {}).map((jar) => ({ jar })),
  { relics: ["sledge", "trap"] }, { relics: ["sledge"], lasting: ["rope"] }, { relics: ["trap", "steel"], lasting: ["milk"] }, { relics: ["rasp"], jar: "pepper" },
];
const named = ({ relics = [], lasting = [], jar }: With): string => [...relics, ...lasting, jar ?? ""].filter((x) => x !== "").join(", ") || "nothing";

type Fighting = Extract<GameState["screen"], { screen: "encounter" }>["enc"];
const encOf = (state: GameState): Fighting => { if (state.screen.screen !== "encounter") throw new Error("no fight"); return state.screen.enc; };
const cardOf = (state: GameState, uid: CardUid): string => { const c = state.run.deck[uid]!; return c.tier > 0 ? `${c.card}+` : c.card; };

/** The ways she can stand there: what attacks count, and what makes one land more than once. */
const STANDS: Readonly<Record<string, (enc: Fighting, m: Fight) => void>> = {
  "in Shell, with a cast": (enc, m) => { enc.player.block = 12; m.cast = 31; },
  "Soft, short of limbs, behind a roped cast": (enc, m) => { enc.player.block = 0; Object.assign(m, { stand: { hp: 22, of: 22 }, roped: 1, lost: 1, lostFight: 1, moultsNow: 1, moults: 1, shedNow: 20, shedLast: 20, shedFight: 34, knocked: 9 }); },
  "her next attack happens again, and hits once more": (enc, m) => { enc.player.block = 24; Object.assign(m, { again: 1, twice: 1, cast: 14 }); },
};

/** A fight with all of this at work and nothing else in it: one foe, whole, with nothing on it. */
function ready({ relics = [], lasting = [], jar }: With, stand: string): GameState | null {
  let state = begin("t_idle", [...lasting, "plate"].join(" "), relics, jar === undefined ? [] : [jar], 70, ATTACKS.join(" "));
  const first = (is: (card: string) => boolean): boolean => {
    encOf(state).player.energy = 9;
    const found = legalActions(game, state).find(({ action }) => action.t === "play" && is(cardOf(state, action.card)));
    const went = found === undefined ? null : step(game, state, found.action);
    if (went?.ok === true) state = went.state;
    return went?.ok === true && state.screen.screen === "encounter";
  };
  // A jar that needs what is not there is a jar that does nothing to an attack.
  if (!lasting.every((l) => first((c) => c === l)) || (jar !== undefined && !first((c) => c === `jar_${jar}`))) return null;
  const enc = encOf(state), m = enc.mech!["moult"] as unknown as Fight;
  enc.player.statuses.grit = Math.max(4, enc.player.statuses.grit);
  STANDS[stand]!(enc, m);
  enc.enemies.splice(1);
  Object.assign(enc.enemies[0]!, { hp: 9999, maxHp: 9999, block: 0 });
  enc.enemies[0]!.statuses.exposed = 0;
  Object.assign(m, { met: {}, metEver: {} });
  return state;
}

/** What the card says and does, alone in her hand; null where it cannot be played. */
function plays(from: GameState, card: string): { readonly text: string; readonly lost: number } | null {
  const state = cloneState(from), { deck } = state.run, enc = encOf(state);
  const uid = Object.keys(deck).map((k) => Number(k) as CardUid).find((k) => cardOf(state, k) === card)!;
  const { piles } = enc;
  for (const pile of [piles.window, piles.unseen, piles.discard]) pile.splice(0, pile.length, ...pile.filter((k) => k !== uid));
  piles.hand = [{ uid, paired: false }];
  enc.player.energy = 9;
  const { screen } = observe(game, state), act = legalActions(game, state).find(({ action }) => action.t === "play" && action.card === uid);
  if (screen.view !== "encounter" || act === undefined) return null;
  const went = step(game, state, act.action);
  return went.ok ? { text: screen.hand[0]!.text, lost: 9999 - encOf(went.state).enemies[0]!.hp } : null;
}

let played = 0;
describe("a card says what a plain foe loses", () => {
  it.each(THINGS.map((w) => [named(w), w] as const))("with %s", (_name, w) => {
    for (const stand of Object.keys(STANDS)) {
      const state = ready(w, stand);
      if (state === null) continue;
      for (const card of ATTACKS) {
        const done = plays(state, card);
        if (done === null) continue;
        played += 1;
        const said = blowSaid(done.text);
        expect(said === null ? null : said.n * said.times, `${card}, ${stand}: ${done.text}`).toBe(done.lost);
      }
    }
  });
  // Cut said 14 to a foe that was Cracked and did 21, three fights long (player 10, 2026-12-24).
  it.each([{}, { relics: ["sledge"] }, { relics: ["trap", "steel"] }].map((w) => [named(w), w] as const))("and what a Cracked one loses, with %s", (_name, w) => {
    for (const stand of Object.keys(STANDS)) for (const card of ATTACKS) {
      const state = ready(w, stand)!;
      encOf(state).enemies[0]!.statuses.exposed = 2;
      const done = plays(state, card), said = done === null ? null : blowSaid(done.text);
      if (done !== null && said !== null && !perCrack(done.text)) expect(said.n * said.times, `${card}, ${stand}: ${done.text}`).toBe(done.lost);
    }
  });
  it("all but a few of them could be played", () => expect(played / (THINGS.length * ATTACKS.length * Object.keys(STANDS).length)).toBeGreaterThan(0.9));
});

/** A fight against one foe, whole, with these in her hand; what is done in it, and what the foe has lost by it. */
function alone(fight: string, hand: string, relics: readonly string[]) {
  let state = begin(fight, hand, relics, []);
  const enc = encOf(state);
  enc.enemies.splice(1);
  Object.assign(enc.enemies[0]!, { hp: 9999, maxHp: 9999, block: 0 });
  enc.player.statuses.grit = 4;
  const lost = (what: string): number => {
    const { player, enemies } = encOf(state), was = enemies[0]!.hp;
    Object.assign(player, { energy: 9, block: what === "endTurn" ? 60 : 0 });
    // What is on the foe is the sign's to say.
    enemies[0]!.statuses.exposed = 0;
    const act = legalActions(game, state).find(({ action }) => action.t === what || (action.t === "play" && cardOf(state, action.card) === what))!, went = step(game, state, act.action);
    if (!went.ok) throw new Error(what);
    state = went.state;
    return was - encOf(state).enemies[0]!.hp;
  };
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("no fight");
  return { text: screen.hand[0]!.text, lost };
}

it("held over one of two foes a card says what that one loses", () => {
  for (const card of ["cut", "crusher", "room"]) {
    const state = begin("t_two", card, [], []), enc = encOf(state), { uid } = enc.piles.hand[0]!;
    for (const e of enc.enemies) Object.assign(e, { hp: 9999, maxHp: 9999, block: 0 });
    enc.enemies[1]!.statuses.exposed = 2;
    Object.assign(enc.player, { energy: 9, block: 10 });
    const loses = enc.enemies.map((e, i) => {
      const said = blowSaid(wordsOver(encSim({ game, state, log: createLog(false) }), uid, e.uid)!)!;
      const act = legalActions(game, state).find(({ action }) => action.t === "play" && action.card === uid && action.target === e.uid)!, went = step(game, state, act.action);
      if (!went.ok) throw new Error(card);
      expect(said.n * said.times, `${card} at ${i}`).toBe(9999 - encOf(went.state).enemies[i]!.hp);
      return said.n * said.times;
    });
    expect(loses[1]!, card).toBeGreaterThan(loses[0]!);
  }
});

it("a face too small for the words finds a number in all that name a blow", () => {
  const words = cards.flatMap((c) => [0, 1].flatMap((tier) => cardWords(game, c, tier) ?? []));
  expect(words.filter((w) => BLOW.test(w) !== (blowSaid(w) !== null))).toEqual([]);
});

describe("a blow that comes later is the number on the card", () => {
  it.each(["", ...Object.keys(game.content.relics)])("what she holds on to, with %s", (relic) => {
    for (const card of ["grip", "grip+"]) {
      const { text, lost } = alone("t_idle", card, relic === "" ? [] : [relic]);
      const [, takes, more] = /takes (\d+)(?:.*?(\d+) more each time)?/.exec(text)!;
      lost(card);
      expect([lost("endTurn"), lost("endTurn")], text).toEqual([Number(takes), Number(takes) + Number(more ?? 0)]);
    }
  });
  it.each([["busy", "plate", "t_idle"], ["rivets", "plate", "t_idle"], ["holding", "arm", "t_idle"], ["isthat", null, "a1_watchman"]] as const)("%s", (id, then, fight) => {
    for (const card of [id, `${id}+`]) {
      const { text, lost } = alone(fight, then === null ? card : `${card} ${then}`, []);
      lost(card);
      // The Watchman opens its wing-cases first, and hits the turn after.
      if (then === null) lost("endTurn");
      if (id === "holding") lost("arm");
      const [, twice, n] = /(twice )?(?:for |takes |foe: )(\d+)/.exec(text)!;
      expect(lost(then === "plate" ? then : "endTurn"), text).toBe(Number(n) * (twice === undefined ? 1 : 2));
    }
  });
});

// Let Them Do It paid three times its words with the Camp Bed, which speaks of a moult and of nothing else (a run by hand,
// 2026-12-23). Can't Keep a Thing On did not see the Shell of three cards that give it in a way of their own.
describe("a word means what it says and no more", () => {
  const might = (state: GameState): number => encOf(state).player.statuses.grit;
  const done = (state: GameState, what: string): GameState => {
    Object.assign(encOf(state).player, { energy: 9 });
    const went = step(game, state, legalActions(game, state).find(({ action }) => action.t === what || (action.t === "play" && cardOf(state, action.card) === what))!.action);
    if (!went.ok) throw new Error(what);
    return went.state;
  };
  it("the Camp Bed makes more of a moult, not of other Might for Shell", () => {
    const [plain, abed] = [[], ["bed"]].map((relics) => {
      const at = (hand: string): GameState => { const s = begin("a1_stag", hand, relics, []); Object.assign(encOf(s).player, { block: 30 }); return s; };
      return { moult: might(done(at("cut"), "mech")), broken: might(done(done(at("letthem cut"), "letthem"), "endTurn")), half: might(done(at("half cut"), "half")) };
    });
    expect(plain!.broken).toBeGreaterThan(0);
    expect(abed).toEqual({ ...plain!, moult: 2 * plain!.moult });
  });
  it.each(["buckram", "takedoor", "climb"])("Can't Keep a Thing On sees the Shell of %s, plain and upgraded", (id) => {
    for (const card of [id, `${id}+`]) {
      const state = done(begin("t_idle", `cant ${card} cut`, [], []), "cant");
      (encOf(state).mech!["moult"] as { cast: number }).cast = 12;
      expect((encOf(done(state, card)).mech!["moult"] as { moults: number }).moults, card).toBe(1);
    }
  });
  // Each moult with no attack after it had added a hit: three, four, five, six (the ten runs by hand, 2026-12-23).
  it.each([["milk", [2, 1, 1]], ["milk+", [2, 2, 1]], ["milk milk", [3, 1, 1]], ["milk milk+", [3, 2, 1]]] as const)("%s: a second moult gives the hit afresh and does not add one", (held, times) => {
    let state = begin("t_idle", `${held} cut cut cut`, [], []);
    for (const card of held.split(" ")) state = done(state, card);
    const cuts = encOf(state).piles.hand.slice();
    for (const what of ["mech", "endTurn", "mech", "endTurn", "mech"]) {
      Object.assign(encOf(state).player, { block: 15 });
      state = done(state, what);
    }
    Object.assign(encOf(state).piles, { hand: cuts, discard: [], unseen: [] });
    expect(times.map(() => {
      encOf(state).player.statuses.grit = 0;
      const was = encOf(state).enemies[0]!.hp;
      state = done(state, "cut");
      return (was - encOf(state).enemies[0]!.hp) / 6;
    })).toEqual(times);
  });
  it("two copies of Let Them Do It each pay", () => {
    const paid = (held: readonly string[]): number => {
      let state = begin("a1_stag", [...held, "cut"].join(" "), [], []);
      for (const card of held) state = done(state, card);
      Object.assign(encOf(state).player, { block: 30 });
      return might(done(state, "endTurn"));
    };
    expect([paid(["letthem", "letthem"]), paid(["letthem", "letthem+"])]).toEqual([2 * paid(["letthem"]), paid(["letthem"]) + paid(["letthem+"])]);
  });
});

// All Four at Once read "for 8 damage (NaN hits)" across from the Taster, who has the first card of each turn (2026-12-23).
it("a card the Taster is about to eat says what it would do uneaten", () => {
  const state = newRun(game, { seed: seed(4), difficulty: "regular", deck: ATTACKS.map((c) => ({ card: c.replace("+", ""), upgraded: c.endsWith("+") })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a3_table" as never, soured: false, street: null });
  encOf(state).piles.hand = Object.keys(state.run.deck).map((k) => ({ uid: Number(k) as CardUid, paired: false }));
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("no fight");
  for (const c of screen.hand) expect(c.text, c.name).not.toContain("NaN");
  expect(screen.hand.find((c) => c.name.startsWith("All Four at Once"))!.text).toContain("(4\u00a0hits)");
});
