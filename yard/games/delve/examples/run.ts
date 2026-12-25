// The examples that end a fight and read the run (unit examples-noise, A1): a plain fight's pay, a harder one's noise, Keld's forge after a
// fight won (the course's `hub`, taken by a `MechAction`), and the King's kit. Owed, by id: plain-pay, harder-noise, forge-raise,
// forge-step, forge-free, dig-on, dig-event, kit-bucket. Which rule each plays is bible/rules.json's. The fights are built as the noise's examples build theirs
// (noise.ts): each deck dealt in its listed order, a hand for every turn played.

import type { ModuleExample } from "../../../packages/core/src/index.ts";
import { KING } from "../content/act3/foes.ts";
import { bossHpOnRegular } from "../content/hard.ts";
import { KIT } from "../content/kit.ts";
import { DIG_ON } from "../mechanics/course/digon.ts";
import { outPayload, swingPayload } from "../mechanics/course/digsite.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import { card, cards, expect, fight, move, shown, work } from "./noise.ts";

export const RUN_EXAMPLES: readonly ModuleExample[] = [
  {
    // course.plain-pay. Two roots-metal Picks fell the Diggers of The Burrow, which stands on the map to be chosen, and no ore is dug.
    id: "plain-pay",
    title: "A Fight chosen on the map, won, pays ore beyond what was dug there: 3 bluesilver on the meadow",
    teaches: [],
    setup: fight(3, [...cards("Pick", "pick", 2, 1, 4), ...cards("Brace", "brace", 8)], { enemies: { DiggerA: 1, DiggerB: 2 } }),
    script: [
      work("{Pick1}@0,{Pick2}@1"),
      expect({ check: "ended", result: "victory" }, { check: "events", id: COURSE, are: ["fired:4@0/Pick1", "fired:4@1/Pick2", "paid:3"] }, { check: "carried", id: COURSE, at: "ore", is: { "2": 3 } }),
    ],
  },
  {
    // noise.act-count. The Ice Cave is the meadow's harder fight. Roots-metal cards: a Pick strikes the Thaw for 24
    // and another digs the seam's 4 bluesilver ore, which wakes a wolf; the next Work's Picks fell him and the Thaw, from blocks that did not freeze. Roots-metal Braces hold its Crush.
    id: "harder-noise",
    title: "A harder fight, won, adds 2 noise to the act's count, and pays no ore beyond what was dug there",
    teaches: [],
    setup: fight(6, [...cards("Pick", "pick", 3, 1, 4), ...cards("Brace", "brace", 3, 1, 4), card("Pick4", "pick", 4), card("Pick5", "pick", 4), ...cards("Brace", "brace", 4, 4, 4)], {
      enemies: { Thaw: 1 },
      picks: [{ actor: "Thaw", turn: 1, action: move("thaw", 2) }],
    }),
    script: [
      work("{Pick1}@0,{Brace1}@1,{Brace2}@2,{Pick3}@3"),
      expect({ check: "enemyHp", enemy: "Thaw", is: 18 }, shown("dug", 4)),
      work("{Pick4}@2,{Pick5}@3"),
      // The 4 dug, bluesilver (metal 2), and no more. The noise's count with it: the 4 ore heard, and 2 more for a harder fight won (rule noise.act-count).
      expect(
        { check: "ended", result: "victory" },
        { check: "events", id: COURSE, are: ["fired:4@2/Pick4", "fired:4@3/Pick5"] },
        { check: "carried", id: COURSE, at: "ore", is: { "2": 4 } },
        { check: "carried", id: NOISE, at: "count", is: 60 },
      ),
    ],
  },
  {
    // course.plain-pay, course.forge; promise 23. A roots-metal Pick digs the meadow's 4 bluesilver ore, and three more
    // fell the wolf it wakes and the Diggers. The Burrow stands on the map to be chosen, so it pays 3 more.
    // Then, on the reward screen, the forge raises the stone Mattock to bluesilver for 3 of the 7.
    id: "forge-raise",
    title: "After a fight won, the forge raises one card one level for 3 bluesilver ore, up to level 2",
    teaches: [],
    setup: fight(3, [card("PickA", "pick", 4), ...cards("Brace", "brace", 3), card("Mattock", "mattock"), card("Brace4", "brace"), ...cards("Pick", "pick", 3, 1, 4), ...cards("Brace", "brace", 3, 5)], {
      enemies: { DiggerA: 1, DiggerB: 2 },
    }),
    script: [
      work("{Brace1}@0,{Brace2}@1,{Brace3}@2,{PickA}@3"),
      work("{Pick1}@0,{Pick2}@1,{Pick3}@2"),
      expect({ check: "ended", result: "victory" }, { check: "carried", id: COURSE, at: "ore", is: { "2": 7 } }, { check: "tier", card: "Mattock", is: 1 }),
      { act: { do: "hub", id: COURSE, payload: "raise:{Mattock}" } },
      expect({ check: "tier", card: "Mattock", is: 2 }, { check: "carried", id: COURSE, at: "ore", is: { "2": 4 } }),
    ],
  },
  {
    // course.forge-more (A3 r1 S45, 2026-12-12): Keld's Heirloom rises two tiers a raise. In the caves a Muffle quiets a
    // roots-metal Pick that digs the seam's 6 lake-iron ore, and a roots-metal Sledgehammer fells the three Crawlers. Then the
    // stone Heirloom rises to lake-iron for one raise's price, 4 of the 6.
    id: "forge-step",
    title: "Keld's Heirloom rises two levels for one raise's price: level 1 to level 3 for 4 lake-iron ore",
    teaches: [],
    setup: fight(10, [card("Muffle", "muffle"), card("PickA", "pick", 4), ...cards("Brace", "brace", 5), card("Sledgehammer", "sledge", 4), card("Heirloom", "heirloom"), ...cards("Brace", "brace", 5, 6)], {
      act: 2,
      enemies: { CrawlerA: 1, CrawlerB: 2, CrawlerC: 3 },
      shuffles: [
        ["Muffle", "PickA", "Brace1", "Brace2", "Brace3", "Brace4", "Brace5", "Sledgehammer", "Heirloom", "Brace6", "Brace7", "Brace8", "Brace9", "Brace10"],
        ["Sledgehammer", "Brace1", "Brace2", "Brace3", "Brace4", "Brace5", "PickA", "Heirloom", "Brace6", "Brace7", "Brace8", "Brace9", "Brace10", "Muffle"],
      ],
    }),
    script: [
      work("{Muffle}@3,{PickA}@4"),
      // A4 (2026-12-18): Crawlers is two, then one. The Sledgehammer fells the two, the third comes in, and the Sledgehammer again fells it.
      work("{Sledgehammer}@0"),
      work("{Sledgehammer}@0"),
      expect({ check: "ended", result: "victory" }, { check: "carried", id: COURSE, at: "ore", is: { "3": 6 } }, { check: "tier", card: "Heirloom", is: 1 }),
      { act: { do: "hub", id: COURSE, payload: "raise:{Heirloom}" } },
      expect({ check: "tier", card: "Heirloom", is: 3 }, { check: "carried", id: COURSE, at: "ore", is: { "3": 2 } }),
    ],
  },
  {
    // course.forge-more (A3 r1 S45, 2026-12-12): Keld's Favour, used up as it fires, has the forge owe one raise for
    // nothing. As forge-raise: a roots-metal Pick digs the meadow's 4 bluesilver ore and three more fell the wolf it wakes and the Diggers. Keld
    // raises the stone Mattock to bluesilver, the meadow's metal, for no ore; the next raise, a Brace's, is paid, 3 of
    // the 7.
    id: "forge-free",
    title: "Keld's Favour has the forge raise one card for no ore, as high as the act's own ore raises to; the next raise is paid",
    teaches: [],
    setup: fight(3, [card("PickA", "pick", 4), card("Commission", "commission"), ...cards("Brace", "brace", 2), card("Mattock", "mattock"), card("Brace4", "brace"), ...cards("Pick", "pick", 3, 1, 4), ...cards("Brace", "brace", 3, 5)], {
      enemies: { DiggerA: 1, DiggerB: 2 },
    }),
    script: [
      work("{Brace1}@0,{Brace2}@1,{Commission}@2,{PickA}@3"),
      work("{Pick1}@0,{Pick2}@1,{Pick3}@2"),
      expect({ check: "ended", result: "victory" }, { check: "carried", id: COURSE, at: "ore", is: { "2": 7 } }, { check: "carried", id: COURSE, at: "free", is: 1 }),
      { act: { do: "hub", id: COURSE, payload: "raise:{Mattock}" } },
      expect({ check: "tier", card: "Mattock", is: 2 }, { check: "carried", id: COURSE, at: "ore", is: { "2": 7 } }, { check: "carried", id: COURSE, at: "free", is: 0 }),
      { act: { do: "hub", id: COURSE, payload: "raise:{Brace1}" } },
      expect({ check: "tier", card: "Brace1", is: 2 }, { check: "carried", id: COURSE, at: "ore", is: { "2": 4 } }),
    ],
  },
  {
    // course.dig-on (2026-12-22). Two roots-metal Picks fell the Diggers and no ore is dug; the fight pays 3. The face stands open, so she digs
    // on twice: 1 bluesilver ore each time. The first dig sends a Starving Wolf ahead to the Great Tor as he is; the second
    // gives him 4 more health (tuning.digOnHealth: 2 in Act 1 for each noise there, which is the two digs).
    id: "dig-on",
    title: "Digging on after a fight won: 1 bluesilver ore each time; the first dig wakes a wolf that joins the boss of this act, and each one after gives it more health",
    teaches: [],
    setup: fight(3, [...cards("Pick", "pick", 2, 1, 4), ...cards("Brace", "brace", 8)], { enemies: { DiggerA: 1, DiggerB: 2 } }),
    script: [
      work("{Pick1}@0,{Pick2}@1"),
      expect({ check: "ended", result: "victory" }, { check: "carried", id: COURSE, at: "ore", is: { "2": 3 } }),
      { act: { do: "hub", id: COURSE, payload: DIG_ON } },
      expect({ check: "carried", id: COURSE, at: "ore", is: { "2": 4 } }, { check: "carried", id: NOISE, at: "waits", is: { kind: "delve_wolf", level: 1 } }),
      { act: { do: "hub", id: COURSE, payload: DIG_ON } },
      expect({ check: "carried", id: COURSE, at: "ore", is: { "2": 5 } }, { check: "carried", id: NOISE, at: "waits", is: { kind: "delve_wolf", level: 1, more: 4 } }),
    ],
  },
  {
    // course.dig-event (2026-12-22; mechanics/course/digsite.ts). A Dry Well stands at the example map's first event stop in
    // act 2. Each step down is a swing: gold, and a noise on the act's count (the fight won put 1 there). The one asleep
    // in the wall hears the two swings below him and wakes; the climb out is 3 more noise, and he bites as she passes.
    id: "dig-event",
    title: "Three swings down a dry well: gold each time and a noise each time, and what woke bites on the climb out",
    teaches: [],
    setup: fight(3, [...cards("Pick", "pick", 2, 1, 4), ...cards("Brace", "brace", 8)], { act: 2, enemies: { DiggerA: 1, DiggerB: 2 } }),
    script: [
      work("{Pick1}@0,{Pick2}@1"),
      { act: { do: "stop", kind: "bench" } },
      expect({ check: "carried", id: NOISE, at: "count", is: 10 }),
      { act: { do: "hub", id: COURSE, payload: swingPayload("well", 4) } },
      expect({ check: "carried", id: NOISE, at: "count", is: 20 }),
      { act: { do: "hub", id: COURSE, payload: swingPayload("well", 7) } },
      { act: { do: "hub", id: COURSE, payload: swingPayload("well", 10) } },
      expect({ check: "carried", id: NOISE, at: "count", is: 40 }, { check: "hp", is: 70 }),
      { act: { do: "hub", id: COURSE, payload: outPayload("well") } },
      expect({ check: "carried", id: NOISE, at: "count", is: 70 }, { check: "hp", is: 60 }),
    ],
  },
  {
    // content.kit; promise 17. The King's fight with the menders' bucket in the kit. A4 (2026-12-18): two Hall Miners
    // stand in front of him, so a stone Sledgehammer, which strikes every foe, reaches him for 15; his first move would have
    // his menders patch him for 20.
    id: "kit-bucket",
    title: "With the menders' bucket, the King's menders stop patching him",
    teaches: [],
    setup: fight(20, [card("Sledgehammer", "sledge"), ...cards("Brace", "brace", 4)], {
      act: 3,
      flags: [KIT.dew],
      enemies: { MinerA: 1, MinerB: 2, King: 3 },
    }),
    script: [
      expect({ check: "enemyHp", enemy: "King", is: bossHpOnRegular(KING.hp[0]) }),
      work("{Sledgehammer}@0,{Brace1}@3,{Brace2}@4,{Brace3}@5"),
      expect({ check: "enemyHp", enemy: "King", is: bossHpOnRegular(KING.hp[0]) - 15 }),
    ],
  },
];
