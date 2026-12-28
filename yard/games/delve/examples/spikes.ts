// The spikes', the roads' and the light's examples (unit examples-spikes, A1). Owed, by id: spike-grows (played twice:
// the second Work's number beside the first's), drive-home, count-rises (each road's count with one of its kind, then
// two, the second beside what the first arranged), fold-strike, fold-two, temper-row, temper-set, temper-forecast,
// light-room, lode-ore, unlit-strike, shy-once, shy-lit-already, ravenous, hall-dark, moves-order, moves-skip. Which rule each plays
// is bible/rules.json's.
//
// Every number below is what the pack's own cards and foes give through the real `step` (a stone card's size is 5, a
// bluesilver one's 8, lake-iron 12, roots-metal 24, then 10 more a tier: mechanics/course/tuning.ts `magnitude`). The
// roads' fights are the Lamp-thief's (STILL): his first move is a plain blow, his second reaches past walls, his third breaks them, and the first
// card in a Work to do 30 shakes a light out of his sack (`shaken`). Each road's count rising is played
// where its own rule is: the Cairn's in drive-home and count-rises, the Fold's in fold-strike (two
// other walls, then three, in one row), Temper's in temper-row (two edges, one on the face).

import type { ActionId, DeckEntry, ModuleExample } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import { fightId } from "../content/fights.ts";
import { RAVENOUS as RAVENOUS_STATUS, RISE } from "../content/statuses.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";

/** A deck card: its label, its kind, and its tier where it is not the starter's (stone, 1). */
const card = (label: string, key: KindKey, tier?: number): DeckEntry => (tier === undefined ? { label, card: kindId(key), upgraded: false } : { label, card: kindId(key), upgraded: false, tier });

/** `n` Braces, labelled BraceA, BraceB and on. */
const braces = (n: number): DeckEntry[] => Array.from({ length: n }, (_, i) => card(`Brace${String.fromCharCode(65 + i)}`, "brace"));

/** A foe's move by its key and its place in the foe's list (content/foes.ts `actionOf`): `move("wolf", 1)` is its Bite. */
const move = (foe: string, n: number): ActionId => actionId(`${foe}_${n}`);

/** The same move for each of `foes` on each of `turns`: a foe that picks at random, stated. */
const picks = (foes: readonly string[], turns: readonly number[], action: ActionId) => foes.flatMap((actor) => turns.map((turn) => ({ actor, turn, action })));

// 2026-12-22: on Regular, as the pack's other examples are, so a foe's growth on Hard (content/hard.ts) moves none of them.
const base = { difficulty: "regular", hp: 70, gold: 0, relics: [], flags: [] } as const;

/** A still target: the Lamp-thief's fight, one foe of 570 health who moves nothing on the course. (The Mason, 2026-12-22, pushes what stands on it.) */
const STILL = { ...base, case: fightId(306), picks: [], enemies: { M: 1 } } as const;

/** The sign on the light that falls out of his sack: a Lampstone of no deck, the first thing the fight makes, so its uid is the one after the seven cards'. He takes it back after his move, and it has the sign again. */
const LIGHT_OUT = "sign:1/#8";
/** What the first card in a Work to do 30 to him brings (2026-12-22, course/foes/thief.ts): the sign on that card, then the light. */
const shaken = (label: string): string[] => [`sign:1/${label}`, LIGHT_OUT];

// course.spike, played twice: Struck Lode adds one to its number each time it fires, and fires with nothing laid.
const SPIKE_GROWS: ModuleExample = {
  id: "spike-grows",
  title: "Struck Lode grows each time it activates: it strikes every foe for 3, then for 6 at a Work with nothing laid",
  teaches: [],
  setup: {
    ...base,
    case: fightId(2),
    deck: [card("Lode", "lode"), ...braces(5)],
    shuffles: [["Lode", "BraceA", "BraceB", "BraceC", "BraceD", "BraceE"], ["BraceA", "BraceB", "BraceC", "BraceD", "BraceE"]],
    picks: picks(["R"], [1, 2], move("stone", 1)),
    enemies: { R: 1 },
  },
  script: [
    { expect: [{ check: "enemyHp", enemy: "R", is: 40 }] },
    { act: { do: "endTurn", payload: "{Lode}@0" } },
    {
      expect: [
        { check: "events", id: "course", are: ["fired:1@0/Lode", "built:1@0/Lode", "loosed:1@0/Lode", "rang:1@0/Lode"] },
        { check: "observed", id: "course", at: "blocks.0.stands.n", is: 1 },
        { check: "enemyHp", enemy: "R", is: 37 },
        { check: "observed", id: "noise", at: "heard", is: 1 },
      ],
    },
    { act: { do: "endTurn", payload: "" } },
    {
      expect: [
        { check: "events", id: "course", are: ["fired:1@0/Lode", "loosed:1@0/Lode", "rang:1@0/Lode"] },
        { check: "observed", id: "course", at: "blocks.0.stands.n", is: 2 },
        { check: "enemyHp", enemy: "R", is: 31 },
        { check: "observed", id: "noise", at: "heard", is: 2 },
      ],
    },
  ],
};

// course.count, promise 25: Drive Home reads the Cairns standing as it fires. One built to its left this Work counts; one
// laid to its right does not yet, and counts at the next Work.
const DRIVE_HOME: ModuleExample = {
  id: "drive-home",
  title: "Drive Home hits once, and once more for each step of the Cairns standing as it activates: twice with one, 4 times with two",
  teaches: [],
  setup: {
    ...STILL,
    deck: [card("CairnA", "cairn"), card("CairnB", "cairn"), card("DriveA", "drive"), card("DriveB", "drive"), ...braces(3)],
    shuffles: [["DriveA", "DriveB", "BraceA", "CairnA", "BraceB", "CairnB", "BraceC"], ["DriveB", "DriveA", "BraceA", "BraceB", "BraceC"]],
  },
  script: [
    { expect: [{ check: "enemyHp", enemy: "M", is: 570 }] },
    // One Cairn to its left: 2 hits, a tier up at bluesilver, 8 each. CairnB, laid to its right, does not count yet.
    { act: { do: "endTurn", payload: "{CairnA}@0,{DriveA}@1,{CairnB}@2" } },
    { expect: [{ check: "enemyHp", enemy: "M", is: 554 }, { check: "forecast", payload: "{DriveB}@3", fires: ["CairnA@0:1", "CairnB@2:2", "DriveB@3:3"] }] },
    // Two Cairns standing: 4 hits, two tiers up at lake-iron, 12 each: 48.
    { act: { do: "endTurn", payload: "{DriveB}@3" } },
    { expect: [{ check: "enemyHp", enemy: "M", is: 506 }] },
  ],
};

// course.count, promise 32, played twice and again: each Cairn adds more to Drive Home than the one before (the count
// 1, 3, 6), beside the Cairns the Works before arranged.
const COUNT_RISES: ModuleExample = {
  id: "count-rises",
  title: "Each Cairn adds more to Drive Home than the one before: twice with one, 4 times with two, 7 times with three",
  teaches: [],
  setup: {
    ...STILL,
    deck: [card("CairnA", "cairn"), card("CairnB", "cairn"), card("CairnC", "cairn"), card("DriveA", "drive"), card("DriveB", "drive"), card("DriveC", "drive"), ...braces(1)],
    shuffles: [
      ["DriveA", "CairnC", "DriveB", "DriveC", "BraceA", "CairnA", "CairnB"],
      ["CairnB", "DriveB", "CairnC", "DriveC", "BraceA", "DriveA"],
      ["CairnC", "DriveC", "BraceA", "DriveA", "DriveB"],
    ],
  },
  script: [
    // One Cairn: 2 hits at bluesilver, 16.
    { act: { do: "endTurn", payload: "{CairnA}@0,{DriveA}@1" } },
    { expect: [{ check: "enemyHp", enemy: "M", is: 554 }] },
    // Two: 4 hits at lake-iron, 48.
    { act: { do: "endTurn", payload: "{CairnB}@2,{DriveB}@3" } },
    { expect: [{ check: "enemyHp", enemy: "M", is: 506 }] },
    // Three, all to its left: 7 hits at roots-metal, 168.
    { expect: [{ check: "forecast", payload: "{CairnC}@1,{DriveC}@3", fires: ["CairnA@0:1", "CairnC@1:2", "CairnB@2:3", "DriveC@3:4"] }] },
    { act: { do: "endTurn", payload: "{CairnC}@1,{DriveC}@3" } },
    { expect: [{ check: "enemyHp", enemy: "M", is: 338 }] },
  ],
};

// course.count (2026-12-22): Topple counts the walls it throws, and each hits for the health of them all.
const TOPPLE_WALLS: ModuleExample = {
  id: "topple-walls",
  title: "Topple throws three walls of 15 health: three hits of 45, after its own 5, and no wall stands",
  teaches: [],
  setup: {
    ...STILL,
    deck: [card("WallA", "wall"), card("WallB", "wall"), card("WallC", "wall"), card("Topple", "topple"), ...braces(3)],
    shuffles: [["WallA", "WallB", "WallC", "Topple", "BraceA", "BraceB", "BraceC"]],
  },
  script: [
    // The two Braces' Guard takes his blow.
    { act: { do: "endTurn", payload: "{WallA}@0,{WallB}@1,{WallC}@2,{BraceA}@3,{BraceB}@4" } },
    { expect: [{ check: "enemyHp", enemy: "M", is: 570 }, { check: "observed", id: "course", at: "blocks.2.stands.health", is: 10 }] },
    // Each wall gains its 5 as the Work reaches it, before Topple.
    { act: { do: "endTurn", payload: "{Topple}@3" } },
    { expect: [{ check: "enemyHp", enemy: "M", is: 430 }, { check: "observed", id: "course", at: "blocks.0.stands", is: null }, { check: "observed", id: "course", at: "blocks.2.stands", is: null }] },
  ],
};

// course.count (2026-12-22): Burst the Vein counts the ore as the Work ends, each for more than the one before.
const BURST_ORE: ModuleExample = {
  id: "burst-ore",
  title: "Each ore adds more to Burst the Vein than the one before: it hits for 12 with three ore, and for 42 with six, and half of its own Work's go up in it",
  teaches: [],
  setup: { ...base, case: fightId(7), deck: [card("Burst", "burst"), card("Shake", "shake"), card("Pick", "pick")], shuffles: [], picks: [], enemies: { Tor: 1 } },
  script: [
    { expect: [{ check: "enemyHp", enemy: "Tor", is: 123 }] },
    // It shakes one loose itself, and the Pick digs two on the face, after Burst the Vein's block.
    { act: { do: "endTurn", payload: "{Burst}@0,{Pick}@3" } },
    { expect: [{ check: "observed", id: "course", at: "dug", is: 2 }, { check: "observed", id: "course", at: "burnt", is: 2 }, { check: "enemyHp", enemy: "Tor", is: 111 }] },
    // The one loose from before and one more, two from the Pick, and two that Shake Loose shakes loose, which hits for 5 itself.
    { act: { do: "endTurn", payload: "{Burst}@0,{Shake}@1,{Pick}@3" } },
    { expect: [{ check: "enemyHp", enemy: "Tor", is: 64 }, { check: "observed", id: "course", at: "burnt", is: 5 }] },
  ],
};

// course.fold-strike, promise 28: a card laid to the left of a wall mends it by the Fold's size (5), 3 times that with two
// other walls standing and 6 times with three, and one laid to the right of a wall has it hit the front foe for as much.
const FOLD_STRIKE: ModuleExample = {
  id: "fold-strike",
  title: "Under Ring Wall a card laid to the left of a wall heals it, one laid to its right has it hit the front foe for as much, and one between two walls does both",
  teaches: [],
  setup: {
    ...STILL,
    deck: [card("Fold", "fold"), card("WallA", "wall"), card("WallB", "wall", 2), card("WallC", "wall"), ...braces(3)],
    shuffles: [["Fold", "WallA", "WallB", "WallC", "BraceA", "BraceB", "BraceC"], ["WallC", "BraceA", "BraceB", "BraceC"]],
  },
  script: [
    // Block 1 stays free. WallB, laid to the right of WallA, has it hit for 15, since two other walls stand by then.
    { act: { do: "endTurn", payload: "{Fold}@0,{WallA}@2,{WallB}@3" } },
    { expect: [{ check: "enemyHp", enemy: "M", is: 555 }, { check: "observed", id: "course", at: "blocks.2.stands.health", is: 10 }] },
    // A Brace between the Fold and WallA has the Fold hit for 15 and mends WallA 15. WallC, the third other wall, has WallB
    // hit for 30. What each wall gains on its own hits nothing.
    { act: { do: "endTurn", payload: "{BraceA}@1,{WallC}@4" } },
    {
      expect: [
        {
          check: "events",
          id: "course",
          are: [
            "fired:1@0/Fold", "rang:1@0/Fold", "mended:5@0/Fold",
            "fired:1@1/BraceA", "wallHits:15@0/Fold", "mended:15@2/WallA",
            "fired:1@2/WallA", "mended:5@2/WallA",
            "fired:2@3/WallB", "mended:8@3/WallB",
            "fired:1@4/WallC", "built:1@4/WallC", "wallHits:30@3/WallB", ...shaken("WallB"),
            // His second move passes the walls.
            LIGHT_OUT,
          ],
        },
        { check: "enemyHp", enemy: "M", is: 510 },
      ],
    },
  ],
};

// course.fold-strike's last sentence. A3 r1 (cap 5, 2026-12-12; LN167 R3: copies add): every Fold standing counts, so with
// two drystone walls a bluesilver Fold (8) and a stone one (5) give 6 times 13, each the other's third wall (2026-12-26, BRIEF 5.180), and each Fold rings.
const FOLD_TWO: ModuleExample = {
  id: "fold-two",
  title: "Two Folds add up: a wall with a card laid to its right hits for what both Folds give, and both Folds ring",
  teaches: [],
  setup: {
    ...STILL,
    deck: [card("WallA", "wall"), card("WallB", "wall"), card("FoldA", "fold", 2), card("FoldB", "fold"), ...braces(3)],
    shuffles: [["FoldA", "WallA", "WallB", "FoldB", "BraceA", "BraceB", "BraceC"], ["BraceA", "BraceB", "BraceC"]],
  },
  script: [
    // FoldA, laid to the right of WallB, has it hit for 24. FoldB is laid to the right of FoldA, and by then each counts three other walls: 48 and 30. His blow of 12 knocks FoldB flat and lands on FoldA for 2.
    { act: { do: "endTurn", payload: "{WallA}@0,{WallB}@1,{FoldA}@2,{FoldB}@3" } },
    {
      expect: [
        { check: "events", id: "course", are: ["fired:1@0/WallA", "built:1@0/WallA", "fired:1@1/WallB", "built:1@1/WallB", "fired:2@2/FoldA", "built:1@2/FoldA", "rang:1@2/FoldA", "wallHits:24@1/WallB", "fired:1@3/FoldB", "built:1@3/FoldB", "rang:1@3/FoldB", "wallHits:78@2/FoldA", ...shaken("FoldA"), "walled:10@3/FoldB", "flat:1@3/FoldB", "walled:2@2/FoldA", LIGHT_OUT] },
        { check: "observed", id: "noise", at: "heard", is: 2 },
        { check: "enemyHp", enemy: "M", is: 468 },
      ],
    },
  ],
};

// course.temper-row, promise 29. A3 r1 (B1, LN167 R1, 2026-12-12): Temper stands on its block for the fight and reads
// the row to its right at every Work; one laid on the seam's face to dig is lifted too. A4 r2 (2026-12-18; LN449, LN456): it
// lifts every edge there, whatever its metal, the stone Pick as the bluesilver ones, and no card marks an edge. 2026-12-23
// (`temperShape` "same", `temperGrows`): a stone Temper lifts each a tier, and one more for each Work it has stood, however many are there.
const TEMPER_ROW: ModuleExample = {
  id: "temper-row",
  title: "Temper on its block lifts every tool to its right, a level 1 Pick and one laid on the last block to dig among them, and a level more each Work it stands; it makes noise only when it lifts",
  teaches: [],
  setup: {
    ...STILL,
    hp: 170,
    deck: [card("Temper", "temper"), card("PickW", "pick", 2), card("PickS", "pick"), card("PickX", "pick", 2), card("PickY", "pick", 2), ...braces(2)],
    shuffles: [
      ["Temper", "PickW", "PickS", "PickX", "PickY", "BraceA", "BraceB"],
      ["PickW", "PickS", "PickX", "PickY", "BraceA", "BraceB"],
      ["PickX", "PickY", "PickW", "PickS", "BraceA", "BraceB"],
    ],
  },
  script: [
    { act: { do: "endTurn", payload: "{Temper}@0" } },
    // With no tool to its right it lifts nothing, and is quiet (2026-12-23).
    { expect: [{ check: "events", id: "course", are: ["fired:1@0/Temper", "built:1@0/Temper", "alone:0@0/Temper"] }, { check: "observed", id: "course", at: "blocks.0.stands.name", is: "Temper" }, { check: "observed", id: "course", at: "blocks.0.free", is: false }] },
    // Its second Work, a stone Pick to its right: 2 tiers up.
    { act: { do: "endTurn", payload: "{PickS}@2" } },
    { expect: [{ check: "events", id: "course", are: ["fired:1@0/Temper", "rang:1@0/Temper", "fired:3@2/PickS"] }, { check: "enemyHp", enemy: "M", is: 558 }] },
    // Its third, two edges, one of them on the face: 3 tiers up each. One hits for 30 or more, so it shakes a light loose, and he
    // takes it back after his move; the other digs the seam's 8 ore.
    { act: { do: "endTurn", payload: "{PickX}@1,{PickY}@5" } },
    {
      expect: [
        { check: "events", id: "course", are: ["fired:1@0/Temper", "rang:1@0/Temper", "fired:5@1/PickX", ...shaken("PickX"), "fired:5@5/PickY", "dug:8@5/PickY", LIGHT_OUT] },
        { check: "enemyHp", enemy: "M", is: 522 },
        { check: "observed", id: "course", at: "dug", is: 8 },
      ],
    },
  ],
};

// course.temper-row. A3 r1 (cap 3, LN167 R1's "no wait", 2026-12-12): Temper lifts the edges to its right in the Work it is
// laid too. 2026-12-23: a tier each, however many are there. The edge to its left fires at its own tier.
const TEMPER_SET: ModuleExample = {
  id: "temper-set",
  title: "In the Work it is laid, Temper lifts each tool to its right a level, however many are there, and not the one to its left",
  teaches: [],
  setup: {
    ...STILL,
    deck: [card("Temper", "temper"), card("PickW", "pick", 2), card("PickX", "pick", 2), card("PickY", "pick", 2), ...braces(3)],
    shuffles: [["Temper", "PickW", "PickX", "PickY", "BraceA", "BraceB", "BraceC"]],
  },
  script: [
    {
      expect: [
        { check: "forecast", payload: "{PickW}@0,{Temper}@1,{PickX}@2,{PickY}@3", fires: ["PickW@0:2", "Temper@1:1", "PickX@2:3", "PickY@3:3"] },
        { check: "forecast", payload: "{Temper}@0,{PickW}@1,{PickX}@2,{PickY}@3", fires: ["Temper@0:1", "PickW@1:3", "PickX@2:3", "PickY@3:3"] },
      ],
    },
    // The Pick on its left at its own tier, the two on its right a tier up. Temper stays on its block.
    { act: { do: "endTurn", payload: "{PickW}@0,{Temper}@1,{PickX}@2,{PickY}@3" } },
    {
      expect: [
        { check: "events", id: "course", are: ["fired:2@0/PickW", "fired:1@1/Temper", "built:1@1/Temper", "rang:1@1/Temper", "fired:3@2/PickX", "fired:3@3/PickY"] },
        { check: "enemyHp", enemy: "M", is: 538 },
      ],
    },
  ],
};

// course.temper-row, promise 30: the forecast shows each edge at the tier it will fire, Temper's lift in it, the same
// with an edge added to the right (2026-12-23). The Work fires them there.
const TEMPER_FORECAST: ModuleExample = {
  id: "temper-forecast",
  title: "Before Work, the forecast shows each tool at the level it will activate, Temper's lift in it",
  teaches: [],
  setup: {
    ...STILL,
    deck: [card("Temper", "temper"), card("PickW", "pick", 2), card("PickX", "pick", 2), ...braces(4)],
    shuffles: [["Temper", "PickW", "PickX", "BraceA", "BraceB", "BraceC", "BraceD"], ["PickW", "PickX", "BraceA", "BraceB", "BraceC", "BraceD"]],
  },
  script: [
    { act: { do: "endTurn", payload: "{Temper}@0" } },
    // A3 r1 (B1): Temper stands on block 1 for the fight, and the forecast shows it fire there, before the edges it lifts.
    {
      expect: [
        { check: "forecast", payload: "{PickW}@1", fires: ["Temper@0:1", "PickW@1:4"] },
        { check: "forecast", payload: "{PickW}@1,{PickX}@2", fires: ["Temper@0:1", "PickW@1:4", "PickX@2:4"] },
      ],
    },
    { act: { do: "endTurn", payload: "{PickW}@1,{PickX}@2" } },
    { expect: [{ check: "events", id: "course", are: ["fired:1@0/Temper", "rang:1@0/Temper", "fired:4@1/PickW", "fired:4@2/PickX"] }, { check: "enemyHp", enemy: "M", is: 522 }] },
  ],
};

// course.stands and course.spike, promise 33. A3 r1 (B3, LN167 R2, 2026-12-12): Light the Room rings at every Work; it
// grows by nothing, and lifts the cards to its right by the lights lit, from the third (2026-12-22), and the next card always (2026-12-24).
// The A3 r1 fixer (2026-12-12; bold.spike-proved) made it no light; A4 r2 (2026-12-18, the owner's LN442) made it a light
// again: it lights every foe from its Work on, stays lit beside the course, and counts as one of the lights lit.
const LIGHT_ROOM: ModuleExample = {
  id: "light-room",
  // The integrator (2026-12-12; LN167 R2, P-lamplight's measure): Light the Room leaves its block after its Work.
  title: "Light the Room keeps its block for the Work it is laid, then stands beside the blocks still lit and rings at every Work; it is a light, and alone it lifts the next card only",
  teaches: [],
  setup: {
    ...base,
    case: fightId(3),
    deck: [card("Light", "lightroom"), card("PickA", "pick"), ...braces(4)],
    shuffles: [["Light", "PickA", "BraceA", "BraceB", "BraceC", "BraceD"], ["PickA", "BraceA", "BraceB", "BraceC", "BraceD"]],
    picks: [],
    enemies: { D1: 1, D2: 2 },
  },
  script: [
    { expect: [{ check: "intent", actor: "D2", is: "none" }, { check: "observed", id: "course", at: "foes.1.lit", is: false }] },
    // The Pick to its right is the next card, so it fires a tier higher (2026-12-24). Light the Room is the one light lit, and it
    // lifts all from the third.
    { act: { do: "endTurn", payload: "{Light}@0,{PickA}@2" } },
    {
      // A4 r2 (2026-12-18, LN442, LN444): it is a light, so the foe behind the front one is lit and its move shows, and
      // the lights lit are one.
      expect: [
        { check: "enemyHp", enemy: "D1", is: 15 },
        { check: "enemyHp", enemy: "D2", is: 23 },
        { check: "observed", id: "course", at: "beside.0.name", is: "Light the Room" },
        { check: "observed", id: "course", at: "blocks.0.free", is: true },
        { check: "observed", id: "course", at: "foes.1.lit", is: true },
        { check: "observed", id: "course", at: "lights", is: 1 },
        { check: "intent", actor: "D2", is: "Two Blows 8x2" },
      ],
    },
    { act: { do: "endTurn", payload: "" } },
    // Still lit beside the course a Work later (LN442: "a light that stays lit for the rest of the fight").
    { expect: [{ check: "events", id: "course", are: ["fired:1@-1/Light", "rang:1/Light", "sign:1@3", "sign:1@3"] }, { check: "observed", id: "course", at: "beside.0.name", is: "Light the Room" }, { check: "observed", id: "course", at: "lights", is: 1 }, { check: "observed", id: "course", at: "foes.1.lit", is: true }] },
  ],
};

// noise.heard, promise 22: Struck Lode's ore is not the seam's, and its ring is that ore falling. A Muffle quiets digs, and
// ore shaken loose is no dig, so it is heard after one too (2026-12-22, LN563).
const LODE_ORE: ModuleExample = {
  id: "lode-ore",
  title: "Struck Lode shakes ore loose that is not the seam's, and its ring is that ore falling, heard after a Muffle too",
  teaches: [],
  setup: {
    ...base,
    case: fightId(2),
    deck: [card("Lode", "lode"), card("Muffle", "muffle"), ...braces(4)],
    shuffles: [["Lode", "Muffle", "BraceA", "BraceB", "BraceC", "BraceD"], ["Muffle", "BraceA", "BraceB", "BraceC", "BraceD"]],
    picks: picks(["R"], [1, 2], move("stone", 1)),
    enemies: { R: 1 },
  },
  script: [
    { act: { do: "endTurn", payload: "{Lode}@1" } },
    {
      expect: [
        { check: "events", id: "course", are: ["fired:1@1/Lode", "built:1@1/Lode", "loosed:1@1/Lode", "rang:1@1/Lode"] },
        { check: "observed", id: "course", at: "loose", is: 1 },
        { check: "observed", id: "course", at: "dug", is: 0 },
        { check: "observed", id: "course", at: "seam.ore", is: 4 },
        { check: "observed", id: "noise", at: "heard", is: 1 },
      ],
    },
    { act: { do: "endTurn", payload: "{Muffle}@0" } },
    {
      expect: [
        // A6 r1 (2026-12-21; LN749): Muffle lifts the card after it a tier, so the Lode fires at tier 2.
        { check: "events", id: "course", are: ["fired:1@0/Muffle", "fired:2@1/Lode", "loosed:1@1/Lode", "rang:1@1/Lode"] },
        { check: "observed", id: "course", at: "loose", is: 2 },
        { check: "observed", id: "course", at: "seam.ore", is: 4 },
        { check: "observed", id: "noise", at: "heard", is: 2 },
      ],
    },
  ],
};

// light.fell, promises 14 and 21: on the meadow the front Digger stands in Wren's lamp; the one behind is unlit, shows an
// unread intent until a lampstone lights every foe, and its hits meet Guard and then walls, as any foe's.
const UNLIT_STRIKE: ModuleExample = {
  id: "unlit-strike",
  title: "On the meadow the foe behind the front is unlit: its intent is hidden until a light stands, and its hits meet Guard and then walls, as any foe's",
  teaches: [],
  setup: {
    ...base,
    case: fightId(3),
    deck: [card("Wall", "wall", 3), card("Lamp", "lamp"), ...braces(4)],
    shuffles: [["BraceA", "BraceB", "BraceC", "BraceD", "Wall", "Lamp"], ["Wall", "BraceA", "BraceB", "BraceC", "BraceD", "Lamp"], ["Lamp", "BraceD", "BraceA", "BraceB", "BraceC"]],
    picks: [],
    enemies: { D1: 1, D2: 2 },
  },
  script: [
    { expect: [{ check: "intent", actor: "D1", is: "Strike 11" }, { check: "intent", actor: "D2", is: "none" }] },
    // Guard 12 meets both Diggers' 11, the unlit one's too: 10 come through.
    { act: { do: "endTurn", payload: "{BraceA}@0,{BraceB}@1" } },
    { afterEnemyTurn: [{ check: "hp", is: 60 }, { check: "block", is: 0 }] },
    // Guard 18 and a wall of 24, each Digger with its second ore, 8 twice each: Guard takes the first 18 of the 32, the wall the rest.
    { act: { do: "endTurn", payload: "{Wall}@0,{BraceA}@1,{BraceB}@2,{BraceC}@3" } },
    { afterEnemyTurn: [{ check: "hp", is: 60 }, { check: "block", is: 0 }] },
    { expect: [{ check: "observed", id: "course", at: "blocks.0.stands.health", is: 10 }] },
    // A lampstone lights every foe: the one behind shows its intent.
    { act: { do: "endTurn", payload: "{Lamp}@1" } },
    { expect: [{ check: "observed", id: "course", at: "foes.1.lit", is: true }, { check: "intent", actor: "D2", is: "Strike 13" }] },
  ],
};

// light.fell-shy, promise 21: the light falls on each foe once. The wolf behind the front shies and loses its next move;
// the wolf that comes in at turn 2 to the standing light shies as it comes; neither shies again.
const SHY_ONCE: ModuleExample = {
  id: "shy-once",
  title: "On the meadow a night thing in the dark shies once, as a light first falls on it or as it comes in to one, and loses its next move",
  teaches: [],
  setup: {
    ...base,
    case: fightId(1),
    deck: [card("Lamp", "lamp"), ...braces(5)],
    shuffles: [["Lamp", "BraceA", "BraceB", "BraceC", "BraceD", "BraceE"], ["BraceA", "BraceB", "BraceC", "BraceD", "BraceE"]],
    picks: picks(["W1", "W2"], [1, 2], move("wolf", 1)),
    enemies: { W1: 1, W2: 2, W3: 3 },
  },
  script: [
    { expect: [{ check: "intent", actor: "W1", is: "Bite 8" }, { check: "intent", actor: "W2", is: "none" }] },
    // The wolf behind shies as the light falls and does not bite; the third wolf comes in to the light and shies.
    { act: { do: "endTurn", payload: "{Lamp}@0" } },
    {
      expect: [
        { check: "events", id: "course", are: ["fired:1@0/Lamp", "shied:1", "built:1@0/Lamp", "beside:1@0/Lamp", "shied:1"] },
        { check: "hp", is: 62 },
        { check: "intent", actor: "W2", is: "Bite 8" },
      ],
    },
    // The two that shied bite now; the third loses its move.
    { act: { do: "endTurn", payload: "" } },
    { expect: [{ check: "events", id: "course", are: ["fired:1@-1/Lamp"] }, { check: "hp", is: 46 }] },
  ],
};

// light.fell-shy: a second light shies nothing, since the first already fell on every foe.
const SHY_LIT_ALREADY: ModuleExample = {
  id: "shy-lit-already",
  title: "A second light shies nothing: a foe shies only when the first light falls on it",
  teaches: [],
  setup: {
    ...base,
    case: fightId(5),
    deck: [card("LampA", "lamp"), card("LampB", "lamp"), ...braces(4)],
    shuffles: [["LampA", "LampB", "BraceA", "BraceB", "BraceC", "BraceD"], ["LampB", "BraceA", "BraceB", "BraceC", "BraceD"]],
    picks: picks(["W1", "W2", "W3"], [1, 2], move("wolf", 1)),
    enemies: { W1: 1, W2: 2, W3: 3 },
  },
  script: [
    // The two wolves behind the front shy; the front one bites.
    { act: { do: "endTurn", payload: "{LampA}@0" } },
    { expect: [{ check: "events", id: "course", are: ["fired:1@0/LampA", "shied:1", "shied:1", "built:1@0/LampA", "beside:1@0/LampA"] }, { check: "hp", is: 62 }] },
    // The second light shies no one, and all three bite.
    { act: { do: "endTurn", payload: "{LampB}@0" } },
    { expect: [{ check: "events", id: "course", are: ["fired:1@-1/LampA", "fired:1@0/LampB", "built:1@0/LampB", "beside:1@0/LampB"] }, { check: "hp", is: 38 }] },
  ],
};

// light.salt, promise 14: in the caves an unlit night thing is Ravenous, 3 more on each hit; a light settles it before it
// acts.
const RAVENOUS: ModuleExample = {
  id: "ravenous",
  title: "In the caves every unlit night thing is Ravenous and hits harder, until a light settles it",
  teaches: [],
  setup: {
    ...base,
    case: fightId(8),
    deck: [card("Lamp", "lamp"), ...braces(6)],
    shuffles: [["BraceA", "BraceB", "BraceC", "BraceD", "BraceE", "BraceF", "Lamp"], ["Lamp", "BraceA", "BraceB", "BraceC", "BraceD", "BraceE", "BraceF"]],
    picks: [],
    enemies: { E1: 1, E2: 2 },
  },
  script: [
    { expect: [{ check: "status", unit: "E1", status: RAVENOUS_STATUS, is: 3 }, { check: "status", unit: "E2", status: RAVENOUS_STATUS, is: 3 }] },
    // Nothing on the course is no Shock, and the second Lake Eel opens on Coil. Then the front one shows its Bite, 17 and 3 more.
    { act: { do: "endTurn", payload: "" } },
    { expect: [{ check: "hp", is: 70 }, { check: "intent", actor: "E1", is: "Bite 20" }] },
    // The light settles them before they act: a Bite of 17, and a Shock of 6 and the Coil's 2 along the Lampstone's one block.
    { act: { do: "endTurn", payload: "{Lamp}@0" } },
    { expect: [{ check: "status", unit: "E1", status: RAVENOUS_STATUS, is: 0 }, { check: "status", unit: "E2", status: RAVENOUS_STATUS, is: 0 }, { check: "hp", is: 45 }] },
  ],
};

// light.hall, promise 14: in the King's Country no foe's intent shows until a light stands, but for the front Miner's pick
// (2026-12-22), which lies on the course. Miners who come in together open one move further on each (light.order); the
// second closes ranks on turn one (content/turn-one.ts), so the light then shows his strike. Of two that open a fight the
// first lays his pick every other turn, so the light shows his own move as well.
const HALL_DARK: ModuleExample = {
  id: "hall-dark",
  title: "In the King's Country no foe's intent shows until a light stands, but for the pick the King's Miner lays on the blocks",
  teaches: [],
  setup: {
    ...base,
    case: fightId(18),
    deck: [card("Lamp", "lamp"), ...braces(7)],
    shuffles: [["Lamp", "BraceA", "BraceB", "BraceC", "BraceD", "BraceE", "BraceF", "BraceG"]],
    picks: [],
    enemies: { F1: 1, F2: 2, F3: 3 },
  },
  script: [
    { expect: [{ check: "intent", actor: "F1", is: "Pick 18" }, { check: "intent", actor: "F2", is: "none" }, { check: "intent", actor: "F3", is: "none" }, { check: "observed", id: "course", at: "lit", is: false }] },
    { act: { do: "endTurn", payload: "{Lamp}@0" } },
    {
      expect: [
        { check: "observed", id: "course", at: "lit", is: true },
        { check: "intent", actor: "F1", is: "Two Blows 10x2" },
        { check: "intent", actor: "F2", is: "Strike 16" },
        { check: "intent", actor: "F3", is: "Hammer 17 (batters your walls twice as hard)" },
      ],
    },
  ],
};

// light.order, promise 27: the dark hides the Mender's next move, never the order of its moves. It sits turn one out here
// (2026-12-22). Unread, it opens on its first (Tend: 20 Guard and 3 Rise), then its second (Hammer, 14 and its Rise); a
// light then shows the third as its next.
// The King's Miner in front of him (2026-12-22) strikes each Work with his pick, for 18.
const MOVES_ORDER: ModuleExample = {
  id: "moves-order",
  title: "The dark hides a foe's next move, never the order of its moves: a Mender in the dark opens on its first move and goes on in order",
  teaches: [],
  setup: {
    ...base,
    hp: 90,
    case: fightId(16),
    deck: [card("Lamp", "lamp"), ...braces(7)],
    shuffles: [["BraceA", "BraceB", "BraceC", "BraceD", "BraceE", "BraceF", "BraceG", "Lamp"], ["Lamp", "BraceA", "BraceB", "BraceC", "BraceD", "BraceE", "BraceF", "BraceG"]],
    picks: [],
    enemies: { M: 2 },
  },
  script: [
    { act: { do: "endTurn", payload: "" } },
    { expect: [{ check: "intent", actor: "M", is: "none" }] },
    { act: { do: "endTurn", payload: "" } },
    { afterEnemyTurn: [{ check: "enemyBlock", enemy: "M", is: 20 }, { check: "status", unit: "M", status: RISE, is: 3 }] },
    { expect: [{ check: "intent", actor: "M", is: "none" }] },
    { act: { do: "endTurn", payload: "{Lamp}@0" } },
    { afterEnemyTurn: [{ check: "hp", is: 19 }] },
    { expect: [{ check: "intent", actor: "M", is: "Tongs 10x3" }] },
  ],
};

// light.order, promise 27, its last clause: a foe that loses a move skips it, and its order runs on from the move after.
// The Bear repeats Swipe, Swipe and Roar. False Dawn makes it lose the second Swipe it shows; it makes no move in the
// foes' turn, and its next move is Roar, not the Swipe it lost.
const MOVES_SKIP: ModuleExample = {
  id: "moves-skip",
  title: "A foe that loses a move skips it and goes on in order: the Bear loses its second Swipe to False Dawn and next roars",
  teaches: [],
  setup: {
    ...base,
    case: fightId(4),
    deck: [card("Dawn", "pail"), ...braces(5)],
    shuffles: [["BraceA", "BraceB", "BraceC", "BraceD", "BraceE", "Dawn"], ["Dawn", "BraceA", "BraceB", "BraceC", "BraceD", "BraceE"], ["BraceA", "BraceB", "BraceC", "BraceD", "BraceE"]],
    picks: [],
    enemies: { B: 1 },
  },
  script: [
    { act: { do: "endTurn", payload: "{BraceA}@0,{BraceB}@1" } },
    { expect: [{ check: "intent", actor: "B", is: "Swipe 17" }] },
    { act: { do: "endTurn", payload: "{Dawn}@0" } },
    { afterEnemyTurn: [{ check: "hp", is: 65 }] },
    { expect: [{ check: "intent", actor: "B", is: "Roar: gains 3 Rise" }] },
  ],
};

export const SPIKE_EXAMPLES: readonly ModuleExample[] = [
  SPIKE_GROWS,
  DRIVE_HOME,
  COUNT_RISES,
  TOPPLE_WALLS,
  BURST_ORE,
  FOLD_STRIKE,
  FOLD_TWO,
  TEMPER_ROW,
  TEMPER_SET,
  TEMPER_FORECAST,
  LIGHT_ROOM,
  LODE_ORE,
  UNLIT_STRIKE,
  SHY_ONCE,
  SHY_LIT_ALREADY,
  RAVENOUS,
  HALL_DARK,
  MOVES_ORDER,
  MOVES_SKIP,
];
