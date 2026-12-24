// The cage's examples (unit examples-door, A1): a thing's nerve and push, Loud, the run-in, the door, the short cage
// (held or burst), Cornered, the things' turn, what the end-turn control says before the end, and the fight won.
// Owed, by id: past-nerve, push-by-class, panic-duck, loud-everything, run-in, door-shuts, empty-keeps, hold-door,
// hold-not-offered, burst, burst-odd (half an odd nerve, rounded down), cornered-twice (played twice: a second burst
// beside what the first left), tenant-burst (the owner's fight, LN155, LN156), their-turn, prize-move, forecast-shut,
// forecast-hold, forecast-burst, last-bursts, last-shut, one-hand-rungs, one-hand-wakes, one-hand-bursts, one-hand-inside, one-hand-push, one-hand-copy, cells-pay. Which rule each plays and which promise each shows is bible/rules.json's.
//
// Each plays a fight of the pack (content/fights.ts, keys.ts `fightId`) through the real `step`, at the pack's numbers:
// a hall moth's nerve and push are 8 and 4, its moves Batter 4 then Dive at the Light 6; a night guard's are 14 and 5
// (content/things.ts); Act 1's own things are read from content/act1/things.ts. The cards are the pack's (mechanics/cage/cards.ts):
// Surprise! frightens its thing 5 and is Loud 1, Put Up Bars puts up 6, Hello, Everybody! frightens every loose thing 2
// and is Loud 2, Duck is 5 Block. A3 r1: a find's numbers are its pool part's, so an example reads them from the card
// (`n`, `loudOf`): Take Cover's Block, Jump Scare's and Found You!'s Fright and Loud, Scream in the Dark's Loud. A deck's order is its first shuffle's, top first, and a turn draws five; a deck that
// holds a quiet Block card has one among its first five, so the first hand's rule (promise 13) moves nothing. A cage's
// state is read as the screen shows it (`observed`, cage/words.ts `CageView`): `things.<n>` in board order, `door` the
// end of the turn's forecast.

import type { CaseId, DeckEntry, ExampleSetup, Json, MechCheck, ModuleExample } from "../../../packages/core/src/index.ts";
import { ACT_ONE_THINGS } from "../content/act1/things.ts";
import { pieceCaseId } from "../content/fights.ts";
import { fightId } from "../content/keys.ts";
import type { Kind, KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../mechanics/cage/cards.ts";
import type { DoorForecast } from "../mechanics/cage/words.ts";
import { CAGE } from "../mechanics/types.ts";

/** A deck card: its label and its kind, at its base face. */
const card = (label: string, key: KindKey): DeckEntry => ({ label, card: kindId(key), upgraded: false });

/** A kind's number for a cage word at its base face, or 0 where it has none (A3 r1: the finds' numbers are their parts'). */
const n = (k: KindKey, word: string): number => ((KINDS[k] as Kind).base.ops.find((o) => "cage" in o && o.cage === word) as { readonly n: number } | undefined)?.n ?? 0;
/** Take Cover's Block. */
const COVER = (KINDS.take_cover as Kind).base.ops.reduce((sum, o) => sum + ("block" in o ? o.block : 0), 0);
/** A kind's Loud at its base face. */
const loudOf = (k: KindKey): number => (KINDS[k] as Kind).base.loud;
/** Put Up Bars at its better face, and the cell of it and a plain one with two in the cage at their nerve: 6 bars and 3 for each, and 6. */
const BIG_BARS: DeckEntry = { label: "BigBars", card: kindId("put_up_bars"), upgraded: true };
const BIG_AND_PLAIN = 6 + 2 * 3 + 6;
/** A fight of the pack on Regular, the Beast whole (70) with no prize money, the deck drawn in its listed order. */
function fight(room: CaseId, deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup {
  return { case: room, difficulty: "regular", hp: 70, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies: {}, ...rest };
}

/** The Tenant (one Hall Moth, Moth), Hall Moths (three, Moth1 to Moth3 in board order) and Act 2's lab (four specimens, S1 to S4). */
const TENANT = pieceCaseId({ key: "tenant" });
const MOTHS = fightId("moths");
const LAB = pieceCaseId({ key: "a2_lab" });
/** SCP-1048 and the bear it has built, the two of Bear Hugs. */
const BUILDER = ACT_ONE_THINGS.scp_1048, LITTLE = ACT_ONE_THINGS.bear;
/** Feeding Time, one hand long (content/one-hand.ts): four asleep, a Little Bear, a Hall Moth, Left Shoes and a Night Guard, and ten bars up. */
const FEEDING = pieceCaseId({ key: "feeding" });
const FOUR_ASLEEP = { Bear: 1, Moth: 2, Shoes: 3, Guard: 4 };
/** Room for One More (content/one-more.ts): a Night Guard, Drain Hands and a Hall Moth in the cage with just the bars that hold them, an Office Chair and Left Shoes asleep outside. */
const ONE_MORE = pieceCaseId({ key: "more" });
/** The Service Lift (content/lift.ts): an Office Chair, a Hall Moth and a Night Guard asleep, ten bars up, and prizes for a push of 7, 12 and 17. */
const LIFT = pieceCaseId({ key: "lift" });
/** Two of Everything (content/copy-room.ts): a Lab Specimen, a Typewriter and a Wrong Copy asleep, and four bars up. */
const COPIES = pieceCaseId({ key: "a2_copies" });
const THREE_INSIDE = { Guard: 1, Hands: 2, Moth: 3, Chair: 4, Shoes: 5 };
const ONE_MOTH = { Moth: 1 };
const THREE_MOTHS = { Moth1: 1, Moth2: 2, Moth3: 3 };
/** Lab Specimens run in one at a time: each has a nerve of 9, hits for 3 and pushes 3, 1 more for each other thing in the cage (cage/foes/specimen.ts). */
const FOUR_SPECIMENS = { act: 2, enemies: { S1: 1, S2: 2, S3: 3, S4: 4 } } as const;

const play = (c: string, target: string | null = null) => ({ act: { do: "play" as const, card: c, target } });
/** The end of the turn: `press` (the door shuts, or the cage bursts) or `hold` (the door held for its price). */
const end = (payload: "press" | "hold" = "press") => ({ act: { do: "endTurn" as const, payload } });
/** What the cage shows at a dotted path of its view. */
const seen = (at: string, is: Json): MechCheck => ({ check: "observed", id: CAGE, at, is });
/** The cage's events of the last action, in order. */
const events = (...are: string[]): MechCheck => ({ check: "events", id: CAGE, are });
/** One thing's line on the screen: its Fright (panic in it), its panic, its push, and whether it is in the cage. */
const thing = (n: number, t: { fright?: number; panic?: number; push?: number; inCage?: boolean; out?: number }): MechCheck[] =>
  Object.entries(t).map(([k, v]) => seen(`things.${n}.${k}`, v as Json));
/** The end of the turn's forecast, whole. */
const door = (f: DoorForecast): MechCheck => seen("door", f as unknown as Json);
const can = (act: { do: "play"; card: string; target: string | null } | { do: "endTurn"; payload: string }, is: boolean): MechCheck => ({ check: "can", do: act, is });

export const DOOR_EXAMPLES: readonly ModuleExample[] = [
  // ---- cage.nerve, cage.door (promise 1) ----------------------------------------------------------------------------
  {
    id: "past-nerve",
    title: "Fright kills nothing: a broken Hall Moth stays in the fight, and leaves it only as the door shuts",
    teaches: [],
    setup: fight(TENANT, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("BarsA", "put_up_bars"), card("BarsB", "put_up_bars")], { enemies: ONE_MOTH }),
    script: [
      // 5 and its Loud 1: Fright 6 of its nerve 8, 2 left.
      play("SurpriseA", "Moth"),
      { expect: [{ check: "enemyHp", enemy: "Moth", is: 2 }, ...thing(0, { fright: 6, panic: 0, inCage: false })] },
      // 5 more: the last 2 of its nerve, 3 past it, and its Loud 1 past it too. It is in the cage, still on the board.
      play("SurpriseB", "Moth"),
      { expect: [{ check: "enemies", are: ["Moth"] }, { check: "enemyHp", enemy: "Moth", is: 0 }, ...thing(0, { fright: 12, panic: 4, inCage: true })] },
      play("BarsA"),
      play("BarsB"),
      // 12 bars over its push of 8: the door shuts on it, the last thing in the room, and the fight is won. It never got
      // out, so the Tenant's bonus, Stay for tea, pays as the fight is won (A4 r1: the cage's `step`).
      end(),
      { expect: [events("shut:1", "taken:12", "paid:1", "step:1"), { check: "ended", result: "victory" }] },
    ],
  },

  // ---- cage.push (promise 4) ---------------------------------------------------------------------------------------
  {
    id: "push-by-class",
    title: `SCP-1048, a Keter thing, pushes ${BUILDER.push}, and its Safe Little Bear ${LITTLE.push}; in the cage the bear pushes the bars with its own ${LITTLE.push}`,
    teaches: [],
    // Bear Hugs, a Hard room the map deals: SCP-1048 and the bear it has built. Until 2026-12-22 this played A Thousand
    // Eyes, which no map has dealt since the Hard rooms became the famous ones (LN703).
    // A3 r1: four Surprise! on the big one, so the starter's numbers alone bring the small one to its nerve exactly.
    setup: fight(pieceCaseId({ key: "room_1048" }), [card("Hello", "hello"), card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("SurpriseC", "surprise"), card("SurpriseD", "surprise")], { enemies: { Builder: 1, Bear: 2 } }),
    script: [
      { expect: [seen("things.0.cls", "keter"), ...thing(0, { push: BUILDER.push }), seen("things.1.cls", "safe"), ...thing(1, { push: LITTLE.push }), seen("push", 0)] },
      // 2 and Loud 2 on both, then four Surprise! on SCP-1048, Loud 1 each: the bear at its nerve exactly, with no panic.
      play("Hello"),
      play("SurpriseA", "Builder"),
      play("SurpriseB", "Builder"),
      play("SurpriseC", "Builder"),
      play("SurpriseD", "Builder"),
      { expect: [...thing(1, { fright: LITTLE.nerve, panic: 0, push: LITTLE.push, inCage: true }), ...thing(0, { fright: 4 + 4 * 6, inCage: false }), seen("push", LITTLE.push)] },
    ],
  },

  // ---- cage.panic (promise 4) --------------------------------------------------------------------------------------
  {
    id: "panic-duck",
    title: "Every point of Fright past what a thing breaks at pushes the bars one harder, and Duck takes half of it off, rounded down",
    teaches: [],
    setup: fight(TENANT, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("Hello", "hello"), card("Duck", "duck"), card("BarsA", "put_up_bars")], { enemies: ONE_MOTH }),
    script: [
      play("SurpriseA", "Moth"),
      // 4 past its nerve: it pushes its 4 and 4 more.
      play("SurpriseB", "Moth"),
      { expect: [...thing(0, { fright: 12, panic: 4, push: 8, inCage: true }), seen("push", 8)] },
      // Hello, Everybody!'s 2 reaches nothing loose; its Loud 2 reaches the cage: 2 more panic, 2 more push.
      play("Hello"),
      { expect: [events("panicked:2/Hello"), ...thing(0, { fright: 14, panic: 6, push: 10 })] },
      // Duck leaves it half its panic: 3 past its nerve, still in the cage, pushing its 4 and 3 more.
      play("Duck"),
      { expect: [events("calmed:3/Duck"), ...thing(0, { fright: 11, panic: 3, push: 7, inCage: true }), { check: "block", is: 5 }] },
      play("BarsA"),
      // Its push of 7 is one more than the 6 bars: he holds the door for it. Shut with none out: the Tenant's bonus pays
      // (A4 r1).
      end("hold"),
      { expect: [events("held:2", "shut:1", "taken:6", "paid:1", "step:1"), { check: "ended", result: "victory" }] },
    ],
  },

  // ---- cage.loud (promise 2) ---------------------------------------------------------------------------------------
  {
    id: "loud-everything",
    title: "A card's Loud number lands on every thing not shut in, the thing in the cage too, what the card frightens has it in its number, and a quiet card makes no noise",
    teaches: [],
    setup: fight(LAB, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("Hello", "hello"), card("BarsA", "put_up_bars"), card("BarsB", "put_up_bars")], FOUR_SPECIMENS),
    script: [
      // Free to play: there is no energy.
      { expect: [{ check: "energy", is: 0 }, { check: "canPlay", card: "SurpriseA", is: true }] },
      // 5 on S1, then Loud 1 on all four.
      play("SurpriseA", "S1"),
      { expect: [...thing(0, { fright: 6 }), ...thing(1, { fright: 1 }), ...thing(2, { fright: 1 })] },
      // 5 more on S1: it runs in; the Loud 1 lands on all four first.
      play("SurpriseB", "S1"),
      { expect: [...thing(0, { fright: 12, inCage: true }), ...thing(1, { fright: 2 }), ...thing(2, { fright: 2 })] },
      // 2 on each loose one, then Loud 2 on all four: the one in the cage takes it as panic.
      play("Hello"),
      { expect: [...thing(0, { fright: 14, panic: 5 }), ...thing(1, { fright: 6 }), ...thing(2, { fright: 6 })] },
      // Put Up Bars is quiet: no Fright moves.
      play("BarsA"),
      { expect: [...thing(0, { fright: 14, panic: 5 }), ...thing(1, { fright: 6 }), ...thing(2, { fright: 6 }), seen("bars", 6), { check: "energy", is: 0 }] },
    ],
  },

  // ---- cage.run-in (promise 3) -------------------------------------------------------------------------------------
  {
    id: "run-in",
    title: "A thing runs into the cage after the card that broke it has landed, Loud and all, and a card that frightens cannot aim at it there",
    teaches: [],
    setup: fight(LAB, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("SurpriseC", "surprise"), card("BarsA", "put_up_bars"), card("BarsB", "put_up_bars")], FOUR_SPECIMENS),
    script: [
      play("SurpriseA", "S1"),
      { expect: [...thing(0, { fright: 6, inCage: false })] },
      // Its 5: the last 3 of the nerve and 2 panic; then its Loud 1, another panic; then the run-in.
      play("SurpriseB", "S1"),
      { expect: [events("panicked:2/SurpriseB", "panicked:1/SurpriseB", "ran:1/SurpriseB"), ...thing(0, { inCage: true }), { check: "enemies", are: ["S1", "S2", "S3", "S4"] }] },
      { expect: [can({ do: "play", card: "SurpriseC", target: "S1" }, false), can({ do: "play", card: "SurpriseC", target: "S2" }, true), { check: "canPlay", card: "SurpriseC", is: true }] },
    ],
  },

  // ---- cage.door (promise 5) ---------------------------------------------------------------------------------------
  {
    id: "door-shuts",
    title: "Bars that cover the push shut the door on both things in the cage as one cell, which takes every bar; a new, empty cage stands",
    teaches: [],
    setup: fight(LAB, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("Bump", "bump"), BIG_BARS, card("BarsA", "put_up_bars")], {
      ...FOUR_SPECIMENS,
      shuffles: [["SurpriseA", "SurpriseB", "Bump", "BigBars", "BarsA"], ["SurpriseA", "SurpriseB", "Bump", "BigBars", "BarsA"]],
    }),
    script: [
      // S1 6 and the rest 1; then S2 6, and Loud 1: 7, 7, 2, 2.
      play("SurpriseA", "S1"),
      play("SurpriseB", "S2"),
      // 5 on each and none past its nerve, with no noise: S1 and S2 at their nerve, in the cage; the other two at 7.
      play("Bump"),
      { expect: [...thing(0, { panic: 0, push: 3, inCage: true }), ...thing(1, { panic: 0, push: 3, inCage: true }), ...thing(2, { fright: 7, inCage: false }), seen("push", 6)] },
      play("BigBars"),
      play("BarsA"),
      { expect: [seen("bars", BIG_AND_PLAIN)] },
      end(),
      // One cell of two, which takes every bar, though they pushed 6. S3 and S4 hit for 3 each.
      { expect: [events("shut:2", `taken:${BIG_AND_PLAIN}`), { check: "enemies", are: ["S3", "S4"] }, seen("cells", 1), seen("caged", 2), seen("bars", 0), seen("push", 0), seen("things.0.inCage", false), { check: "hp", is: 64 }] },
    ],
  },
  {
    id: "empty-keeps",
    title: "A turn that ends with the cage empty shuts nothing, and the bars stand into the next turn",
    teaches: [],
    setup: fight(TENANT, [card("BarsA", "put_up_bars"), card("BarsB", "put_up_bars"), card("Hello", "hello")], {
      enemies: ONE_MOTH,
      shuffles: [["BarsA", "BarsB", "Hello"], ["BarsA", "BarsB", "Hello"]],
    }),
    script: [
      play("BarsA"),
      play("BarsB"),
      { expect: [seen("bars", 12), door({ heads: 0, short: 0, press: "none", hold: null, holdOff: null, takes: 0 })] },
      end(),
      // The moth's Batter lands; the 12 bars stand.
      { expect: [events(), seen("bars", 12), seen("cells", 0), { check: "turn", is: 2 }, { check: "hp", is: 66 }] },
    ],
  },

  // ---- cage.short (promise 6) --------------------------------------------------------------------------------------
  {
    id: "hold-door",
    title: "Held two bars short, the door costs 4 health that your Block does not stop, and shuts",
    teaches: [],
    // At 60 health, so the bonus's heal as the fight is won (below) does not hide the door's price under his 70.
    setup: fight(TENANT, [card("Cover", "take_cover"), card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("BarsA", "put_up_bars")], { enemies: ONE_MOTH, hp: 60 }),
    script: [
      play("Cover"),
      play("SurpriseA", "Moth"),
      play("SurpriseB", "Moth"),
      play("BarsA"),
      // Push 8 over 6 bars: 2 short, 2 health a bar.
      { expect: [seen("bars", 6), seen("push", 8), door({ heads: 1, short: 2, press: "burst", hold: 4, holdOff: null, takes: 0 }), { check: "block", is: COVER }, can({ do: "endTurn", payload: "hold" }, true)] },
      // The held door takes 4 past his Block: 56. The moth never got out, so the Tenant's bonus, Stay for tea, heals 7
      // as the fight is won (A4 r1): 63.
      end("hold"),
      { expect: [events("held:4", "shut:1", "taken:6", "paid:1", "step:1"), { check: "hp", is: 63 }, { check: "ended", result: "victory" }] },
    ],
  },
  {
    id: "hold-not-offered",
    title: "With 4 health left, a hold that costs 4 is not offered: the turn's one end is the burst",
    teaches: [],
    setup: fight(TENANT, [card("Cover", "take_cover"), card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("BarsA", "put_up_bars")], { enemies: ONE_MOTH, hp: 4 }),
    script: [
      play("Cover"),
      play("SurpriseA", "Moth"),
      play("SurpriseB", "Moth"),
      play("BarsA"),
      {
        expect: [
          door({ heads: 1, short: 2, press: "burst", hold: null, holdOff: 4, takes: 0 }),
          can({ do: "endTurn", payload: "hold" }, false),
          can({ do: "endTurn", payload: "press" }, true),
          { check: "refused", payload: "hold", is: "Holding the door would cost the last of your health." },
        ],
      },
      // The burst: the moth gets out, and its Batter, Cornered, 6, breaks the 6 bars on its way; none of it reaches him.
      end(),
      { afterEnemyTurn: [{ check: "hp", is: 4 }, { check: "block", is: COVER }] },
      { expect: [events("burst:1", "breaks:6", `turn:kept:${COVER}`), seen("bars", 0), { check: "hp", is: 4 }, { check: "turn", is: 2 }] },
    ],
  },

  // ---- cage.short, cage.cornered (promises 7, 8) -------------------------------------------------------------------
  {
    id: "burst",
    title: "A burst lets the moth out at half the Fright it breaks at, with no extra push and harder hits, and its first hit breaks the bars, a bar a point, before any of it reaches you; Surprise! sends it back in",
    teaches: [],
    setup: fight(TENANT, [
      card("Cover", "take_cover"), card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("BarsA", "put_up_bars"), card("Hello", "hello"),
      card("BarsB", "put_up_bars"), card("SurpriseC", "surprise"), card("BarsC", "put_up_bars"), card("SurpriseD", "surprise"), card("Duck", "duck"),
    ], { enemies: ONE_MOTH }),
    script: [
      play("Cover"),
      play("SurpriseA", "Moth"),
      play("SurpriseB", "Moth"),
      play("BarsA"),
      // Panic 6: it pushes 10 against 6 bars.
      play("Hello"),
      { expect: [...thing(0, { panic: 6, push: 10, inCage: true }), seen("bars", 6)] },
      end(),
      // Out at 4 of its nerve 8, no panic, out once. Its Batter 4 hit half again as hard, 6, breaks the 6 bars on its way
      // out (A4 r3; LN704, LN717, LN719): none of it reaches his Block, which Take Cover keeps for the next turn.
      { afterEnemyTurn: [{ check: "hp", is: 70 }, { check: "block", is: COVER }] },
      {
        expect: [
          events("burst:1", "breaks:6", `turn:kept:${COVER}`),
          seen("bars", 0),
          ...thing(0, { fright: 4, panic: 0, push: 4, inCage: false, out: 1 }),
          // Its next move, Dive at the Light 6, half again as hard.
          { check: "intent", actor: "Moth", is: "Dive at the Light 9" },
        ],
      },
      // A quiet card: Fright 4 of 8, so it stays out.
      play("BarsB"),
      { expect: [...thing(0, { fright: 4, inCage: false })] },
      // Frightened again, 5 and Loud 1, it runs back in.
      play("SurpriseC", "Moth"),
      { expect: [...thing(0, { fright: 10, panic: 2, inCage: true })] },
    ],
  },
  // A1 r1, the verifier's finding 5: every burst above lets out a Hall Moth of nerve 8, so a burst that rounded half an
  // odd nerve up passed them all. A Lab Specimen's nerve is 9: it gets out at 4.
  {
    id: "burst-odd",
    title: "A burst lets a thing out at half the Fright it breaks at, rounded down: a Lab Specimen that breaks at 9 gets out at 4",
    teaches: [],
    setup: fight(LAB, [card("Jump", "jump_scare"), card("Cover", "take_cover"), card("Bars", "put_up_bars"), card("Duck", "duck"), card("Hello", "hello")], FOUR_SPECIMENS),
    script: [
      // Jump Scare's 10, 2 for each loose thing and Loud 3: 6 past its nerve, against no bars.
      play("Jump", "S1"),
      play("Cover"),
      { expect: [...thing(0, { fright: 15, panic: 6, push: 9, inCage: true }), ...thing(1, { fright: 5, inCage: false }), seen("door.press", "burst")] },
      end(),
      { expect: [...thing(0, { fright: 4, panic: 0, inCage: false, out: 1 })] },
    ],
  },
  {
    id: "cornered-twice",
    title: "A second burst counts on top of the first: the moth hits half again as hard after one burst, twice as hard after two",
    teaches: [],
    setup: fight(TENANT, [
      card("DuckA", "duck"), card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("BarsA", "put_up_bars"), card("Hello", "hello"),
      card("DuckB", "duck"), card("SurpriseC", "surprise"), card("BarsB", "put_up_bars"), card("BarsC", "put_up_bars"), card("SurpriseD", "surprise"),
    ], { enemies: ONE_MOTH }),
    script: [
      // The first burst, as in burst: the Batter 4 lands as 6, on the 6 bars.
      play("DuckA"),
      play("SurpriseA", "Moth"),
      play("SurpriseB", "Moth"),
      play("BarsA"),
      play("Hello"),
      end(),
      { afterEnemyTurn: [{ check: "block", is: 5 }] },
      { expect: [...thing(0, { out: 1 }), seen("bars", 0), { check: "intent", actor: "Moth", is: "Dive at the Light 9" }] },
      // The second: 5 and Loud 1 on its 4 send it in, 2 past its nerve, with no bars up.
      play("DuckB"),
      play("SurpriseC", "Moth"),
      { expect: [...thing(0, { fright: 10, panic: 2, push: 6, inCage: true }), door({ heads: 1, short: 6, press: "burst", hold: 12, holdOff: null, takes: 0 })] },
      end(),
      // Out twice: its Dive at the Light 6 lands as 12, with no bar to break, 7 past his 5 Block.
      { afterEnemyTurn: [{ check: "hp", is: 63 }, { check: "block", is: 0 }] },
      { expect: [events("burst:1"), ...thing(0, { fright: 4, panic: 0, inCage: false, out: 2 }), { check: "intent", actor: "Moth", is: "Batter 8" }] },
    ],
  },
  // 2026-12-12, LN152, LN155, LN156 (owner, maintainer): the owner's soft lock in The Tenant, Hard (run r-df8d1870, seed
  // 3919102971): he put up 8 bars and frightened the Hall Moth past its nerve, the pen burst, and every turn after it ran
  // back in and burst again. As the rules play it now, the burst leaves it at half its nerve with no panic, Put Up Bars
  // is quiet, and the next turn's bars shut it in.
  {
    id: "tenant-burst",
    title: "The Tenant on Hard: 8 bars, the moth frightened 6 past what it breaks at, the burst leaves it at half of that with no extra push, its hit breaks 6 of the bars and 2 stay up, and the next turn shuts it in",
    teaches: [],
    // No Duck in the deck: the first hand's rule would move it up over a card the line plays.
    setup: fight(TENANT, [
      card("Bars", "put_up_bars"), card("Lean", "lean_on_it"), card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("Hello", "hello"),
      card("BarsA", "put_up_bars"), card("SurpriseC", "surprise"), card("BarsB", "put_up_bars"), card("SurpriseD", "surprise"), card("SurpriseE", "surprise"),
    ], { enemies: ONE_MOTH, difficulty: "hard" }),
    script: [
      // 6 bars, then Lean on It as the turn's second card: 2 bars and 2 Block.
      play("Bars"),
      play("Lean"),
      play("SurpriseA", "Moth"),
      play("SurpriseB", "Moth"),
      play("Hello"),
      { expect: [seen("bars", 8), ...thing(0, { fright: 14, panic: 6, push: 10, inCage: true }), door({ heads: 1, short: 2, press: "burst", hold: 4, holdOff: null, takes: 0 })] },
      end(),
      // The moth's Batter, Cornered, 6, breaks 6 of the 8 bars (A4 r3; LN717: the 2 past its hit stay up), and none of it
      // reaches his 2 Block.
      { afterEnemyTurn: [{ check: "hp", is: 70 }, { check: "block", is: 2 }] },
      { expect: [events("burst:1", "breaks:6"), seen("bars", 2), ...thing(0, { fright: 4, panic: 0, push: 4, inCage: false, out: 1 })] },
      // Put Up Bars is quiet: 8 bars, and the moth stays at 4.
      play("BarsA"),
      { expect: [seen("bars", 8), ...thing(0, { fright: 4, inCage: false })] },
      // 5 and Loud 1: 2 past its nerve, pushing 6 against 8 bars.
      play("SurpriseC", "Moth"),
      { expect: [...thing(0, { panic: 2, push: 6, inCage: true }), door({ heads: 1, short: 0, press: "shut", hold: null, holdOff: null, takes: 8 })] },
      end(),
      { expect: [events("shut:1", "taken:8", "paid:1"), { check: "ended", result: "victory" }, { check: "turn", is: 2 }] },
    ],
  },

  // ---- cage.their-turn (promise 9) ---------------------------------------------------------------------------------
  {
    id: "their-turn",
    title: "A thing in a short cage as the turn ends gets out with the burst, and all four things act",
    teaches: [],
    setup: fight(LAB, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("Hello", "hello"), card("BarsA", "put_up_bars")], {
      ...FOUR_SPECIMENS,
      shuffles: [["SurpriseA", "SurpriseB", "Hello", "BarsA"], ["SurpriseA", "SurpriseB", "Hello", "BarsA"]],
    }),
    script: [
      play("SurpriseA", "S1"),
      play("SurpriseB", "S1"),
      play("Hello"),
      play("BarsA"),
      // S1 in the cage, 2 bars short; what comes is all four Nips, S1's Cornered, and its 4 goes on the 6 bars.
      { expect: [...thing(0, { inCage: true }), door({ heads: 1, short: 2, press: "burst", hold: 4, holdOff: null, takes: 0 }), { check: "incoming", is: 13, afterBlock: 9 }] },
      end(),
      { afterEnemyTurn: [{ check: "hp", is: 61 }] },
      { expect: [events("burst:1", "breaks:4"), ...thing(0, { inCage: false }), ...thing(1, { inCage: false }), ...thing(2, { inCage: false }), { check: "enemies", are: ["S1", "S2", "S3", "S4"] }] },
    ],
  },
  {
    id: "prize-move",
    title: "A moth holding a prize loses its move while the other two wind up, and the prize is used up",
    teaches: [],
    setup: fight(MOTHS, [card("Prize", "prize"), card("BarsA", "put_up_bars"), card("BarsB", "put_up_bars")], {
      enemies: THREE_MOTHS,
      shuffles: [["Prize", "BarsA", "BarsB"], ["BarsA", "BarsB"]],
    }),
    script: [
      { expect: [{ check: "incoming", is: 4 }] },
      play("Prize", "Moth1"),
      { expect: [events("prized:0/Prize"), seen("things.0.marks.0.name", "Prize"), { check: "pile", pile: "exhausted", is: ["Prize"] }, { check: "incoming", is: 0 }] },
      end(),
      // Moth1's Batter is lost, and the other two hit nobody on turn one.
      { afterEnemyTurn: [{ check: "hp", is: 70 }] },
      { expect: [{ check: "hp", is: 70 }, { check: "pile", pile: "draw", is: [] }] },
    ],
  },

  // ---- cage.door, cage.short: the forecast (promise 10) ------------------------------------------------------------
  {
    id: "forecast-shut",
    title: "The screen says the door shuts on one and takes 12 bars, and the thing in the cage makes no move; the end of the turn does that",
    teaches: [],
    setup: fight(LAB, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("BarsA", "put_up_bars"), card("BarsB", "put_up_bars")], {
      ...FOUR_SPECIMENS,
      shuffles: [["SurpriseA", "SurpriseB", "BarsA", "BarsB"], ["SurpriseA", "SurpriseB", "BarsA", "BarsB"]],
    }),
    script: [
      play("SurpriseA", "S1"),
      play("SurpriseB", "S1"),
      play("BarsA"),
      play("BarsB"),
      {
        expect: [
          door({ heads: 1, short: 0, press: "shut", hold: null, holdOff: null, takes: 12 }),
          { check: "intent", actor: "S1", is: "Nip 3 (does nothing now)" },
          { check: "incoming", is: 9 },
          { check: "refused", payload: "shut", is: null },
          { check: "refused", payload: "burst", is: "The cage would not burst: the bars hold, so ending the turn shuts the door." },
          can({ do: "endTurn", payload: "hold" }, false),
        ],
      },
      end(),
      { afterEnemyTurn: [{ check: "hp", is: 61 }] },
      { expect: [events("shut:1", "taken:12"), seen("cells", 1), seen("bars", 0), { check: "enemies", are: ["S2", "S3", "S4"] }] },
    ],
  },
  {
    id: "forecast-hold",
    title: "The screen offers the hold at 4 health; held, the door shuts and takes 4 health past your Block, and the thing makes no move",
    teaches: [],
    setup: fight(LAB, [card("Cover", "take_cover"), card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("Hello", "hello"), card("BarsA", "put_up_bars")], {
      ...FOUR_SPECIMENS,
      shuffles: [["Cover", "SurpriseA", "SurpriseB", "Hello", "BarsA"], ["Cover", "SurpriseA", "SurpriseB", "Hello", "BarsA"]],
    }),
    script: [
      play("Cover"),
      play("SurpriseA", "S1"),
      play("SurpriseB", "S1"),
      play("Hello"),
      play("BarsA"),
      { expect: [door({ heads: 1, short: 2, press: "burst", hold: 4, holdOff: null, takes: 0 }), can({ do: "endTurn", payload: "hold" }, true), { check: "refused", payload: "hold", is: null }] },
      end("hold"),
      // 4 for the hold; the other three's Nips, 9, into his Block.
      { afterEnemyTurn: [{ check: "hp", is: 66 - Math.max(0, 9 - COVER) }, { check: "block", is: Math.max(0, COVER - 9) }] },
      { expect: [events("held:4", "shut:1", "taken:6"), seen("cells", 1), seen("bars", 0), { check: "enemies", are: ["S2", "S3", "S4"] }] },
    ],
  },
  {
    id: "forecast-burst",
    title: "The screen says the cage bursts and 13 comes, 4 of it from the thing that got out, and nothing gets past the bars and your Block; pressed, its 4 breaks 4 of the 6 bars and your Block takes the rest",
    teaches: [],
    setup: fight(LAB, [card("Duck", "duck"), card("Cover", "take_cover"), card("Jump", "jump_scare"), card("BarsA", "put_up_bars")], {
      ...FOUR_SPECIMENS,
      shuffles: [["Duck", "Cover", "Jump", "BarsA"], ["Duck", "Cover", "Jump", "BarsA"]],
    }),
    script: [
      play("Duck"),
      play("Cover"),
      // 6 past its nerve: it pushes 9 against the 6 bars.
      play("Jump", "S1"),
      play("BarsA"),
      {
        expect: [
          door({ heads: 1, short: 3, press: "burst", hold: 6, holdOff: null, takes: 0 }),
          { check: "intent", actor: "S1", is: "Nip 4" },
          { check: "incoming", is: 13, afterBlock: 0 },
          { check: "refused", payload: "burst", is: null },
          { check: "refused", payload: "shut", is: "The door would not shut: the bars are short, so pressing on lets the cage burst." },
        ],
      },
      end(),
      { afterEnemyTurn: [{ check: "hp", is: 70 }, { check: "block", is: 5 + COVER - 9 }] },
      { expect: [events("burst:1", "breaks:4", `turn:kept:${5 + COVER - 9}`), seen("bars", 2), ...thing(0, { fright: 4, panic: 0, inCage: false, out: 1 })] },
    ],
  },

  // ---- cage.win (promises 11, 22) ----------------------------------------------------------------------------------
  {
    id: "last-bursts",
    title: "The last thing in the room, in a cage that bursts, is not a fight won: the fight goes on",
    teaches: [],
    setup: fight(TENANT, [card("Cover", "take_cover"), card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("BarsA", "put_up_bars")], {
      enemies: ONE_MOTH,
      shuffles: [["Cover", "SurpriseA", "SurpriseB", "BarsA"], ["Cover", "SurpriseA", "SurpriseB", "BarsA"]],
    }),
    script: [
      play("Cover"),
      play("SurpriseA", "Moth"),
      play("SurpriseB", "Moth"),
      play("BarsA"),
      { expect: [{ check: "enemyHp", enemy: "Moth", is: 0 }, ...thing(0, { inCage: true }), { check: "turn", is: 1 }] },
      end(),
      { expect: [events("burst:1", "breaks:6", `turn:kept:${COVER}`), { check: "turn", is: 2 }, { check: "enemies", are: ["Moth"] }, { check: "enemyHp", enemy: "Moth", is: 4 }] },
    ],
  },
  {
    id: "last-shut",
    title: "In Two Guards the door shuts on the first guard and the fight goes on; it is won as the door shuts on the second",
    teaches: [],
    setup: fight(fightId("guards"), [
      card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("SurpriseC", "surprise"), card("BarsD", "put_up_bars"), card("BarsA", "put_up_bars"),
      card("SurpriseD", "surprise"), card("SurpriseE", "surprise"), card("BarsB", "put_up_bars"), card("BarsC", "put_up_bars"), card("Hello", "hello"),
    ], { enemies: { Guard1: 1, Guard2: 2 } }),
    script: [
      // Bars first, for Guard2 shuts the door as Guard1 runs in (mechanics/cage/foes/guard.ts, 2026-12-23).
      play("BarsD"),
      play("BarsA"),
      // Guard1 6, 12, then the last 2 of its nerve 14 and 4 panic: it pushes 9. Guard2 takes the three Louds.
      play("SurpriseA", "Guard1"),
      play("SurpriseB", "Guard1"),
      play("SurpriseC", "Guard1"),
      { expect: [events("panicked:3/SurpriseC", "panicked:1/SurpriseC", "ran:1/SurpriseC", "sign:1", "shut:1/SurpriseC", "taken:12/SurpriseC"), { check: "enemies", are: ["Guard2"] }, ...thing(0, { fright: 3, inCage: false })] },
      end(),
      // Guard2 winds up; the fight goes on.
      { expect: [{ check: "enemies", are: ["Guard2"] }, { check: "turn", is: 2 }, { check: "hp", is: 70 }] },
      // Guard2 3, 9, then the last 5 of its nerve and 1 panic: it pushes 6.
      play("SurpriseD", "Guard2"),
      play("SurpriseE", "Guard2"),
      play("BarsB"),
      { expect: [...thing(0, { panic: 1, push: 6, inCage: true }), seen("bars", 6)] },
      end(),
      { expect: [events("shut:1", "taken:6", "paid:2"), { check: "ended", result: "victory" }, { check: "turn", is: 2 }] },
    ],
  },
  // ---- cage.one-hand (2026-12-22) --------------------------------------------------------------------------------------
  {
    id: "one-hand-rungs",
    title: "Feeding Time is one hand long: two shut in pay 10 prize money and a card made better, and the two still asleep hit nobody",
    teaches: [],
    setup: fight(FEEDING, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("SurpriseC", "surprise"), card("Bars", "put_up_bars")], { enemies: FOUR_ASLEEP }),
    script: [
      { expect: [seen("bars", 10), seen("oneHand.asleep", [1, 2, 3, 4]), seen("oneHand.rungs.0.n", 10), seen("oneHand.rungs.1.pays", "page"), seen("oneHand.rungs.2.pays", "off"), seen("oneHand.rungs.3.pays", "trophy")] },
      // The bear 6, the moth 1 and then 7, and the last of each from Loud: their push and panic are 11, one past the ten bars that stood there.
      play("SurpriseA", "Bear"),
      play("SurpriseB", "Moth"),
      play("SurpriseC", "Moth"),
      { expect: [...thing(0, { inCage: true }), ...thing(1, { inCage: true }), ...thing(2, { inCage: false }), seen("oneHand.rungs.1.now", "held"), seen("oneHand.asleep", [3, 4])] },
      play("Bars"),
      end(),
      { expect: [events("shut:2", "taken:16", "paidRungs:10"), { check: "ended", result: "victory" }, { check: "turn", is: 1 }, { check: "hp", is: 70 }, { check: "gold", is: 10 }] },
    ],
  },
  {
    id: "one-hand-wakes",
    title: "A card that frightens the guard asleep in Feeding Time wakes him: left out, he hits once for his 6, and the three his noise reached sleep on",
    teaches: [],
    setup: fight(FEEDING, [card("SurpriseA", "surprise")], { enemies: FOUR_ASLEEP }),
    script: [
      play("SurpriseA", "Guard"),
      { expect: [...thing(3, { inCage: false }), seen("oneHand.asleep", [1, 2, 3]), seen("oneHand.behind", [])] },
      end(),
      { expect: [{ check: "ended", result: "victory" }, { check: "turn", is: 1 }, { check: "hp", is: 64 }, { check: "gold", is: 0 }] },
    ],
  },
  {
    id: "one-hand-bursts",
    title: "One too many in Feeding Time: the cage bursts, the three that get out hit once each, the guard still asleep does not, and nothing is paid",
    teaches: [],
    setup: fight(FEEDING, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("SurpriseC", "surprise"), card("SurpriseD", "surprise")], { enemies: FOUR_ASLEEP }),
    script: [
      play("SurpriseA", "Bear"),
      play("SurpriseB", "Moth"),
      play("SurpriseC", "Moth"),
      play("SurpriseD", "Shoes"),
      { expect: [...thing(0, { inCage: true }), ...thing(2, { inCage: true }), seen("oneHand.rungs.2.now", "held")] },
      end(),
      { expect: [events("burst:3", "breaks:4", "breaks:6"), { check: "ended", result: "victory" }, { check: "turn", is: 1 }, { check: "hp", is: 61 }, { check: "gold", is: 0 }] },
    ],
  },
  {
    id: "one-hand-inside",
    title: "Three are in the cage already in Room for One More: two scares put the chair in with them and frighten all three again, and three sheets of bars shut the door on four, for 10 prize money",
    teaches: [],
    setup: fight(ONE_MORE, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("BarsA", "put_up_bars"), card("BarsB", "put_up_bars"), card("BarsC", "put_up_bars")], { enemies: THREE_INSIDE }),
    script: [
      { expect: [seen("bars", 13), seen("push", 13), ...thing(0, { inCage: true }), ...thing(2, { inCage: true }), ...thing(3, { inCage: false }), seen("oneHand.asleep", [4, 5])] },
      // The chair 6 and then 12, 4 past its nerve; its own 3 more, and 2 from Loud on each of the three.
      play("SurpriseA", "Chair"),
      play("SurpriseB", "Chair"),
      { expect: [seen("push", 26), ...thing(3, { inCage: true }), seen("oneHand.rungs.0.now", "held"), seen("oneHand.asleep", [5])] },
      play("BarsA"),
      play("BarsB"),
      play("BarsC"),
      end(),
      { expect: [events("shut:4", "taken:31", "paidRungs:10"), { check: "ended", result: "victory" }, { check: "turn", is: 1 }, { check: "hp", is: 70 }, { check: "gold", is: 10 }] },
    ],
  },
  {
    id: "one-hand-push",
    title: "In The Service Lift the shut cage's push is the prize: a chair with extra push and a moth push 10, twelve bars hold them, and that wins what the first two signs pay",
    teaches: [],
    setup: fight(LIFT, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("SurpriseC", "surprise"), card("Bars", "put_up_bars")], { enemies: { Chair: 1, Moth: 2, Guard: 3 } }),
    script: [
      { expect: [seen("bars", 6), seen("oneHand.rungs.0.push", 4), seen("oneHand.rungs.1.push", 9), seen("oneHand.rungs.2.push", 14)] },
      // The chair in front has 3 Fright from its dream: this one runs it in, and every noise after it is panic.
      play("SurpriseA", "Chair"),
      play("SurpriseB", "Moth"),
      // The moth is at 7 of its 8 by now, so the noise of this one runs it in too. It wakes the guard, who hits for 6.
      play("SurpriseC", "Guard"),
      play("Bars"),
      { expect: [seen("push", 10), seen("oneHand.rungs.0.now", "held"), seen("oneHand.rungs.1.now", "held")] },
      end(),
      { expect: [{ check: "ended", result: "victory" }, { check: "turn", is: 1 }, { check: "hp", is: 64 }, { check: "gold", is: 10 }] },
    ],
  },
  {
    id: "one-hand-copy",
    title: "In Two of Everything the Wrong Copy sleeps on a second one of the last card played: three Surprise! run it in, and Put Up Bars after them is what you may have two of",
    teaches: [],
    setup: fight(COPIES, [card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("SurpriseC", "surprise"), card("Bars", "put_up_bars")], { act: 2, enemies: { Specimen: 1, Typewriter: 2, Copy: 3 } }),
    script: [
      { expect: [seen("bars", 4), seen("oneHand.rungs.2.pays", "copy"), seen("oneHand.rungs.2.card", null)] },
      play("SurpriseA", "Copy"),
      play("SurpriseB", "Copy"),
      play("SurpriseC", "Copy"),
      { expect: [...thing(2, { inCage: true }), seen("oneHand.rungs.2.card.name", "Surprise!"), seen("oneHand.rungs.2.now", "held")] },
      play("Bars"),
      { expect: [seen("bars", 10), seen("push", 6), seen("oneHand.rungs.2.card.name", "Put Up Bars")] },
      end(),
      { expect: [{ check: "ended", result: "victory" }, { check: "turn", is: 1 }, { check: "hp", is: 70 }, { check: "gold", is: 0 }] },
    ],
  },
  {
    id: "cells-pay",
    title: "A cell of two and a cell of one pay 4 and 1 prize money as the fight closes: each the square of its head count",
    teaches: [],
    setup: fight(pieceCaseId({ key: "chairs" }), [
      card("SurpriseA", "surprise"), card("SurpriseB", "surprise"), card("Bump", "bump"), BIG_BARS, card("BarsA", "put_up_bars"),
      card("SurpriseC", "surprise"), card("BarsB", "put_up_bars"), card("BarsC", "put_up_bars"), card("SurpriseD", "surprise"), card("HelloB", "hello"),
    ], { enemies: { Chair1: 1, Chair2: 2, Guard: 3 } }),
    script: [
      // Both chairs at their nerve exactly, in one cell; the guard is left at 7.
      play("SurpriseA", "Chair1"),
      play("SurpriseB", "Chair2"),
      // The bars before the last scare, for the guard shuts the door as they run in.
      play("BigBars"),
      play("BarsA"),
      play("Bump"),
      { expect: [events("ran:1/Bump", "ran:1/Bump", "sign:1", "shut:2/Bump", "taken:12/Bump"), { check: "gold", is: 0 }] },
      end(),
      // The guard at 7: twice 5 and Loud 1 send him in, 5 past his nerve, pushing 10 against 12 bars.
      play("SurpriseC", "Guard"),
      play("SurpriseD", "Guard"),
      play("BarsB"),
      play("BarsC"),
      end(),
      {
        expect: [
          events("shut:1", "taken:12", "paid:5", "step:1"),
          { check: "ended", result: "victory" },
          // 5 for the two cells, and 5 for the room's bonus: a chair in before the guard.
          { check: "gold", is: 10 },
          { check: "carried", id: CAGE, at: "cells.0.heads", is: 2 },
          { check: "carried", id: CAGE, at: "cells.1.heads", is: 1 },
        ],
      },
    ],
  },
];
