// The zine's page: each act's map of branching paths (T4 unit pack, rounds 1 and 4), as the story's rows lay it out
// (story synthesis 6.1 to 6.3; mechanic synthesis 8) and the core makes it on every seed (run/map.ts `makeMap`). The
// worked examples are yard/games/stub-map/content/plan.ts and beast's content/map.ts. Act 4 has one road, the pump room
// and the Last Park, and no page of paths (LN613; content/park.ts `act4`, core `ActDef.road`).
//
// The story counts an act's rows from 0 (its opening) to 12 (its boss). Its rows 1, 2 to 5, 7 to 9 and 11 are rows of
// stops; rows 6 and 10 are scenes every road crosses, with no stop; row 1.5 is home, a talk. So the map has nine rows of
// stops, the core's 0 to 8 (`STORY_ROWS`), and the boss after them:
//
// - row 0 (story 1): the act's first fight. In Act 1 it is one stop every road starts from, the run's own cold open
//   (`first`; core `run.coldOpen`), which the run goes straight on to after the call. In Acts 2 and 3 it is a fork, one
//   stop for each of the act's first fights (`opens`), so the page is shown after the act's opening and the fight
//   starts when the player sets out for one (story 8.2, 8.3; B5.14-seams: no forced fight follows a boss);
// - rows 1 to 7 (story 2 to 5 and 7 to 9): the pool's stops, two to four a row;
// - row 8 (story 11): Rests and Shops, and every road can rest before the boss.
//
// Home and the scenes of rows 6 and 10 are `scenes`, each played as the run comes to the next row of stops, whatever
// stop it then takes; Act 1's home alone waits for the gods' first offer (`AT_THE_OFFER`). The act's opening and closing cutscenes, and Act 1's intro, are not the map's.
//
// The kinds, in the story's words (story 6.2): Fight and Hard fight, each named on the page with its party and its
// spot's shape before it is chosen (the case's `marks`, LN361); Stash, one of three unlike things (`STASH`); Rest,
// rest or fix the board, one or the other, where the gods make their offer (the debt's `hub`); Shop, Wheels's cart;
// and the boss. No hard fight, Stash, Rest or Shop twice running on a road (mechanic synthesis 10).
//
// The story's six follow-ups (`follows`) stand only on a stop dealt as it is entered (core `StopKindDef.dealt`), since
// the core cannot know at the act's start which road met the first piece. A stop of `fight` is dealt as the map is
// made, so its party and spot are on the page from the act's start; a follow-up cannot be. So the follow-ups stand on
// a kind of their own, `again`, worded Fight, dealt as it is entered from the act's follow-ups and its plain pieces
// (the core asks of such a kind a piece every road can meet). Its party and spot show once it is reached (ask
// T4-follow-marks).

import type { ActNo, CaseId, Condition, EndingSays, EndingSlot, Line, MapRules, PersonDef, PrizeThing, RowScene, Speaker, StopKindDef } from "../../../packages/core/src/index.ts";
import { HERO, personId } from "../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import type { StopKey } from "./keys.ts";
import { FIGHTS, FIGHT_KEYS, FIRST_OFFER_SCENE, UNDER_DOOR, fight, part } from "./keys.ts";

// ---- rows ------------------------------------------------------------------------------------------------------------

/** The story's rows that hold stops, in order: the core's row r is the story's `STORY_ROWS[r]`. The boss is story row 12. */
export const STORY_ROWS = [1, 2, 3, 4, 5, 7, 8, 9, 11] as const;

/** The core's row of a story row: the first row of stops at or after it (a scene plays as the run comes to that row). */
export function rowOfDay(day: number): number {
  const r = STORY_ROWS.findIndex((x) => x >= day);
  if (r < 0) throw new Error(`content/map.ts: story row ${day} is after the last row of stops`);
  return r;
}

// ---- the pieces each kind deals ----------------------------------------------------------------------------------------

const sceneOf = (key: string): Scene => {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`content/map.ts: the bible has no scene ${key}`);
  return s;
};

/** Every fight of the page, the bosses and the undercity's aside: by key, with its scene. */
const PAGE = FIGHT_KEYS.filter((k) => FIGHTS[k]!.tier !== "boss" && FIGHTS[k]!.under !== true).map((k) => ({ key: k, spec: FIGHTS[k]!, scene: sceneOf(k) }));

/** A follow-up and the fight it follows, by case (the bible's `follows`). */
export const FOLLOWS: Readonly<Record<CaseId, CaseId>> = Object.fromEntries(PAGE.flatMap((p) => (p.scene.follows === undefined ? [] : [[fight(p.key), fight(p.scene.follows)] as const])));

/** Each piece's own row (the story's row for it, the lowest it can stand on), by case; the first fights stand on row 0. */
export const OWN_ROWS: Readonly<Record<CaseId, number>> = Object.fromEntries(PAGE.filter((p) => !p.spec.first && p.spec.newcomer !== true).map((p) => [fight(p.key), rowOfDay(p.scene.day)] as const));

const isFollowUp = (key: string): boolean => FOLLOWS[fight(key)] !== undefined;

/** The first fights of every act; the core deals each act's own from these. */
export const FIRSTS: readonly CaseId[] = PAGE.filter((p) => p.spec.first).map((p) => fight(p.key));
/** The plain pieces dealt as the map is made, the follow-ups aside. */
export const PLAIN: readonly CaseId[] = PAGE.filter((p) => !p.spec.first && p.spec.newcomer !== true && p.spec.tier === "normal" && !isFollowUp(p.key)).map((p) => fight(p.key));
/** The follow-ups. */
export const AGAIN: readonly CaseId[] = PAGE.filter((p) => isFollowUp(p.key)).map((p) => fight(p.key));
/** The hard fights. */
export const HARD: readonly CaseId[] = PAGE.filter((p) => p.spec.tier === "elite").map((p) => fight(p.key));

/**
 * The undercity's fights (2026-12-22), on Act 1's side road alone (`MAP.detours`): Brother Many at the way in on every
 * run, then one of the rest, then The Great No.
 */
export const UNDER: { readonly door: readonly CaseId[]; readonly plain: readonly CaseId[]; readonly hard: readonly CaseId[] } = (() => {
  const under = FIGHT_KEYS.filter((k) => FIGHTS[k]!.under === true);
  return {
    door: under.filter((k) => k === UNDER_DOOR).map(fight),
    plain: under.filter((k) => k !== UNDER_DOOR && FIGHTS[k]!.tier === "normal").map(fight),
    hard: under.filter((k) => FIGHTS[k]!.tier === "elite").map(fight),
  };
})();

// ---- the kinds -----------------------------------------------------------------------------------------------------------

/** The map's kinds: the page's six (content/keys.ts `STOP_KINDS`) and the follow-ups' own. */
export type MapKind = StopKey | "again";

/**
 * How often each kind is drawn where the spacing lets it stand. The core gives a stop a kind its siblings do not hold
 * where one is left, so the services stand on most rows whatever their weight; these weights keep about two stops in
 * three of rows 1 to 7 fights, as the T3 simulation's road was (`sim7.py` `ACT_PATH`: seven fights and four services
 * before the boss).
 */
export const WEIGHTS: Readonly<Record<Exclude<MapKind, "first" | "door" | "under" | "under_hard">, number>> = { fight: 9, again: 3, hard: 3, stash: 1, rest: 1, shop: 1 };

/**
 * What a Stash holds: three of these, one taken. None of them is a board part: a part is an event (after the first fight,
 * a hard fight, a boss, or bought), and a Stash is work on the deck the parts ask for, or what pays for it.
 */
export const STASH: { readonly shows: number; readonly of: readonly PrizeThing[] } = {
  shows: 3,
  of: [
    { gives: "card", rarity: "rare" },
    // One card and not two. The owner, 2026-12-23: "Being able to trim your deck is *really* powerful".
    { gives: "deck", does: "remove", n: 1 },
    { gives: "deck", does: "upgrade", n: 2 },
    { gives: "deck", does: "copy", n: 1 },
    { gives: "gold", n: 120 },
  ],
};

const KINDS: Readonly<Record<MapKind, StopKindDef>> = {
  first: { does: { does: "fight", tier: "normal", cases: FIRSTS }, word: "Fight", weight: 0, named: true },
  fight: { does: { does: "fight", tier: "normal", cases: PLAIN }, word: "Fight", weight: WEIGHTS.fight, named: true },
  // A follow-up once its first piece has closed this run, else a plain piece of the act: its own row's (`OWN_ROWS`).
  again: { does: { does: "fight", tier: "normal", cases: [...AGAIN, ...PLAIN] }, word: "Fight", weight: WEIGHTS.again, dealt: "entered" },
  hard: { does: { does: "fight", tier: "elite", cases: HARD }, word: "Hard fight", weight: WEIGHTS.hard, named: true },
  stash: { does: { does: "prize", oneOf: STASH }, word: "Stash", weight: WEIGHTS.stash },
  // Story 6.2: rest, or fix the board, one or the other; the gods make their offer here (the debt's `hub`).
  rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: WEIGHTS.rest },
  shop: { does: { does: "fence" }, word: "Shop", weight: WEIGHTS.shop },
  door: { does: { does: "fight", tier: "normal", cases: UNDER.door }, word: "Undercity", weight: 0, named: true },
  under: { does: { does: "fight", tier: "normal", cases: UNDER.plain }, word: "Undercity", weight: 0, named: true },
  under_hard: { does: { does: "fight", tier: "elite", cases: UNDER.hard }, word: "Undercity, hard fight", weight: 0, named: true },
};

// ---- the scenes by row -----------------------------------------------------------------------------------------------

/** Who says a line of the story: the hero, or a person of the cast by role (`PEOPLE`). */
const personKey = (role: string): string => `person_${role.replace(/-/g, "_")}`;

function lineOf(l: StoryLine): Line {
  if (l.by === "narrator") return { who: HERO, says: l.text, narrated: true };
  if (l.by === "player") return { who: HERO, says: l.text };
  return { who: { by: "person", person: personId(personKey(l.by)) } as Speaker, says: l.text };
}

/** A scene's lines that are words: its way in, its lines, its way out; a line its picture carries (no words) is the picture's. */
const spoken = (s: Scene): StoryLine[] => [...(s.opening === undefined ? [] : [s.opening]), ...(s.lines ?? []), ...(s.close === undefined ? [] : [s.close])].filter((l) => l.text !== "");

/** The scenes that stand in one place of the story, one of them a run's: one that goes with a boss where he was dealt, else the one that goes with nobody. */
const standIns = (s: Scene): readonly Scene[] => (s.group === undefined ? [s] : story.scenes.filter((x) => x.act === s.act && x.group === s.group));
/** Whose runs a scene is for (the story's `boss`): his, or everybody's but those of its group. */
const whenOf = (s: Scene): readonly Condition[] =>
  s.boss !== undefined ? [{ cond: "boss", case: fight(s.boss), is: true }] : standIns(s).flatMap((x): Condition[] => (x.boss === undefined ? [] : [{ cond: "boss", case: fight(x.boss), is: false }]));

/** A scene's lines as its pictures: one picture, its lines two at a time (`EndingSays` holds at most two). */
function panelsOf(s: Scene): EndingSlot[] {
  const lines = spoken(s), when = whenOf(s);
  const panel = `scene/${s.key}`;
  // A scene nobody speaks in is its picture, once; one with no way in either (the pump room, whose Rest is the scene) plays nothing.
  if (lines.length === 0) return s.opening === undefined ? [] : [[{ when, panel, says: null }]];
  const out: EndingSlot[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    const two = lines.slice(i, i + 2).map(lineOf);
    const says: EndingSays = two.length === 1 ? [two[0]!] : [two[0]!, two[1]!];
    out.push([{ when, panel, says }]);
  }
  return out;
}

/** The scenes the map plays: each act's home (1.5; the fourth's is its Rest), its midpoint (6) and its late scene (10). */
const MAP_SLOTS = ["office", "midpoint", "late"] as const;
const SCENE_SOURCES: readonly Scene[] = story.scenes.filter((s) => (MAP_SLOTS as readonly string[]).includes(s.slot));

/**
 * Velvet, at home in Act 1: she plays over the gods' first offer of a run, wherever it stands (mechanics/debt/hub.ts `opens`).
 * Regression (2026-12-23, a fresh player who took every gift): the scene came with the map, so "Whatever you get off her,
 * you pay for" was said after they had bought two.
 */
const AT_THE_OFFER = sceneOf(FIRST_OFFER_SCENE);

/** Each played as the run comes to the next row of stops, whatever stop it then takes; in act and row order. */
export const SCENES: readonly RowScene[] = SCENE_SOURCES.filter((s) => s !== AT_THE_OFFER).map((s): RowScene => ({ id: s.key, act: s.act as ActNo, row: rowOfDay(s.day), panels: panelsOf(s) })).filter((s) => s.panels.length > 0).sort((a, b) => a.act - b.act || a.row - b.row);

// ---- the seams between acts ----------------------------------------------------------------------------------------

/**
 * The cutscenes the story's seams play between two acts (story 8, `seams`; B5.14-seam-shown): the ending act's closing
 * and the next act's opening, by act, each the scene's spoken lines as pictures, two to a picture. Core plays them as
 * the act ends (`ActDef.closing`, after the boss's rewards) and as the next begins (`ActDef.opening`, after its card).
 */
export const SEAM_SCENES: Readonly<Record<number, { readonly closing?: readonly EndingSlot[]; readonly opening?: readonly EndingSlot[] }>> = (() => {
  const out: Record<number, { closing?: EndingSlot[]; opening?: EndingSlot[] }> = {};
  for (const seam of story.seams) {
    for (const step of seam.steps) {
      if (step.kind !== "closing" && step.kind !== "opening") continue;
      const act = step.kind === "closing" ? seam.from : seam.to;
      out[act] = { ...out[act], [step.kind]: standIns(sceneOf(step.scene)).flatMap(panelsOf) };
    }
  }
  return out;
})();

/** The heal between acts the story's seams ask (story 8), into each act, as core's share of what is missing in basis points. */
const SEAM_HEALS: ReadonlyMap<number, { readonly regular: number; readonly hard: number }> = new Map(
  story.seams.flatMap((seam) => seam.steps.flatMap((step) => (step.kind === "heal" ? [[seam.to, { regular: Math.round(step.regular * 10000), hard: Math.round(step.hard * 10000) }] as const] : []))),
);
/** The first seam's (`Economy.bossHealMissing`), which holds for every act that asks no share of its own (`healsInto`). */
export const SEAM_HEAL = [...SEAM_HEALS.values()][0]!;
/** An act's own, where its seam asks another share (`ActDef.healsIn`). */
export function healsInto(act: number): { readonly healsIn?: typeof SEAM_HEAL } {
  const own = SEAM_HEALS.get(act);
  return own === undefined || (own.regular === SEAM_HEAL.regular && own.hard === SEAM_HEAL.hard) ? {} : { healsIn: own };
}

/** The scenes whose lines the pack plays: the map's and the seams'. */
const SEAM_SOURCES: readonly Scene[] = story.seams.flatMap((seam) => seam.steps.flatMap((step) => (step.kind === "closing" || step.kind === "opening" ? standIns(sceneOf(step.scene)) : [])));

/** The people who speak in the map's scenes and the seams', keyed by role (the story's cast), for the pack's `people`. */
export const PEOPLE: readonly PersonDef[] = [...new Set([...SCENE_SOURCES, ...SEAM_SOURCES].flatMap(spoken).map((l) => l.by).filter((by) => by !== "player" && by !== "narrator"))].map((role) => {
  const who = story.cast.find((c) => c.id === role);
  if (who === undefined) throw new Error(`content/map.ts: the bible's cast has no ${role}`);
  return { id: personId(personKey(role)), name: who.name };
});

// ---- the plan ------------------------------------------------------------------------------------------------------------

/** The page of each of the first three acts, as the core's `makeMap` makes it on every seed. */
export const MAP: MapRules = {
  kinds: KINDS,
  // Who this run was dealt stands on the page from its first step, and in every act how Lord Alabaster fights this time
  // (the owner, 2026-12-24), so a deck can be built towards them.
  last: { word: "Boss", told: { ahead: [3] } },
  rows: STORY_ROWS.length,
  width: [2, 4],
  spacing: {
    through: { 0: "first" },
    // A Rest or a Shop before the boss, and always a way to the Rest: a row of Rests alone was a choice of nothing
    // (2026-12-22), and coin left at an act's end had nowhere to go.
    beforeLast: ["rest", "shop"],
    lastFork: "rest",
    notTwice: ["hard", "stash", "rest", "shop"],
    // A hard fight from the story's row 5, where every act has one that may stand (Act 2's are its rows 5 and 9); a
    // Stash, a Rest or a Shop from its row 2, after home; a follow-up's stop from its row 3, the first a follow-up
    // stands on.
    from: { hard: 4, again: 2, stash: 1, rest: 1, shop: 1 },
  },
  scenes: SCENES,
  stopScenes: { [AT_THE_OFFER.key]: panelsOf(AT_THE_OFFER) },
  caseRows: OWN_ROWS,
  // Two runs one after the other do not open with the same fights: none of the last one's first three stands on the first
  // three rows of the next.
  unlikeLast: 3,
  follows: FOLLOWS,
  // Every act's page holds a hard fight or three, each reached by more than one road, so a road can choose one (LN325:
  // a part stands behind a hard fight; B5.24-harder-offered). Synthesis 8 asks two or three an act (LN552); Act 3 holds
  // one hard fight until ask T3-page-adds adds the page's two more, so the least stays one until then.
  // A Shop lies ahead of every stop up to the fourth row, whichever side of the page she took (2026-12-22: an act came
  // with none, and 400 coin in her hand).
  counts: { hard: { least: 1, most: 3, ways: 2 }, shop: { ahead: 3 } },
  // A road meets each fight once in an act (B5.27-map-made; the T4 verifier's finding 1: 17 of 20 runs fought one fight
  // twice in an act, at a follow-up's stop that dealt a piece the map held and where a kind's pool came round again).
  once: true,
  // No two fights side by side on a row have the same foes, nor two one after the other on a road, two pieces with the
  // same room among them (the Stair and the Knees are both two Sisters).
  apart: true,
  // Acts 2 and 3 open on their page, with each of the act's first fights a stop of row 0 (T2 round 5, 2026-12-20; the
  // story's seams, `story.seams`: the page is the safe place between an act's opening and its first fight). Until then
  // row 0 was one stop in every act, and core goes straight on from a page with one way on, so the fight after a boss
  // started with no page before it.
  opens: "fork",
  // A road with one way on waits for her press, so the map is seen before the next fight and she is never thrown into one;
  // and from a player's second run on, so does the first stop of all.
  waits: ["rooms", "start"],
  // The undercity: down after the act's third row, a fight, a fight and a stash; then a ladder up, or The Great No, and up on the
  // row before the Rests. The page beside it is dealt as if it were not there. Every stop of that third row has the hole
  // in it, so every run stands before the door once and says yes or no. Past The Great No somebody waits who has had enough of the
  // undercity and comes up with her: one a run, one she has met on the way there.
  detours: [
    {
      act: 1,
      from: 3,
      road: ["door", "under", "stash", "under_hard"],
      ways: [2],
      mouths: "row",
      holds: [{ relic: part("can_of_worms") }, { relic: part("finders_keepers"), met: fight("a1-under-hush") }, { relic: part("stamp_of_approval"), met: fight("a1-under-safety") }],
    },
  ],
};
