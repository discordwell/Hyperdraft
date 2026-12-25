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

describe("The Last Rally on Hard", () => {
  const HAND = ["jab", "rough_up", "roundhouse", "haymaker", "cheap_shot"];
  const HEARD = HAND.slice(0, 3);

  it("hits you for the card after the third once it is done, as the cards left in your hand say by then and not before", () => {
    const three = play(begin("union_hall_the_last_rally", HAND), ...HEARD), four = play(three, "haymaker");
    expect(priced(play(begin("union_hall_the_last_rally", HAND), ...HEARD.slice(0, 2))).size).toBe(0);
    expect([...priced(three).keys()]).toEqual(["haymaker", "cheap_shot"]);
    expect([lost(begin("union_hall_the_last_rally", HAND), three), lost(three, four)]).toEqual([0, priced(three).get("haymaker")]);
    expect(lost(three, four)).toBeGreaterThan(0);
  });

  it("hears no card you spend and no favor, and starts again with the turn", () => {
    const three = play(begin("union_hall_the_last_rally", HAND), ...HEARD);
    const ask = (s: GameState): GameState => press(s, `play:${enc(s).rack![0]!.card}`).state;
    expect(priced(ask(play(begin("union_hall_the_last_rally", HAND), ...HEARD.slice(0, 2)))).size).toBe(0);
    expect(lost(three, ask(three))).toBe(0);
    const spent = press(three, view(three).legal.find((l) => l.action.t === "endTurn" && l.action.payload.includes(","))!.key).state;
    expect(lost(three, spent)).toBe(0);
    expect(priced(spent).size).toBe(0);
  });

  it("asks nothing on Regular", () => {
    const s = begin("union_hall_the_last_rally", HAND, "regular"), five = play(s, ...HAND);
    expect([lost(s, five), priced(play(s, ...HEARD)).size]).toEqual([0, 0]);
  });
});

describe("Benny's Envelope on Hard", () => {
  const HAND = ["jab", "rough_up", "snoop", "cheap_shot", "mop_the_floor", "peephole"];
  const at = (difficulty?: "regular"): GameState => begin("bennys_envelope", HAND, difficulty);

  it("hits you for a card with a symbol you have played this turn, as that card says from then on", () => {
    const boot = play(at(), "jab"), again = play(boot, "rough_up");
    expect([priced(at()).size, [...priced(boot).keys()]]).toEqual([0, ["rough_up", "cheap_shot"]]);
    expect([lost(at(), boot), lost(boot, again)]).toEqual([0, priced(boot).get("rough_up")]);
    expect(lost(boot, again)).toBeGreaterThan(0);
  });

  it("takes no wild for one, nor a card you spend, and forgets them with the turn", () => {
    const wild = play(at(), "mop_the_floor");
    expect([priced(wild).size, lost(wild, play(wild, "peephole"))]).toEqual([0, 0]);
    const snoop = view(at()).hand.find((h) => (h.card as string) === "snoop")!.uid;
    const boot = play(at(), "jab");
    const spent = press(boot, view(boot).legal.find((l) => l.action.t === "endTurn" && l.action.payload.includes(`${snoop}`))!.key).state;
    expect([lost(boot, spent), priced(spent).size]).toEqual([0, 0]);
  });

  it("asks nothing on Regular", () => {
    const s = at("regular"), two = play(s, "jab", "rough_up");
    expect([lost(s, two), priced(play(s, "jab")).size]).toEqual([0, 0]);
  });
});

describe("The Undertaker on Hard", () => {
  const HAND = ["jab", "two_fingers", "shot_of_rye", "snoop"];
  const at = (difficulty?: "regular"): GameState => begin("the_undertaker", HAND, difficulty);

  it("hits you for a card that costs nothing, for one that costs nothing only now too, and for no other", () => {
    expect([[...priced(at()).keys()], lost(at(), play(at(), "jab"))]).toEqual([["two_fingers", "shot_of_rye"], 0]);
    // As it comes back when a step fills, or out of somebody's hands.
    const free = at();
    enc(free).piles.hand[0] = { ...enc(free).piles.hand[0]!, free: true };
    for (const [s, card] of [[at(), "two_fingers"], [free, "jab"]] as const) {
      expect(lost(s, play(s, card))).toBe(priced(s).get(card));
      expect(lost(s, play(s, card))).toBeGreaterThan(0);
    }
  });

  it("hits you for none you spend and for no favor", () => {
    const s = at(), rye = view(s).hand.find((h) => (h.card as string) === "shot_of_rye")!.uid;
    expect(lost(s, press(s, `play:${enc(s).rack![0]!.card}`).state)).toBe(0);
    expect(lost(s, press(s, view(s).legal.find((l) => l.action.t === "endTurn" && l.action.payload.includes(`${rye}`))!.key).state)).toBe(0);
  });

  it("asks nothing on Regular", () => {
    const s = at("regular");
    expect([lost(s, play(s, "two_fingers")), priced(s).size]).toEqual([0, 0]);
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
