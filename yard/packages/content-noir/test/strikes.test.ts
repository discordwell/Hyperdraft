// The rooms that hit you on Hard for a card you play (mechanics case/rooms/strikes.ts). The owner, 2026-12-25 (ADDENDUM-550):
// each asks a question of its own that is seen before the card is played, and never hits for a card you spend.

import { describe, expect, it } from "vitest";
import type { ActionKey, EventBlock, GameState, LogEntry } from "@yard/core";
import { SCHEMA, caseId, contentHash, createLog, initialRun, legalAction, observe, seed, startEncounter, step } from "@yard/core";
import type { Strikes } from "@yard/mechanics";
import { EMIL_OSTROW, noir } from "../src/index.ts";

type Room = "union_hall_the_last_rally" | "bennys_envelope" | "the_undertaker" | "everybody_sit_down" | "crates_off_the_molly_b";

function begin(room: Room, hand: readonly string[], difficulty: "hard" | "regular" = "hard", relics: readonly string[] = []): GameState {
  const deck = hand.map((card) => ({ card: card as never, upgraded: false }));
  const run = initialRun(noir, { seed: seed(5), difficulty, forced: {}, deck, hp: 70, gold: 99, relics: [...relics] as never, flags: [] });
  run.favors = [EMIL_OSTROW];
  const s: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  startEncounter({ game: noir, state: s, log: createLog(false) }, { caseId: caseId(room), soured: false, street: null });
  const e = enc(s);
  e.player.energy = 20;
  e.piles.hand = Object.values(s.run.deck).slice(0, hand.length).map((c) => ({ uid: c.uid, paired: false }));
  e.piles.unseen = [];
  return s;
}
const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("not in a fight");
  return s.screen.enc;
};
const view = (s: GameState) => {
  const v = observe(noir, s);
  if (v.screen.view !== "encounter") throw new Error("not in a fight");
  return { ...v.screen, legal: v.legal };
};
/** What the cards in your hand say they cost you, by the card. */
const priced = (s: GameState): ReadonlyMap<string, number> => {
  const v = view(s), now = (v.mech?.["case"] as { readonly now?: { readonly strikes?: Strikes } } | undefined)?.now;
  return new Map((now?.strikes ?? []).map((x) => [v.hand.find((h) => h.uid === x.card)!.card as string, x.lost]));
};
const press = (s: GameState, key: string) => {
  const legal = legalAction(noir, s, key as ActionKey);
  const r = legal === null ? null : step(noir, s, legal.action);
  if (r === null || !r.ok) throw new Error(`${key} is refused`);
  return r;
};
const keyOf = (s: GameState, card: string): string => {
  const uid = view(s).hand.find((h) => (h.card as string) === card)!.uid;
  return view(s).legal.find((l) => l.action.t === "play" && l.action.card === uid)!.key;
};
const play = (s: GameState, ...cards: readonly string[]): GameState => cards.reduce((t, card) => press(t, keyOf(t, card)).state, s);
const lost = (from: GameState, to: GameState): number => from.run.hp - to.run.hp;

describe("a room that hits you on Hard for a card you play", () => {
  /** `hand`; what sets it off, and what of the hand it then asks for; and cards it never hears. */
  type Asks = { readonly hand: readonly string[]; readonly after: readonly string[]; readonly then: readonly string[]; readonly not: readonly string[] };
  const rooms: readonly (readonly [Room, Asks])[] = [
    // The card after the third.
    ["union_hall_the_last_rally", { hand: ["jab", "rough_up", "roundhouse", "haymaker", "cheap_shot"], after: ["jab", "rough_up", "roundhouse"], then: ["haymaker", "cheap_shot"], not: ["jab", "rough_up"] }],
    // A card with a symbol you have played this turn; a wild is none.
    ["bennys_envelope", { hand: ["jab", "rough_up", "snoop", "cheap_shot", "mop_the_floor", "peephole"], after: ["jab"], then: ["rough_up", "cheap_shot"], not: ["mop_the_floor", "peephole"] }],
    // A card that costs nothing.
    ["the_undertaker", { hand: ["two_fingers", "shot_of_rye", "jab", "snoop"], after: [], then: ["two_fingers", "shot_of_rye"], not: ["jab"] }],
  ];
  it.each(rooms)("%s: takes what the cards it asks for say by then, and nothing for a card you spend, for a favor, or on Regular", (room, { hand, after, then, not }) => {
    const s = begin(room, hand), on = play(s, ...after), [asked] = then as [string];
    expect([lost(s, on), [...priced(on).keys()], lost(s, play(s, ...not))]).toEqual([0, then, 0]);
    expect([lost(on, play(on, asked)), priced(on).get(asked)! > 0]).toEqual([priced(on).get(asked), true]);
    const uid = view(on).hand.find((h) => (h.card as string) === asked)!.uid, spent = press(on, view(on).legal.find((l) => l.action.t === "endTurn" && l.action.payload.includes(`${uid}`))!.key).state;
    expect([lost(on, spent), lost(on, press(on, `play:${enc(on).rack![0]!.card}`).state)]).toEqual([0, 0]);
    // It starts again with the turn, where it is something you did.
    if (after.length > 0) expect(priced(spent).size).toBe(0);
    const easy = begin(room, hand, "regular"), played = play(easy, ...after);
    expect([priced(played).size, lost(easy, play(played, asked))]).toEqual([0, 0]);
  });

  it("the Undertaker: a card that is free only now, as it comes back when a step fills, costs nothing too", () => {
    const s = begin("the_undertaker", ["jab", "snoop"]);
    enc(s).piles.hand[0] = { ...enc(s).piles.hand[0]!, free: true };
    expect([lost(s, play(s, "jab")), priced(s).get("jab")! > 0]).toEqual([priced(s).get("jab"), true]);
  });
});

// The promise that the page foretells what happens, over every card there is: what its mark says is what it costs you. One that
// asks you something first may cost less by your answer, and never more.
describe.each<[Room, (s: GameState) => void]>([
  ["union_hall_the_last_rally", (s) => { enc(s).turnState.played = 3; }],
  ["bennys_envelope", (s) => { enc(s).mech!["case"] = { shown: { turn: enc(s).turn, symbols: ["boot", "lens", "lips", "key", "book"] } }; }],
  ["the_undertaker", () => undefined],
])("the price on a card in %s", (room, set) => {
  // The Umbrella gives its Block as the blow comes, and END TURN counts it.
  it.each([["no relic", []], ["the Umbrella", ["umbrella"]]] as const)("is what playing it takes, with %s", (_, relics) => {
    const off: string[] = [];
    let struck = 0;
    for (const card of Object.keys(noir.content.cards)) {
      const s = begin(room, [card, "jab", "duck", "snoop"], "hard", relics);
      set(s);
      enc(s).player.block = 2;
      const v = view(s), first = v.legal.find((l) => l.action.t === "play" && l.action.card === v.hand[0]!.uid);
      const says = ((v.mech!["case"] as { now: { strikes: Strikes } }).now.strikes).find((x) => x.card === v.hand[0]!.uid)?.lost ?? 0;
      let r = first === undefined ? null : press(s, first.key), asks = false, does = 0, hit = false;
      for (; r !== null; ) {
        for (const blow of roomBlows(r.events)) {
          hit = true;
          does += blow.children.reduce((n, x) => n - ("e" in x && x.e === "hp" && x.unit.unit === "player" ? x.delta : 0), 0);
        }
        const waits = r.state.screen.screen === "encounter" && r.state.screen.enc.pending !== null;
        if (!waits) break;
        asks = true;
        r = press(r.state, view(r.state).legal[0]!.key);
      }
      if (hit) struck++;
      if (asks ? does > says : does !== says) off.push(`${card}: says ${says}, takes ${does}`);
    }
    expect(off).toEqual([]);
    expect(struck).toBeGreaterThan(20);
  });
});

// Regression (a player, 2026-12-25): Voorhees was Shaken, his sign said 31, and 20 landed.
describe("a sign that names a blow to come", () => {
  type Says = { readonly now: { readonly sign?: { readonly n?: string | number } }; readonly says: { readonly sign: { readonly n?: string | number } } };
  const signOf = (s: GameState): number => Number(String((view(s).mech!["case"] as unknown as Says).says.sign.n).replace("\u2212", ""));
  const exposed = (s: GameState): void => { enc(s).player.statuses.exposed = 2; };
  const ends = (s: GameState): string => view(s).legal.find((l) => l.action.t === "endTurn" && l.action.payload === "")!.key;
  it.each<[Room, (s: GameState) => void, (s: GameState) => number, (s: GameState) => string]>([
    ["everybody_sit_down", (s) => {
      const steps = enc(s).progress.beats.map((b) => b.steps as unknown as readonly { filled: boolean; placed: number; readonly def: { readonly goals: readonly { readonly count: number }[] } }[]);
      for (const x of steps[0]!) x.filled = true;
      steps[1]![0]!.placed = steps[1]![0]!.def.goals[0]!.count - 1;
      enc(s).enemies.find((e) => (e.enemy as string) === "julian_voorhees")!.statuses.shaken = 2;
    }, (s) => view(s).enemies.find((e) => (e.enemy as string) === "julian_voorhees")!.traits!.find((t) => t.n !== undefined)!.n!, (s) => view(s).legal.find((l) => l.action.t === "endTurn" && l.action.payload !== "")!.key],
    ["union_hall_the_last_rally", (s) => { enc(s).turnState.played = 3; exposed(s); }, signOf, (s) => keyOf(s, "jab")],
    ["bennys_envelope", (s) => { enc(s).mech!["case"] = { shown: { turn: enc(s).turn, symbols: ["boot"] } }; exposed(s); }, signOf, (s) => keyOf(s, "jab")],
    ["the_undertaker", exposed, signOf, (s) => keyOf(s, "shot_of_rye")],
    ["crates_off_the_molly_b", (s) => { enc(s).mech!["case"] = "you"; exposed(s); }, signOf, ends],
  ])("says what lands, before your Block, in %s", (room, set, says, deed) => {
    const s = begin(room, ["jab", "jab", "shot_of_rye"]);
    enc(s).player.block = 10;
    set(s);
    const lands = blowsOnYou(press(s, deed(s)).events);
    expect(lands).toContain(says(s));
    expect(says(s)).toBeGreaterThan(0);
  });
});

/** Every hit on you, before your Block. */
function blowsOnYou(events: readonly LogEntry[]): readonly number[] {
  return events.flatMap((x) => ("block" in x ? blowsOnYou(x.children) : x.e === "hit" && x.target.unit === "player" ? [x.amount] : []));
}

/** What the room did for a play. */
function roomBlows(events: readonly LogEntry[]): readonly EventBlock[] {
  return events.flatMap((x) => (!("block" in x) ? [] : x.block === "sceneAct" ? [x] : roomBlows(x.children)));
}
