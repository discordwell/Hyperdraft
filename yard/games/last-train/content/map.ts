// The chart of the line (story synthesis 6.1 to 6.3; mechanic synthesis 11; draft-2 10.6; B5.27-map-made): the act's map
// the run travels, one sheet an act, as core's `makeMap` makes it on every seed (packages/core/src/run/map.ts). Every
// stop shows its kind before it is chosen, and every fight where its trouble comes from (the case's `marks`, LN360).
//
// Rows: the story counts the act's line coming in as row 0 and the boss as row 12. The core counts from the first row a
// player chooses on, so `rows` is 11 and the story's row n is the core's row n - 1; the boss, at the end of the line,
// stands alone after the last row.
//
// - core row 0 (story 1): the act's cold open, one stop every line starts from;
// - core rows 1 to 9 (story 2 to 10): stops of every kind on branching lines, two to four a row; no Hard fight before the
//   story's row 5, and no station before its row 3;
// - core row 10 (story 11): one station every line runs through, so the boss is met rested or with a card made better.
//   Several stations there would each be the only way on from their stop, a choice of one (WORDS rule 8).
//
// The kinds, by the story's key (bible/story.ts strings chart/key): Fight; Hard fight, which pays a fitting; Pick-up, two
// riders to choose from; Wreck, somebody's train beside the line; Unknown, which is not known until it is reached; a station, a
// rest or a card made better, one or the other; Shop, the Cash Cow. What a Pick-up, a Wreck and an Unknown ask is the road's
// (mechanics/road/stops.ts): each is a stop that waits for its answer (core `StopDoes` event).
//
// Counts: three Hard fights an act that has them, and two Pick-ups, so the rider left at the first stands again at the second,
// each reached by more than one way.
//
// The row scenes (content/seams.ts `ROW_SCENES`): The First Switch on Act 1's story row 1, before the first fight, where
// Buck climbs aboard with his carriage on every run and holds out three cards to choose from (the train's act `buck`); each act's midpoint on row 6 and its late scene on row 10, Act 1's
// The Back Car taking the back car (the train's act `back-car`, promise 23).

import type { CaseId, MapRules, RowScene, StopKindDef } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { TRAIN } from "../mechanics/types.ts";
import { bucksAsk } from "../mechanics/train/bucks.ts";
import { TRAIN_ACTS } from "../mechanics/train/runstate.ts";
import { UNDER } from "./events/wreck.ts";
import { ACTS, OWN_ROWS } from "./fights.ts";
import type { ActNo } from "./keys.ts";
import { DEALT_FIGHTS, FIGHTS, FIGHT_KEYS, fight } from "./keys.ts";
import { RIDER_KEYS } from "./riders.ts";
import { ROW_SCENES, STOP_SCENES, rowPictures, playsIn } from "./seams.ts";

/** A word of the chart's key, by its story path (bible/story.ts strings `chart/key/<key>`). */
function keyWord(key: string): string {
  const said = story.strings?.find((x) => x.path === `chart/key/${key}`);
  if (said === undefined) throw new Error(`content/map.ts: the bible has no chart/key/${key}`);
  return said.text;
}

/** The core's row of a story row: one less, the story counting the act's line coming in as row 0. */
export const rowOfDay = (day: number): number => Math.max(0, Math.ceil(day) - 1);

/** The chart's kinds of stop, by id: the id the client draws its glyph by, the word the story's key gives. */
export type ChartKind = "open" | "fight" | "hard" | "pickup" | "unknown" | "find" | "water" | "shop";

/** How often each kind is drawn where the spacing lets it stand. The counted kinds (Hard fight, Pick-up) are placed to their counts whatever their weight. */
const WEIGHTS: Readonly<Record<Exclude<ChartKind, "open">, number>> = { fight: 10, unknown: 5, water: 3, hard: 3, shop: 2, pickup: 2, find: 2 };

/** What a stop of these is worth to a run in health a fight, for the sim's players as they plan a line: the best of its choices, on the mean of sixty runs. */
const EVENT_WORTH = { pickup: 4.5, find: 3, unknown: 2.5 } as const;

/** The acts with a hard fight written for them: a chart draws one in no other. */
const HARD_ACTS = ([1, 2, 3] as const).filter((act: ActNo) => FIGHT_KEYS.some((k) => FIGHTS[k].kind === "hard" && FIGHTS[k].act === act));

/** The plain fights the charts deal: every one but the acts' cold opens. */
const PLAIN: readonly CaseId[] = DEALT_FIGHTS.filter((k) => FIGHTS[k].kind === "plain").map(fight);

const KINDS: Readonly<Record<ChartKind, StopKindDef>> = {
  // The act's cold open, the chart's first row: the run's own in Act 1 (core `run.coldOpen`).
  open: { does: { does: "fight", tier: "normal", cases: ACTS.flatMap((a) => a.coldOpens) }, word: keyWord("fight"), weight: 0 },
  // The act's plain fights, dealt as the chart is made, so each shows where its trouble comes from from the act's start.
  fight: { does: { does: "fight", tier: "normal", cases: PLAIN }, word: keyWord("fight"), weight: WEIGHTS.fight },
  hard: { does: { does: "fight", tier: "elite" }, word: keyWord("hard-fight"), weight: WEIGHTS.hard, acts: HARD_ACTS },
  pickup: { does: { does: "event", says: "one of two riders, with a carriage and some help", waits: true, worth: EVENT_WORTH.pickup }, word: keyWord("pick-up"), weight: WEIGHTS.pickup },
  unknown: { does: { does: "event", says: "you see what it is when you reach it", waits: true, worth: EVENT_WORTH.unknown }, word: keyWord("unknown"), weight: WEIGHTS.unknown, hidden: true },
  find: { does: { does: "event", says: `a loose fitting, or a better one for ${UNDER.health} health`, waits: true, worth: EVENT_WORTH.find }, word: keyWord("wreck"), weight: WEIGHTS.find },
  water: { does: { does: "either", of: ["rest", "study"] }, word: keyWord("water"), weight: WEIGHTS.water },
  shop: { does: { does: "fence" }, word: keyWord("shop"), weight: WEIGHTS.shop },
};

/** What a row scene does to the train as it plays, by its story key: Buck climbs aboard at the first switch and holds out a card, the hook takes the back car. */
const SCENE_ACTS: Readonly<Record<string, string>> = { "a1-switch": TRAIN_ACTS.buck, "a1-late": TRAIN_ACTS.backCar };

/** The row scenes, each on the core's row of its story row, with its pictures and what it does to the train. */
export const SCENES: readonly RowScene[] = ROW_SCENES.map((s): RowScene => {
  const act = SCENE_ACTS[s.key];
  const when = playsIn(s);
  return { id: s.key, ...(when.length === 0 ? {} : { when }), act: s.act as 1 | 2 | 3, row: rowOfDay(s.day), panels: rowPictures(s), ...(act === undefined ? {} : { does: { id: TRAIN, payload: act } }) };
}).sort((a, b) => a.act - b.act || a.row - b.row);

/** The chart's rules, as core's `makeMap` makes each act's sheet on every seed. */
export const CHART: MapRules = {
  kinds: KINDS,
  last: { word: keyWord("boss") },
  unknown: keyWord("unknown"),
  rows: 11,
  width: [2, 4],
  // The chart is shown before every stop, the one way on among them, and waits for the player's press. Regression (a
  // player's look, 2026-12-21): the train went by itself to the water, the last shop and the Devil. Regression (a
  // player's look, 2026-12-23): a new act went into its first fight with its chart unseen, and a card given to the Berth
  // there started that fight. The run's own first fight still opens from Buck's answer.
  waits: ["rooms", "acts"],
  spacing: {
    through: { 0: "open", 10: "water" },
    beforeLast: ["water"],
    // Core rows: a Hard fight from the story's row 5 (each act's hard piece stands no lower: the Brand Inspector's row 5),
    // A station from its row 3, a Pick-up, an Unknown, a Wreck and a Shop from its row 2.
    from: { hard: 4, water: 2, pickup: 1, unknown: 1, find: 1, shop: 1 },
    notTwice: ["hard", "pickup", "unknown", "find", "water", "shop"],
  },
  scenes: SCENES,
  stopScenes: STOP_SCENES,
  caseRows: OWN_ROWS,
  counts: { hard: { least: 3, most: 3, ways: 2 }, pickup: { least: 2, most: 2, ways: 2 } },
  // Whose rule Buck's carriage can have (mechanics/train/bucks.ts). No run meets one while the riders have no carriages of their own.
  asks: { 1: RIDER_KEYS.map(bucksAsk) },
};
