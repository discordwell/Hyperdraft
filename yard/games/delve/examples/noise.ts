// The noise's examples (unit examples-noise, A1): what is heard, the marks, the arrival they bill, the
// level, a won fight, and the act's count. Owed, by id: noise-heard, noise-mark, noise-bill, noise-stirs, one-a-work, noise-level,
// noise-won, written-wave, act-count. Which rule each plays is bible/rules.json's.
//
// Each deck is dealt in the order it is listed (one shuffle, top first) and holds a hand for every turn the example
// plays, so no later shuffle is rolled: a turn's hand is the next six cards on the meadow, seven in the caves, eight in
// the Old Country (rule course.draw). No deck holds a card the first hand deals ahead of the rest (a Drystone Wall, a
// Lampstone, a Cairn, a Hone, Ring Wall, Temper), so the first hand is the list's first cards (rule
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

/** The noise's events of the last action, each `ev:n`, where n is a level for `marked` and `arrived`. */
export const noiseSaid = (...are: string[]): MechCheck => ({ check: "events", id: NOISE, are });

/** `n` Braces from `Brace<from>` on, laid on the blocks from `at` on. */
const braces = (from: number, n: number, at = 0): string =>
  Array.from({ length: n }, (_, i) => `{Brace${from + i}}@${at + i}`).join(",");

export const NOISE_EXAMPLES: readonly ModuleExample[] = [
  {
    // noise.heard; promise 11. On the meadow a stone Pick digs 2 ore. The bear's moves repeat: Swipe, Swipe, Roar.
    id: "noise-heard",
    title: "Each ore dug makes one noise unless a Muffle quiets it, a spike rings once each time it activates, and nothing is heard twice",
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
      work("{Swing}@0,{Room}@1,{Brace10}@3"),
      // Light the Room fires twice, lifts the Brace after it each time and rings twice; the seam is dug out, so only the rings are heard: 2 and 2 is 4, a
      // mark at 3 and 1 toward the next. The course's own count stands as it was. It goes beside the course after its
      // Work (the integrator, 2026-12-12: LN167 R2, P-lamplight's measure).
      expect(
        { check: "events", id: COURSE, are: ["fired:1@0/Swing", "fired:1@1/Room", "built:1@1/Room", "rang:1@1/Room", "fired:1@1/Room", "rang:1@1/Room", "fired:3@3/Brace10", "beside:1@1/Room"] },
        noiseSaid("marked:1", "arrived:1"),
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
    // noise.held-back (2026-12-22; Brace the Door). As noise-bill, with a Door laid in the Work that wakes the wolf.
    id: "noise-held-back",
    title: "A Brace the Door keeps what its own Work wakes out until the next turn starts",
    teaches: [],
    setup: fight(3, [card("Mattock", "mattock"), card("Door", "door"), ...cards("Brace", "brace", 10)], { enemies: { DiggerA: 1, DiggerB: 2, Wolf: 3 }, picks: [{ actor: "Wolf", turn: 2, action: move("wolf", 1) }] }),
    script: [
      work("{Door}@0,{Brace1}@1,{Mattock}@2"),
      expect(noiseSaid("marked:1", "arrived:1"), { check: "enemies", are: ["Wolf", "DiggerA", "DiggerB"] }),
      // Both Diggers' 9 met Guard. Just in, the wolf sits the next foes' turn out too: the Diggers alone strike, 4 twice
      // each.
      expect({ check: "hp", is: 70 }),
      work(""),
      expect({ check: "hp", is: 54 }),
    ],
  },
  {
    // noise.mark. Two Works of a stone Pick on the face, 2 ore each.
    id: "noise-mark",
    title: "At 3 noise the dark hears you, and in Act 1 that wakes what sleeps by the seam",
    teaches: [],
    setup: fight(4, [card("PickA", "pick"), ...cards("Brace", "brace", 5, 1, 4), card("PickB", "pick"), ...cards("Brace", "brace", 5, 6, 4)], { enemies: { Bear: 1 } }),
    script: [
      expect(heard("heard", 0), heard("of", 3), heard("level", 0)),
      work(`${braces(1, 3)},{PickA}@3`),
      expect(noiseSaid(), heard("heard", 2), heard("level", 0)),
      work(`${braces(6, 3)},{PickB}@3`),
      // 4 noise passes 3: one mark. The count toward the next starts again, at 1. The fight opened at level 0.
      expect(noiseSaid("marked:1", "arrived:1"), heard("heard", 1), heard("carried", 0), heard("level", 1)),
    ],
  },
  {
    // noise.bill; promise 8. A Mattock digs 4 ore on turn 1 and wakes the wolf that sleeps by the seam.
    id: "noise-bill",
    title: "The Work that passes a mark brings in who sleeps by the seam, in front of the rest, and he does not act that turn",
    teaches: [],
    setup: fight(3, [card("Mattock", "mattock"), ...cards("Brace", "brace", 11)], {
      enemies: { DiggerA: 1, DiggerB: 2, Wolf: 3 },
      picks: [{ actor: "Wolf", turn: 2, action: move("wolf", 1) }],
    }),
    script: [
      expect(heard("next.name", "Starving Wolf"), heard("next.level", 1)),
      work(`${braces(1, 2)},{Mattock}@2`),
      // He came in as the Work ended, and the Diggers alone struck, 9 each, which met Guard.
      expect(noiseSaid("marked:1", "arrived:1"), { check: "enemies", are: ["Wolf", "DiggerA", "DiggerB"] }, heard("next", null), { check: "hp", is: 70 }),
      // His bite for 8, and theirs, 4 twice each.
      work(""),
      expect({ check: "hp", is: 46 }),
    ],
  },
  {
    // noise.bill (2026-12-22): in the second act the third mark wakes. A bluesilver Pick digs 3 ore, and Light the Room
    // rings once as it fires and once with each Work after.
    id: "noise-stirs",
    title: "In the second act the first two marks stir who sleeps by the seam, and the third wakes him",
    teaches: [],
    setup: fight(11, [card("Room", "lightroom"), card("PickA", "pick", 2), ...cards("Brace", "brace", 5), card("PickB", "pick", 2), ...cards("Brace", "brace", 13, 6)], {
      act: 2,
      enemies: { Watch: 1, Crawler: 2 },
    }),
    script: [
      // He is shown as heavy as the third mark wakes him.
      expect(heard("marks", 0), heard("wakesAt", 3), heard("next.level", 3)),
      work(`{Room}@0,${braces(1, 2, 2)},{PickA}@4`),
      expect(noiseSaid("marked:1"), heard("marks", 1), { check: "enemies", are: ["Watch"] }, heard("next.level", 3)),
      work(`${braces(6, 4)},{PickB}@4`),
      expect(noiseSaid("marked:2"), heard("marks", 2), { check: "enemies", are: ["Watch"] }, heard("next.level", 3)),
      // The seam is dug out, and the spike's ring is the ninth noise.
      work(braces(12, 4)),
      expect(noiseSaid("marked:3", "arrived:3"), { check: "enemies", are: ["Crawler", "Watch"] }),
    ],
  },
  {
    // noise.one-a-work; promise 9. On the meadow a stone Mattock digs the seam's 4 ore, and Once More fires Ring
    // Wall twice, which rings twice: 6 noise in one Work. The spike rings once with each Work after.
    id: "one-a-work",
    title: "One Work that passes two marks wakes one thing, one size bigger for the second, and after it a mark wakes nothing",
    teaches: [],
    setup: fight(3, [card("Swing", "swing"), card("Fold", "fold"), card("Mattock", "mattock"), ...cards("Brace", "brace", 27)], { enemies: { DiggerA: 1, DiggerB: 2, Wolf: 3 } }),
    script: [
      // Before any Work the hollow shows who sleeps there, as heavy as the act's first mark would wake him.
      expect(heard("next.name", "Starving Wolf"), heard("next.level", 1)),
      work("{Swing}@0,{Fold}@1,{Mattock}@2"),
      expect(noiseSaid("marked:2", "arrived:2"), heard("level", 2), { check: "enemies", are: ["Wolf", "DiggerA", "DiggerB"] }, heard("next", null)),
      work(`{Brace4}@0,${braces(5, 2, 2)}`),
      work(`{Brace10}@0,${braces(11, 2, 2)}`),
      work(`{Brace16}@0,${braces(17, 2, 2)}`),
      // The spike's third ring since is a mark, and no second one comes.
      expect(noiseSaid("marked:3"), { check: "enemies", are: ["Wolf", "DiggerA", "DiggerB"] }, heard("next", null)),
    ],
  },
  {
    // noise.draws-in (2026-12-22). Six Works of Braces bring the bear no nearer to falling. Its own Roars, in turns 3 and
    // 6, give it Rise 3 each; the dark's drawing in adds 1 as turn 7 starts, then 2 as turn 8 does. The bluesilver
    // Mattock of turn 8's Work takes half its health, so nothing is added as turn 9 starts.
    id: "draws-in",
    title: "When six Works in a row bring no foe nearer to falling, every foe gains Rise as each turn starts, 1, then 2, until one loses a quarter of its health",
    teaches: [],
    setup: fight(4, [...cards("Brace", "brace", 42), card("Mattock", "mattock", 2), ...cards("Brace", "brace", 11, 43)], { enemies: { Bear: 1 } }),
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
      work(`{Mattock}@0,${braces(43, 2, 2)}`),
      expect(heard("draws", null), { check: "status", unit: "Bear", status: RISE, is: 9 }),
    ],
  },
  {
    // noise.last-one (2026-12-24). The roots-metal Pick fells the front Digger in turn 1. The other stands alone from
    // turn 2 on, which costs nothing more, and has Rise 1 as turn 3 starts and 2 as turn 4 does.
    id: "last-one",
    title: "Of two foes the one left gains 1 Rise at the start of each turn it stands alone, but for the first",
    teaches: [],
    setup: fight(3, [card("Pick", "pick", 4), ...cards("Brace", "brace", 23)], { enemies: { DiggerA: 1, DiggerB: 2 } }),
    script: [
      work(`{Pick}@0,${braces(1, 3, 1)}`),
      expect({ check: "enemies", are: ["DiggerB"] }, { check: "status", unit: "DiggerB", status: RISE, is: 0 }),
      work(braces(6, 4)),
      expect({ check: "status", unit: "DiggerB", status: RISE, is: 1 }),
      work(braces(12, 4)),
      expect({ check: "status", unit: "DiggerB", status: RISE, is: 2 }),
    ],
  },
  {
    // noise.level; promise 9. The act's count is 12 noise, so this fight opens at level 1 and the crawler that sleeps here
    // is a level heavier. A bluesilver Mattock digs 6 ore and Once More rings the spike twice, two marks; its ring
    // with the next Work is the third.
    id: "noise-level",
    title: "Each size above the first gives what wakes 30% more health and 2 more on each hit",
    teaches: [],
    setup: fight(11, [card("Swing", "swing"), card("Room", "lightroom"), card("Mattock", "mattock", 2), ...cards("Brace", "brace", 18)], {
      act: 2,
      mech: { [NOISE]: { act: 2, count: 120 } },
      enemies: { Watch: 1, Crawler: 2 },
    }),
    script: [
      expect(heard("carried", 1), heard("level", 1), heard("told", []), heard("next.level", 4), heard("next.hp", 63)),
      work("{Swing}@0,{Room}@1,{Mattock}@3"),
      expect(noiseSaid("marked:3"), heard("level", 3), { check: "enemies", are: ["Watch"] }),
      work(braces(5, 4)),
      // Three levels above the first: 90% more health, and each of its hits 6 harder. A crawler at the first level bites 10: the Stair Watch's lamp
      // settles the dark's Ravenous.
      expect(noiseSaid("marked:4", "arrived:4"), { check: "enemyHp", enemy: "Crawler", is: 63 }, { check: "intent", actor: "Crawler", is: "Bite 16" }),
    ],
  },
  {
    // noise.won; promise 10. A roots-metal Pick fells a Digger; Once More fires a roots-metal Mattock twice on the
    // face, which digs the meadow's 4 ore and then fells the other.
    id: "noise-won",
    title: "What the winning Work wakes goes on ahead to wait with the act's boss",
    teaches: [],
    setup: fight(3, [card("Pick", "pick", 4), card("Swing", "swing"), card("Mattock", "mattock", 4), ...cards("Brace", "brace", 5)], {
      enemies: { DiggerA: 1, DiggerB: 2 },
    }),
    script: [
      work("{Pick}@0,{Swing}@1,{Mattock}@2"),
      // The empty room brought nothing in.
      expect({ check: "ended", result: "victory" }, noiseSaid("marked:1", "waits:1"), { check: "carried", id: NOISE, at: "waits", is: { kind: "delve_wolf", level: 1 } }),
    ],
  },
  {
    // Promise 10. Out of the Lake holds a third eel the cleared room brings in (rule 180). Roots-metal Mattocks fell an
    // eel each; Once More fires a third twice on the face, which digs the seam's 6 lake-iron and then fells the last.
    // A Long Shift is heard for 1 and two Struck Lodes for 1 each, so the winning Work reaches 9 noise, the mark that wakes in the second act.
    id: "written-wave",
    title: "A third eel still comes in when the first two fall; what the winning Work wakes waits with the act's boss",
    teaches: [],
    setup: fight(8, [card("MattockA", "mattock", 4), card("MattockB", "mattock", 4), card("Shift", "longshift", 2), ...cards("Brace", "brace", 4, 1, 4), card("Swing", "swing"), card("MattockC", "mattock", 4), card("LodeA", "lode"), card("LodeB", "lode"), ...cards("Brace", "brace", 3, 5, 4)], {
      act: 2,
      enemies: { EelA: 1, EelB: 2, EelC: 3 },
    }),
    script: [
      work("{MattockA}@0,{MattockB}@2,{Shift}@4"),
      expect({ check: "enemies", are: ["EelC"] }, noiseSaid()),
      work("{LodeA}@0,{LodeB}@1,{Swing}@2,{MattockC}@3"),
      expect({ check: "ended", result: "victory" }, noiseSaid("marked:3", "waits:1")),
    ],
  },
  {
    // noise.waits (2026-12-22, dig on). A wolf the act's fights left behind them waits in the Great Tor's room, a level
    // heavier for another.
    id: "noise-waits",
    title: "Who waits with the boss shows from the fight's first turn, and steps in front of him as turn 2 starts",
    teaches: [],
    setup: fight(7, cards("Brace", "brace", 18), {
      mech: { [NOISE]: { act: 1, count: 0, waits: { kind: "delve_wolf", level: 2 } } },
      enemies: { Tor: 1, Wolf: 2 },
    }),
    script: [
      expect(heard("told.0.level", 2), heard("told.0.turns", 1), { check: "enemies", are: ["Tor"] }),
      work(braces(1, 4)),
      expect(noiseSaid("arrived:2"), { check: "enemies", are: ["Wolf", "Tor"] }, { check: "enemyHp", enemy: "Wolf", is: 21 }),
    ],
  },
  {
    // noise.waits (2026-12-23). Each Pick hits for 36: two take the Great Tor from 123 past his half, and the third fells the
    // wolf of 21 who steps in front of him.
    id: "noise-waits-half",
    title: "Who waits with the boss steps in as soon as he has lost half his health, and takes the rest of that Work",
    teaches: [],
    setup: fight(7, [card("PickA", "pick", 5), card("PickB", "pick", 5), card("PickC", "pick", 5), ...cards("Brace", "brace", 15)], {
      mech: { [NOISE]: { act: 1, count: 0, waits: { kind: "delve_wolf", level: 2 } } },
      enemies: { Tor: 1, Wolf: 2 },
    }),
    script: [
      expect(heard("told.0.level", 2), { check: "enemies", are: ["Tor"] }),
      work("{PickA}@0,{PickB}@1,{PickC}@2"),
      expect(noiseSaid("forward:2"), { check: "enemies", are: ["Tor"] }, { check: "enemyHp", enemy: "Tor", is: 51 }),
    ],
  },
  {
    // noise.act-count; promise 15. The second act, after 15 noise in the first: the count starts again. Light the Room
    // rings as it is built and again from beside the course (A3 r1, B3); a bluesilver Pick digs 3 lake-iron ore; a
    // roots-metal Sledgehammer fells the two Crawlers, and again the third, which the cleared room
    // brings in (A4, 2026-12-18: Crawlers is two, then one).
    id: "act-count",
    title: "Everything heard goes on to the act's count, the ore dug and the rings, and the count starts again in a new act",
    teaches: [],
    setup: fight(10, [card("Room", "lightroom"), card("Pick", "pick", 2), ...cards("Brace", "brace", 5, 1, 4), card("Sledgehammer", "sledge", 4), ...cards("Brace", "brace", 6, 6, 4)], {
      act: 2,
      mech: { [NOISE]: { act: 1, count: 150 } },
      enemies: { CrawlerA: 1, CrawlerB: 2, CrawlerC: 3 },
      shuffles: [
        ["Room", "Pick", "Brace1", "Brace2", "Brace3", "Brace4", "Brace5", "Sledgehammer", "Brace6", "Brace7", "Brace8", "Brace9", "Brace10", "Brace11"],
        ["Sledgehammer", "Brace1", "Brace2", "Brace3", "Brace4", "Brace5", "Pick", "Brace6", "Brace7", "Brace8", "Brace9", "Brace10", "Brace11"],
      ],
    }),
    script: [
      // The first act's noise does not carry into the second.
      expect(heard("carried", 0), heard("level", 0), heard("told", [])),
      work(`{Room}@0,${braces(1, 2, 2)},{Pick}@4`),
      // 1 ring and 3 ore.
      expect(heard("heard", 1), heard("level", 1)),
      work(`{Sledgehammer}@1,${braces(6, 1, 4)}`),
      // Both fall, and the fight's own third comes in.
      expect({ check: "enemies", are: ["CrawlerC"] }),
      work(`{Sledgehammer}@1,${braces(1, 1, 4)}`),
      // 1 more ring at each Work, then the fight is won: 6 noise heard, and 1 more for a fight won.
      expect({ check: "ended", result: "victory" }, { check: "carried", id: NOISE, at: "act", is: 2 }, { check: "carried", id: NOISE, at: "count", is: 70 }),
    ],
  },
];
