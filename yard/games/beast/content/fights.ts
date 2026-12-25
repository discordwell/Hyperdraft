// The rooms of the three acts, joined (A4, the integrator, 2026-12-19). Each act writes its own rooms in its own files
// (content/act1, act2 and act3: `ACT_ONE`, `ACT_TWO`, `ACT_THREE`, one shape for the three), and the pack's shared files
// read them here as one: every room's case, its kind on the plan, the bible's scene it plays, the Hard rooms walked past
// and their flags, each pool room's own row and follow-up, each act's scenes by row, and the people the acts show. The
// probe's Act 1 piece list (T4 r2) stood here; Act 1 keeps its ids, so a save of it still finds its cases.

import type { ActDef, ActNo, CaseDef, CaseId, EnemyDef, EnemyId, FlagDef, FlagId, LeadDef, NonEmpty, PersonDef, RowScene, Speaker } from "../../../packages/core/src/index.ts";
import { HERO, caseId, caseSlots } from "../../../packages/core/src/index.ts";
import type { Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import { CAGE } from "../mechanics/types.ts";
import { ACT_ONE } from "./act1/index.ts";
import { ACT_TWO } from "./act2/index.ts";
import { ACT_THREE } from "./act3/index.ts";
import { onlyOne } from "./canon.ts";
import { PREFIX } from "./keys.ts";
import { roomsOf } from "./one-hand.ts";

/**
 * A room's kind on the plan (content/map.ts `PLAN.kinds`): a cold open, a Fight, an Unknown room, a Hard fight, the
 * middle room, the last guard post, or the act's boss (the plan's last stop). Each act's file uses the same seven, and
 * Act 1's an eighth, `probe`: the probe's two measured Hard fights, cases of the pack that no map deals (A4 r3; LN703). And
 * `out`, a Fight with somebody who got out of a Hard room he walked past (2026-12-25; `GOT_OUT`).
 */
export type PieceKind = "open" | "fight" | "odd" | "hard" | "middle" | "post" | "boss" | "probe" | "out";

/** A room of an act: its act, its case's key after the pack's prefix, the bible's scene it plays and its kind on the plan. */
export type Piece = { readonly act: ActNo; readonly key: string; readonly scene: string; readonly kind: PieceKind; /** Of an `out` room, the key of the Hard room. */ readonly of?: string };

/** The three acts in order, each as its own file writes it. */
export const ACTS = [ACT_ONE, ACT_TWO, ACT_THREE] as const;

/** Every room of the three acts, Act 1's first, each act's in the bible's order. */
export const PIECES: readonly Piece[] = ACTS.flatMap((a) => a.pieces.map((p): Piece => ({ act: a.act.act, key: p.key, scene: p.scene, kind: p.kind, ...(p.of === undefined ? {} : { of: p.of }) })));

/** The bible's scene of a room by its key (keys are the bible's own, one act's each); a key the bible lacks fails as the pack loads. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`content/fights.ts: the bible has no scene ${key}`);
  return s;
}

/** A room's case id: the pack's prefix and its key. */
export const pieceCaseId = (p: Pick<Piece, "key">): CaseId => caseId(`${PREFIX}${p.key}`);

/**
 * The Beast as a speaker: the core's hero speaker (`HERO`), which spells no game's hero (ask T4-hero-speaker; LN161).
 * Every line of his in the pack says it through this one constant.
 */
export const HOST: Speaker = HERO;

/** The three acts' definitions, in order (core `Content.acts`). */
export const ACT_DEFS: NonEmpty<ActDef> = [ACT_ONE.act, ACT_TWO.act, ACT_THREE.act];

/** Every case of the three acts, one a room. */
export const CASES: readonly CaseDef[] = ACTS.flatMap((a) => a.cases);

/** The acts' own kinds of thing, beside the probe's eight (content/things.ts), which Act 1 and the measured fights keep. */
export const ACT_ENEMIES: readonly EnemyDef[] = ACTS.flatMap((a) => a.enemies);

/** Each act's three lead-board leads (core `ActDef`); a run on the plan reads none of them. */
export const LEADS: readonly LeadDef[] = ACTS.flatMap((a) => a.leads);

/** Every flag the acts set: each Hard room's walked past, and Ruth held (Act 2's middle room). */
export const FLAGS: readonly FlagDef[] = ACTS.flatMap((a) => a.flags);

/** The case ids of a kind's rooms, every act's, in act order. */
export const casesOf = (kind: PieceKind): CaseId[] => PIECES.filter((p) => p.kind === kind).map(pieceCaseId);

/** Each act's Hard rooms, in act order: three an act (content/map.ts `PLAN.counts`). */
export const HARD: readonly CaseId[] = casesOf("hard");

/** Each Hard room's flag, set when it is walked past (map.ts `PLAN.passed`): its thing waits at the front gate (story 6.2). */
export const LOOSE: Readonly<Record<CaseId, FlagId>> = Object.assign({}, ...ACTS.map((a) => a.passed));

/** The rooms of who got out, each with the flag that says its Hard room was walked past (map.ts `PLAN.meetsOnce`). */
export const GOT_OUT: Readonly<Record<CaseId, FlagId>> = Object.fromEntries(
  PIECES.flatMap((p) => {
    if (p.of === undefined) return [];
    const flag = LOOSE[pieceCaseId({ key: p.of })];
    if (flag === undefined) throw new Error(`content/fights.ts: ${p.key} is a room of who got out of ${p.of}, which is no Hard room`);
    return [[pieceCaseId(p), flag]];
  }),
);

/** Everybody in a room who is the only one there is (canon.ts), by name, whenever they come in and on either setting. */
export const ONLY_ONES: Readonly<Record<CaseId, readonly string[]>> = Object.fromEntries(
  CASES.flatMap((c) => {
    const calls = (c.mech?.[CAGE] as { readonly calls?: readonly string[] } | undefined)?.calls ?? [];
    const names = [...new Set([...caseSlots(c).map((s) => s.enemy as string), ...calls].flatMap((e) => onlyOne(e) ?? []))];
    return names.length === 0 ? [] : [[c.id, names]];
  }),
);

/** Each pool room's own row, counted from 0 as the core counts (map.ts `PLAN.caseRows`): the bible's day less one. */
export const OWN_ROWS: Readonly<Record<CaseId, number>> = Object.assign({}, ...ACTS.map((a) => a.caseRows));

/** A follow-up and the case it follows (map.ts `PLAN.follows`): none since 2026-12-24. */
export const FOLLOWS: Readonly<Record<CaseId, CaseId>> = Object.assign({}, ...ACTS.map((a) => a.follows));

/** Each map kind's pool, the three acts' rooms of it (map.ts `PLAN.kinds`); core deals a stop from its own act's alone. */
export const KINDS: Readonly<Record<"open" | "odd" | "hard" | "middle" | "post", readonly CaseId[]>> = {
  open: ACTS.flatMap((a) => a.kinds.open),
  odd: ACTS.flatMap((a) => a.kinds.odd),
  hard: ACTS.flatMap((a) => a.kinds.hard),
  middle: ACTS.flatMap((a) => a.kinds.middle),
  post: ACTS.flatMap((a) => a.kinds.post),
};

/** The rooms one hand long, each its case in every act (content/one-hand.ts; map.ts `PLAN.some`). */
export const ONE_HAND: readonly (readonly CaseId[])[] = roomsOf(ACTS.flatMap((a) => a.pieces.map((p) => ({ id: pieceCaseId(p), ...(p.oneHand === undefined ? {} : { oneHand: p.oneHand }) }))));

/**
 * The scenes played as he comes to a row (map.ts `PLAN.scenes`): one, before Act 3's first. 2026-12-23, the coordinator, on
 * the owner's inquiry into the story: "a scene is painted whole and clear with the words covered, or there is none". The
 * others briefed him or were a line before a fight; what they told is the bible's reasons, which nobody says.
 */
export const SCENES: readonly RowScene[] = ACT_THREE.scenes;

/**
 * Those the acts show or give a line who are never in a fight, one of each: Ruth, Gus and the Director walk through
 * more than one act, each under one id and one name (a person two acts name apart fails as the pack loads).
 */
export const PEOPLE: readonly PersonDef[] = (() => {
  const out = new Map<string, PersonDef>();
  for (const p of ACTS.flatMap((a) => a.people)) {
    const had = out.get(p.id);
    if (had !== undefined && had.name !== p.name) throw new Error(`content/fights.ts: ${p.id} is ${had.name} in one act and ${p.name} in another`);
    if (had === undefined) out.set(p.id, p);
  }
  return [...out.values()];
})();

/** The enemy ids that hide in a case (its `mech.cage.hides`), none where it says nothing. */
export function hidersOf(c: Pick<CaseDef, "mech">): readonly EnemyId[] {
  const hides = (c.mech?.[CAGE] as { readonly hides?: unknown } | undefined)?.hides;
  return Array.isArray(hides) ? (hides.filter((x) => typeof x === "string") as EnemyId[]) : [];
}
