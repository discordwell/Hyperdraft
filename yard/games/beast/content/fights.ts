// Act 1's pieces as cases, for the probe pack (T4 round 2, the map unit; story 7.1, synthesis 12.6). Each piece is a
// row of `PIECES`: its key, the bible's scene it plays, its kind on the plan (content/map.ts `PLAN.kinds`) and the things
// in its room. Its name, its way in and its way out are the bible's (bible/story.ts), read as the pack loads.
//
// - Every case has no step (`beats: []`): it is won by clearing the room, which a shut door does (LN12 (3)).
// - Every room is built from the probe's eight things (keys.ts `THING_KEYS`, content/things.ts). The eight measured
//   fights stand under keys.ts `fightId` with the things keys.ts writes for them; the forks unit reads those eight.
// - The other pieces take things that fit their story, two or three heads a room as Act 1 holds (synthesis 12.5).
//   Unknown rooms are plain fights of one or two small things. The optional step the bible names for a room
//   (bible/story.ts `optional`) is not built: every case's `optional` is null, so no page offers one. Building them is
//   the acts' (A4; ask A1-optional-steps), each behind a hard fight or as one of two, as LN325 asks.
// - A piece whose story hides a thing says which: `mech.cage.hides` on the case (mechanics/types.ts `CaseData`), the
//   enemy ids of the things that hide in it (synthesis 10: the coat rack among the coats; *A Thousand Crates*, hide and
//   seek at scale, story 12).
// - Walked past, each Hard room sets its flag (`LOOSE`, map.ts `PLAN.passed`): its thing is loose ahead (story 6.2).
//   Act 1's boss holds no queue: the gate's queue is Act 3's (synthesis 12.4, 12.5).
// - A piece's own row on the plan is the bible's day less one (map.ts `PLAN.caseRows`), and a follow-up follows the
//   case of the bible's scene it follows.
//
// Keys carry no word of the title (LN12; test/story.test.ts).

import type { CaseDef, CaseId, EnemyId, EnemySlot, FlagDef, FlagId, Line, NonEmpty, Speaker } from "../../../packages/core/src/index.ts";
import { HERO, caseId, flagId } from "../../../packages/core/src/index.ts";
import type { Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import type { CaseData } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import type { ThingKey } from "./keys.ts";
import { PREFIX, thingId } from "./keys.ts";

/**
 * A piece's kind on the plan (map.ts `PLAN.kinds`): the cold open, a Fight, an Unknown room, a Hard fight, the middle
 * room, the last guard post, or the act's boss (the plan's last stop).
 */
export type PieceKind = "open" | "fight" | "odd" | "hard" | "middle" | "post" | "boss";

export type Piece = {
  /** The case's key after the pack's prefix; a measured fight's is its keys.ts `FightKey`. */
  readonly key: string;
  /** The bible's scene it plays (bible/story.ts). */
  readonly scene: string;
  readonly kind: PieceKind;
  /** The first wave, in board order. */
  readonly things: NonEmpty<ThingKey>;
  /** The things that hide in it (synthesis 10). */
  readonly hides?: readonly ThingKey[];
};

/** Act 1's pieces, in the bible's order. Row is the bible's (story 7.1); the core's row is one less. */
export const PIECES: readonly Piece[] = [
  // Row 1: the cold opens, one of three a run (measured: moths, guards, drain).
  { key: "moths", scene: "a1-first-moths", kind: "open", things: ["moth", "moth", "moth"] },
  { key: "guards", scene: "a1-first-guards", kind: "open", things: ["guard", "guard"] },
  { key: "drain", scene: "a1-first-drain", kind: "open", things: ["hands", "hands", "moth"] },
  // Row 2.
  { key: "tenant", scene: "a1-tenant", kind: "odd", things: ["moth"] },
  // The block's walking furniture (story 12): the rack is a chair that hides among the coats, with moths in them.
  { key: "coat_rack", scene: "a1-coat-rack", kind: "fight", things: ["chair", "moth", "moth"], hides: ["chair"] },
  { key: "laundry", scene: "a1-laundry", kind: "fight", things: ["moth", "moth", "moth"] },
  // Row 3 (measured: drains, chairs).
  { key: "drains", scene: "a1-drains", kind: "fight", things: ["rats", "moth"] },
  { key: "chairs", scene: "a1-chairs", kind: "fight", things: ["chair", "chair", "guard"] },
  // The story's four guards are three here: four hit 44 a turn against his 70, past Act 1's two or three heads (10.5).
  { key: "barricade", scene: "a1-barricade", kind: "fight", things: ["guard", "guard", "guard"] },
  { key: "prizes", scene: "a1-prizes", kind: "odd", things: ["chair"] },
  // Row 4.
  { key: "showers", scene: "a1-showers", kind: "fight", things: ["hands", "hands", "hands"] },
  { key: "fire_door", scene: "a1-fire-door", kind: "odd", things: ["chair", "moth"] },
  { key: "padded", scene: "a1-padded", kind: "odd", things: ["hands"] },
  // Row 5. Something hides in one crate: a chair, packed in among them.
  { key: "crates", scene: "a1-crates", kind: "fight", things: ["chair", "hands", "moth"], hides: ["chair"] },
  { key: "mirror", scene: "a1-mirror", kind: "odd", things: ["moth", "moth"] },
  { key: "wish", scene: "a1-wish", kind: "odd", things: ["hands"] },
  // Row 6: the middle room, and the pieces that stand from it. Things crowd round the last shut locker.
  { key: "lockers", scene: "a1-mid", kind: "middle", things: ["chair", "hands", "moth"] },
  // The third chair alone is one small head; a night guard comes with it, as Act 1's rooms hold two or three (10.5).
  { key: "third_chair", scene: "a1-third-chair", kind: "fight", things: ["chair", "guard"] },
  { key: "eyes", scene: "a1-isolation", kind: "hard", things: ["eyes", "moth"] },
  { key: "monitor", scene: "a1-monitor", kind: "hard", things: ["monitor", "guard"] },
  // Row 7. The probe has no thing of its own for it: two of one kind, the same thing in both doorways.
  { key: "pair", scene: "a1-pair", kind: "hard", things: ["rats", "rats"] },
  // Row 8.
  { key: "gym", scene: "a1-gym", kind: "fight", things: ["rats", "guard"] },
  { key: "years", scene: "a1-years", kind: "odd", things: ["hands", "moth"] },
  // Row 10: the last guard post, by Cell Nine.
  { key: "cell_nine", scene: "a1-late", kind: "post", things: ["rats", "hands", "moth"] },
  // Row 12: the stair (measured: boss).
  { key: "boss", scene: "a1-boss", kind: "boss", things: ["counting", "moth", "moth"] },
];

/** The kinds whose pieces the run comes to by a row's scene (map.ts `SCENES`): its way in is said there, not in the room. */
export const SAID_BY_ROW: readonly PieceKind[] = ["middle", "post"];

const TIER: Readonly<Record<PieceKind, CaseDef["tier"]>> = { open: "normal", fight: "normal", odd: "normal", middle: "normal", post: "normal", hard: "elite", boss: "boss" };

/** The bible's scene of a key; a key the bible lacks fails as the pack loads. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key && x.act === 1);
  if (s === undefined) throw new Error(`content/fights.ts: the bible has no Act 1 scene ${key}`);
  return s;
}

/** A piece's case id; a measured fight's is keys.ts `fightId` of its key. */
export const pieceCaseId = (p: Pick<Piece, "key">): CaseId => caseId(`${PREFIX}${p.key}`);

/**
 * The Beast as a speaker: the core's hero speaker (`HERO`), which spells no game's hero (ask T4-hero-speaker; LN161).
 * Every line of his in the pack says it through this one constant.
 */
export const HOST: Speaker = HERO;

/** The Beast's line to his camera, as the content says it. */
const host = (says: string): Line => ({ who: HOST, says });

function caseOf(p: Piece): CaseDef {
  const s = sceneOf(p.scene);
  const id = pieceCaseId(p);
  // A way in or out that is his own line; another speaker's (the Counting Man's "Ninety.") is A1's to place.
  const his = (line: Scene["opening"]): string | null => (line?.by === "player" ? line.text : null);
  const opening = SAID_BY_ROW.includes(p.kind) ? null : his(s.opening);
  const told = his(s.close);
  const slot = (k: ThingKey): EnemySlot => ({ enemy: thingId(k), cast: null, ownStep: null });
  const hides = p.hides === undefined ? null : ({ hides: p.hides.map((k) => thingId(k)) } satisfies CaseData);
  return {
    id,
    name: s.title,
    ...(hides === null ? {} : { mech: { [CAGE]: hides } }),
    act: 1,
    tier: TIER[p.kind],
    street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
    opening: opening === null ? null : host(opening),
    people: [],
    enemies: p.things.map(slot),
    waves: [],
    scene: { name: s.title, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    ...(told === null ? {} : { told }),
  };
}

/** Act 1's cases, one a piece. */
export const CASES: readonly CaseDef[] = PIECES.map(caseOf);

/** The case ids of a kind's pieces, in the bible's order. */
export const casesOf = (kind: PieceKind): CaseId[] => PIECES.filter((p) => p.kind === kind).map(pieceCaseId);

const [firstOpen, ...otherOpens] = casesOf("open");
/** The act's cold opens (a run sees one) and its boss, for the pack's act. */
export const COLD_OPENS: NonEmpty<CaseId> = [firstOpen!, ...otherOpens];
export const BOSS: CaseId = casesOf("boss")[0]!;
export const HARD: readonly CaseId[] = casesOf("hard");

/** Each Hard room's flag, set when it is walked past (map.ts `PLAN.passed`). */
export const LOOSE: Readonly<Record<CaseId, FlagId>> = Object.fromEntries(HARD.map((c) => [c, flagId(`${c}_loose`)]));

export const FLAGS: readonly FlagDef[] = HARD.map((c) => {
  const name = CASES.find((x) => x.id === c)!.name;
  // The player reads `meaning` (core observe.ts, the narration), so it names the room and never the case's key or a
  // document's section (T5 r1, F6). What it promises is story 6.2's: the thing climbs ahead of him to the front gate.
  return { id: LOOSE[c]!, meaning: `you walked past ${name}, and what was in it climbs the stairs ahead of you to the front gate.`, name: `${name}, loose ahead` };
});

/** The pool's pieces (a Fight, an Unknown room or a Hard fight): each stands on a row of its own and up. */
const POOL: readonly PieceKind[] = ["fight", "odd", "hard"];

/** Each pool piece's own row, counted from 0 as the core counts: the bible's day less one (map.ts `PLAN.caseRows`). */
export const OWN_ROWS: Readonly<Record<CaseId, number>> = Object.fromEntries(PIECES.filter((p) => POOL.includes(p.kind)).map((p) => [pieceCaseId(p), sceneOf(p.scene).day - 1]));

/** A follow-up and the case it follows, from the bible's `follows` (map.ts `PLAN.follows`). */
export const FOLLOWS: Readonly<Record<CaseId, CaseId>> = Object.fromEntries(
  PIECES.flatMap((p) => {
    const first = sceneOf(p.scene).follows;
    if (first === undefined) return [];
    const of = PIECES.find((x) => x.scene === first);
    if (of === undefined) throw new Error(`content/fights.ts: ${p.scene} follows ${first}, which is no piece`);
    return [[pieceCaseId(p), pieceCaseId(of)] as const];
  }),
);

/** The enemy ids that hide in a case (its `mech.cage.hides`), none where it says nothing. */
export function hidersOf(c: Pick<CaseDef, "mech">): readonly EnemyId[] {
  const hides = (c.mech?.[CAGE] as { readonly hides?: unknown } | undefined)?.hides;
  return Array.isArray(hides) ? (hides.filter((x) => typeof x === "string") as EnemyId[]) : [];
}
