// The run on the Site's plan, Act 1's floor (T4 round 2, the map unit): synthesis 12.6's `MapRules` as written, with
// story 6.1 to 6.3's rows, kinds and words, the bible's scenes by row and content/fights.ts' pieces. The worked example
// of the whole plan is yard/games/stub-map/content/plan.ts.
//
// 2026-12-10, beast LN21, the owner: "this one should have a more normal map where it has branching paths in some sort
// of map of an SCP facility." 2026-12-10, beast LN22, the owner's golden rule: "you can see normal encounter, elite
// encounter, shop?, whatever your encounter types are. You can see that in advance and you can see the paths in
// advance." Every kind is shown by its word from the act's start; only the Unknown room hides what it is, on purpose.
//
// Rows: the bible counts the guard post at the foot of the stair as row 0 and the stair as row 12. The core counts from
// the first row a player chooses on, so `rows` is 11 and the bible's row n is the core's row n - 1; the stair, the act's
// boss, stands alone after the last row.

import type { EndingSays, EndingSlot, Line, MapRules, PersonDef, RowScene, Speaker } from "../../../packages/core/src/index.ts";
import { personId } from "../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import { PREFIX, thingId } from "./keys.ts";
import { FOLLOWS, HARD, HOST, LOOSE, OWN_ROWS, PIECES, SAID_BY_ROW, casesOf, sceneOf } from "./fights.ts";

// ---- who says a scene's lines ----------------------------------------------------------------------------------------

/** The bible's speaker as the content's: the Beast is the hero; the Counting Man is a thing of the pack; the rest are people. */
const BOSS_ONE = "boss-1";
const personKey = (role: string): string => `${PREFIX}${role.replace(/-/g, "_")}`;

function speakerOf(by: StoryLine["by"]): Speaker {
  if (by === "player") return HOST;
  if (by === BOSS_ONE) return { by: "enemy", enemy: thingId("counting") };
  if (by === "narrator") throw new Error("content/map.ts: no scene of the plan is the narrator's (story 5.3)");
  return { by: "person", person: personId(personKey(by)) };
}

const lineOf = (l: StoryLine): Line => ({ who: speakerOf(l.by), says: l.text });

/** A scene's lines as its pictures: one picture, its lines two at a time (`EndingSays` holds at most two). */
function panelsOf(key: string, lines: readonly StoryLine[]): EndingSlot[] {
  const out: EndingSlot[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    const two = lines.slice(i, i + 2).map(lineOf);
    const says: EndingSays = two.length === 1 ? [two[0]!] : [two[0]!, two[1]!];
    out.push([{ when: [], panel: `scene/${key}`, says }]);
  }
  return out;
}

// ---- the scenes by row -----------------------------------------------------------------------------------------------

/**
 * The row a scene plays on, counted as the core counts: the bible's row it comes before, less one. *Cell One* (1.5)
 * plays as he comes to the first row he chooses on, *Shut Out* (3) to the bible's row 3; the middle room's (6) and the
 * last guard post's (10) to their own rows.
 */
const rowOf = (s: Pick<Scene, "day">): number => Math.ceil(s.day) - 1;

/** The lines a room's scene says before its fight: its way in, then its lines up to the first after the fight. */
function beforeTheFight(s: Scene): StoryLine[] {
  const lines = s.lines ?? [];
  const after = lines.findIndex((l) => /^after the fight/i.test(l.when ?? ""));
  return [...(s.opening === undefined ? [] : [s.opening]), ...(after < 0 ? lines : lines.slice(0, after))];
}

/**
 * The bible's Act 1 home scenes between fights, and the middle room's and the guard post's. The call is not among them:
 * the bible tells it once, as the intro's third picture (story 8; client/intro.ts), so no row's scene says it again.
 * 2026-12-11, beast LN119, the maintainer: "The call is told once, as the intro's third picture, where the bible puts it;
 * the first row's scene does not say it again."
 */
const SCENE_SOURCES: readonly (readonly [Scene, readonly StoryLine[]])[] = [
  ...story.scenes.filter((s) => s.act === 1 && s.slot === "office").map((s) => [s, s.lines ?? []] as const),
  ...PIECES.filter((p) => SAID_BY_ROW.includes(p.kind)).map((p) => sceneOf(p.scene)).map((s) => [s, beforeTheFight(s)] as const),
];

/** Each played as he comes to its row, whatever room he takes there; by row, in the bible's order. */
export const SCENES: readonly RowScene[] = SCENE_SOURCES.map(([s, lines]): RowScene => ({ id: s.key, act: 1, row: rowOf(s), panels: panelsOf(s.key, lines) })).sort((a, b) => a.row - b.row);

/** The people who speak in the scenes, keyed by role (story 4), for the pack's `people`: Nan, the Director and Ruth. */
export const PEOPLE: readonly PersonDef[] = [
  ...new Set(SCENE_SOURCES.flatMap(([, lines]) => lines.map((l) => l.by)).filter((by) => by !== "player" && by !== BOSS_ONE && by !== "narrator")),
].map((role) => {
  const who = story.cast.find((c) => c.id === role);
  if (who === undefined) throw new Error(`content/map.ts: the bible's cast has no ${role}`);
  return { id: personId(personKey(role)), name: who.name };
});

// ---- the plan ----------------------------------------------------------------------------------------------------------

/** The plan of Act 1's floor (synthesis 12.6), as the core's `makeMap` makes it on every seed. */
export const PLAN: MapRules = {
  kinds: {
    // The pool's pieces, dealt as he enters, each no lower than its own row, a follow-up only after its first piece.
    fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 10, dealt: "entered" },
    // The act's three Hard pieces, dealt as the plan is made: walked past, each sets its flag.
    hard: { does: { does: "fight", tier: "elite", cases: HARD }, word: "Hard fight", weight: 16 },
    // The Unknown rooms: a question mark until he reaches one. Its id is not the core's `unknown`, the kind a hidden stop
    // shows as (UNKNOWN_STOP), so a stop he has stood on is never read as one still hidden.
    odd: { does: { does: "fight", tier: "normal", cases: casesOf("odd") }, word: "Unknown", weight: 5, hidden: true, dealt: "entered" },
    // A store room: a choice of two trophies, one taken or both left, and no fight. T5 r8, looker-first-timer F6: one
    // trophy at no cost was a choice no player leaves (LN319); two ask which fits the deck.
    stores: { does: { does: "prize", relics: 2 }, word: "Stores", weight: 2 },
    // The bunk room: he sleeps, or Ruth reads three cards their pages, one or the other (story 6.4; T5 r9: three pages). The board waits on the
    // choice before the next row (core `StopDoes` either).
    // 2026-12-12, beast LN125, the maintainer: "the Rest room is one map kind { does: 'either', of: ['rest', 'study'] } in
    // place of two kinds under one word".
    rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 3 },
    // Nan's hatch at the tray lift (story 6.4).
    shop: { does: { does: "fence" }, word: "Shop", weight: 3 },
    // The spine's rooms, each one stop every path runs through: the cold open, the middle room, the last guard post.
    open: { does: { does: "fight", tier: "normal", cases: casesOf("open") }, word: "Fight", weight: 0 },
    middle: { does: { does: "fight", tier: "normal", cases: casesOf("middle") }, word: "Fight", weight: 0, named: true },
    // Worded as its mark is (the fight's cross), its room named in the line ("Cell Nine"). Regression (the looker-rules,
    // T7 r5, 2026-12-12): room 10a was titled "Guard post" under the fight's cross, a word the key does not have (ask
    // T7-post-word).
    post: { does: { does: "fight", tier: "normal", cases: casesOf("post") }, word: "Fight", weight: 0, named: true },
  },
  last: { word: "Boss" },
  unknown: "Unknown",
  rows: 11,
  width: [3, 4],
  spacing: {
    // The Rest row under the stair is one bunk room every route runs through, after the last guard post: story 6.1's
    // table names it among the places "where every route meets". T5 r5 triage F5: as a row of three or four Rest rooms,
    // each only the way on to the boss and each reached from the one guard post, it was a chooser with one choice.
    through: { 0: "open", 5: "middle", 9: "post", 10: "rest" },
    beforeLast: ["rest"],
    // 2026-12-10, beast LN33, the owner: "settle the hard rooms from row 7 (spacing.from, counted from 0 at row 1: 6)".
    // No Rest, Shop or Stores room on the bible's rows 2 and 3: he has no deck yet, and nothing is hurt.
    from: { odd: 1, hard: 6, rest: 3, shop: 3, stores: 3 },
    notTwice: ["hard", "rest", "shop", "stores"],
  },
  passed: LOOSE,
  scenes: SCENES,
  caseRows: OWN_ROWS,
  follows: FOLLOWS,
  // 2026-12-11, beast LN39: "Write the map's hard rooms as a count, counts: { hard: { least: 3, most: 3, ways: 2 } }":
  // three Hard rooms a floor, one for each Hard piece, each reached by more than one way.
  counts: { hard: { least: 3, most: 3, ways: 2 } },
};
