// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof
// of no question fails, and an answer the engine belies fails by the question's own words. As Last Train's
// (games/last-train/test/wiki-questions.test.ts), each proof plays the contrast too.
//
// A fight's answer is played through `runExample`. A run's (what a Rest heals, what the Shop asks, where a trophy comes
// from) is read off runs of the real pack, walked by core's own steps (`holds`). What a sign looks like is the client's:
// its half of those answers is client/test/wiki.test.tsx's, "the signs the answers name", and the engine's half is here.

import { describe, expect, it } from "vitest";
import type { Action, ActNo, CaseId, Check, DeckEntry, Difficulty, EnemyDef, ExampleSetup, ExampleStep, GameState, Json, MechAction, MechCheck, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, cloneState, createLog, encSim, enemyMaxHp, finishEncounter, initialRun, legalActions, makeMap, newRun, observe, ownStatus, relicPool, relicText, removalPrice, runExample, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { ACT_THREE_THINGS } from "../content/act3/things.ts";
import { BAG, fightId, trophyId } from "../content/keys.ts";
import { FREE_CARDS } from "../mechanics/cage/bag-words.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { terms } from "../wiki/terms.ts";

type Step = ExampleStep<MechCheck, MechAction>;
type Play = { readonly setup: ExampleSetup; readonly script: readonly Step[] };
/** `says` is the way the answer goes, held against its first word; `shows` says in a line what is played; `holds` is what is read off the run or the pack. */
type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly plays: readonly Play[]; readonly holds?: () => void };

const card = (label: string, key: KindKey): DeckEntry => ({ label, card: kindId(key), upgraded: false });
/** A room of the pack on Regular, the deck drawn in its listed order, five a turn. */
const fight = (room: ExampleSetup["case"], enemies: Readonly<Record<string, number>>, deck: readonly DeckEntry[]): ExampleSetup => ({ case: room, difficulty: "regular", hp: 70, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies });
/** One Hall Moth: nerve 8, push 4. */
const TENANT = (deck: readonly DeckEntry[]): ExampleSetup => fight(pieceCaseId({ key: "tenant" }), { Moth: 1 }, deck);
/** Four Lab Specimens, which run in one at a time: nerve 9, push 3 and 1 more for each other in the cage, a hit of 3 and then 2 twice. */
const LAB = (deck: readonly DeckEntry[]): ExampleSetup => fight(pieceCaseId({ key: "a2_lab" }), { S1: 1, S2: 2, S3: 3, S4: 4 }, deck);
/** Two Clerks, who run in one at a time: nerve 12, push 4. Each cuts for 1 for a card left in his hand as the turn ends. The room's bonus pays 5 beside the cells where neither got out. */
const FILED = 5;
const CLERKS = (deck: readonly DeckEntry[]): ExampleSetup => fight(pieceCaseId({ key: "a2_filing" }), { C1: 1, C2: 2 }, deck);
const play = (c: string, target: string | null = null): Step => ({ act: { do: "play", card: c, target } });
const end = (payload: "press" | "hold" = "press"): Step => ({ act: { do: "endTurn", payload } });
const DUCKS = (n: number): readonly DeckEntry[] => Array.from({ length: n }, (_, i) => card(`Duck${i + 1}`, "duck"));
const seen = (at: string, is: Json): MechCheck => ({ check: "observed", id: CAGE, at, is });
const events = (...are: string[]): MechCheck => ({ check: "events", id: CAGE, are });
/** The thing at a place in board order: its Fright, panic and push, and whether it is in the cage. */
const thing = (n: number, t: { readonly fright?: number; readonly panic?: number; readonly push?: number; readonly inCage?: boolean }): MechCheck[] => Object.entries(t).map(([k, v]) => seen(`things.${n}.${k}`, v as Json));
const now = (...checks: (Check | MechCheck)[]): Step => ({ expect: checks });
const hp = (is: number): Check => ({ check: "hp", is });
const gold = (is: number): Check => ({ check: "gold", is });
const intent = (actor: string, is: string): Check => ({ check: "intent", actor, is });
const board = (...are: string[]): Check => ({ check: "enemies", are });
const WON: Check = { check: "ended", result: "victory" };
/** Cards of one kind, labelled in order: "Duck1", "Duck2". */
const some = (n: number, label: string, key: KindKey): DeckEntry[] => Array.from({ length: n }, (_, i) => card(`${label}${i + 1}`, key));
const room = (key: string): CaseId => pieceCaseId({ key });

// ---- a run of the pack, walked by core's own steps ----------------------------------------------------------------------

const DECK = game.content.cards;
const inFight = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`no fight: ${s.screen.screen}`);
  return s.screen.enc;
};
/** One action of the kinds legal now, taken. */
function take(s: GameState, is: (a: Action) => boolean): GameState {
  const legal = legalActions(game, s);
  const l = legal.find((x) => is(x.action));
  if (l === undefined) throw new Error(`none of ${legal.map((x) => x.key).join(" ")}`);
  const r = step(game, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${l.key} was refused`);
  return r.state;
}
/** A run gone on to an act's first stop of a kind, from the stop before it: `with` changes the run before he goes. */
function onto(kind: string, opts: { readonly n?: number; readonly difficulty?: Difficulty; readonly with?: (run: RunState) => void } = {}): GameState {
  const s = cloneState(newRun(game, { seed: seed(opts.n ?? 7), difficulty: opts.difficulty ?? "regular" }));
  const map = s.run.map!;
  const stop = map.stops.find((x) => x.kind === kind)!;
  const before = map.stops.find((x) => x.to.includes(stop.id))!;
  map.at = before.id;
  map.taken.push(before.id);
  s.run.day = stop.row + 1;
  s.run.closed.push(room("lockers"));
  // The Fight is one with no bonus of its own, so what it pays is a plain fight's.
  if (kind === "fight") map.dealt = { [stop.id]: room("pair") };
  s.screen = { screen: "board" };
  opts.with?.(s.run);
  return take(s, (a) => a.t === "travel" && a.stop === stop.id);
}
/** The fight a run stands in, won: every thing of it in one cell of one head, so its cells pay 1. */
function won(s: GameState): GameState {
  const state = cloneState(s);
  const es = encSim({ game, state, log: createLog(false) });
  (es.enc.mech![CAGE] as unknown as CageState).cells = [{ heads: 1, kinds: [es.enc.enemies[0]!.enemy as string], classes: ["safe"], row: 1, hundred: false }];
  es.enc.outcome = "victory";
  finishEncounter(es);
  return state;
}
/** An act's boss begun, at this much health. */
function atBoss(act: ActNo, difficulty: Difficulty, health: number): GameState {
  const s = cloneState(newRun(game, { seed: seed(7), difficulty }));
  s.run.act = act;
  s.run.map = makeMap(game, s.run, act);
  s.run.map.at = s.run.map.stops.find((x) => x.kind === LAST_STOP)?.id ?? null;
  s.run.hp = health;
  s.run.closed.push(room("lockers"));
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: bossCase(game, s.run), soured: false, street: null });
  return s;
}
/** The reward's choices in the order they come, each passed over, and the state past them. */
function rewards(s: GameState): { readonly offers: readonly { readonly choice: string; readonly n: number }[]; readonly after: GameState } {
  const offers: { choice: string; n: number }[] = [];
  let st = s;
  while (st.screen.screen === "reward") {
    const c = st.screen.queue[0]!;
    offers.push({ choice: "opening" in c && c.opening === true ? "opening" : c.choice, n: c.options.length });
    const before = st;
    st = take(st, (a) => a.t === "skipCard" || a.t === "leaveRelic");
    if (st === before) throw new Error("the reward does not go on");
  }
  return { offers, after: st };
}
const ACTS = game.content.acts;
const LAST_ACT = Math.max(...ACTS.map((a) => a.act));
const THINGS = Object.values(game.content.enemies as Readonly<Record<string, EnemyDef>>);
const firstAct = (e: EnemyDef): number => (e.acts.length === 0 ? 0 : Math.min(...e.acts));
/** The things a player of the first acts meets, which the wiki has pages for. */
const TOLD = THINGS.filter((e) => firstAct(e) < LAST_ACT);
const opsOf = (e: EnemyDef) => e.pattern.actions.flatMap((a) => a.effect as readonly { readonly op: string; readonly ev?: string }[]);
/** How many cards of the deck stand better than they started. */
const better = (s: GameState): number => Object.values(s.run.deck).filter((c) => c.tier > 0).length;
/** An answer by its question's id. */
const comesId = (key: string): string => `${key.replaceAll("_", "-")}-comes`;
const answer = (id: string): string => Object.values(QUESTIONS).flat().find((x) => x.id === id)!.a;

const HELLOS = [card("Hello1", "hello"), card("Hello2", "hello"), card("Bars1", "put_up_bars")];
const HELLO_AND_SURPRISE = [card("Surprise", "surprise"), card("Hello", "hello"), card("Bars1", "put_up_bars")];

/** The last boss's first hit, with nothing over in the bag. */
const GATE_HIT = ACT_THREE_THINGS.gate_one.moves[0].hit;

const PROOFS: Readonly<Record<string, Proof>> = {
  "break-exact": {
    says: "fact",
    shows: "Hello, Everybody! twice brings the Hall Moth to exactly its nerve: no panic, its own push. Surprise! and one Hello go 2 past it: 2 panic, 2 more push.",
    plays: [
      { setup: TENANT(HELLOS), script: [play("Hello1"), now(...thing(0, { fright: 4, inCage: false })), play("Hello2"), now(...thing(0, { fright: 8, panic: 0, push: 4, inCage: true }))] },
      { setup: TENANT(HELLO_AND_SURPRISE), script: [play("Surprise", "Moth"), play("Hello"), now(...thing(0, { fright: 10, panic: 2, push: 6, inCage: true }))] },
    ],
  },
  "nerve-numbers": {
    says: "fact",
    shows: "10 Fright on the Night Guard leaves 4 of its 14 nerve, and 4 more break it. The example's 34 is the nerve a thing of the pack starts with, and its push is its own.",
    plays: [
      {
        setup: fight(fightId("guards"), { G1: 1, G2: 2 }, [card("Bars", "put_up_bars"), card("Surprise", "surprise"), ...some(2, "Hello", "hello"), card("Duck", "duck")]),
        script: [play("Bars"), play("Surprise", "G1"), play("Hello1"), now(...thing(0, { fright: 10, push: 5, inCage: false }), { check: "enemyHp", enemy: "G1", is: 4 }), play("Hello2"), now(board("G2"), seen("bars", 0))],
      },
      { setup: fight(room("room_096"), { Big: 1, G: 2 }, some(5, "Duck", "duck")), script: [now(...thing(0, { fright: 0, push: 13 }), { check: "enemyHp", enemy: "Big", is: 34 })] },
    ],
    holds: () => expect(answer("nerve-numbers")).toContain("at 10/34 it takes 24 more"),
  },
  "break-many": {
    says: "fact",
    shows: "Three Hall Moths broken by the same card push 4 each on one cage, and one door shuts on the three.",
    plays: [
      {
        setup: fight(fightId("moths"), { Moth1: 1, Moth2: 2, Moth3: 3 }, [...HELLOS, card("Bars2", "put_up_bars"), card("Duck", "duck")]),
        script: [play("Hello1"), play("Hello2"), now(...[0, 1, 2].flatMap((n) => thing(n, { panic: 0, inCage: true })), seen("push", 12)), play("Bars1"), play("Bars2"), end(), now({ check: "ended", result: "victory" })],
      },
    ],
  },
  "past-nerve": {
    says: "no",
    shows: "4 Fright past the Hall Moth's nerve is 4 panic: it pushes 8, not its 4, and 6 bars that would have held it don't.",
    plays: [
      {
        setup: TENANT([card("Surprise1", "surprise"), card("Surprise2", "surprise"), card("Still", "hold_still"), card("Bars1", "put_up_bars")]),
        script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), now(...thing(0, { fright: 12, panic: 4, push: 8, inCage: true })), play("Still"), now(...thing(0, { panic: 0, push: 4, inCage: true }))],
      },
    ],
  },
  "loud-in-cage": {
    says: "yes",
    shows: "A Hello, Everybody! played after an exact break puts its Loud on the moth in the cage as panic. Put Up Bars, which is quiet, puts none.",
    plays: [
      {
        setup: TENANT([card("Hello1", "hello"), card("Hello2", "hello"), card("Bars1", "put_up_bars"), card("Hello3", "hello")]),
        script: [play("Hello1"), play("Hello2"), play("Bars1"), now(...thing(0, { panic: 0, push: 4, inCage: true })), play("Hello3"), now(events("panicked:2/Hello3"), ...thing(0, { panic: 2, push: 6, inCage: true }))],
      },
    ],
  },
  "bag-size": {
    says: "fact",
    shows: `At the last boss, a deck of ${FREE_CARDS} meets its own first hit, and one of ${FREE_CARDS + 3} meets it 3 harder.`,
    plays: [0, 3].map((over) => ({
      setup: { ...fight(room("a3_gate"), { B: 1 }, DUCKS(FREE_CARDS + over)), act: 3 as const },
      script: [now({ check: "status", unit: "B", status: ownStatus(BAG), is: over }), end(), now(hp(70 - GATE_HIT - over))],
    })),
  },
  "bag-lower": {
    says: "fact",
    shows: "The Shop takes a card out for prize money, and the deck has one fewer. A card skipped leaves it as it is. Lose Count played on the boss leaves what he counted.",
    plays: [
      {
        setup: { ...fight(room("a3_gate"), { B: 1 }, [card("Lose", "lose_count"), ...DUCKS(FREE_CARDS + 1)]), act: 3 },
        script: [now({ check: "status", unit: "B", status: ownStatus(BAG), is: 2 }), play("Lose", "B"), now({ check: "status", unit: "B", status: ownStatus(BAG), is: 2 })],
      },
    ],
    holds: () => {
      const cards = (s: GameState): number => Object.keys(s.run.deck).length;
      const shop = onto("shop", { with: (run) => void (run.gold = 60) });
      const out = take(shop, (a) => a.t === "removeCard");
      expect([cards(out) - cards(shop), out.run.gold < shop.run.gold]).toEqual([-1, true]);
      const paid = won(onto("fight"));
      expect(cards(take(paid, (a) => a.t === "skipCard"))).toBe(cards(paid));
    },
  },
  "commentary-loud": {
    says: "fact",
    shows: "Reaction Shot, quiet, frightens the moth 2 by the trophy's Loud and draws nothing. Hype Man, loud by itself, frightens it 5 more and draws one.",
    plays: [
      {
        setup: { ...TENANT([card("Shot", "reaction_shot"), card("Man", "hype_man"), ...DUCKS(8)]), relics: [trophyId("commentary")] },
        script: [play("Shot"), now(...thing(0, { fright: 2 }), { check: "hand", is: ["Man", "Duck1", "Duck2", "Duck3"] }), play("Man"), now(...thing(0, { fright: 7 }), { check: "hand", is: ["Duck1", "Duck2", "Duck3", "Duck4"] })],
      },
    ],
  },
  "hits-count": {
    says: "fact",
    shows: "Over Your Shoulder on a Thing in the Wall that takes 3 more Fright when aimed at lands that twice and its Loud 1 once, and Got You Again counts the five aims before it. Under Megaphone on a thing that gives Hype, his Hype lands twice and the thing gives it twice.",
    plays: [
      {
        setup: fight(pieceCaseId({ key: "padded" }), { Y: 1 }, [card("Peek", "peekaboo"), card("Shoulder", "over_shoulder"), card("Again", "got_you"), card("Duck", "duck"), card("Bars", "put_up_bars")]),
        script: [
          play("Peek", "Y"),
          now(...thing(0, { fright: 6 })),
          // Twice: its 3 Jittery and 4; then Loud 1.
          play("Shoulder", "Y"),
          now(...thing(0, { fright: 6 + 2 * (3 + 4) + 1 })),
          // Its 3 Jittery, 4, and 4 for each of the five times before it; then Loud 1.
          play("Again", "Y"),
          now(...thing(0, { fright: 21 + 3 + 4 + 4 * 5 + 1 })),
        ],
      },
      {
        setup: fight(pieceCaseId({ key: "room_096" }), { Y: 1, G: 2 }, [card("Thumb", "thumbnail"), card("Mega", "megaphone"), card("Shoulder", "over_shoulder"), card("Duck", "duck"), card("Bars", "put_up_bars")]),
        script: [
          play("Thumb", "Y"),
          play("Mega"),
          now(...thing(0, { fright: 7 }), seen("hype", 2)),
          // His 2 Hype and 4, which the thing pays 1 for; then his 3 and 4, paid 1 again; then Loud 1.
          play("Shoulder", "Y"),
          now(...thing(0, { fright: 7 + (2 + 4) + (3 + 4) + 1 }), seen("hype", 4)),
        ],
      },
    ],
  },
  "calm-stays": {
    says: "no",
    shows: "Duck and then Hold Still on a moth 4 past its nerve: half its panic, then none, and it is in the cage all the while.",
    plays: [
      {
        setup: TENANT([card("Surprise1", "surprise"), card("Surprise2", "surprise"), card("Duck", "duck"), card("Still", "hold_still"), card("Bars1", "put_up_bars")]),
        script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), play("Duck"), now(...thing(0, { panic: 2, inCage: true })), play("Still"), now(...thing(0, { fright: 8, panic: 0, inCage: true }))],
      },
    ],
  },
  "fright-stays": {
    says: "no",
    shows: "Surprise! on a Night Guard leaves 6 on it and 1 on the other, there still on the next turn, and two more break it. SCP-914's dial, on 1:1 again, takes the 6 on it off.",
    plays: [
      {
        setup: fight(fightId("guards"), { G1: 1, G2: 2 }, [card("Surprise1", "surprise"), ...some(4, "Duck", "duck"), card("Surprise2", "surprise"), card("Surprise3", "surprise"), ...some(3, "Bars", "put_up_bars")]),
        script: [play("Surprise1", "G1"), end(), now({ check: "turn", is: 2 }, ...thing(0, { fright: 6 }), ...thing(1, { fright: 1 })), play("Bars1"), play("Bars2"), play("Surprise2", "G1"), now(...thing(0, { inCage: false })), play("Surprise3", "G1"), now(board("G2"), seen("bars", 0))],
      },
      { setup: fight(room("a2_clockworks"), { Clock: 1, Copy: 2 }, [card("Surprise", "surprise"), ...some(30, "Duck", "duck")]), script: [play("Surprise", "Clock"), end(), ...[5, 10, 15, 20].flatMap((n) => [play(`Duck${n}`), play(`Duck${n + 1}`), play(`Duck${n + 2}`), end()]), now(...thing(0, { fright: 6 }), intent("Clock", "1:1: mends 6")), end(), now(...thing(0, { fright: 0 }))] },
    ],
    // "A few things": those of the first acts whose own moves mend them.
    holds: () => expect(TOLD.filter((e) => opsOf(e).some((o) => o.op === "mend")).map((e) => e.name)).toEqual(["SCP-914"]),
  },
  "ran-in-alone": {
    says: "fact",
    shows: "A moth, and no card aimed at it: Go Viral's Loud 4 twice runs it in, Air Horn's 3 on every loose thing three times does, and Cold Spot's Chills do on the turns after. Short of its nerve it stays loose. Of three moths, two that nobody has frightened go in behind the one that runs.",
    plays: [
      { setup: TENANT([...some(2, "Viral", "go_viral"), ...some(3, "Duck", "duck")]), script: [play("Viral1"), now(...thing(0, { fright: 4, inCage: false })), play("Viral2"), now(...thing(0, { fright: 8, inCage: true }))] },
      { setup: TENANT([...some(3, "Horn", "air_horn"), ...some(2, "Duck", "duck")]), script: [play("Horn1"), play("Horn2"), now(...thing(0, { fright: 6, inCage: false })), play("Horn3"), now(...thing(0, { fright: 9, inCage: true }))] },
      {
        setup: TENANT([...some(2, "Cold", "cold_spot"), ...some(12, "Duck", "duck")]),
        script: [play("Duck1"), play("Duck2"), play("Cold1"), play("Cold2"), now(...thing(0, { inCage: false })), end(), play("Duck4"), now(...thing(0, { inCage: false })), end(), now(...thing(0, { inCage: false })), play("Duck9"), now(...thing(0, { inCage: true }))],
      },
      { setup: fight(fightId("moths"), { M1: 1, M2: 2, M3: 3 }, [...some(2, "Surprise", "surprise"), ...some(3, "Duck", "duck")]), script: [play("Surprise1", "M1"), play("Surprise2", "M1"), now(...[1, 2].flatMap((n) => thing(n, { fright: 2, inCage: true })))] },
    ],
  },
  "caged-hurt": {
    says: "fact",
    shows: "One thing in the cage, three loose. The door shuts: only the loose three hit, then and the turn after. The door held: the same, and the price. The cage bursts: all four hit that same turn. While it is in the cage no health goes.",
    plays: [
      {
        setup: LAB([card("Hello", "hello"), card("Surprise", "surprise"), card("Bars", "put_up_bars"), ...some(12, "Quiet", "wait_for_it")]),
        script: [play("Hello"), play("Surprise", "S1"), play("Bars"), now(...thing(0, { inCage: true }), hp(70), intent("S2", "Nip 3")), end(), now(hp(70 - 9), board("S2", "S3", "S4"), intent("S2", "Bite and Hold On 2x2")), end(), now(hp(61 - 12))],
      },
      {
        setup: LAB([card("Hello", "hello"), card("Surprise", "surprise"), card("Viral", "go_viral"), card("Bars", "put_up_bars"), ...some(6, "Quiet", "wait_for_it")]),
        script: [play("Hello"), play("Surprise", "S1"), play("Bars"), now(...thing(0, { inCage: true })), end(), now(board("S2", "S3", "S4"), hp(70 - 9))],
      },
      {
        setup: LAB([card("Hello", "hello"), card("Surprise", "surprise"), ...some(8, "Quiet", "wait_for_it")]),
        script: [play("Hello"), play("Surprise", "S1"), now(...thing(0, { inCage: true, push: 4 })), end("hold"), now(board("S2", "S3", "S4"), hp(70 - 2 * 4 - 9))],
      },
      {
        setup: LAB([card("Hello", "hello"), card("Surprise", "surprise"), ...some(8, "Quiet", "wait_for_it")]),
        script: [play("Hello"), play("Surprise", "S1"), end(), now(board("S1", "S2", "S3", "S4"), ...thing(0, { inCage: false }), hp(70 - 4 - 9))],
      },
    ],
  },
  "two-at-once": {
    says: "fact",
    shows: "Two Clerks behind one door pay 4, one at a time 2. Both in the cage push 8, their two pushes, where one pushed 4, so the bars that held one are short for both.",
    plays: [
      { setup: CLERKS([...some(3, "Hello", "hello"), ...some(2, "Bars", "put_up_bars")]), script: [play("Hello1"), play("Hello2"), play("Hello3"), play("Bars1"), now(seen("push", 8), seen("bars", 6), seen("door.short", 2)), play("Bars2"), end(), now(WON, gold(4 + FILED))] },
      {
        setup: CLERKS([card("Found", "found_you"), card("Hello", "hello"), card("Bars1", "put_up_bars"), ...some(2, "Duck", "duck"), card("Surprise2", "surprise"), ...some(2, "More", "put_up_bars"), card("Duck3", "duck"), card("Duck4", "duck")]),
        script: [play("Found", "C1"), play("Hello"), play("Bars1"), now(seen("push", 4), seen("bars", 6)), end(), now(board("C2")), play("More1"), play("More2"), play("Surprise2", "C2"), end(), now(WON, gold(2 + FILED))],
      },
    ],
  },
  "bars-needed": {
    says: "fact",
    shows: "A moth with no panic pushes 4 and 4 bars shut the door on it. With 2 panic it pushes 6 and 6 bars do. With 4 it pushes 8 and 6 are 2 short. Two Clerks push both their pushes.",
    plays: [
      { setup: TENANT([...HELLOS.slice(0, 2), card("Still", "hold_still"), ...some(2, "Duck", "duck")]), script: [play("Hello1"), play("Hello2"), play("Still"), now(seen("push", 4), seen("bars", 4)), end(), now(WON)] },
      { setup: TENANT([...HELLO_AND_SURPRISE, ...some(2, "Quiet", "wait_for_it")]), script: [play("Surprise", "Moth"), play("Hello"), play("Bars1"), now(...thing(0, { panic: 2 }), seen("push", 6), seen("bars", 6)), end(), now(WON)] },
      { setup: TENANT([...some(2, "Surprise", "surprise"), card("Bars1", "put_up_bars"), ...some(7, "Quiet", "wait_for_it")]), script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), play("Bars1"), now(...thing(0, { panic: 4 }), seen("push", 8), seen("door.short", 2)), end(), now(...thing(0, { inCage: false }))] },
      { setup: CLERKS([...some(3, "Hello", "hello"), ...some(2, "Duck", "duck")]), script: [play("Hello1"), play("Hello2"), play("Hello3"), now(seen("push", 4 + 4))] },
    ],
  },
  "bars-stay": {
    says: "fact",
    shows: "6 bars over an empty cage stand on the next turn. A door takes all 18 of its bars, and what a burst lets out breaks 6 with its hit for 6.",
    plays: [
      { setup: TENANT([card("Bars1", "put_up_bars"), ...some(9, "Quiet", "wait_for_it")]), script: [play("Bars1"), now(seen("bars", 6)), end(), now({ check: "turn", is: 2 }, seen("bars", 6))] },
      { setup: LAB([...some(2, "Surprise", "surprise"), ...some(3, "Bars", "put_up_bars")]), script: [play("Surprise1", "S1"), play("Surprise2", "S1"), play("Bars1"), play("Bars2"), play("Bars3"), now(seen("bars", 18), seen("push", 6)), end(), now(board("S2", "S3", "S4"), seen("bars", 0))] },
      { setup: TENANT([...some(2, "Surprise", "surprise"), card("Bars1", "put_up_bars"), ...some(7, "Quiet", "wait_for_it")]), script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), play("Bars1"), end(), now(seen("bars", 0), hp(70))] },
    ],
  },
  "bars-short": {
    says: "fact",
    shows: "A thing pushing 8 on 6 bars. Held, the door costs 2 health for each of the 2 short and shuts. Left, the cage bursts: a moth is out at 4, half its nerve of 8, and hits for 6 where its Batter is 4.",
    plays: [
      { setup: LAB([...some(2, "Surprise", "surprise"), card("Hello", "hello"), card("Bars1", "put_up_bars"), ...some(6, "Quiet", "wait_for_it")]), script: [play("Surprise1", "S1"), play("Surprise2", "S1"), play("Hello"), play("Bars1"), now(seen("push", 8), seen("door.short", 2)), end("hold"), now(board("S2", "S3", "S4"), hp(70 - 2 * 2 - 9))] },
      { setup: TENANT([...some(2, "Surprise", "surprise"), ...some(8, "Quiet", "wait_for_it")]), script: [now(intent("Moth", "Batter 4")), play("Surprise1", "Moth"), play("Surprise2", "Moth"), end(), now(...thing(0, { fright: 4, panic: 0, inCage: false }), hp(70 - 6))] },
    ],
  },
  "hold-or-burst": {
    says: "fact",
    shows: "2 bars short, holding costs 4 health and the moth is gone (the room's bonus then heals 7); 8 short, it costs 16, where the burst costs its hit of 6, and the moth is loose again to be caught, its next hit half again as hard.",
    plays: [
      { setup: { ...TENANT([...some(2, "Surprise", "surprise"), card("Bars1", "put_up_bars"), ...some(2, "Quiet", "wait_for_it")]), hp: 50 }, script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), play("Bars1"), now(seen("door.hold", 4)), end("hold"), now(WON, hp(50 - 4 + 7))] },
      { setup: TENANT([...some(2, "Surprise", "surprise"), ...some(8, "Quiet", "wait_for_it")]), script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), now(seen("door.hold", 16)), end(), now(hp(64), ...thing(0, { inCage: false }), intent("Moth", "Dive at the Light 9"))] },
    ],
  },
  "all-out": {
    says: "fact",
    shows: "Three moths push 12 on 6 bars, and the burst lets out all three. 12 bars, or the door held, shut all three in.",
    plays: [
      { setup: fight(fightId("moths"), { M1: 1, M2: 2, M3: 3 }, [...HELLOS, ...some(7, "Duck", "duck")]), script: [play("Hello1"), play("Hello2"), play("Bars1"), now(seen("push", 12)), end(), now(board("M1", "M2", "M3"), ...[0, 1, 2].flatMap((n) => thing(n, { inCage: false })))] },
      { setup: fight(fightId("moths"), { M1: 1, M2: 2, M3: 3 }, [...HELLOS, card("Bars2", "put_up_bars"), card("Duck", "duck")]), script: [play("Hello1"), play("Hello2"), play("Bars1"), play("Bars2"), end(), now(WON)] },
      { setup: fight(fightId("moths"), { M1: 1, M2: 2, M3: 3 }, [...HELLOS, ...some(2, "Duck", "duck")]), script: [play("Hello1"), play("Hello2"), play("Bars1"), end("hold"), now(WON, hp(70 - 2 * 6))] },
    ],
  },
  "block-bars": {
    says: "no",
    shows: "Behind 7 Block a moth that got out still breaks 6 bars.",
    plays: [
      { setup: TENANT([...some(2, "Surprise", "surprise"), card("Bars1", "put_up_bars"), ...some(7, "Cover", "take_cover")]), script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), play("Bars1"), play("Cover1"), now({ check: "block", is: 7 }), end(), now(seen("bars", 0), hp(70))] },
    ],
  },
  "no-dodge": {
    says: "fact",
    shows: "The moth's Batter takes 4 health, none behind 5 Block, none on the turn a prize takes its move, and none once a door shuts on it. No card or trophy of the pack says a hit is dodged.",
    plays: [
      { setup: TENANT(some(10, "Bars", "put_up_bars")), script: [end(), now(hp(66))] },
      { setup: TENANT(some(10, "Duck", "duck")), script: [play("Duck1"), end(), now(hp(70))] },
      { setup: TENANT([card("Prize", "prize"), ...some(9, "Bars", "put_up_bars")]), script: [play("Prize", "Moth"), end(), now(hp(70), { check: "turn", is: 2 }), end(), now(hp(64))] },
      { setup: TENANT([...HELLOS.slice(0, 2), ...some(2, "Bars", "put_up_bars"), card("Duck", "duck")]), script: [play("Hello1"), play("Hello2"), play("Bars1"), play("Bars2"), end(), now(WON, hp(70))] },
    ],
    holds: () => {
      const words = [...Object.values(game.content.cards).flatMap((c) => [c.name, ...(c.type === "junk" ? [] : [JSON.stringify(c.base.effect), JSON.stringify(c.upgraded.effect)])]), ...Object.values(game.content.relics).map((r) => relicText({ game, combat: null }, r))];
      expect(words.filter((w) => /dodge|evade|miss(es)? you/i.test(w))).toEqual([]);
    },
  },
  "loud-who": {
    says: "fact",
    shows: "Surprise! aimed at one thing lands its Loud 1 on all four, the caged one among them. Under the Bed, aimed and quiet, reaches its own thing alone (Duck comes first, so that its Chills wait for the next turn).",
    plays: [
      {
        setup: LAB([...some(3, "Surprise", "surprise"), card("Bed", "under_bed"), card("Duck", "duck")]),
        script: [play("Duck"), play("Bed", "S1"), now(...thing(0, { fright: 2 }), ...thing(1, { fright: 0 }), ...thing(2, { fright: 0 })), play("Surprise1", "S1"), now(...thing(0, { fright: 8 }), ...thing(1, { fright: 1 }), ...thing(2, { fright: 1 })), play("Surprise2", "S1"), now(...thing(0, { fright: 14, inCage: true })), play("Surprise3", "S2"), now(...thing(0, { fright: 15, panic: 6 }), ...thing(1, { fright: 8 }), ...thing(2, { fright: 3 }))],
      },
    ],
  },
  "quiet-or-loud": {
    says: "fact",
    shows: "Hype Man, Loud 3, puts 3 on each of three loose moths, and Wait For It, quiet, puts none. With a moth in the cage Hype Man puts 3 panic on it, and Wait For It none.",
    plays: [
      { setup: fight(fightId("moths"), { M1: 1, M2: 2, M3: 3 }, [card("Quiet", "wait_for_it"), card("Loud", "hype_man"), ...some(3, "Duck", "duck")]), script: [play("Quiet"), now(...[0, 1, 2].flatMap((n) => thing(n, { fright: 0 }))), play("Loud"), now(...[0, 1, 2].flatMap((n) => thing(n, { fright: 3 })))] },
      { setup: TENANT([...HELLOS.slice(0, 2), card("Quiet", "wait_for_it"), card("Loud", "hype_man"), card("Duck", "duck")]), script: [play("Hello1"), play("Hello2"), play("Quiet"), now(...thing(0, { panic: 0, push: 4, inCage: true })), play("Loud"), now(...thing(0, { panic: 3, push: 7 }))] },
    ],
  },
  "loud-three": {
    says: "fact",
    shows: "Hype Man's Loud 3 and three Loud 1 cards each put 3 on both Night Guards, and Air Horn and Wall of Sound give the same after either. Under Speaker Stack Hype Man's puts up 3 bars and the three none; under Make Some Noise! his lands twice and theirs once.",
    plays: [
      { setup: fight(fightId("guards"), { G1: 1, G2: 2 }, [card("Loud", "hype_man"), card("Wall", "wall_of_sound"), card("Horn", "air_horn"), ...some(2, "Duck", "duck")]), script: [play("Loud"), now(...thing(0, { fright: 3 }), ...thing(1, { fright: 3 }), seen("noise", 3)), play("Wall"), now(seen("bars", 6 + 2 * 3)), play("Horn"), now(...thing(0, { fright: 3 + 3 + 3 * 3 }))] },
      {
        setup: fight(fightId("guards"), { G1: 1, G2: 2 }, [...some(3, "Soft", "turn_it_up"), card("Wall", "wall_of_sound"), card("Horn", "air_horn"), ...some(5, "Duck", "duck")]),
        script: [play("Soft1"), play("Soft2"), play("Soft3"), now(...thing(0, { fright: 3 }), ...thing(1, { fright: 3 }), seen("noise", 3)), play("Wall"), now(seen("bars", 6 + 2 * 3)), play("Horn"), now(...thing(0, { fright: 3 + 3 + 3 * 3 }))],
      },
      ...([["speaker_stack", 2, [4 + 3, 4], [2 + 3, 2 + 3]], ["make_noise", 6, [0, 0], [6 + 6, 6 + 3]]] as const).flatMap(([power, own, bars, fright]) => [
        { setup: fight(fightId("guards"), { G1: 1, G2: 2 }, [card("Power", power), card("Loud", "hype_man"), ...some(8, "Duck", "duck")]), script: [play("Power"), now(...thing(0, { fright: own })), play("Loud"), now(...thing(0, { fright: fright[0] }), seen("bars", bars[0]))] },
        { setup: fight(fightId("guards"), { G1: 1, G2: 2 }, [card("Power", power), ...some(3, "Soft", "turn_it_up"), ...some(6, "Duck", "duck")]), script: [play("Power"), play("Soft1"), play("Soft2"), play("Soft3"), now(...thing(0, { fright: fright[1] }), seen("bars", bars[1]))] },
      ]),
    ],
  },
  "when-calm": {
    says: "fact",
    shows: "A moth pushing 8, 4 of it panic. Hold Still last of all: push 4, no panic left. Hold Still first and Hello, Everybody! after it: 2 panic again, push 6. Duck takes half: 2 panic, 2 bars less.",
    plays: [
      { setup: TENANT([...some(2, "Surprise", "surprise"), card("Hello", "hello"), card("Still", "hold_still"), card("Duck", "duck")]), script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), play("Hello"), now(...thing(0, { panic: 6 }), seen("push", 10)), play("Still"), now(...thing(0, { panic: 0 }), seen("push", 4))] },
      { setup: TENANT([...some(2, "Surprise", "surprise"), card("Hello", "hello"), card("Still", "hold_still"), card("Duck", "duck")]), script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), play("Still"), now(seen("push", 4)), play("Hello"), now(...thing(0, { panic: 2 }), seen("push", 6))] },
      { setup: TENANT([...some(2, "Surprise", "surprise"), card("Duck", "duck"), ...some(2, "Bars", "put_up_bars")]), script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), now(seen("push", 8)), play("Duck"), now(...thing(0, { panic: 2 }), seen("push", 6))] },
    ],
  },
  "next-move": {
    says: "fact",
    shows: "What each thing's sign says is what it then does: the Office Chair hits for its 5 while the Third Chair winds up, then the 18 and the 5 they said take 23, and then the Night Guard's 15, the Third Chair's 4×2 and the Office Chair's 5 take 28. The example's own move is one of the first boss's, 4 twice. How the sign draws it is the client's test.",
    plays: [{ setup: fight(room("third_chair"), { Chair: 1, Office: 2, G: 3 }, some(10, "Bars", "put_up_bars")), script: [now(intent("Chair", "Stand Quite Still: winds up, and hits for 18 next turn"), intent("Office", "Roll Into 5"), intent("G", "Roll Up His Sleeves: winds up, and hits for 15 the turn after next")), end(), now(hp(65), intent("Chair", "Come Straight at You 18"), intent("Office", "Swivel 5")), end(), now(hp(42), intent("Chair", "Wheel Round 4x2"), intent("Office", "Roll Into 5"), intent("G", "Baton and Net 15")), end(), now(hp(42 - 4 * 2 - 5 - 15), intent("G", "Baton 6"))] }],
    holds: () => {
      expect(answer("next-move")).toContain("2×4 is two hits of 4");
      expect(THINGS.find((e) => e.id === "beast_grey")!.pattern.actions.flatMap((a) => a.effect)).toContainEqual({ op: "attack", amount: 4, times: 2 });
    },
  },
  "winds-up": {
    says: "fact",
    shows: "Of three moths one hits for 4 on turn one and two wind up for 10 each. Those two hit nobody that turn, and hit for 10 on the next. In Two Guards the first winds up for 15 on the next turn and the other for 15 a turn later: with the first shut in nothing comes on turn two, and the other's 15 on turn three. In the showers both hands wind up for 13, and two Ducks take 10 of the 26. In Cell Nine the second hands' words say the turn after next, and they hit on turn three.",
    plays: [
      {
        setup: fight(fightId("moths"), { M1: 1, M2: 2, M3: 3 }, some(20, "Quiet", "wait_for_it")),
        script: [now(intent("M1", "Batter 4"), intent("M2", "Circle the Light: winds up, and hits for 10 next turn")), end(), now(hp(66), intent("M2", "Drop from the Ceiling 10"), intent("M3", "Drop from the Ceiling 10"))],
      },
      {
        setup: fight(room("cell_nine"), { H1: 1, H2: 2 }, some(20, "Quiet", "wait_for_it")),
        script: [now(intent("H1", "Feel for You: winds up, and hits for 13 next turn"), intent("H2", "Feel for You: winds up, and hits for 13 the turn after next")), end(), now(intent("H1", "Grab and Pull 13")), end(), now(intent("H2", "Grab and Pull 13"))],
      },
      {
        setup: fight(fightId("guards"), { G1: 1, G2: 2 }, [card("Surprise1", "surprise"), card("Surprise2", "surprise"), card("Surprise3", "surprise"), card("Bars1", "put_up_bars"), card("Bars2", "put_up_bars"), ...some(5, "Quiet", "wait_for_it")]),
        script: [now({ check: "incoming", is: 0 }), play("Bars1"), play("Bars2"), play("Surprise1", "G1"), play("Surprise2", "G1"), play("Surprise3", "G1"), end(), now(board("G2"), hp(70), { check: "incoming", is: 0 }), end(), now(hp(70), { check: "incoming", is: 15 })],
      },
      {
        setup: fight(room("showers"), { H1: 1, H2: 2 }, some(10, "Duck", "duck")),
        script: [end(), now(hp(70), { check: "incoming", is: 26 }), play("Duck6"), play("Duck7"), end(), now(hp(54))],
      },
    ],
  },
  "move-order": {
    says: "fact",
    shows: "The Hall Monitor goes Patrol, Hall Pass, Detention and Patrol again. A Kennel Dog shows its teeth once, as it comes in, and never does that move again. Every thing of the pack goes round its moves, but SCP-096, which runs at you once you aim at it, one of the last act that the fight sets a move for, a Masked Man, whose rule has him burn a cell open once, and SCP-914, which copies you once you aim at it on 1:1.",
    plays: [
      { setup: fight(fightId("monitor"), { Big: 1, G: 2 }, some(20, "Quiet", "wait_for_it")), script: [now(intent("Big", "Patrol 11")), end(), now(intent("Big", "Hall Pass 6")), end(), now(intent("Big", "Detention 14")), end(), now(intent("Big", "Patrol 11"))] },
      {
        setup: fight(room("a3_kennels"), { Dog: 1, D: 2 }, some(30, "Quiet", "wait_for_it")),
        script: [now(intent("Dog", "Show Its Teeth 5")), end(), now(intent("Dog", "Snap 6x2")), end(), now(intent("Dog", "Lunge 11")), end(), now(intent("Dog", "Snap 6x2"))],
      },
    ],
    holds: () => {
      expect(THINGS.filter((e) => e.pattern.then.kind !== "cycle" || e.pattern.swaps.length > 0).map((e) => e.name), "things that do not go round their moves").toEqual([]);
      // What a room has a thing open with (core `EnemySlot.opensWith`): the turn it winds up and the blow after it.
      const windUps = new Set(Object.values(game.content.cases).flatMap((c) => c.enemies.flatMap((slot) => slot.opensWith ?? [])));
      expect(windUps.size, "many wind up").toBeGreaterThan(10);
      const ordered = (e: EnemyDef) => new Set<string>([...e.pattern.opener, ...windUps, ...(e.pattern.then.kind === "cycle" ? e.pattern.then.order : [])]);
      expect(THINGS.filter((e) => e.pattern.actions.some((a) => !ordered(e).has(a.id))).map((e) => e.name), "things with a move outside their order").toEqual(["SCP-096", "Masked Man", "SCP-914", "The Extra Dog", "SCP-682", "Spider Entity"]);
      const openers = TOLD.filter((e) => e.pattern.opener.length > 0);
      expect(openers.length, "a few").toBeGreaterThan(2);
      expect(openers.length, "a few").toBeLessThan(TOLD.length / 4);
    },
  },
  "call-sign": {
    says: "fact",
    shows: "SCP-1048's Build a Bear calls one more bear in, and its Big Hug calls none. The Laundry calls nothing, and sends more in once its two moths are shut in.",
    plays: [
      { setup: fight(room("room_1048"), { Big: 1, B1: 2, B2: 3, B3: 4 }, some(20, "Quiet", "wait_for_it")), script: [now(intent("Big", "Build a Bear: calls one more in"), board("Big", "B1")), end(), now(board("Big", "B1", "B2"), intent("Big", "Big Hug 8")), end(), now(board("Big", "B1", "B2"), intent("Big", "Build Another: calls one more in")), end(), now(board("Big", "B1", "B2", "B3"))] },
      { setup: fight(room("laundry"), { M1: 1, M2: 2, M3: 3 }, [...HELLOS, card("Bars2", "put_up_bars"), card("Duck", "duck"), ...some(5, "Quiet", "wait_for_it")]), script: [now(board("M1", "M2")), play("Hello1"), play("Hello2"), play("Bars1"), play("Bars2"), end(), now(board("M3"))] },
    ],
  },
  "hiding-mark": {
    says: "fact",
    shows: "The shoes hiding in the crates show no move, and none after a card's Loud. A card aimed at them shows it, even while they are in the air. Found You! aimed at a moth shows it too.",
    plays: [
      { setup: fight(room("crates"), { M1: 1, M2: 2, Shoes: 3 }, [card("Hello", "hello"), card("Bed", "under_bed"), ...some(3, "Duck", "duck")]), script: [now(intent("Shoes", "none")), play("Hello"), now(intent("Shoes", "none")), play("Bed", "Shoes"), now(intent("Shoes", "Every Toe to You: winds up, and hits for 6 next turn"))] },
      { setup: fight(room("crates"), { M1: 1, M2: 2, Shoes: 3 }, [card("Surprise", "surprise"), card("Found", "found_you"), ...some(3, "Duck", "duck")]), script: [play("Surprise", "M2"), now(intent("Shoes", "none")), play("Found", "M1"), now(intent("Shoes", "Every Toe to You: winds up, and hits for 6 next turn"))] },
    ],
  },
  "hype-use": {
    says: "fact",
    shows: "At 2 Hype The Unboxing frightens 12 and not its 6, and The Big Reveal frightens each 10 and not its 4, and leaves none. Surprise! frightens 5 with Hype or without.",
    plays: [
      { setup: fight(room("a2_rot"), { Big: 1 }, // SCP-106 is behind the first card, and goes on to the Hype, which gives him no Fright to take twice.
      [card("Behind", "duck"), card("Box1", "unboxing"), card("Hype", "reaction_shot"), card("Box2", "unboxing"), card("Duck", "duck")]), script: [play("Box1", "Big"), now(...thing(0, { fright: 7 })), play("Hype"), now(seen("hype", 2)), play("Box2", "Big"), now(...thing(0, { fright: 7 + 6 + 3 * 2 + 1 }), seen("hype", 2))] },
      { setup: fight(fightId("guards"), { G1: 1, G2: 2 }, [card("Hype", "reaction_shot"), card("Reveal", "big_reveal"), ...some(3, "Duck", "duck")]), script: [play("Hype"), play("Reveal"), now(...thing(0, { fright: 4 + 3 * 2 }), ...thing(1, { fright: 4 + 3 * 2 }), seen("hype", 0))] },
      { setup: fight(fightId("guards"), { G1: 1, G2: 2 }, [card("Hype", "hype_man"), card("Quiet", "reaction_shot"), card("Surprise", "surprise"), card("Reveal", "big_reveal"), card("Duck", "duck")]), script: [play("Quiet"), play("Surprise", "G1"), now(...thing(0, { fright: 6 }), seen("hype", 2))] },
    ],
  },
  "hype-get": {
    says: "fact",
    shows: "Hype Man gives 4 with one thing loose, Turn It Up 3, and Wait For It 2 as the turn ends for each of the four cards kept, which stand beside the five dealt next. Go Viral makes 7 into 14. Surprise! gives none on a thing, and 1 once Thumbnail Face has been on it.",
    plays: [
      { setup: fight(room("a2_rot"), { Big: 1 }, [card("Man", "hype_man"), card("Up", "turn_it_up"), card("Wait", "wait_for_it"), card("Viral", "go_viral"), ...some(6, "Duck", "duck")]), script: [play("Man"), now(seen("hype", 4)), play("Wait"), now(seen("hype", 4)), play("Up"), now(seen("hype", 7)), play("Viral"), now(seen("hype", 14))] },
      { setup: fight(room("a2_rot"), { Big: 1 }, [card("Wait", "wait_for_it"), card("Up", "turn_it_up"), ...some(8, "Duck", "duck")]), script: [play("Wait"), now(seen("hype", 0)), end(), now(seen("hype", 2 * 4), { check: "hand", is: ["Up", "Duck1", "Duck2", "Duck3", "Duck4", "Duck5", "Duck6", "Duck7", "Duck8"] })] },
      { setup: fight(room("a2_rot"), { Big: 1 }, [...some(2, "Surprise", "surprise"), card("Face", "thumbnail"), card("Up", "reaction_shot"), card("Duck", "duck")]), script: [play("Up"), play("Surprise1", "Big"), now(seen("hype", 2)), play("Face", "Big"), now(seen("hype", 3)), play("Surprise2", "Big"), now(seen("hype", 4))] },
    ],
  },
  views: {
    says: "fact",
    shows: "Each door puts what it shut in his cells, the count both numbers are drawn from. The engine holds neither number, so nothing of it can read them. How they are drawn is the client's test.",
    plays: [{ setup: LAB([card("Hello", "hello"), card("Surprise", "surprise"), card("Bars", "put_up_bars"), ...some(7, "Quiet", "wait_for_it")]), script: [now(seen("cells", 0)), play("Hello"), play("Surprise", "S1"), play("Bars"), end(), now(seen("cells", 1))] }],
    holds: () => expect(JSON.stringify(newRun(game, { seed: seed(7), difficulty: "regular" }))).not.toMatch(/watching|views|likes/i),
  },
  "dare-lost": {
    says: "fact",
    shows: "Last to Leave's dare on two, lost by a door on one, takes 7 as the next turn starts. Taken beside an open one, I Bet I Can's costs 10. Lost by the door that clears the room it takes nothing there, and the next fight starts 7 down.",
    plays: [
      {
        setup: LAB([card("Dare", "last_to_leave"), card("Over", "over_shoulder"), card("Duck", "duck"), ...some(7, "Bars", "put_up_bars")]),
        script: [play("Dare"), play("Over", "S1"), end(), { afterEnemyTurn: [hp(70 - 9)] }, now({ check: "turn", is: 2 }, hp(61 - 7))],
      },
      {
        setup: fight(room("barricade"), { G1: 1, G2: 2 }, [card("Dare", "last_to_leave"), card("Bet", "bet_i_can"), ...some(3, "Bars", "put_up_bars")]),
        script: [play("Dare"), now({ check: "observed", id: "dare", at: "open.0.forfeit", is: 7 }), play("Bet"), now({ check: "observed", id: "dare", at: "open.1.forfeit", is: 7 + 3 })],
      },
      {
        setup: TENANT([card("Dare", "last_to_leave"), card("Found", "found_you"), ...some(3, "Bars", "put_up_bars")]),
        script: [play("Dare"), play("Found", "Moth"), end("press"), now(WON, { check: "carried", id: "dare", at: "owed", is: [7] })],
      },
      { setup: { ...TENANT(some(5, "Bars", "put_up_bars")), mech: { dare: { owed: [7] } } }, script: [now({ check: "turn", is: 1 }, hp(63))] },
    ],
  },
  "more-money": {
    says: "fact",
    shows: "One, two and three things behind one door pay 1, 4 and 9, and three things behind a door each would pay 3. A Hard fight pays 5 to 7 on top of its cells, a boss 19 to 21 and a won dare 10.",
    plays: [
      { setup: TENANT([...HELLOS, ...some(2, "Duck", "duck")]), script: [play("Hello1"), play("Hello2"), play("Bars1"), end(), now(WON, gold(1))] },
      { setup: CLERKS([...some(3, "Hello", "hello"), ...some(2, "Bars", "put_up_bars")]), script: [play("Hello1"), play("Hello2"), play("Hello3"), play("Bars1"), play("Bars2"), end(), now(WON, gold(4 + FILED))] },
      { setup: fight(room("a2_typing"), { T1: 1, T2: 2, T3: 3 }, [...some(3, "Hello", "hello"), ...some(2, "Bars", "put_up_bars")]), script: [play("Hello1"), play("Hello2"), play("Hello3"), play("Bars1"), play("Bars2"), end(), now(WON, gold(9))] },
      { setup: CLERKS([card("Dare", "last_to_leave"), ...some(3, "Hello", "hello"), card("Duck", "duck")]), script: [play("Hello1"), play("Hello2"), play("Hello3"), play("Dare"), end(), now(WON, gold(4 + 10 + FILED))] },
    ],
    holds: () => {
      const paid = (s: GameState): number => won(s).run.gold - s.run.gold - 1;
      const { elite, boss } = game.content.economy.gold as { readonly elite: { readonly min: number; readonly max: number }; readonly boss: { readonly min: number; readonly max: number } };
      const hard = paid(onto("hard"));
      expect(hard >= elite.min && hard <= elite.max, `a Hard fight's ${hard}`).toBe(true);
      const first = paid(atBoss(1 as ActNo, "regular", 50));
      expect(first >= boss.min && first <= boss.max, `a boss's ${first}`).toBe(true);
    },
  },
  "out-harder": {
    says: "fact",
    shows: "A moth's Batter for 4 hits 6 the turn it gets out, and its Dive at the Light says 9 where it was 6. Out twice, Batter says 8. A door shuts on it and it hits no more.",
    plays: [
      {
        setup: TENANT([...some(2, "Surprise", "surprise"), ...some(3, "Quiet", "wait_for_it"), ...some(2, "Again", "surprise"), ...some(3, "More", "wait_for_it"), ...some(5, "Bars", "put_up_bars")]),
        script: [now(intent("Moth", "Batter 4")), play("Surprise1", "Moth"), play("Surprise2", "Moth"), end(), now(hp(64), intent("Moth", "Dive at the Light 9")), play("Again1", "Moth"), end(), now(intent("Moth", "Batter 8"))],
      },
      { setup: TENANT(some(10, "Duck", "duck")), script: [end(), now(intent("Moth", "Dive at the Light 6"))] },
    ],
  },
  "health-back": {
    says: "fact",
    shows: "A Rest gives 21 of 70. A won fight gives none, the Tenant's bonus gives 7, and Snack Bag gives 4 at each win. The boss's heal is the next answer's.",
    plays: [
      { setup: { ...CLERKS([...some(3, "Hello", "hello"), ...some(2, "Bars", "put_up_bars")]), hp: 40 }, script: [play("Hello1"), play("Hello2"), play("Hello3"), play("Bars1"), play("Bars2"), end(), now(WON, hp(40))] },
      { setup: { ...TENANT([...HELLOS, ...some(2, "Duck", "duck")]), hp: 40 }, script: [play("Hello1"), play("Hello2"), play("Bars1"), end(), now(WON, hp(47))] },
      { setup: { ...CLERKS([...some(3, "Hello", "hello"), ...some(2, "Bars", "put_up_bars")]), hp: 40, relics: [trophyId("snack_bag")] }, script: [play("Hello1"), play("Hello2"), play("Hello3"), play("Bars1"), play("Bars2"), end(), now(WON, hp(44))] },
    ],
    holds: () => {
      const rest = onto("rest", { with: (r) => void (r.hp = 30) });
      const slept = take(rest, (a) => a.t === "offDuty" && a.what === "rest");
      expect(slept.run.maxHp).toBe(70);
      expect(slept.run.hp).toBe(30 + 21);
    },
  },
  "boss-heal": {
    says: "yes",
    shows: "The first act's boss beaten at 40 of 70, and the second's: the next act starts at 70 on Regular and at 67, nine tenths of the 30, on Hard. The last act's boss ends the run.",
    plays: [],
    holds: () => {
      for (const act of ACTS.map((a) => a.act)) {
        for (const [on, health] of [["regular", 70], ["hard", 40 + 27]] as const) {
          const after = rewards(won(atBoss(act, on, 40))).after;
          if (act === LAST_ACT) expect(after.screen.screen, `act ${act}`).toBe("over");
          else expect([after.run.act, after.run.hp], `act ${act} on ${on}`).toEqual([act + 1, health]);
        }
      }
    },
  },
  upgrade: {
    says: "fact",
    shows: "At a Rest stop Read takes three cards and no fourth, the three stand better in the deck after it, and the health is what it was. The stop offers the one or the other. The bed is the client's test.",
    plays: [],
    holds: () => {
      let s = onto("rest", { with: (r) => void (r.hp = 30) });
      expect(legalActions(game, s).map((l) => (l.action.t === "offDuty" ? l.action.what : l.action.t))).toEqual(["rest", "study"]);
      s = take(s, (a) => a.t === "offDuty" && a.what === "study");
      let read = 0;
      while (s.screen.screen === "study") {
        const before = better(s);
        s = take(s, (a) => a.t === "upgrade");
        read += better(s) - before;
      }
      expect(read).toBe(3);
      expect([better(s), s.run.hp]).toEqual([3, 30]);
    },
  },
  "tray-price": {
    says: "fact",
    shows: "In ten Shops every tray costs what the dearer of its two things costs, but one a Shop, which costs half of that. A card only the Shop sells costs a fifth more than another of its rarity.",
    plays: [],
    holds: () => {
      const { cardPrice, relicPrice } = game.content.economy;
      const cost = (rarity: string): number => (cardPrice as Readonly<Record<string, number>>)[rarity]!;
      for (let n = 1; n <= 10; n++) {
        const { screen } = onto("shop", { n });
        if (screen.screen !== "fence") throw new Error(`no Shop: ${screen.screen}`);
        const { relics, secondShelf = [], cards } = screen.stock;
        expect([cards.length, relics.length, secondShelf.length]).toEqual([0, 3, 2]);
        const beside = (t: { readonly with?: { readonly card: string } }): number => cost(DECK[t.with!.card as keyof typeof DECK]!.rarity);
        const trays = [
          ...relics.map((t) => ({ ...t, dearer: Math.max((relicPrice as Readonly<Record<string, number>>)[game.content.relics[t.relic]!.rarity]!, beside(t)) })),
          ...secondShelf.map((t) => ({ ...t, dearer: Math.max((cost(DECK[t.offer.card]!.rarity) * 12) / 10, beside(t)) })),
        ];
        expect(trays.map((t) => t.full ?? t.price)).toEqual(trays.map((t) => t.dearer));
        expect(trays.filter((t) => t.full !== undefined).map((t) => t.price)).toEqual(trays.filter((t) => t.full !== undefined).map((t) => Math.floor(t.dearer / 2)));
        expect(trays.filter((t) => t.full !== undefined)).toHaveLength(1);
      }
      expect(answer("tray-price")).toContain("Cards cost 10, 15 or 30 by rarity, the Shop's own 20% more, and trophies 30, 50 or 60.");
    },
  },
  "removal-price": {
    says: "fact",
    shows: "The first card out costs 15 and the Shop then takes no second. The next visit asks 20, and the one after 25.",
    plays: [],
    holds: () => {
      let s = onto("shop", { with: (r) => void (r.gold = 99) });
      const cards = Object.keys(s.run.deck).length;
      s = take(s, (a) => a.t === "removeCard");
      expect([s.run.gold, Object.keys(s.run.deck).length]).toEqual([99 - 15, cards - 1]);
      expect(legalActions(game, s).some((l) => l.action.t === "removeCard")).toBe(false);
      expect(removalPrice(game, s.run)).toBe(15 + 5);
      expect(removalPrice(game, { ...s.run, removals: 2 })).toBe(15 + 5 + 5);
    },
  },
  "skip-pays": {
    says: "fact",
    shows: "A fight won: the cards skipped ten health short and whole pay no health and no prize money, the page says no pay, and the deck is as it was. A card taken puts one in.",
    plays: [],
    holds: () => {
      for (const short of [10, 0]) {
        const s = cloneState(won(onto("fight")));
        s.run.hp = s.run.maxHp - short;
        const { screen } = observe(game, s);
        const said = screen.view === "reward" && screen.choice.choice === "card" ? screen.choice.pass : undefined;
        const changed = (to: GameState) => ({ health: to.run.hp - s.run.hp, gold: to.run.gold - s.run.gold, cards: Object.keys(to.run.deck).length - Object.keys(s.run.deck).length });
        expect(said).toBeUndefined();
        expect(changed(take(s, (a) => a.t === "skipCard"))).toEqual({ health: 0, gold: 0, cards: 0 });
        expect(changed(take(s, (a) => a.t === "takeCard"))).toEqual({ health: 0, gold: 0, cards: 1 });
      }
    },
  },
  "red-ring": {
    says: "fact",
    shows: "Each act's map has three Hard fights on every seed read. One won offers two trophies, one to take, and pays 5 to 7 on top of its cells; a plain fight won offers no trophy and pays its cells alone. Each one gone past is kept in the run by a flag of its own, which the last fight lets in. The ring is the client's test.",
    plays: [],
    holds: () => {
      const { kinds, passed = {} } = game.content.map!;
      const hard = kinds["hard"]!.does;
      expect(hard.does === "fight" && hard.cases!.filter((c) => passed[c] === undefined)).toEqual([]);
      for (const { act } of ACTS) for (const n of [1, 2, 3, 4, 5]) expect(makeMap(game, { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act }, act).stops.filter((x) => x.kind === "hard").length, `act ${act}, seed ${n}`).toBe(3);
      const pays = new Set<number>();
      for (let n = 1; n <= 30; n++) {
        const s = onto("hard", { n });
        const w = won(s);
        pays.add(w.run.gold - s.run.gold - 1);
        expect(rewards(w).offers.filter((o) => o.choice === "eliteRelic")).toEqual([{ choice: "eliteRelic", n: 2 }]);
        const held = w.run.relics.length;
        expect(take(w, (a) => a.t === "takeRelic").run.relics.length).toBe(held + 1);
      }
      expect([...pays].sort()).toEqual([5, 6, 7]);
      expect(rewards(won(onto("fight"))).offers.map((o) => o.choice)).toEqual(["card"]);
    },
  },
  acts: {
    says: "fact",
    shows: "The pack has three acts, each with a boss as its last fight. The two the answer names are the first two, in order; the last it leaves unnamed.",
    plays: [],
    holds: () => {
      expect(ACTS.length).toBe(3);
      for (const a of ACTS) expect(game.content.cases[a.boss.fallback]!.tier, a.name).toBe("boss");
      expect(ACTS.map((a) => answer("acts").indexOf(a.name.replace(/^The /, "the "))).map((i) => i >= 0)).toEqual([true, true, false]);
      expect(answer("acts").indexOf("Deep Cells")).toBeLessThan(answer("acts").indexOf("Offices"));
    },
  },
  "get-trophies": {
    says: "fact",
    shows: "A trophy is offered after the first fight won, at a Hard fight, at Stores, at the Shop and by the first two acts' bosses. A later plain fight offers none, and the last boss ends the run.",
    plays: [],
    holds: () => {
      const offers = (s: GameState) => rewards(s).offers.map((o) => o.choice);
      expect(offers(won(newRun(game, { seed: seed(7), difficulty: "regular" })))).toContain("opening");
      expect(offers(won(onto("fight")))).toEqual(["card"]);
      expect(offers(won(onto("hard")))).toContain("eliteRelic");
      expect(rewards(onto("stores")).offers).toEqual([{ choice: "prizeRelic", n: 2 }]);
      const shop = onto("shop").screen;
      expect(shop.screen === "fence" ? shop.stock.relics.length : 0).toBeGreaterThan(0);
      for (const { act } of ACTS) expect(offers(won(atBoss(act, "regular", 50))).includes("bossRelic"), `act ${act}`).toBe(act !== LAST_ACT);
    },
  },
  "hard-differs": {
    says: "fact",
    shows: "On Hard each boss and each Hard fight's big thing has a tenth more nerve, rounded up, over what its own data gives it there (content/hard.ts), and every other thing what its data does. The deck opens with one card more, Buffering, which no turn can play. The boss's heal is played above.",
    plays: [{ setup: TENANT([{ label: "Stuck", card: game.content.hardJunk, upgraded: false }, ...some(4, "Duck", "duck")]), script: [now({ check: "can", do: { do: "play", card: "Stuck", target: null }, is: false }, { check: "can", do: { do: "play", card: "Duck1", target: null }, is: true })] }],
    holds: () => {
      const run = (difficulty: Difficulty) => newRun(game, { seed: seed(7), difficulty }).run;
      for (const e of THINGS) expect(enemyMaxHp(game, run("hard"), e), e.name).toBe(e.role === "elite" || e.role === "boss" ? Math.ceil(((e.hardBaseHp ?? e.hp) * 11) / 10) : (e.hardBaseHp ?? e.hp));
      const cards = (difficulty: Difficulty) => Object.values(run(difficulty).deck).map((c) => DECK[c.card]!.name);
      expect([cards("hard").length - cards("regular").length, cards("hard").filter((n) => n === "Buffering").length, cards("regular").includes("Buffering")]).toEqual([1, 1, false]);
      expect(answer("hard-differs")).toContain("Buffering");
    },
  },
  // Each of these is met in some acts alone (content/relics.ts): its answer says from where, and the offers of each act keep to it.
  ...Object.fromEntries(
    Object.values(game.content.relics).flatMap((r) => (r.acts === undefined ? [] : [{ id: r.id, at: r.acts }])).map(({ id, at }): [string, Proof] => [
      comesId(id.replace(/^beast_/, "")),
      {
        says: "fact",
        shows: "The offers of each act hold it in the acts its answer names, on either difficulty, and in no other.",
        plays: [],
        holds: () => {
          for (const difficulty of ["regular", "hard"] as const) {
            const { run } = newRun(game, { seed: seed(7), difficulty });
            expect(ACTS.map((a) => a.act).filter((act) => relicPool(game, { ...run, act }, ["common", "uncommon", "rare", "boss"]).includes(id))).toEqual(at);
          }
          expect(answer(comesId(id.replace(/^beast_/, "")))).toMatch(at.length === 1 ? /only in the last act\.$/ : new RegExp(`from Act ${at[0]} on\\.$`));
        },
      },
    ]),
  ),
};

const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

describe("the questions a page answers, each answer played", () => {
  it("each question has one id and one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    expect([...ids].sort()).toEqual(Object.keys(PROOFS).sort());
  });

  for (const { page, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${page} ${id}: ${q} ${a}`, () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      expect(proof.plays.length > 0 || proof.holds !== undefined, "played, or read off the run").toBe(true);
      for (const p of proof.plays) expect(runExample(game, { id, title: q, teaches: [], ...p }).failures).toEqual([]);
      proof.holds?.();
    });
  }
});

describe("the wiki's own words", () => {
  // Regression (2026-12-22): a proposed answer to "How many acts are there?" named the last act, which the wiki keeps for
  // the player to find (packages/wiki/src/ask.ts `spoilerFoe`), and nothing held the pages or the answers to it.
  it("never name a thing, a room or the place of the last act", () => {
    const last = ACTS.find((a) => a.act === LAST_ACT)!;
    const cases = Object.values(game.content.cases).filter((c) => c.act === LAST_ACT);
    const hidden = [last.name.replace(/^The /, ""), ...THINGS.filter((e) => firstAct(e) === LAST_ACT).map((e) => e.name), ...cases.map((c) => c.name)];
    expect(hidden.length).toBeGreaterThan(20);
    const said = terms.terms.flatMap((t) => [t.short, ...t.page, ...(QUESTIONS[`t:${t.id}`] ?? []).flatMap((x) => [x.q, x.a, ...(x.also ?? [])])].map((x) => `${t.id}: ${x}`));
    const named = said.flatMap((x) => hidden.filter((n) => new RegExp(`(?<![\\w-])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`).test(x)).map((n) => `${n} in ${x}`));
    expect(named).toEqual([]);
  });
});
