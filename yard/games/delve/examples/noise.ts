// The noise's examples (unit examples-noise, A1): what is heard, the marks, the tell and the arrival it bills, the
// level, a won fight, and the act's count. Owed, by id: noise-heard, noise-mark, noise-bill, one-a-work, noise-level,
// noise-won, written-wave, act-count. An arrival's turn is the noise's own roll (`tellKey`): state it with
// `setup.rolls`, "noise/{enc}/<turn>". Which rule each plays is bible/rules.json's.
//
// Each deck is dealt in the order it is listed (one shuffle, top first) and holds a hand for every turn the example
// plays, so no later shuffle is rolled: a turn's hand is the next six cards on the meadow, seven in the caves, eight in
// the Old Country (rule course.draw). No deck holds a card the first hand deals ahead of the rest (a Drystone Wall, a
// Lampstone, a Cairn, a Hone, Raise the Fold, Temper), so the first hand is the list's first cards (rule
// course.first-hand). The run's examples (run.ts) build their fights with the helpers here.

import type { ActionId, Check, DeckEntry, ExampleSetup, ExampleStep, Json, MechAction, MechCheck, ModuleExample } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import { fightId } from "../content/fights.ts";
import { RISE } from "../content/statuses.ts";
import type { FoeKey } from "../content/foes.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";

/** A step of a module example. */
export type Step = ExampleStep<MechCheck, MechAction>;

/** A deck card: its label, its kind, and its tier where it is not the starter's (1, stone; 2 bluesilver, 4 roots-metal). */
export const card = (label: string, key: KindKey, tier?: number): DeckEntry =>
  tier === undefined ? { label, card: kindId(key), upgraded: false } : { label, card: kindId(key), upgraded: false, tier };

/** `n` cards of one kind labelled `<name><from>` on: "Brace1", "Brace2". */
export const cards = (name: string, key: KindKey, n: number, from = 1, tier?: number): DeckEntry[] =>
  Array.from({ length: n }, (_, i) => card(`${name}${from + i}`, key, tier));

/** A fight of the pack by its number (content/fights.ts), on Regular, Wren whole, the deck dealt in its listed order. */
export const fight = (n: number, deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => ({
  case: fightId(n),
  difficulty: "regular",
  hp: 70,
  gold: 0,
  deck,
  relics: [],
  flags: [],
  shuffles: [deck.map((d) => d.label)],
  picks: [],
  enemies: {},
  ...rest,
});

/** A foe's move by its place in the foe's list (content/foes.ts): `move("wolf", 1)` is the wolf's Bite. */
export const move = (foe: FoeKey, n: number): ActionId => actionId(`${foe}_${n}`);

/** Ends the turn laying this row, each `{Label}` a card of the deck. */
export const work = (row: string): Step => ({ act: { do: "endTurn", payload: row } });

/** Checks of the state after the last action: the chassis's (`hp`, `enemies`, `ended`) and the modules'. */
export const expect = (...checks: (Check | MechCheck)[]): Step => ({ expect: checks });

/** What the noise shows at a path (its `observe`: `heard`, `level`, `carried`, `told`, `next`). */
export const heard = (at: string, is: Json): MechCheck => ({ check: "observed", id: NOISE, at, is });

/** What the course shows at a path. */
export const shown = (at: string, is: Json): MechCheck => ({ check: "observed", id: COURSE, at, is });

/** The noise's events of the last action, each `ev:n`, where n is a level for `marked`, `told` and `arrived`. */
export const noiseSaid = (...are: string[]): MechCheck => ({ check: "events", id: NOISE, are });

/** `n` Braces from `Brace<from>` on, laid on the blocks from `at` on. */
const braces = (from: number, n: number, at = 0): string =>
  Array.from({ length: n }, (_, i) => `{Brace${from + i}}@${at + i}`).join(",");

export const NOISE_EXAMPLES: readonly ModuleExample[] = [
  {
    // noise.heard; promise 11. On the meadow a stone Pick digs 2 ore. The bear's moves repeat: Maul, Swipe, Roar.
    id: "noise-heard",
    title: "Each ore dug makes one noise unless a Muffle quiets it, a spike rings once each time it fires, and nothing is heard twice",
    teaches: [],
    setup: fight(4, [card("Muffle", "muffle"), card("PickA", "pick"), ...cards("Brace", "brace", 4), card("PickB", "pick"), ...cards("Brace", "brace", 5, 5), card("Swing", "swing"), card("Room", "lightroom"), ...cards("Brace", "brace", 4, 10)], {
      enemies: { Bear: 1 },
    }),
    script: [
      // A6 r1 (2026-12-21; LN749): Muffle lifts the card after it a tier, so a Brace stands between it and the Pick, which
      // digs at stone as before.
      work("{Brace1}@0,{Muffle}@1,{Brace2}@2,{PickA}@3"),
      // The Pick took 2 ore, quietly: nothing heard.
      expect(shown("dug", 2), heard("heard", 0), noiseSaid()),
      work(`${braces(5, 3)},{PickB}@3`),
      // 2 ore dug, 2 heard.
      expect(shown("dug", 4), heard("heard", 2), noiseSaid()),
      work("{Swing}@0,{Room}@1,{Brace10}@2,{Brace11}@3"),
      // Light the Room fires twice and rings twice; the seam is dug out, so only the rings are heard: 2 and 2 is 4, a
      // mark at 3 and 1 toward the next. The course's own count stands as it was. It goes beside the course after its
      // Work (the integrator, 2026-12-12: LN167 R2, P-lamplight's measure).
      expect(
        { check: "events", id: COURSE, are: ["fired:1@0/Swing", "fired:1@1/Room", "built:1@1/Room", "rang:1@1/Room", "fired:1@1/Room", "rang:1@1/Room", "fired:1@2/Brace10", "fired:1@3/Brace11", "beside:1@1/Room"] },
        noiseSaid("marked:1", "told:1"),
        heard("heard", 1),
        heard("level", 1),
        shown("dug", 4),
      ),
    ],
  },
  {
    // noise.hush (A3 r1, the integrator, 2026-12-12; S43, P-noise). On the meadow a stone Pick digs 2 ore; a Hush in
    // the same row, to its left, takes the Work's noise down by 3, and never below the last mark passed (none yet).
    id: "noise-hush",
    title: "A Hush lowers its Work's noise wherever it lies in the row, and never below the last mark passed",
    teaches: [],
    setup: fight(4, [card("Hush", "hush"), card("PickA", "pick"), ...cards("Brace", "brace", 4), card("PickB", "pick"), ...cards("Brace", "brace", 5, 5)], {
      enemies: { Bear: 1 },
    }),
    script: [
      work("{Hush}@0,{Brace1}@1,{Brace2}@2,{PickA}@3"),
      // 2 ore dug and heard, then the Hush's 3 off as the Work ends: nothing stands heard.
      expect(shown("dug", 2), heard("heard", 0), noiseSaid()),
      work(`${braces(5, 3)},{PickB}@3`),
      // No Hush: the Pick's 2 ore are heard.
      expect(shown("dug", 4), heard("heard", 2), noiseSaid()),
    ],
  },
  {
    // noise.held-back (2026-12-22; Brace the Door). As noise-bill, and the wolf's roll has it in at turn 3's start: a Door
    // laid in turn 2 puts that off a turn, and the second one, in turn 3, does not put it off again.
    id: "noise-held-back",
    title: "A Brace the Door makes what the noise called come a turn later, and a second one does not hold it back again",
    teaches: [],
    setup: fight(4, [card("Mattock", "mattock"), ...cards("Brace", "brace", 5), card("Door", "door"), ...cards("Brace", "brace", 5, 6), card("DoorTwo", "door"), ...cards("Brace", "brace", 11, 11)], {
      enemies: { Bear: 1, Wolf: 2 },
      rolls: [{ key: "noise/{enc}/2", index: 0 }],
    }),
    script: [
      work(`${braces(1, 2)},{Mattock}@2`),
      expect(noiseSaid("marked:1", "told:1"), heard("told.0.soonest", 1), heard("told.0.latest", 2)),
      work("{Door}@0"),
      expect({ check: "enemies", are: ["Bear"] }, heard("told.0.soonest", 1), heard("told.0.latest", 2)),
      work("{DoorTwo}@0"),
      expect(noiseSaid("arrived:1"), { check: "enemies", are: ["Bear", "Wolf"] }, heard("told", [])),
    ],
  },
  {
    // noise.mark. Two Works of a stone Pick on the face, 2 ore each.
    id: "noise-mark",
    title: "At 3 noise the dark hears you: a mark, and the fight's noise level is one higher",
    teaches: [],
    setup: fight(4, [card("PickA", "pick"), ...cards("Brace", "brace", 5), card("PickB", "pick"), ...cards("Brace", "brace", 5, 6)], { enemies: { Bear: 1 } }),
    script: [
      expect(heard("heard", 0), heard("of", 3), heard("level", 0)),
      work(`${braces(1, 3)},{PickA}@3`),
      expect(noiseSaid(), heard("heard", 2), heard("level", 0)),
      work(`${braces(6, 3)},{PickB}@3`),
      // 4 noise passes 3: one mark. The count toward the next starts again, at 1. The fight opened at level 0.
      expect(noiseSaid("marked:1", "told:1"), heard("heard", 1), heard("carried", 0), heard("level", 1)),
    ],
  },
  {
    // noise.bill; promise 8. A Mattock digs 4 ore on turn 1. The arrival's roll is stated: it comes on the turn after
    // the tell. A wolf the noise sends comes in behind the bear, in the meadow's dark.
    id: "noise-bill",
    title: "A Work that passes a mark owes a tell at the next turn's start; one thing comes in a turn or two later, behind the front, and first acts in the foes' turn after it came",
    teaches: [],
    setup: fight(4, [card("Mattock", "mattock"), ...cards("Brace", "brace", 23)], {
      enemies: { Bear: 1, Wolf: 2 },
      rolls: [{ key: "noise/{enc}/2", index: 0 }],
      picks: [{ actor: "Wolf", turn: 4, action: move("wolf", 1) }],
    }),
    script: [
      work(`${braces(1, 2)},{Mattock}@2`),
      // Nothing came in turn 1: the tell shows at turn 2's start, and its wolf comes next turn or the one after.
      expect(noiseSaid("marked:1", "told:1"), { check: "enemies", are: ["Bear"] }, heard("told.0.name", "Starving Wolf"), heard("told.0.soonest", 1), heard("told.0.latest", 2)),
      work(braces(6, 4)),
      // In at turn 3's start, behind the front and unlit, so its move is unread.
      expect(noiseSaid("arrived:1"), { check: "enemies", are: ["Bear", "Wolf"] }, heard("told", []), shown("foes.1.front", false), shown("foes.1.lit", false), { check: "hp", is: 70 }),
      work(braces(12, 4)),
      // The bear roars; the wolf, just in, does nothing in this foes' turn.
      expect({ check: "hp", is: 70 }),
      work(braces(18, 4)),
      // The bear's Maul meets the Braces' Guard. The wolf bites from the dark, past Guard.
      expect({ check: "hp", is: 62 }),
    ],
  },
  {
    // noise.one-a-work; promise 9. In the caves a bluesilver Mattock on the face digs 6 lake-iron ore in one Work. A4
    // (2026-12-18): Watch on the Shelf is one Stair Watch, then another, and the noise on the stair wakes a Crawler.
    id: "one-a-work",
    title: "One Work that passes two marks wakes one thing, at the level both marks reach",
    teaches: [],
    setup: fight(11, [card("Mattock", "mattock", 2), ...cards("Brace", "brace", 20)], {
      act: 2,
      enemies: { Watch: 1, Crawler: 2 },
      rolls: [{ key: "noise/{enc}/2", index: 0 }],
    }),
    script: [
      // Before any Work the rim shows what the next mark would wake.
      expect(heard("next.name", "Crawler"), heard("next.level", 1), heard("next.hp", 33)),
      work(`${braces(1, 3)},{Mattock}@3`),
      expect(noiseSaid("marked:2", "told:2"), heard("level", 2), heard("told.0.level", 2), heard("told.0.hp", 43), heard("told.1", null)),
      work(braces(7, 5)),
      expect(noiseSaid("arrived:2"), { check: "enemies", are: ["Watch", "Crawler"] }, heard("told", []), heard("owed", null)),
      work(braces(14, 5)),
      // No second one comes.
      expect(noiseSaid(), { check: "enemies", are: ["Watch", "Crawler"] }),
    ],
  },
  {
    // noise.draws-in (2026-12-22). Six Works of Braces bring the bear no nearer to falling. Its own Roars, in turns 3 and
    // 6, give it Rise 3 each; the dark's drawing in adds 1 as turn 7 starts, then 2 as turn 8 does. The Pick of turn 8's
    // Work takes health off it, so nothing is added as turn 9 starts.
    id: "draws-in",
    title: "When six Works in a row bring no foe nearer to falling, every foe gains Rise as each turn starts, 1, then 2, until one is hurt",
    teaches: [],
    setup: fight(4, [...cards("Brace", "brace", 42), card("Pick", "pick"), ...cards("Brace", "brace", 11, 43)], { enemies: { Bear: 1 } }),
    script: [
      work(braces(1, 4)),
      work(braces(7, 4)),
      expect(heard("draws", null)),
      work(braces(13, 4)),
      // It shows three turns before it bites.
      expect(heard("draws.turns", 3), heard("draws.rise", 1)),
      work(braces(19, 4)),
      work(braces(25, 4)),
      expect(heard("draws.turns", 1), { check: "status", unit: "Bear", status: RISE, is: 3 }),
      work(braces(31, 4)),
      expect(heard("draws.turns", 1), heard("draws.rise", 2), { check: "status", unit: "Bear", status: RISE, is: 7 }),
      work(braces(37, 4)),
      expect(heard("draws.rise", 4), { check: "status", unit: "Bear", status: RISE, is: 9 }),
      work(`{Pick}@0,${braces(43, 3, 1)}`),
      expect(heard("draws", null), { check: "status", unit: "Bear", status: RISE, is: 9 }),
    ],
  },
  {
    // noise.level; promise 9. The act's count is 12 noise, so this fight opens at level 1 with a tell on its first
    // turn. A bluesilver Pick digs 3 ore: a mark, level 2. Both arrivals' rolls are stated: each comes on the turn after
    // its tell.
    id: "noise-level",
    title: "An arrival comes at the noise level its tell was owed at: each level above the first gives it 30% more health and 2 more on each hit",
    teaches: [],
    setup: fight(11, [card("Pick", "pick", 2), ...cards("Brace", "brace", 20)], {
      act: 2,
      mech: { [NOISE]: { act: 2, count: 120 } },
      enemies: { Watch: 1, CrawlerA: 2, CrawlerB: 3 },
      rolls: [
        { key: "noise/{enc}/1", index: 0 },
        { key: "noise/{enc}/2", index: 0 },
      ],
    }),
    script: [
      expect(heard("carried", 1), heard("level", 1), heard("told.0.level", 1)),
      work(`${braces(1, 4)},{Pick}@4`),
      // The first crawler comes in at level 1, as its tell was owed; the mark's tell is owed at level 2.
      expect(noiseSaid("marked:2", "arrived:1", "told:2"), { check: "enemyHp", enemy: "CrawlerA", is: 33 }, heard("told.0.level", 2)),
      work(braces(7, 5)),
      // The second: 30% more health, and each of its hits 2 harder. A crawler at the first level bites 10: the Stair
      // Watch's lamp settles the dark's Ravenous.
      expect(noiseSaid("arrived:2"), { check: "enemyHp", enemy: "CrawlerB", is: 43 }, { check: "intent", actor: "CrawlerA", is: "Bite 10" }, { check: "intent", actor: "CrawlerB", is: "Bite 12" }),
    ],
  },
  {
    // noise.won; promise 10. Roots-metal Picks: one digs the meadow's 4 ore, and each of the next two fells a Digger.
    id: "noise-won",
    title: "When the room is cleared, what the noise told and had not brought in goes on ahead to wait with the act's boss",
    teaches: [],
    setup: fight(3, [card("PickA", "pick", 4), ...cards("Brace", "brace", 5), card("PickB", "pick", 4), card("PickC", "pick", 4), ...cards("Brace", "brace", 4, 6)], {
      enemies: { DiggerA: 1, DiggerB: 2 },
    }),
    script: [
      work(`${braces(1, 3)},{PickA}@3`),
      expect(noiseSaid("marked:1", "told:1"), heard("told.0.name", "Starving Wolf")),
      work("{PickB}@0,{PickC}@1"),
      // The empty room brought nothing in.
      expect({ check: "ended", result: "victory" }, noiseSaid("waits:1"), { check: "carried", id: NOISE, at: "waits", is: [{ kind: "delve_wolf", level: 1 }] }),
    ],
  },
  {
    // noise.won; promise 10. Out of the Lake holds a third eel the cleared room brings in (rule 180). A bluesilver Pick
    // digs 3 lake-iron ore; roots-metal Mattocks fell an eel each; roots-metal Braces hold the eels' Shocks. The told
    // arrival's roll is stated as the later turn.
    id: "written-wave",
    title: "A third eel still comes in when the first two fall; what the noise told waits with the act's boss once the fight is won",
    teaches: [],
    setup: fight(8, [card("Pick", "pick", 2), ...cards("Brace", "brace", 6, 1, 4), card("MattockA", "mattock", 4), card("MattockB", "mattock", 4), ...cards("Brace", "brace", 5, 7, 4), card("MattockC", "mattock", 4), ...cards("Brace", "brace", 6, 12, 4)], {
      act: 2,
      enemies: { EelA: 1, EelB: 2, EelC: 3 },
      rolls: [{ key: "noise/{enc}/2", index: 1 }],
    }),
    script: [
      work(`${braces(1, 4)},{Pick}@4`),
      expect(noiseSaid("marked:1", "told:1")),
      work("{MattockA}@0,{MattockB}@2,{Brace7}@4"),
      // The two eels fall; the third comes in, and the fight goes on. The told one is still coming.
      expect({ check: "enemies", are: ["EelC"] }, noiseSaid(), heard("told.0.name", "Lake Eel")),
      work("{MattockC}@0"),
      expect({ check: "ended", result: "victory" }, noiseSaid("waits:1")),
    ],
  },
  {
    // noise.waits (2026-12-22, dig on). Two wolves the act's fights left behind them wait in the Great Tor's room, the
    // second a level heavier.
    id: "noise-waits",
    title: "What waits with the boss shows from his fight's first turn, and steps in front of him one at a time from turn 2",
    teaches: [],
    setup: fight(7, cards("Brace", "brace", 18), {
      mech: { [NOISE]: { act: 1, count: 0, waits: [{ kind: "delve_wolf", level: 1 }, { kind: "delve_wolf", level: 2 }] } },
      enemies: { Tor: 1, WolfA: 2, WolfB: 3 },
    }),
    script: [
      expect(heard("told.0.latest", 1), heard("told.1.latest", 2), { check: "enemies", are: ["Tor"] }),
      work(braces(1, 4)),
      expect(noiseSaid("arrived:1"), { check: "enemies", are: ["WolfA", "Tor"] }, { check: "enemyHp", enemy: "WolfA", is: 16 }),
      work(braces(7, 4)),
      expect(noiseSaid("arrived:2"), { check: "enemies", are: ["WolfB", "WolfA", "Tor"] }, { check: "enemyHp", enemy: "WolfB", is: 21 }),
    ],
  },
  {
    // noise.act-count; promise 15. The second act, after 15 noise in the first: the count starts again. Light the Room
    // rings as it is built and again from beside the course (A3 r1, B3); a bluesilver Pick digs 3 lake-iron ore; a
    // roots-metal Sledge fells the two Crawlers, and again the third, which the cleared room brings in (A4, 2026-12-18:
    // Crawlers is two, then one).
    id: "act-count",
    title: "Everything heard goes on to the act's count, the ore dug and the rings, and the count starts again in a new act",
    teaches: [],
    setup: fight(10, [card("Room", "lightroom"), card("Pick", "pick", 2), ...cards("Brace", "brace", 5, 1, 4), card("Sledge", "sledge", 4), ...cards("Brace", "brace", 6, 6, 4)], {
      act: 2,
      mech: { [NOISE]: { act: 1, count: 150 } },
      enemies: { CrawlerA: 1, CrawlerB: 2, CrawlerC: 3 },
      shuffles: [
        ["Room", "Pick", "Brace1", "Brace2", "Brace3", "Brace4", "Brace5", "Sledge", "Brace6", "Brace7", "Brace8", "Brace9", "Brace10", "Brace11"],
        ["Sledge", "Brace1", "Brace2", "Brace3", "Brace4", "Brace5", "Pick", "Brace6", "Brace7", "Brace8", "Brace9", "Brace10", "Brace11"],
      ],
    }),
    script: [
      // The first act's noise does not carry into the second.
      expect(heard("carried", 0), heard("level", 0), heard("told", [])),
      work(`{Room}@0,${braces(1, 3, 1)},{Pick}@4`),
      // 1 ring and 3 ore.
      expect(heard("heard", 1), heard("level", 1)),
      work(`{Sledge}@1,${braces(6, 1, 4)}`),
      // The two fall, and the third comes in.
      expect({ check: "enemies", are: ["CrawlerC"] }),
      work(`{Sledge}@1,${braces(1, 1, 4)}`),
      // 1 more ring at each Work, then the fight is won: 6 noise heard, and 1 more for a fight won.
      expect({ check: "ended", result: "victory" }, { check: "carried", id: NOISE, at: "act", is: 2 }, { check: "carried", id: NOISE, at: "count", is: 70 }),
    ],
  },
];
