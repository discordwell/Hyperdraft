// The foes and fights of Act 1, the Low Country: every foe's numbers written out for each difficulty (Hard's are the
// design's as tuned, Regular's 15% less health and 15% less on each hit), so a number that drifts in content/foes/act1.ts fails
// here by name; how each fight with two of a kind opens; and that what a foe shows, number and carriage, is what it then does.

import { describe, expect, it } from "vitest";
import { step } from "../../../../packages/core/src/index.ts";
import { ACT1_FIGHTS } from "../../content/fights/act1.ts";
import { HARD } from "../../content/foes.ts";
import { ACT1_FOES } from "../../content/foes/act1.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { STARTER, card, fight } from "../../content/keys.ts";
import { changesAt } from "../../mechanics/train/foe-words/bets.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { encOf, flat } from "../helpers/ahead.ts";
import type { Line, Standing } from "../helpers/lines.ts";
import { plays } from "../helpers/lines.ts";
import { seen } from "../helpers/own-cards.ts";
import { opened, opens, shown, theFoes, turnOn } from "../helpers/pack.ts";

describe("Act 1's foes", () => {
  theFoes(ACT1_FOES, {
    yard_bull: { at: "ahead", hard: ["58", "hit 11, +1", "drag 1, hit 10, +1", "hit 17, +1"], regular: ["49", "hit 10, +1", "drag 1, hit 9, +1", "hit 16, +1"] },
    heeler: { at: "alongside", hard: ["30", "hit 11, +1", "+1", "again", "car:rear 11, +1", "hit 11, +1"], regular: ["26", "hit 10, +1", "+1", "again", "car:rear 10, +1", "hit 10, +1"] },
    brand_hand: { at: "aboard", hard: ["22", "board:front, hit 4, +1", "car:mine 7, +1", "hit 7, +1"], regular: ["19", "board:front, hit 3, +1", "car:mine 6, +1", "hit 6, +1"] },
    brand_hand_rear: { at: "aboard", hard: ["22", "board:rear, hit 4, +1", "car:mine 7, +1", "hit 7, +1"], regular: ["19", "board:rear, hit 3, +1", "car:mine 6, +1", "hit 6, +1"] },
    fence_rider: { at: "alongside", hard: ["18", "car:front 5, +1", "hit 8, +1", "block 5, +2"], regular: ["15", "car:front 4, +1", "hit 7, +1", "block 5, +2"] },
    rustler: { at: "aboard", hard: ["30", "hit 6", "board:newest, hit 4, +1", "again", "car:mine 8, +1", "hit 9, +1", "board:newest, hit 4, +1"], regular: ["26", "hit 5", "board:newest, hit 3, +1", "again", "car:mine 7, +1", "hit 8, +1", "board:newest, hit 3, +1"] },
    cow_tipper: { at: "aboard", hard: ["26", "board:middle, hit 4, +1", "hit 9, +1", "tip, hit 7, +1"], regular: ["22", "board:middle, hit 3, +1", "hit 8, +1", "tip, hit 6, +1"] },
    notice_imp: { at: "aboard", hard: ["50", "board:third, hit 8", "again", "bill 3, hit 4, +1", "hit 15, +2"], regular: ["43", "board:third, hit 7", "again", "bill 3, hit 3, +1", "hit 14, +2"] },
    gandy_dancer: { at: "ahead", hard: ["22", "drag 1, hit 6", "hit 10", "every foe +1, with no press, block 5"], regular: ["19", "drag 1, hit 5", "hit 9", "every foe +1, with no press, block 5"] },
    rodeo_clown: { at: "alongside", hard: ["12", "block 6", "hit 5"], regular: ["10", "block 6", "hit 4"] },
    bronc_rider: { at: "alongside", hard: ["34", "hit 12, +2", "car:hardest 10, +1"], regular: ["29", "hit 11, +2", "car:hardest 9, +1"] },
    brand_inspector: { at: "aboard", hard: ["80", "board:front, +1", "again", "hit 21, +1", "car:mine 15, +1", "board:front, hit 8, +1"], regular: ["68", "board:front, +1", "again", "hit 20, +1", "car:mine 14, +1", "board:front, hit 7, +1"] },
    ramrod: { at: "alongside", hard: ["58", "block 5, hit 11, +1", "car:front 12, car:rear 12, +1", "call 12, hit 7, +1"], regular: ["49", "block 5, hit 10, +1", "car:front 11, car:rear 11, +1", "call 11, hit 6, +1"] },
    milk_train: { at: "ahead", hard: ["66", "drag 1, hit 6, +1", "hit 6, block 4, +1", "hit 20, +1"], regular: ["56", "drag 1, hit 5, +1", "hit 5, block 4, +1", "hit 19, +1"] },
    hangman: { at: "alongside", hard: ["92", "hit 9, +1", "block 8, hit 8, +1", "hit 14, +1"], regular: ["78", "hit 8, +1", "block 8, hit 7, +1", "hit 13, +1"] },
    hook_car: { at: "alongside", hard: ["32", "hook:rear", "hit 6"], regular: ["27", "hook:rear", "hit 5"] },
    riverboat_queen: { at: "alongside", hard: ["210", "bet 10"], regular: ["179", "bet 9"] },
    medicine_show: { at: "alongside", hard: ["180", "hit 12, drinks 1", "hit 3x3, drinks 1", "cure 16, drinks 1"], regular: ["153", "hit 11, drinks 1", "hit 2x3, drinks 1", "cure 16, drinks 1"] },
  });

  it("starts the two dogs a move apart; one Rustler climbs on at once, and the other hits first and climbs on a turn later", () => {
    expect(opens("a1_heelers")).toEqual(["Catch Up", "Snap"]);
    expect(opens("a1_rustlers")).toEqual(["Jump the New One", "Ride In Close"]);
    expect(shown(turnOn(opened("a1_rustlers", "hard"))).map((x) => x[1])).toEqual(["Pry the Coupling", "Jump the New One"]);
  });

  it("starts two of a kind a move apart, but the Brand Hands and the clowns move together", () => {
    expect((["a1_irons", "a1_fences", "a1_tipping", "a1_gap", "a1_paint"] as const).map(opens)).toEqual([
      ["Climb On in Front", "Climb On Behind"],
      ["Tilt at the Front", "Post Haste", "Sit on the Fence"],
      ["Lean On It", "Push Comes to Shove"],
      ["Cut In", "Dip"],
      ["Barrel of Laughs", "Barrel of Laughs", "Eight Seconds"],
    ]);
  });

  it("puts nothing on top of the boss's own health on Hard", () => {
    expect([shown(opened("a1_hangman", "hard")).map((x) => x[0]), shown(opened("a1_hangman", "regular")).map((x) => x[0])]).toEqual([[92, 32], [78, 27]]);
  });

  // Each fight for 9 turns under trains of every length, by the seed: none, one that grows by a card a turn, one laid full
  // at once, one alight each time it can be.
  it("does what it shows, foe by foe: each hit at its number, each on the carriage bracketed, and nothing taken off the train that no foe had named", () => {
    let hits = 0;
    let taken = 0;
    for (const key of Object.keys(ACT1_FIGHTS) as FightKey[])
      for (const train of ["none", "one a turn", "full", "alight"] as const) {
        let s = fightStart(game, { caseId: fight(key), deck: STARTER.map((k) => ({ card: card(k), tier: 0 })), hp: 900, maxHp: 900, flatcars: train === "one a turn" ? 3 : 5, seed: 11 });
        for (let turn = 1; turn <= 9 && encOf(s) !== null; turn++) {
          const where = `${key}, ${train}, turn ${turn}`;
          const open = Array.from({ length: trainOf(s)!.flatcars }, (_, i) => i + 1).filter((f) => trainOf(s)!.cars[String(f)] === undefined);
          const lays = open.slice(0, train === "none" ? 0 : train === "one a turn" ? 1 : 3);
          for (const [i, f] of lays.entries()) {
            const r = step(game, s, { t: "mech", id: TRAIN, payload: `lay:${encOf(s)!.piles.hand[0]!.uid}@${f}` });
            if (!r.ok) throw new Error(`${where}: lay ${i}: ${r.rejected.reason}`);
            s = r.state;
          }
          const view = seen(game, s);
          const named = new Set((view.mech![TRAIN] as unknown as TrainView).named);
          const r = step(game, s, { t: "endTurn", payload: train === "alight" && lays.length === 0 ? ":wo" : "" });
          if (!r.ok) throw new Error(`${where}: ${r.rejected.reason}`);
          const acted = r.events.flatMap((b) => ("block" in b && b.block === "enemyTurn" ? b.children : [])).flatMap((b) => ("block" in b && b.block === "enemyAct" ? [b] : []));
          // One the train fells as the turn ends moves no more.
          const felled = new Set(r.events.slice(0, r.events.findIndex((b) => b.block === "enemyTurn")).flatMap((b) => flat([b])).flatMap((e) => (e.e === "defeated" ? [e.enemy] : [])));
          const moves = view.enemies.filter((e) => e.hp > 0 && !felled.has(e.uid));
          for (const [i, b] of acted.entries()) {
            const foe = moves[i]!;
            // A bet the turn's end itself meets lands nothing (test/foes/queen.test.ts holds what the page says of that end).
            const met = flat([b]).some((e) => e.e === "mech" && e.by === TRAIN && e.ev === "betMet");
            const says = met ? [] : foe.intent!.parts.flatMap((p) => (p.part === "hit" && p.perHit > 0 ? Array.from({ length: p.hits }, () => p.perHit) : []));
            const does = flat([b]).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
            expect(`${where}, ${foe.name}, ${foe.intent!.name}: ${does.join(" ")}`).toBe(`${where}, ${foe.name}, ${foe.intent!.name}: ${says.join(" ")}`);
            hits += does.length;
            for (const e of flat([b]))
              if (e.e === "mech" && e.by === TRAIN && ["loose", "hook", "board"].includes(e.ev) && e.about?.block !== undefined) {
                expect(named, `${where}, ${foe.name}, ${foe.intent!.name}: carriage ${e.about.block + 1}`).toContain(e.about.block + 1);
                taken++;
              }
          }
          s = r.state;
        }
      }
    expect([hits > 300, taken > 100]).toEqual([true, true]);
  });
});

// ---- what each fight asks ---------------------------------------------------------------------------------------------

const many = (n: number, k: CardKey): CardKey[] => Array.from({ length: n }, () => k);
const TEN: readonly CardKey[] = [...many(5, "headbutt"), ...many(5, "brace")];
/** The gun of these decks is the Trip Hammer: worth keeping on the train, and worth something from turn 1. */
const GUNS: readonly CardKey[] = [...TEN, ...many(3, "trip_hammer")];
const MIXED: readonly CardKey[] = [...TEN, ...many(2, "trip_hammer"), "rivet_gun"];
const THIN: readonly CardKey[] = [...many(4, "headbutt"), ...many(3, "brace"), ...many(3, "trip_hammer")];
const HITS = ["headbutt", "brace"] as const;
const least = (foes: readonly Standing[]): Standing => foes.reduce((a, b) => (b.hp < a.hp ? b : a));
const most = (foes: readonly Standing[]): Standing => foes.reduce((a, b) => (b.hp > a.hp ? b : a));
const first = (kind: string) => (foes: readonly Standing[]): Standing => foes.find((f) => f.kind === kind) ?? least(foes);

/** A fight's question, a line that answers it and one that does not; the second's deck is the first's where none is given. */
type Asks = { readonly fight: FightKey; readonly asks: string; readonly deck: readonly CardKey[]; readonly answers: Line; readonly not: Line; readonly notDeck?: readonly CardKey[] };
const ASKS: readonly Asks[] = [
  {
    fight: "a1_heelers", asks: "Which card do you stand at the back for them to bite?", deck: MIXED,
    answers: { lays: ["trip_hammer@1", "trip_hammer@2", "brace@3", "headbutt@3", "headbutt@4"], aTurn: 1, plays: HITS },
    not: { lays: ["brace@1", "headbutt@1", "trip_hammer@3", "trip_hammer@4", "headbutt@2"], aTurn: 1, plays: HITS },
  },
  {
    fight: "a1_irons", asks: "One climbs onto each end: what stands between them?", deck: THIN,
    answers: { lays: ["brace@1", "trip_hammer@2", "headbutt@3", "headbutt@1", "trip_hammer@4"], plays: HITS },
    not: { lays: ["trip_hammer@1", "brace@2", "trip_hammer@3", "headbutt@3", "headbutt@2"], plays: HITS },
  },
  {
    fight: "a1_fences", asks: "Three small foes: do you hit them all, or one of them hard?", deck: [...TEN, "powder_car", "scalding_jet", "coal_shovel"], notDeck: [...TEN, "steam_hammer", "steam_hammer", "coal_shovel"],
    answers: { lays: [], plays: ["powder_car", "scalding_jet", ...HITS] },
    not: { lays: [], plays: ["steam_hammer", ...HITS] },
  },
  {
    fight: "a1_rustlers", asks: "They climb onto whatever you couple last: what do you lay behind the good one?", deck: GUNS,
    answers: { lays: ["trip_hammer@1", "headbutt@2", "trip_hammer@3", "brace@4", "headbutt@4"], aTurn: 2, plays: HITS },
    not: { lays: ["headbutt@1", "trip_hammer@2", "brace@3", "trip_hammer@4"], aTurn: 2, plays: HITS },
  },
  {
    fight: "a1_tipping", asks: "The carriage they climb onto goes over in two turns: which one do you leave them?", deck: GUNS,
    answers: { lays: ["headbutt@1", "trip_hammer@2", "trip_hammer@3"], aTurn: 2, plays: HITS },
    not: { lays: ["trip_hammer@1", "headbutt@2", "trip_hammer@3"], aTurn: 2, plays: HITS },
  },
  {
    fight: "a1_notice", asks: "He bills you by the carriage: how long a train do you want?", deck: THIN,
    answers: { lays: ["trip_hammer@1", "trip_hammer@2"], aTurn: 2, plays: HITS },
    not: { lays: ["trip_hammer@1", "trip_hammer@2", "headbutt@3", "headbutt@4", "brace@4"], aTurn: 2, plays: HITS },
  },
  {
    fight: "a1_gap", asks: "They make each other stronger: which goes first?", deck: TEN,
    answers: { lays: ["headbutt@1"], aTurn: 1, plays: HITS },
    not: { lays: ["headbutt@1"], aTurn: 1, plays: HITS, at: most },
  },
  {
    fight: "a1_paint", asks: "The train can't see past the clowns: what is your hand for?", deck: TEN,
    answers: { lays: ["headbutt@1"], aTurn: 1, plays: HITS, at: first("bronc_rider") },
    not: { lays: ["headbutt@1"], aTurn: 1, plays: HITS, at: first("rodeo_clown") },
  },
  {
    fight: "a1_gate", asks: "He hits harder every turn: do you couple now, while the gate is open?", deck: MIXED,
    answers: { lays: ["trip_hammer@1", "trip_hammer@2", "headbutt@3"], aTurn: 1, plays: HITS },
    not: { lays: [], plays: HITS },
  },
  {
    fight: "a1_inspector", asks: "He stands on your front carriage and stops it: what goes first?", deck: MIXED,
    answers: { lays: ["brace@1", "headbutt@1", "trip_hammer@2", "trip_hammer@3", "headbutt@4"], aTurn: 2, plays: HITS },
    not: { lays: ["trip_hammer@1", "trip_hammer@2", "headbutt@3", "headbutt@4"], aTurn: 2, plays: HITS },
  },
  {
    fight: "a1_drive", asks: "Both ends of the train go every third turn: what do you stand there?", deck: MIXED,
    answers: { lays: ["trip_hammer@2", "trip_hammer@3", "headbutt@1", "headbutt@4"], aTurn: 2, plays: HITS },
    not: { lays: ["trip_hammer@1", "trip_hammer@4", "headbutt@2", "headbutt@3"], aTurn: 2, plays: HITS },
  },
  {
    fight: "a1_crossing", asks: "The big one comes every third turn, to a timetable: do you hold Block for it?", deck: MIXED,
    answers: { lays: ["trip_hammer@1", "trip_hammer@2"], aTurn: 1, plays: (foes) => (foes[0]!.shows === "Express Delivery" ? ["brace", "headbutt"] : HITS) },
    not: { lays: ["trip_hammer@1", "trip_hammer@2"], aTurn: 1, plays: HITS },
  },
  {
    fight: "a1_hangman", asks: "He takes your back carriage every other turn, and hits harder for it: what do you feed him?", deck: MIXED,
    answers: { lays: ["trip_hammer@1", "trip_hammer@2", "headbutt@4", "brace@4", "headbutt@3"], aTurn: 2, plays: HITS, at: first("hangman") },
    not: { lays: ["headbutt@1", "headbutt@2", "trip_hammer@4", "trip_hammer@3"], aTurn: 2, plays: HITS, at: first("hangman") },
  },
  {
    fight: "a1_queen", asks: "She bets on your damage, and from two thirds of her health on your Block: have you kept some for then?", deck: MIXED,
    answers: { lays: ["trip_hammer@1", "trip_hammer@2", "rivet_gun@3", "headbutt@4", "headbutt@3"], aTurn: 2, plays: (foes) => (foes[0]!.hp > changesAt(HARD.riverboat_queen.hp) ? HITS : ["brace", "headbutt"]) },
    not: { lays: ["trip_hammer@1", "trip_hammer@2", "rivet_gun@3", "headbutt@4", "headbutt@3"], aTurn: 2, plays: HITS },
  },
  {
    fight: "a1_show", asks: "What you drink he does again, and what you leave makes him stronger: which bottles do you drink?", deck: MIXED,
    answers: { lays: ["trip_hammer@1", "trip_hammer@2", "headbutt@3"], aTurn: 1, plays: HITS, drinks: (_foes, turn) => turn === 1 },
    not: { lays: ["trip_hammer@1", "trip_hammer@2", "headbutt@3"], aTurn: 1, plays: HITS, drinks: () => true },
  },
];

describe("what each fight of Act 1 asks", () => {
  it("asks something in every fight", () => expect(ASKS.map((a) => a.fight).sort()).toEqual(Object.keys(ACT1_FIGHTS).sort()));

  it.each(ASKS)("$fight: $asks", ({ fight: key, deck, answers, not, notDeck }) => {
    const left = (d: readonly CardKey[], line: Line): number => Array.from({ length: 24 }, (_, i) => plays(key, d, line, i + 1).left).reduce((a, b) => a + b, 0) / 24;
    expect(left(deck, answers) - left(notDeck ?? deck, not), "health the answer saves, a mean over 24 fights").toBeGreaterThan(2);
  });
});
