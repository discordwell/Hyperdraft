// The row's examples (unit examples-row, A1): the course's laying, firing, standing, Guard and the face. Owed, by id:
// work-order, width, next-empty, tier-stacks (played twice: two lifts on one card, then the next Work back at its own
// tier), stands, beside, full-course, wall-falls, fold-flat, guard-first, behind, face-dig, face-too-soft, face-covered, draw,
// found-draw (A3 r1, B12), draw-shuffle (the draw across a shuffle), first-hand, first-hand-shuffle (the first hand from
// a second shuffle's order), used-up, hand-stays, hand-fires, sand, on-thing, on-block, stone, frozen, snap, snap-walled. Which rule each plays is bible/rules.json's.
//
// Each plays a fight of the pack (content/fights.ts) through the real `step`, at the pack's numbers: M is 5 at stone, 8
// at bluesilver, 12 at lake-iron and 24 at roots-metal, then 10 more a tier; D is 2 at stone and 3 at bluesilver
// (mechanics/course/tuning.ts). The meadow's course has 4 blocks, the caves' 5 and the Old Country's 6. A deck smaller
// than the draw is drawn whole each turn, so most examples state only the shuffles they read. A foe that picks its moves
// at random has each move it makes stated.

import type { ActionId, DeckEntry, ExampleSetup, ModuleExample } from "../../../packages/core/src/index.ts";
import { actionId, caseId } from "../../../packages/core/src/index.ts";
import { fightId } from "../content/fights.ts";
import { RISE } from "../content/statuses.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { COURSE } from "../mechanics/types.ts";

/** A deck card: its label, its kind, and its tier where it is not the starter's (stone). */
const card = (label: string, key: KindKey, tier?: number): DeckEntry => (tier === undefined ? { label, card: kindId(key), upgraded: false } : { label, card: kindId(key), upgraded: false, tier });

/** A fight of the pack by its number (content/fights.ts), on Regular with Wren whole, and what the example states. */
const fight = (n: number, deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => ({
  case: fightId(n),
  difficulty: "regular",
  hp: 70,
  gold: 0,
  deck,
  relics: [],
  flags: [],
  shuffles: [],
  picks: [],
  enemies: {},
  ...rest,
});

/** A foe's move by its key and its place in the foe's list of moves, from 1 (content/foes.ts `actionOf`). */
const moveOf = (foe: string, n: number): ActionId => actionId(`${foe}_${n}`);

/** The end of the turn on a row: `{Label}@block` pairs, left to right, blocks from 0. */
const work = (payload: string) => ({ act: { do: "endTurn" as const, payload } });

/** What the course shows at a dotted path of its view (course/index.ts `observe`). */
const seen = (at: string, is: string | number | boolean | null) => ({ check: "observed" as const, id: COURSE, at, is });

/** The course's events of the last action, in order. */
const events = (...are: string[]) => ({ check: "events" as const, id: COURSE, are });

/** The course's words refusing a row, or null where it takes it. */
const refused = (payload: string, is: string | null) => ({ check: "refused" as const, payload, is });

const WOLF = { howl: moveOf("wolf", 3) };
const BREATH = moveOf("thaw", 1);

export const ROW_EXAMPLES: readonly ModuleExample[] = [
  // ---- course.work-order -----------------------------------------------------------------------------------------
  {
    id: "work-order",
    title: "One Work activates every block from left to right, a wall that stood from the last Work and a wall built in this one alike",
    teaches: [],
    // The Great Tor: Slam 22, then Gather, which strikes nothing.
    setup: fight(7, [card("WallA", "wall"), card("WallB", "wall"), card("PickA", "pick"), card("BraceA", "brace"), card("BraceB", "brace"), card("BraceC", "brace")], {
      enemies: { Tor: 1 },
    }),
    script: [
      // Guard 18 and a wall of 10 meet the Slam of 22: the wall keeps 6.
      work("{WallA}@0,{BraceA}@1,{BraceB}@2,{BraceC}@3"),
      { expect: [seen("blocks.0.stands.name", "Drystone Wall"), seen("blocks.0.stands.health", 6), { check: "hp", is: 70 }] },
      work("{PickA}@1,{WallB}@2,{BraceA}@3"),
      {
        expect: [
          events("fired:1@0/WallA", "mended:5@0/WallA", "fired:1@1/PickA", "fired:1@2/WallB", "built:1@2/WallB", "fired:1@3/BraceA"),
          seen("blocks.0.stands.health", 11),
          seen("blocks.2.stands.health", 10),
          { check: "enemyHp", enemy: "Tor", is: 118 },
        ],
      },
    ],
  },

  // ---- course.width ----------------------------------------------------------------------------------------------
  {
    id: "width",
    title: "A Mattock takes two blocks and a Pick and a Brace one each, so the three fill the meadow's four blocks with nothing else to pay",
    teaches: [],
    setup: fight(4, [card("Mattock", "mattock"), card("PickA", "pick"), card("BraceA", "brace")], { enemies: { Bear: 1 } }),
    script: [
      {
        expect: [
          { check: "energy", is: 0 },
          { check: "canPlay", card: "Mattock", is: false },
          refused("{Mattock}@0,{PickA}@2,{BraceA}@3", null),
          refused("{PickA}@0,{BraceA}@1,{Mattock}@3", "Mattock is 2 blocks wide, so from block 4 it runs past the last of 4 blocks"),
        ],
      },
      work("{Mattock}@0,{PickA}@2,{BraceA}@3"),
      { expect: [events("fired:1@0/Mattock", "fired:1@2/PickA", "fired:1@3/BraceA"), { check: "enemyHp", enemy: "Bear", is: 30 }, { check: "hp", is: 59 }] },
    ],
  },

  // ---- course.next ------------------------------------------------------------------------------------------------
  {
    id: "next-empty",
    title: "Staircase lifts the second card to its right and not the first, and the Chisel's lift does nothing with no card in the next block",
    teaches: [],
    setup: fight(4, [card("Grain", "grain"), card("PickA", "pick"), card("Chisel", "chisel")], { enemies: { Bear: 1 } }),
    script: [
      work("{Grain}@0,{PickA}@1,{Chisel}@2"),
      { expect: [events("fired:1@0/Grain", "fired:1@1/PickA", "fired:2@2/Chisel", "nothing:1@2/Chisel"), { check: "enemyHp", enemy: "Bear", is: 34 }] },
      work("{PickA}@0,{Grain}@3"),
      { expect: [events("fired:1@0/PickA", "fired:1@3/Grain", "alone:0@3/Grain"), { check: "enemyHp", enemy: "Bear", is: 29 }] },
    ],
  },

  // ---- course.tier (stacks) ----------------------------------------------------------------------------------------
  {
    id: "tier-stacks",
    title: "One level 4 Pick gains no level and the other gains three, past level 4, and in the next Work both activate at their own level",
    teaches: [],
    // Two Lamp-eaters stand: the Picks strike the first, the Chisel the one behind it.
    setup: fight(17, [card("Grain", "grain"), card("PickA", "pick", 4), card("Chisel", "chisel"), card("PickB", "pick", 4)], { enemies: { Eater: 1 } }),
    script: [
      // Staircase lifts the Chisel a tier and PickB two; the Chisel lifts PickB once more. 24, 8 and 60: past
      // roots-metal each tier adds 12, as the step into it did (promise 4: a later gained tier adds no less than the first).
      work("{Grain}@0,{PickA}@1,{Chisel}@2,{PickB}@3"),
      { expect: [events("fired:1@0/Grain", "fired:4@1/PickA", "fired:2@2/Chisel", "fired:7@3/PickB"), { check: "enemyHp", enemy: "Eater", is: 54 }] },
      work("{PickA}@0,{PickB}@1"),
      {
        expect: [
          events("fired:4@0/PickA", "fired:4@1/PickB"),
          { check: "tier", card: "PickA", is: 4 },
          { check: "tier", card: "PickB", is: 4 },
        ],
      },
    ],
  },

  // ---- course.stands ----------------------------------------------------------------------------------------------
  {
    id: "stands",
    // A3 r1: the Hone is a move now (it keeps a tier for the fight), so the Cairn, which lifts every card to its right, stands here.
    title: "A Cairn is built when the Work reaches it, keeps its block, and activates again in the next Work",
    teaches: [],
    setup: fight(4, [card("PickA", "pick"), card("Cairn", "cairn"), card("PickB", "pick"), card("BraceA", "brace")], { enemies: { Bear: 1 } }),
    script: [
      work("{PickA}@0,{Cairn}@1,{PickB}@2,{BraceA}@3"),
      {
        expect: [
          events("fired:1@0/PickA", "fired:1@1/Cairn", "built:1@1/Cairn", "fired:2@2/PickB", "fired:2@3/BraceA"),
          seen("blocks.1.stands.name", "Cairn"),
          { check: "pile", pile: "exhausted", is: ["Cairn"] },
          { check: "enemyHp", enemy: "Bear", is: 34 },
        ],
      },
      work("{PickA}@0,{PickB}@2,{BraceA}@3"),
      { expect: [events("fired:1@0/PickA", "fired:1@1/Cairn", "fired:2@2/PickB", "fired:2@3/BraceA"), seen("blocks.1.stands.name", "Cairn"), { check: "enemyHp", enemy: "Bear", is: 21 }] },
    ],
  },
  {
    id: "beside",
    title: "A Lampstone leaves its block after the Work it is laid and stands beside the blocks, where it still lights the Digger behind the front",
    teaches: [],
    // Under the Floor: two Diggers; on the meadow the one behind the front stands in the dark.
    setup: fight(3, [card("PickA", "pick"), card("Lamp", "lamp"), card("BraceA", "brace"), card("PickB", "pick")], { enemies: { DiggerA: 1, DiggerB: 2 } }),
    script: [
      // On the meadow the Digger behind the front stands in the dark: no move of its shows.
      { expect: [seen("foes.1.lit", false), { check: "intent", actor: "DiggerB", is: "none" }] },
      work("{PickA}@0,{Lamp}@1,{BraceA}@2"),
      {
        expect: [
          events("fired:1@0/PickA", "fired:1@1/Lamp", "built:1@1/Lamp", "fired:1@2/BraceA", "beside:1@1/Lamp", "sign:1@3", "sign:1@3"),
          seen("beside.0.name", "Lampstone"),
          seen("blocks.1.stands", null),
          seen("blocks.1.free", true),
          seen("foes.1.lit", true),
          { check: "intent", actor: "DiggerB", is: "Two Blows 8x2" },
        ],
      },
      work("{PickA}@0,{PickB}@1,{BraceA}@2"),
      { expect: [events("fired:1@-1/Lamp", "fired:1@0/PickA", "fired:1@1/PickB", "fired:1@2/BraceA", "sign:1@3", "sign:1@3"), seen("beside.0.name", "Lampstone")] },
    ],
  },

  // ---- course.full ------------------------------------------------------------------------------------------------
  {
    id: "full-course",
    title: "With a thing on every block, a Pick is laid over a wall, and the wall goes to the discard pile as the Work starts",
    teaches: [],
    // The Ice Cave: Guard and four things stand between the Thaw's Breaths and Wren.
    setup: fight(6, [card("WallA", "wall"), card("WallB", "wall"), card("Cairn", "cairn"), card("WallC", "wall", 2), card("PickA", "pick"), card("BraceA", "brace")], {
      shuffles: [["WallA", "WallB", "Cairn", "WallC", "PickA", "BraceA"], ["PickA", "BraceA"], ["WallA", "PickA", "BraceA"]],
      picks: [
        { actor: "Thaw", turn: 1, action: BREATH },
        { actor: "Thaw", turn: 2, action: BREATH },
      ],
      enemies: { Thaw: 1 },
    }),
    script: [
      work("{WallA}@0,{WallB}@1,{Cairn}@2,{WallC}@3"),
      { expect: [seen("blocks.0.free", true), seen("blocks.3.free", true), refused("{PickA}@0", null)] },
      work("{PickA}@0"),
      {
        expect: [
          events("cleared:1@0/WallA", "fired:1@0/PickA", "fired:1@1/WallB", "mended:5@1/WallB", "fired:1@2/Cairn", "fired:3@3/WallC", "mended:12@3/WallC", "walled:12@3/WallC"),
          seen("blocks.0.stands", null),
          // The wall went to the discard pile, so the next shuffle deals it.
          { check: "hand", is: ["WallA", "PickA", "BraceA"] },
        ],
      },
    ],
  },

  // ---- course.frozen (2026-12-22) ---------------------------------------------------------------------------------
  {
    id: "frozen",
    title: "The Thaw freezes the two blocks that struck it, and leaves the wall's; next turn a card goes on the one left open, and the ice is gone after",
    teaches: [],
    setup: fight(6, [card("WallA", "wall"), card("PickA", "pick"), card("PickB", "pick"), card("BraceA", "brace"), card("BraceB", "brace")], {
      picks: [
        { actor: "Thaw", turn: 1, action: BREATH },
        { actor: "Thaw", turn: 2, action: BREATH },
      ],
      enemies: { Thaw: 1 },
    }),
    script: [
      work("{WallA}@0,{PickA}@1,{PickB}@2,{BraceA}@3"),
      {
        expect: [
          events("fired:1@0/WallA", "built:1@0/WallA", "fired:1@1/PickA", "fired:1@2/PickB", "fired:1@3/BraceA", "sign:1@1", "sign:1@2", "walled:6@0/WallA"),
          seen("blocks.0.rime", false),
          seen("blocks.1.rime", true),
          seen("blocks.2.rime", true),
          refused("{BraceB}@1", "block 2 is frozen"),
          refused("{BraceB}@3", null),
        ],
      },
      work("{BraceB}@3"),
      { expect: [seen("blocks.1.rime", false), seen("blocks.2.rime", false), seen("blocks.1.free", true)] },
    ],
  },

  // ---- course.wall-flat -------------------------------------------------------------------------------------------
  {
    id: "wall-falls",
    title: "A drystone wall the Bear breaks goes to the discard pile, and its block is free",
    teaches: [],
    setup: fight(4, [card("WallA", "wall"), card("PickA", "pick"), card("BraceA", "brace")], {
      shuffles: [["WallA", "PickA", "BraceA"], ["WallA", "PickA", "BraceA"]],
      enemies: { Bear: 1 },
    }),
    script: [
      work("{WallA}@0,{PickA}@1"),
      {
        expect: [
          events("fired:1@0/WallA", "built:1@0/WallA", "fired:1@1/PickA", "walled:10@0/WallA", "broke:1@0/WallA"),
          seen("blocks.0.stands", null),
          seen("blocks.0.free", true),
          { check: "hand", is: ["WallA", "PickA", "BraceA"] },
          { check: "hp", is: 63 },
        ],
      },
    ],
  },
  {
    id: "fold-flat",
    title: "Ring Wall keeps its block when it is broken, takes no hit while it is down, and stands up again when it next activates",
    teaches: [],
    setup: fight(4, [card("Fold", "fold"), card("PickA", "pick")], { enemies: { Bear: 1 } }),
    script: [
      // The Pick is laid apart from the Fold, so it gives it nothing.
      work("{Fold}@0,{PickA}@2"),
      {
        expect: [
          events("fired:1@0/Fold", "built:1@0/Fold", "rang:1@0/Fold", "fired:1@2/PickA", "walled:10@0/Fold", "flat:1@0/Fold"),
          seen("blocks.0.stands.name", "Ring Wall"),
          seen("blocks.0.stands.flat", true),
          seen("blocks.0.free", false),
          // The Fold rings as it is built, so the Bear strikes twice.
          { check: "hp", is: 46 },
        ],
      },
      // It stands again with 5; the first blow of 17 lays it flat once more, and the second passes it whole.
      work("{PickA}@2"),
      {
        expect: [
          events("fired:1@0/Fold", "rang:1@0/Fold", "stood:5@0/Fold", "fired:1@2/PickA", "walled:5@0/Fold", "flat:1@0/Fold"),
          seen("blocks.0.stands.flat", true),
          { check: "hp", is: 17 },
        ],
      },
    ],
  },

  // ---- course.guard-first ----------------------------------------------------------------------------------------
  {
    id: "guard-first",
    title: "Each hit meets Guard first, then the wall nearer the foes, then Wren, while a reach passes the walls and a batter strikes them twice as hard",
    teaches: [],
    // The Lamp-thief: Slip In (a blow of 11), then Snatch (a reach of 11, once for each of the three lights in his sack) and Cosh (a batter of 31).
    setup: fight(306, [card("WallA", "wall"), card("WallB", "wall"), card("BraceA", "brace")], { enemies: { Thief: 1 } }),
    script: [
      // The blow of 11 as he slips in: Guard 6, then 5 on WallB, the nearer the foes.
      work("{WallA}@0,{WallB}@1,{BraceA}@2"),
      { expect: [{ check: "hp", is: 70 }, seen("blocks.0.stands.health", 10), seen("blocks.1.stands.health", 5)] },
      // The walls mend to 15 and 10. The Snatch's three reaches of 11: Guard 6 meets the first, and all pass the walls.
      work("{BraceA}@2"),
      { expect: [{ check: "hp", is: 43 }, seen("blocks.0.stands.health", 15), seen("blocks.1.stands.health", 10)] },
      // The walls mend to 20 and 15. The Cosh of 31, and no Guard: it batters WallB's 15 down at twice the strike (8 of
      // it) and WallA's 20 (10 of it), and 13 land on Wren.
      work(""),
      {
        expect: [
          events("fired:1@0/WallA", "mended:5@0/WallA", "fired:1@1/WallB", "mended:5@1/WallB", "walled:15@1/WallB", "broke:1@1/WallB", "walled:20@0/WallA", "broke:1@0/WallA"),
          { check: "hp", is: 30 },
          seen("blocks.0.stands", null),
          seen("blocks.1.stands", null),
        ],
      },
    ],
  },

  // ---- course.behind -----------------------------------------------------------------------------------------------
  {
    id: "behind",
    title: "On Hard, from the second turn on, half of each blow comes from behind Wren: her Guard meets it, her wall takes the other half, and on turn one the wall took it all",
    teaches: [],
    // A Stair Watch in the caves: a Strike of 22, and then another.
    setup: fight(11, [card("Wall", "wall", 4), card("Brace", "brace")], { difficulty: "hard", act: 2 }),
    script: [
      { expect: [seen("behind.boards", 1)] },
      // Turn 1: 22 on the wall.
      work("{Wall}@0"),
      { expect: [{ check: "hp", is: 70 }, seen("behind.boards", 0)] },
      // Turn 2: 11 of the 22 come from behind, 6 of them on her Guard; the other half is the wall's.
      work("{Brace}@2"),
      { expect: [{ check: "hp", is: 65 }, events("fired:4@0/Wall", "mended:24@0/Wall", "fired:1@2/Brace", "behind:11", "walled:11@0/Wall", "sign:1@2")] },
    ],
  },

  // ---- course.face ------------------------------------------------------------------------------------------------
  {
    id: "face-dig",
    title: "A Pick on the meadow's last block digs ore in place of its hit, and the ore goes to the pack when the fight is won",
    teaches: [],
    setup: fight(4, [card("BraceA", "brace"), card("PickA", "pick"), card("Mattock", "mattock", 4)], { enemies: { Bear: 1 } }),
    script: [
      { expect: [seen("blocks.3.face", true), seen("seam.metal", 2), seen("seam.ore", 4)] },
      work("{BraceA}@0,{PickA}@3"),
      { expect: [events("fired:1@0/BraceA", "fired:1@3/PickA", "dug:2@3/PickA"), seen("dug", 2), seen("seam.ore", 2), { check: "enemyHp", enemy: "Bear", is: 47 }] },
      // A roots-metal Mattock hits 50.
      work("{Mattock}@0"),
      // The 2 dug, and the 3 a Fight chosen on the map pays (rule course.plain-pay).
      { expect: [{ check: "ended", result: "victory" }, { check: "carried", id: COURSE, at: "ore.2", is: 5 }] },
    ],
  },
  {
    id: "face-too-soft",
    title: "A level 1 Pick is too low for the caves' seam and hits instead, and lifted a level by a Staircase, as the second card to its right, it digs",
    teaches: [],
    // The Shell-Beast: the stone Pick is the first card laid to strike it, so its hit gets in.
    setup: fight(9, [card("PickA", "pick"), card("Grain", "grain"), card("BraceA", "brace")], { enemies: { Shell: 1 } }),
    script: [
      { expect: [seen("blocks.4.face", true), seen("seam.metal", 3), seen("seam.ore", 6)] },
      work("{PickA}@4"),
      { expect: [events("fired:1@4/PickA"), seen("dug", 0), seen("seam.ore", 6), { check: "enemyHp", enemy: "Shell", is: 79 }] },
      work("{Grain}@2,{BraceA}@3,{PickA}@4"),
      { expect: [events("fired:1@2/Grain", "fired:1@3/BraceA", "fired:2@4/PickA", "dug:3@4/PickA"), seen("dug", 3), seen("seam.ore", 3), { check: "enemyHp", enemy: "Shell", is: 79 }] },
    ],
  },

  // ---- course.face-covered ----------------------------------------------------------------------------------------
  {
    id: "face-covered",
    title: "A Cairn built on the last block stands on the seam, so no card can be laid there to dig",
    teaches: [],
    setup: fight(4, [card("PickA", "pick"), card("Cairn", "cairn"), card("PickB", "pick")], { enemies: { Bear: 1 } }),
    script: [
      { expect: [seen("blocks.3.face", true)] },
      work("{PickA}@0,{Cairn}@3"),
      { expect: [seen("blocks.3.face", false), seen("blocks.3.stands.name", "Cairn"), seen("seam.ore", 4), refused("{PickB}@3", "Cairn is on block 4, so lay Pick on block 1, 2 or 3")] },
    ],
  },

  // ---- course.draw (a pile) ---------------------------------------------------------------------------------------
  {
    id: "draw",
    title: "Wren draws six cards on the meadow's four blocks, and seven once a Set a Prop makes them five",
    teaches: [],
    setup: fight(
      4,
      // Three different found cards (the Prop, Staircase, Once More): too few for the found cards' draw (course.found-draw).
      [card("Prop", "prop"), card("PickA", "pick"), card("BraceA", "brace"), card("PickB", "pick"), card("BraceB", "brace"), card("Mattock", "mattock"), card("Chisel", "chisel"), card("PickC", "pick"), card("BraceC", "brace"), card("Grain", "grain"), card("Swing", "swing"), card("PickD", "pick"), card("BraceD", "brace"), card("PickE", "pick")],
      {
        shuffles: [["Prop", "PickA", "BraceA", "PickB", "BraceB", "Mattock", "Chisel", "PickC", "BraceC", "Grain", "Swing", "PickD", "BraceD", "PickE"]],
        enemies: { Bear: 1 },
      },
    ),
    script: [
      { expect: [seen("len", 4), { check: "hand", is: ["Prop", "PickA", "BraceA", "PickB", "BraceB", "Mattock"] }] },
      work("{Prop}@0,{PickA}@1,{BraceA}@2"),
      { expect: [seen("len", 5), { check: "hand", is: ["Chisel", "PickC", "BraceC", "Grain", "Swing", "PickD", "BraceD"] }, { check: "pile", pile: "draw", is: ["PickE"] }] },
    ],
  },

  // ---- course.found-draw ----------------------------------------------------------------------------------------------
  // A3 r1 (B12, 2026-12-12; LN77): one card more each turn for every four different found cards in the deck.
  {
    id: "found-draw",
    title: "With four different cards found on the way in her deck, Wren draws seven on the meadow's four blocks; two of one card count once",
    teaches: [],
    setup: fight(
      4,
      [card("Grain", "grain"), card("SwingA", "swing"), card("Topple", "topple"), card("PickA", "pick"), card("BraceA", "brace"), card("SwingB", "swing"), card("PickB", "pick"), card("Dazzle", "dazzle"), card("BraceB", "brace"), card("Mattock", "mattock")],
      {
        shuffles: [["Grain", "SwingA", "Topple", "PickA", "BraceA", "SwingB", "PickB", "Dazzle", "BraceB", "Mattock"]],
        enemies: { Bear: 1 },
      },
    ),
    script: [
      // Four blocks and two over are six; Staircase, Once More (two of them, counted once), Topple and Dazzle are four different found cards, one card more.
      { expect: [seen("len", 4), { check: "hand", is: ["Grain", "SwingA", "Topple", "PickA", "BraceA", "SwingB", "PickB"] }, { check: "pile", pile: "draw", is: ["Dazzle", "BraceB", "Mattock"] }] },
    ],
  },
  {
    id: "draw-shuffle",
    title: "With four cards left to draw, Wren takes them, shuffles her discard pile in, and draws two more",
    teaches: [],
    setup: fight(
      4,
      [card("PickA", "pick"), card("PickB", "pick"), card("PickC", "pick"), card("Mattock", "mattock"), card("Chisel", "chisel"), card("BraceA", "brace"), card("BraceB", "brace"), card("BraceC", "brace"), card("Grain", "grain"), card("Swing", "swing")],
      {
        shuffles: [
          ["PickA", "BraceA", "PickB", "Mattock", "BraceB", "Chisel", "PickC", "BraceC", "Grain", "Swing"],
          ["Chisel", "PickB", "BraceA", "PickA", "Mattock", "BraceB"],
        ],
        enemies: { Bear: 1 },
      },
    ),
    script: [
      { expect: [{ check: "hand", is: ["PickA", "BraceA", "PickB", "Mattock", "BraceB", "Chisel"] }, { check: "pile", pile: "draw", is: ["PickC", "BraceC", "Grain", "Swing"] }] },
      work("{PickA}@0,{Mattock}@1,{BraceA}@3"),
      {
        expect: [
          { check: "hand", is: ["PickC", "BraceC", "Grain", "Swing", "Chisel", "PickB"] },
          { check: "pile", pile: "draw", is: ["BraceA", "PickA", "Mattock", "BraceB"] },
          { check: "pile", pile: "discard", is: [] },
        ],
      },
    ],
  },

  // ---- course.first-hand (a pile) ---------------------------------------------------------------------------------
  {
    id: "first-hand",
    title: "The first hand opens with the first two cards that stand, Ring Wall waits its turn, Keld's Favour is there from the bottom of the pile, and the rest come in the shuffle's order",
    teaches: [],
    setup: fight(
      4,
      [card("PickA", "pick"), card("PickB", "pick"), card("PickC", "pick"), card("Mattock", "mattock"), card("Chisel", "chisel"), card("BraceA", "brace"), card("BraceB", "brace"), card("Lamp", "lamp"), card("Hone", "hone"), card("Cairn", "cairn"), card("WallA", "wall"), card("Fold", "fold"), card("Favour", "commission")],
      {
        shuffles: [["PickA", "Hone", "BraceA", "PickB", "Lamp", "Mattock", "BraceB", "Chisel", "PickC", "Cairn", "WallA", "Fold", "Favour"]],
        enemies: { Bear: 1 },
      },
    ),
    script: [
      {
        expect: [
          { check: "hand", is: ["Cairn", "WallA", "Favour", "PickA", "Hone", "BraceA", "PickB"] },
          { check: "pile", pile: "draw", is: ["Lamp", "Mattock", "BraceB", "Chisel", "PickC", "Fold"] },
        ],
      },
    ],
  },
  {
    id: "first-hand-shuffle",
    title: "Temper and a Lampstone against one foe wait as any card, and a later shuffle deals in its own order",
    teaches: [],
    setup: fight(
      4,
      [card("PickA", "heirloom", 2), card("PickB", "heirloom", 2), card("PickC", "pick"), card("Mattock", "mattock"), card("BraceA", "brace"), card("BraceB", "brace"), card("Lamp", "lamp"), card("Cairn", "cairn"), card("WallA", "wall"), card("Temper", "temper")],
      {
        shuffles: [
          ["PickC", "Temper", "BraceA", "Mattock", "BraceB", "Lamp", "Cairn", "PickA", "WallA", "PickB"],
          ["Mattock", "BraceA", "WallA", "Temper", "PickC"],
        ],
        enemies: { Bear: 1 },
      },
    ),
    script: [
      // The Cairn and the wall, with four cards of the shuffle after them. 2026-12-23: Temper opened every fight; here it comes
      // where the shuffle put it.
      {
        expect: [
          { check: "hand", is: ["Cairn", "WallA", "PickC", "Temper", "BraceA", "Mattock"] },
          { check: "pile", pile: "draw", is: ["BraceB", "Lamp", "PickA", "PickB"] },
        ],
      },
      work("{Cairn}@0,{PickC}@1"),
      // Four cards from the draw pile, then two from the second shuffle; the wall lies where that shuffle put it.
      {
        expect: [
          { check: "hand", is: ["BraceB", "Lamp", "PickA", "PickB", "Mattock", "BraceA"] },
          { check: "pile", pile: "draw", is: ["WallA", "Temper", "PickC"] },
        ],
      },
    ],
  },

  // ---- course.used-up ---------------------------------------------------------------------------------------------
  {
    id: "used-up",
    title: "Set a Prop is used up when it activates, so it leaves the fight and the next shuffle does not deal it",
    teaches: [],
    setup: fight(4, [card("Prop", "prop"), card("PickA", "pick"), card("BraceA", "brace")], {
      shuffles: [["Prop", "PickA", "BraceA"], ["PickA", "BraceA"]],
      enemies: { Bear: 1 },
    }),
    script: [
      work("{Prop}@0,{PickA}@1,{BraceA}@2"),
      {
        expect: [
          events("fired:1@0/Prop", "fired:1@1/PickA", "fired:1@2/BraceA", "widened:1"),
          seen("len", 5),
          { check: "pile", pile: "exhausted", is: ["Prop"] },
          { check: "hand", is: ["PickA", "BraceA"] },
        ],
      },
    ],
  },

  // ---- course.hand-stays, course.hand-fires, course.sand (2026-12-22) -----------------------------------------------
  {
    id: "hand-stays",
    title: "Set Aside keeps the first two cards left in the hand: next turn they are there beside the whole draw of six, each a level higher",
    teaches: [],
    // The Great Tor: Slam 22 into Guard 5, then Gather.
    setup: fight(7, [card("Aside", "aside"), card("PickA", "pick"), card("PickB", "pick"), card("PickC", "pick"), ...(["BraceA", "BraceB", "BraceC", "BraceD", "BraceE", "BraceF", "BraceG", "BraceH"] as const).map((l) => card(l, "brace"))], {
      shuffles: [["Aside", "BraceA", "PickA", "BraceB", "PickB", "BraceC", "PickC", "BraceD", "BraceE", "BraceF", "BraceG", "BraceH"]],
      enemies: { Tor: 1 },
    }),
    script: [
      { expect: [{ check: "hand", is: ["Aside", "BraceA", "PickA", "BraceB", "PickB", "BraceC"] }] },
      work("{Aside}@0,{BraceA}@1"),
      {
        expect: [
          events("fired:1@0/Aside", "fired:1@1/BraceA", "acted:1@0/Aside", "stayed:2", "kept:1/PickA", "kept:1/BraceB"),
          { check: "hand", is: ["PickA", "BraceB", "PickC", "BraceD", "BraceE", "BraceF", "BraceG", "BraceH"] },
        ],
      },
      work("{PickA}@0,{PickC}@1"),
      { expect: [events("fired:2@0/PickA", "snapped:6", "fired:1@1/PickC", "snapped:6")] },
    ],
  },
  {
    id: "hand-fires",
    title: "With one light lit Bright as Day activates the widest attack left in the hand, once the card on the last block has activated; the Tor snaps at the Chisel laid, and not at it",
    teaches: [],
    setup: fight(7, [card("Lamp", "lamp"), card("Noon", "noon"), card("Chisel", "chisel"), card("BraceA", "brace"), card("PickA", "pick"), card("Mattock", "mattock")], { enemies: { Tor: 1 } }),
    script: [
      work("{Lamp}@0,{Noon}@1,{Chisel}@2,{BraceA}@3"),
      { expect: [events("fired:1@0/Lamp", "built:1@0/Lamp", "fired:1@1/Noon", "fired:1@2/Chisel", "snapped:6", "fired:2@3/BraceA", "acted:1@1/Noon", "fired:1@-2/Mattock", "beside:1@0/Lamp")] },
    ],
  },
  {
    id: "on-thing",
    title: "A Brace laid on a Heaped Cairn and a Pick laid on the Anvil do nothing themselves: the Cairn counts as two for Drive Home, and next turn the Pick is back 2 levels higher",
    teaches: [],
    setup: fight(7, [card("Heaped", "heaped"), card("Anvil", "anvil"), card("BraceA", "brace"), card("PickA", "pick"), card("Drive", "drive")], { enemies: { Tor: 1 } }),
    script: [
      work("{Heaped}@0,{Anvil}@1"),
      { expect: [refused("{BraceA}@0,{PickA}@0", "Brace is already on block 1"), refused("{BraceA}@1", "Anvil is on block 2, so lay Brace on block 1, 3 or 4")] },
      work("{BraceA}@0,{PickA}@1,{Drive}@2"),
      {
        expect: [
          events("fired:1@0/Heaped", "heaped:1@0/BraceA", "fired:1@1/Anvil", "kept:2@1/PickA", "reworked:2@1/PickA", "fired:1@2/Drive", "snapped:6", "snapped:6", "snapped:6", "snapped:6"),
          { check: "pile", pile: "exhausted", is: ["Heaped", "Anvil", "BraceA"] },
          { check: "hand", is: ["PickA", "Drive"] },
        ],
      },
      work("{PickA}@2"),
      { expect: [events("fired:1@0/Heaped", "fired:1@1/Anvil", "fired:3@2/PickA", "snapped:6")] },
    ],
  },
  {
    id: "on-block",
    title: "A Pick marks its block for Keld's Mark and the next one is drilled: next turn a Mattock over both gains a level and gives 3 Cracks",
    teaches: [],
    setup: fight(7, [card("Mark", "mark"), card("PickA", "pick"), card("Line", "drillline"), card("Mattock", "mattock")], { enemies: { Tor: 1 } }),
    script: [
      work("{Mark}@0,{PickA}@1,{Line}@2"),
      { expect: [events("fired:1@0/Mark", "built:1@0/Mark", "fired:1@1/PickA", "snapped:6", "fired:1@2/Line", "drilled:3@2/Line", "acted:1@0/Mark", "toolsMarked:1/Mark", "beside:1@0/Mark"), seen("blocks.1.marks", 1), seen("blocks.2.hole", 3)] },
      work("{Mattock}@1"),
      { expect: [events("fired:1@-1/Mark", "fired:2@1/Mattock", "snapped:6", "acted:1@-1/Mark", "toolsMarked:1/Mark"), seen("blocks.1.marks", 2), seen("blocks.2.marks", 1)] },
    ],
  },
  {
    id: "sand",
    title: "Salt the Ice sands its own block and the two left empty: next turn a Mattock over those two gains 2 levels once, and a Pick where the Brace lay none",
    teaches: [],
    setup: fight(7, [card("Salt", "salt"), card("BraceA", "brace"), card("PickA", "pick"), card("Mattock", "mattock")], { enemies: { Tor: 1 } }),
    script: [
      work("{Salt}@0,{BraceA}@1"),
      { expect: [events("fired:1@0/Salt", "fired:1@1/BraceA", "sanded:3"), seen("blocks.0.sand", 2), seen("blocks.2.sand", 2), seen("blocks.3.sand", 2)] },
      work("{PickA}@1,{Mattock}@2"),
      { expect: [events("fired:1@1/PickA", "snapped:6", "fired:3@2/Mattock", "dug:4@2/Mattock")] },
    ],
  },

  // ---- course.stone (2026-12-22) ------------------------------------------------------------------------------------
  {
    id: "stone",
    title: "The Hod-carrier drops a stone on every block left empty: next turn a Mattock breaks two and digs, and a Brace breaks one and does not activate",
    teaches: [],
    setup: { ...fight(9, [card("PickA", "pick"), card("BraceA", "brace"), card("Mattock", "mattock", 2)], { enemies: { Watch: 1, Hod: 2 } }), case: caseId("delve_a2_scaffold") },
    script: [
      work("{PickA}@0"),
      { expect: [seen("blocks.1.stone", true), seen("blocks.4.stone", true)] },
      work("{BraceA}@1,{Mattock}@3"),
      // The Mattock digs in the Stair Watch's lamplight and draws his spear of 11.
      { expect: [events("sign:1@1", "sign:1/BraceA", "sign:1@3", "sign:1@4", "fired:2@3/Mattock", "dug:6@3/Mattock", "sign:11/Mattock", "sign:1@2", "sign:1@0"), seen("blocks.0.stone", true), seen("blocks.2.stone", true)] },
    ],
  },

  // ---- course.snaps -----------------------------------------------------------------------------------------------
  {
    id: "snap",
    title: "A wolf in the dark snaps into Wren's Guard, a wolf the hit fells does not snap, and Rise does not add to a snap",
    teaches: [],
    // Wolves at the Door: each wolf howls, so no bite moves Wren's health.
    setup: fight(1, [card("BraceA", "brace"), card("Chisel", "chisel"), card("PickA", "pick", 3), card("PickB", "pick")], {
      picks: [
        { actor: "WolfA", turn: 1, action: WOLF.howl },
        { actor: "WolfB", turn: 1, action: WOLF.howl },
        { actor: "WolfB", turn: 2, action: WOLF.howl },
        { actor: "WolfC", turn: 2, action: WOLF.howl },
      ],
      enemies: { WolfA: 1, WolfB: 2, WolfC: 3 },
    }),
    script: [
      // Guard 6; the Chisel strikes the farthest wolf for 5 and lifts the lake-iron Pick, which fells the front wolf with 24.
      work("{BraceA}@0,{Chisel}@1,{PickA}@2"),
      { expect: [events("fired:1@0/BraceA", "fired:1@1/Chisel", "snapped:6", "fired:4@2/PickA"), { check: "hp", is: 70 }, { check: "enemies", are: ["WolfB", "WolfC"] }] },
      // The second wolf howled: Rise 2. It snaps 6, no more.
      { expect: [{ check: "status", unit: "WolfB", status: RISE, is: 2 }] },
      work("{PickB}@0"),
      { expect: [events("fired:1@0/PickB", "snapped:6"), { check: "hp", is: 64 }, { check: "enemyHp", enemy: "WolfB", is: 6 }] },
    ],
  },
  {
    id: "snap-walled",
    title: "A wall laid between two Picks stands before the second one hits, so only the first Pick draws a snap",
    teaches: [],
    setup: fight(1, [card("PickA", "pick"), card("WallA", "wall"), card("PickB", "pick")], {
      picks: [
        { actor: "WolfA", turn: 1, action: WOLF.howl },
        { actor: "WolfB", turn: 1, action: WOLF.howl },
      ],
      enemies: { WolfA: 1, WolfB: 2 },
    }),
    script: [
      work("{PickA}@0,{WallA}@1,{PickB}@2"),
      { expect: [events("fired:1@0/PickA", "snapped:6", "fired:1@1/WallA", "built:1@1/WallA", "fired:1@2/PickB"), { check: "hp", is: 64 }, { check: "enemyHp", enemy: "WolfA", is: 6 }] },
    ],
  },
];
