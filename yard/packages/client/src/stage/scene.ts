// What the stage draws, as plain data the encounter screen hands it on every
// render: the picture behind the whole screen (mirrored for a reverse shot),
// whether it rains there, Augie at his step's spot in its pose, each enemy in
// its slot, the bystanders and the waiting figures (rule 184). Rectangles are
// in the canvas's pixels, which are the design box's (the canvas is the whole
// screen).

import type { ArrivalView, AugiePose, CaseId, Content, EncounterView, EnemyId, Facing, IntentView, Mark, StepKey, View } from "@yard/core";
import { everyBeat, windowsLit } from "@yard/core";
import type { PresentedStage } from "../shared/app/stage.ts";
import type { KnownEnemy } from "../shared/app/store.ts";
import type { Seen } from "../shared/assets/resolve.ts";
import { drawnPose, isReal, manifestOpenings, morePoses, newcomer, occludersOf, plateOf, rainsOn, wayOpening } from "../shared/assets/resolve.ts";
import type { EncounterLayout } from "../shared/layout/encounter.ts";
import { dressShare, enemyShare, personShare } from "../shared/layout/figures.ts";
import type { Point, Rect } from "../shared/layout/screens.ts";
import { STAGE } from "../shared/layout/encounter.ts";
import { enemyFile } from "../shared/assets/catalog.ts";
import { awakeIn, figureIn } from "../shared/assets/figure-in.ts";
import { faceOf } from "../shared/assets/heads.ts";
import { ASLEEP_IN, DRESSED_IN, GOES_OUT_BY, ON_HIS_BACK_IN, ON_POLE, PAINTED_IN, SPEAKS_FROM, WAITING_FIGURES } from "../assets/cast.ts";
import { stepsOf } from "../encounter/beats.ts";
import type { StageLook } from "./look.ts";
import { lookOf } from "./look.ts";
import type { RoomStrikes } from "./room-blow.ts";
import { roomStrikes } from "./room-blow.ts";
import type { CaseView } from "@yard/mechanics";
import { MADE } from "./made.ts";
import type { Stand } from "../shared/layout/stand.ts";
import { UPSTAGE, insidePolygon, markLift, markX, openingOnScreen, standAt, standInOpening } from "../shared/layout/stand.ts";

export type StageActor = {
  readonly uid: number;
  /** The catalog id: the figure it is drawn as (an enemy id, or a cast figure's), or "augie". */
  readonly id: string;
  readonly role: string;
  readonly feet: Point;
  /** The figure's idle height on screen (the layout's `enemyHeights`, its story size), before a crowded row's fit. */
  readonly height: number;
  readonly slotWidth: number;
  /** How many of this fight wore his picture before him: which coat he has on (coats.ts). Absent for the first. */
  readonly coat?: number;
  /** He lies beaten and will get up (core engine/down.ts). */
  readonly down?: true;
  /** He has a seat over the floor (assets/acts/look.ts `seats`). */
  readonly sits?: true;
  /** Out of the light, by one of the traits that say so (`DARK`): drawn dark. */
  readonly dark?: true;
  /** The pose of someone painted waiting too (`WAITING`): that one while he only waits this turn, else his idle. Absent while the screen shows nothing of what he does next: he stays as he is. */
  readonly rests?: string;
};

/**
 * A bystander (rule 184): in the picture, a step upstage of the fight, never in it. `clip`: the opening it is seen
 * through (the cab's window), on screen, or null.
 */
export type StagePerson = {
  readonly key: string;
  readonly who: string;
  /** The figure drawn (`person/<drawn>`): their own, or the one the stage names (Dot in the League's coat); null for one painted into the plate. */
  readonly drawn: string | null;
  readonly name: string;
  readonly feet: Point;
  readonly height: number;
  readonly clip: readonly Point[] | null;
  readonly face: Point | null;
  /** The foot of the pole he stands on top of, on the floor behind the fight, and whether his painting has the top of it; absent for one who stands on his feet. */
  readonly pole?: Point & { readonly topped: boolean };
  /** Asleep on his feet: the figure he stands there as once he is woken (`wokenIn`). */
  readonly asleep?: string;
  /** The door he goes out at, where he has one. */
  readonly door?: Mark;
};

/**
 * An enemy of a wave still to come, standing where it waits (rule 184), or, for a wave told at a way in, at the way's
 * opening (`clip`, on screen: ui-v2 D12); `due` while its wave's tell shows (rule 179).
 */
export type StageWaiting = {
  readonly key: string;
  readonly wave: number;
  readonly id: string;
  /**
   * The person figure it stands as while its wave waits (`person/<drawn>`: the Forty-First, cast.ts WAITING_FIGURES);
   * absent, its own kind's idle. `id` stays the enemy's: its moves and its plate are its kind's.
   */
  readonly drawn?: string;
  /** The figure he will come in as, where that is not his kind's own (`KnownEnemy.figure`). */
  readonly figure?: string;
  readonly role: string;
  readonly name: string;
  readonly cast: string | null;
  readonly feet: Point;
  readonly height: number;
  readonly due: boolean;
  readonly clip: readonly Point[] | null;
  readonly face: Point | null;
  /** The coat he will come in in (`StageActor.coat`). */
  readonly coat?: number;
  /** The card held out would bring him in at once (`stepUp`). */
  readonly up?: true;
};

/** One lying beaten who will get up (core engine/down.ts), at the place in the row he keeps: his slot, his plate, and the turn he stands on. */
export type Lying = { readonly uid: number; readonly up: number; readonly feet: Point; readonly height: number; readonly slot: Rect; readonly plate: Rect };

export type StageScene = {
  readonly width: number;
  readonly height: number;
  readonly act: number;
  readonly caseId: string;
  /** The background's catalog key: the picture the stage stands on now, or, without its art row, the case's own or its act's. */
  readonly plateKey: string;
  /** The reverse shot: the plate drawn flipped left to right (encounter v2 2.6). */
  readonly mirror: boolean;
  /**
   * Whether it rains there (the finals' manifest). owner 2026-12-03: "if you can do the rain effects for scenes where
   * it's raining I kinda dig it ... we just don't want rain all the time! Occasionally is good!"
   */
  readonly raining: boolean;
  /** The background picture's rectangle: the screen's width, its top at or above the screen's. */
  readonly picture: Rect;
  /** The picture's height: a stage unit, which every manifest height is a share of. */
  readonly unit: number;
  /** Where the bottom band (the hand, the window column, the clip) starts: the shade under it rises from here. */
  readonly bandTop: number;
  /** The fight line the enemies' feet stand on. */
  readonly floor: number;
  /** Augie at the spot of the step he last worked, in its pose (encounter v2 2.6; ui-v2 D14). */
  /** His pose as drawn: the step's, or its left-facing painting ("lips.left") where the step faces left and the art has it. */
  /** The detective, `lies` where the fight has him on his back. */
  /** `as`: the figure he is drawn as, in a fight he is dressed otherwise for (assets `dressed`). */
  readonly augie: { readonly as?: string; readonly feet: Point; readonly height: number; readonly pose: string; readonly lies?: true; /** He is still outside the picture's left edge, on his way in. */ readonly outside?: true; readonly to?: DoneTo };
  readonly enemies: readonly StageActor[];
  /** Who has been in this fight and has left it, beaten or not. */
  readonly gone?: ReadonlySet<number>;
  readonly people: readonly StagePerson[];
  readonly waiting: readonly StageWaiting[];
  readonly reducedMotion: boolean;
  /** Acts 2 and 3's grade, lights, overlays and the rival read in the picture (look.ts). */
  readonly look: StageLook;
  /** What the room strikes with by the move it shows; null for one that has no blow of its own. */
  readonly strikes?: RoomStrikes | null;
  /** The breaths left of so many, in a fight had under water: Augie is in a diving dress (`augie.as`, diver.ts). */
  readonly air?: Air;
};
/**
 * What the step he works is done to, which answers as each symbol comes home in it (director.ts `work`): whom, or a thing
 * the plate paints, where a hand is laid on it (`hand`: it is worked by hand, and not only looked at or read). Absent where
 * it is done to nobody: he reads what he has, or searches the floor. `out`: it is a way out of the room, and he goes through
 * it: where its sill is, and how many symbols take him there.
 */
export type DoneTo = { readonly out: Stand; readonly need: number } | { readonly who: readonly (number | `p:${string}`)[] } | { readonly thing: Point; readonly hand: boolean };
export type Air = { readonly n: number; readonly of: number; /** What the next turn takes out of it. */ readonly takes?: number };

type Known = ReadonlyMap<number, Pick<KnownEnemy, "coat" | "figure" | "enemy" | "comes">>;

export type SceneInput = {
  readonly layout: EncounterLayout;
  readonly presented: NonNullable<View["encounter"]>;
  /** Those lying beaten who will get up, each at his own place in the row (EncounterModel `lying`). */
  readonly lying: readonly Lying[];
  readonly enc: EncounterView;
  readonly act: number;
  readonly content: Content;
  readonly reducedMotion: boolean;
  /** An enemy's kind (a dying one's included). */
  readonly kindOf: (uid: number) => string | null;
  /** The figure it is drawn as: the person its cast shows (art top-up 3), else its kind (EncounterModel `drawnAs`). */
  readonly drawnAs: (uid: number) => string | null;
  /** Everybody who has been in this fight (shared/app/store.ts `KnownEnemy`), those gone among them. */
  readonly known: Known;
  /** The pose of Augie's step as presented, and the way it faces (core StepView.faces). */
  readonly pose: AugiePose;
  readonly faces: Facing;
  readonly step: StepKey;
  /** He is on his way into the case and not in its picture yet (stage/reach.ts `wayIn`). */
  readonly outside?: boolean;
  /** The stage as presented (shared/app/stage.ts); null before an encounter's first observation. */
  readonly stage: PresentedStage | null;
  /** The room's intent as presented (store `intents`' "scene"): who it brings in stands at its spot's opening. */
  readonly roomIntent: IntentView | null;
  /** Everybody's intent as presented (store `intents`, by `e<uid>`), before the observation's. */
  readonly intents: ReadonlyMap<string, IntentView | null>;
  /** The wave the card held out would bring in at once, by felling the last one standing: its people take a step forward. */
  readonly comesNow?: number | null;
};

/**
 * What the stage stands besides the fighters: the picture, the bystanders, the waiting figures and the tell, and the
 * room's spot (`scene.at`) with who its intent as presented brings in there (the cellar's drain: one or two rats).
 */
type Standing = Pick<PresentedStage, "place" | "people" | "waiting" | "tell"> & { /** Whoever slept here and was woken (`wokenIn`). */ readonly woken?: PresentedStage["people"]; readonly lean?: number; readonly room: { readonly at: Mark | null; readonly arrivals: readonly ArrivalView[] } };

/** How far a pole somebody stands on leans, 0 to 1: how much of what the fight's own rule counts down is gone (its `left`, mechanics case/rooms/rule.ts). */
export function leanOf(enc: EncounterView): number {
  const left = ((enc.mech?.["case"] as CaseView | undefined)?.now as { readonly left?: { readonly n: number; readonly of: number } } | null | undefined)?.left;
  return left === undefined ? 0 : 1 - left.n / left.of;
}

/**
 * Whoever slept standing in this fight and has been named (assets `asleep`): content takes them out of the picture as their
 * step fills, and here they stay where they slept, awake. One who was spent before he was named gets up to fight instead.
 */
export function wokenIn(enc: EncounterView, content: Content): PresentedStage["people"] {
  if (ASLEEP_IN[enc.case.id] === undefined) return [];
  const named = new Map(enc.beats.flatMap((b) => b.steps).filter((s) => s.filled && s.over !== true && s.life?.lost !== true).map((s) => [s.key, s.life?.risen]));
  return (content.cases[enc.case.id]?.people ?? []).filter((p) => p.until !== undefined && named.has(p.until)).map((p) => ({ who: p.who, name: named.get(p.until!) ?? content.people[p.who]?.name ?? p.who, at: p.at }));
}

/** What the detective is dressed as in a case, and how tall that stands where he is `height` in his coat. */
function dressedIn(caseId: string, height: number): { readonly as?: string; readonly height: number } {
  const dress = DRESSED_IN[caseId];
  return dress === undefined || !isReal(`char/${dress}/idle`) ? { height } : { as: dress, height: height * dressShare(dress) };
}

/** Which work of his is on somebody who stands before him, where the step names nobody: he talks to them, or runs them off. */
const ON_THEM: ReadonlySet<AugiePose> = new Set(["boot", "force", "lips"]);
/** How high up himself he looks at a thing that stands on the floor; on his knees with the glass, at the floor itself. */
const LOOKS_AT = { lens: 0.08, else: 0.5 } as const;

function doneTo(i: SceneInput, people: readonly StagePerson[]): { readonly to?: DoneTo } {
  const kase = i.content.cases[i.enc.case.id];
  const step = kase === undefined ? undefined : everyBeat(kase).flatMap((b) => b.steps).find((s) => s.key === i.step);
  if (step?.out !== undefined) return { to: { out: standAt(i.layout.picture, step.out), need: stepsOf(i.enc.beats).find((s) => s.key === i.step)?.size ?? 1 } };
  if (step?.subject !== undefined && "thing" in step.subject) {
    // Whoever is called to speak there comes and stands in it: that is what answers him, and nothing flies off the empty rail.
    if (SPEAKS_FROM[i.enc.case.id] !== undefined && step.line?.who.by === "person") return {};
    const { x, y, scale } = standAt(i.layout.picture, step.subject.at);
    return { to: { thing: { x, y: y - (i.pose === "lens" ? LOOKS_AT.lens : LOOKS_AT.else) * i.layout.augie.height * scale }, hand: i.pose === "boot" || i.pose === "force" || i.pose === "key" } };
  }
  const person = step?.subject?.person;
  if (person !== undefined) {
    const who = people.filter((p) => p.who === person).map((p) => p.key as `p:${string}`);
    return who.length === 0 ? {} : { to: { who } };
  }
  const all = i.presented.enemies.map((e) => e.uid);
  const name = step?.names;
  // One who goes off as the step fills is on the stage still and in the observation no more.
  const named = name === undefined ? [] : all.filter((uid) => (typeof name === "string" ? i.kindOf(uid) === name : (i.enc.enemies.find((e) => e.uid === uid)?.cast ?? name.cast) === name.cast));
  return named.length > 0 ? { to: { who: named } } : ON_THEM.has(i.pose) && all.length > 0 ? { to: { who: all } } : {};
}

/** The breaths left in his tank, where the fight's own rule is a tank (`air`, mechanics case/rooms/act2/tank.ts). */
export function airOf(enc: EncounterView): { readonly air?: Air } {
  const air = ((enc.mech?.["case"] as CaseView | undefined)?.now as { readonly air?: Air } | null | undefined)?.air;
  return air === undefined ? {} : { air };
}

/** How tall one up a pole is drawn beside what the picture's distance would make him, so he is seen. */
const UP_THERE = 1.75;

/** One painted up there, with his board and the top of the pole: how tall that picture is drawn beside what the distance would make it, and how far up it the board is. */
const PERCH = { tall: 1.5, board: 0.39 };

/** The furthest a pole leans, radians. */
const LEANS = 0.34;

/** The poses painted of one who only waits: the mourners at the wake sit, the sleepers of the Quiet House sleep. */
const WAITING = ["seated", "asleep"] as const;
const waitsIn = (figure: string): string | undefined => WAITING.find((pose) => morePoses(figure).includes(pose) && MADE.has(enemyFile(figure, pose)));

/** The room's intent as presented (its "scene" entry once an `intent` cue has landed), else the observation's. */
export function roomIntentOf(snap: { readonly intents: ReadonlyMap<string, IntentView | null> }, enc: EncounterView): IntentView | null {
  return snap.intents.has("scene") ? snap.intents.get("scene")! : enc.scene.intent;
}

/** Who an intent brings in (its `arrives` parts), as presented. */
export function arrivalsOf(intent: IntentView | null): readonly ArrivalView[] {
  return intent === null ? [] : intent.parts.flatMap((p) => (p.part === "arrives" ? p.arrivals : []));
}

/** The stage an encounter observation stands, before any replay moves it (shared/app/stage.ts `stageOf`). */
export function standingOf(enc: EncounterView, content: Content): Standing {
  return { place: enc.stage.place, people: enc.stage.people, woken: wokenIn(enc, content), waiting: enc.stage.waiting, tell: enc.scene.tell, lean: leanOf(enc), room: { at: enc.scene.at, arrivals: arrivalsOf(enc.scene.intent) } };
}

/** Where a told wave with no way stands while its tell shows: at the picture's right edge, which it comes in by (core's `waveMark` null). */
const EDGE: Mark = 0.95;
/** The traits that put a man out of the light: the lamp is not on him, or the picture is running and he can't see you. */
const DARK: ReadonlySet<string> = new Set(["in_the_dark", "cant_see_you"]);

/**
 * The bystanders and the waiting figures as the stage stands them: a step upstage of the fight line, at their spots,
 * smaller as the picture's perspective makes them (layout/stand.ts). Where the art cut a way's opening on the plate
 * (the manifest's `ways`; screen-art-asks item 1), a wave that comes in by that way stands in it, clipped to it, while
 * it waits or while its tell shows (ui-v2 D12: "so they read as people at the glass and not as holes"; the tell's
 * figures after the waiting ones, so an arrival's `waiting` index still names its figure); and a bystander whose spot
 * lies in an opening is seen through it (the driver in the truck's cab). The stage draws them and the screen lays their
 * tooltips, the tell and the line over the same places. Where the room acts at an opening (the cellar's drain), who it
 * brings in this turn stands in the opening too (ui-v2 D12: "the Scene's chip at the way in, and the people there").
 * Whoever is still to come is drawn as he will come in: another than those `known` in this fight and those before him here.
 */
export function standersOf(layout: EncounterLayout, stage: Standing, content: Content, caseId: string, known: Known = new Map()): { readonly people: readonly StagePerson[]; readonly waiting: readonly StageWaiting[] } {
  const plate = stage.place.plate;
  const mirror = stage.place.mirror;
  const waves = content.cases[caseId as CaseId]?.waves ?? [];
  const occluders = occludersOf(plate);
  const openingOf = (wave: number) => {
    const via = waves[wave]?.via;
    return via === undefined ? null : wayOpening(plate, via);
  };
  const upstage = (at: Mark, share: number) => {
    const s = standAt(layout.picture, at, UPSTAGE);
    return { feet: { x: s.x, y: s.y }, height: layout.figureH * share * s.scale, clip: null, face: null };
  };
  // The opening a spot lies in, if any: a bystander there is seen through it, and the room's arrivals stand in it.
  const openingAt = (at: Mark) => manifestOpenings(plate).find((o) => insidePolygon(openingOnScreen(layout.picture, o, mirror), { x: layout.picture.x + markX(at) * layout.picture.w, y: layout.picture.y + (STAGE.feet - markLift(at)) * layout.picture.h }));
  // Woken is woken as the picture shows it: until his step fills there he is among the sleepers.
  const woken = (stage.woken ?? []).filter((w) => !stage.people.some((p) => p.who === w.who));
  const people = [...stage.people, ...woken].map((p): StagePerson => {
    const awake = woken.includes(p);
    const drawn = PAINTED_IN.includes(p.who) ? null : awake ? awakeIn(caseId, p) : figureIn(caseId, p);
    const share = personShare(drawn ?? p.who);
    const seen = openingAt(p.at);
    // One who was called to speak goes from where he stood, back into the dark he came out of.
    const door = p.at === SPEAKS_FROM[caseId] ? { x: markX(p.at), lift: markLift(p.at) + UPSTAGE } : GOES_OUT_BY[caseId]?.[p.who];
    if (ON_POLE.has(p.who)) {
      const topped = MADE.has(`person.${p.who}`);
      const top = upstage(p.at, share * (topped ? PERCH.tall : UP_THERE));
      const foot = upstage(markX(p.at), share).feet;
      const long = foot.y - top.feet.y - (topped ? PERCH.board * top.height : 0);
      const by = LEANS * (stage.lean ?? 0);
      return { key: `p:${p.who}`, who: p.who, drawn, name: p.name, ...top, feet: { x: foot.x - long * Math.sin(by), y: foot.y - long * Math.cos(by) }, pole: { ...foot, topped } };
    }
    return { key: `p:${p.who}`, who: p.who, drawn, name: p.name, ...(!awake && ASLEEP_IN[caseId]?.[p.who] !== undefined ? { asleep: awakeIn(caseId, p) } : {}), ...(door === undefined ? {} : { door }), ...(seen === undefined ? upstage(p.at, share) : standInOpening(layout.picture, seen, mirror, p.at, layout.figureH * share, { occluders })) };
  });
  // Where each figure of a wave to come was put, and its spot and size, for `clearOfFighters`.
  const spots = new Map<string, { readonly at: Mark; readonly share: number }>();
  const counts = new Map<number, number>();
  // A wave's figures wait at one spot; side by side there, half a figure apart, so each is seen.
  const together = (w: PresentedStage["waiting"][number]) => stage.waiting.filter((x) => x.wave === w.wave && markX(x.at) === markX(w.at) && markLift(x.at) === markLift(w.at)).length;
  // Whom the replay is bringing in stands where he waited until it does: he is not yet before anybody.
  const before: Seen[] = [...known.values()].filter((k) => k.comes === undefined);
  const next = (enemy: string, cast: string | null): Pick<StageWaiting, "figure" | "coat"> => {
    const { figure, coat } = newcomer(enemy, cast, before, []);
    before.push({ figure, enemy });
    return { ...(figure === null ? {} : { figure }), ...(coat === 0 ? {} : { coat }) };
  };
  const waiting = stage.waiting.map((w): StageWaiting => {
    const n = counts.get(w.wave) ?? 0;
    counts.set(w.wave, n + 1);
    // A cast enemy painted waiting as a person (the Forty-First on the choir's risers) stands as that painting until his
    // wave comes in, then fights as his kind (cast.ts WAITING_FIGURES; Her Mark 4c, W13).
    const fig = w.cast === null ? undefined : WAITING_FIGURES[w.cast]?.figure;
    const asPerson = fig !== undefined && isReal(`person/${fig}`) ? fig : null;
    const as: Pick<StageWaiting, "drawn" | "figure" | "coat"> = asPerson === null ? next(w.enemy, w.cast) : { drawn: asPerson };
    const share = asPerson !== null ? personShare(asPerson) : enemyShare(content, as.figure ?? w.enemy);
    const base = { key: `w:${w.wave}:${n}`, wave: w.wave, id: w.enemy, ...as, role: content.enemies[w.enemy]?.role ?? "minion", name: w.cast ?? w.name, cast: w.cast, due: w.due };
    spots.set(base.key, { at: w.at, share });
    const opening = openingOf(w.wave);
    if (opening !== null) return { ...base, ...standInOpening(layout.picture, opening, mirror, w.at, layout.figureH * share, { i: n, n: together(w), occluders, face: faceOf(as.figure ?? w.enemy) ?? { down: 0.1, across: 0 } }) };
    const at = upstage(w.at, share);
    const spread = (n - (together(w) - 1) / 2) * 0.36 * at.height;
    return { ...base, feet: { x: at.feet.x + spread, y: at.feet.y }, height: at.height, clip: null, face: null };
  });
  // A told wave with nobody waiting in the picture: who the tell says comes, rim-lit, at its way's opening where the
  // art cut one, else a step upstage at its way's spot, else at the picture's right edge, which a wave with no way
  // comes in by (screen look 5, defect 4: 17 of 36 told waves were a chip of faces over nobody).
  const tell = stage.tell;
  if (tell !== null && !stage.waiting.some((w) => w.wave === tell.wave)) {
    const opening = tell.at === null ? null : openingOf(tell.wave);
    const who = tell.arrivals.flatMap((a) => Array.from({ length: a.count }, () => a));
    const at: Mark = tell.at ?? EDGE;
    const spread = 0.36 * layout.figureH * standAt(layout.picture, at, UPSTAGE).scale;
    who.forEach((a, n) => {
      const as = next(a.enemy, null);
      const share = enemyShare(content, as.figure ?? a.enemy);
      const base = { key: `t:${tell.wave}:${n}`, wave: tell.wave, id: a.enemy, ...as, role: content.enemies[a.enemy]?.role ?? "minion", name: a.name, cast: null, due: true };
      spots.set(base.key, { at, share });
      if (opening !== null) return void waiting.push({ ...base, ...standInOpening(layout.picture, opening, mirror, at, layout.figureH * share, { i: n, n: who.length, occluders, face: faceOf(as.figure ?? a.enemy) ?? { down: 0.1, across: 0 } }) });
      const up = upstage(at, share);
      // At a spot, side by side about it; at the edge, the last of them at it and the rest further in.
      const dx = tell.at === null ? -(who.length - 1 - n) * spread : (n - (who.length - 1) / 2) * spread;
      waiting.push({ ...base, feet: { x: up.feet.x + dx, y: up.feet.y }, height: up.height, clip: null, face: null });
    });
  }
  const room = stage.room;
  const roomOpening = room.at === null ? undefined : openingAt(room.at);
  if (room.at !== null && roomOpening !== undefined) {
    const who = room.arrivals.flatMap((a) => Array.from({ length: a.count }, () => a));
    who.forEach((a, n) => {
      const as = next(a.enemy, null);
      const share = enemyShare(content, as.figure ?? a.enemy);
      waiting.push({ key: `r:${n}`, wave: -1, id: a.enemy, ...as, role: content.enemies[a.enemy]?.role ?? "minion", name: a.name, cast: null, due: true, ...standInOpening(layout.picture, roomOpening, mirror, room.at!, layout.figureH * share, { i: n, n: who.length, occluders, face: faceOf(as.figure ?? a.enemy) ?? { down: 0.1, across: 0 } }) });
    });
  }
  return { people, waiting: clearOfFighters(layout, insidePicture(layout, waiting), spots, upstage, people) };
}

/** About half a painted figure's width, as a share of its height. */
const HALF_W = 0.22;
/** About half its face's width, as a share of its height: what must not stand behind a fighter. */
const HALF_FACE = 0.15;

/**
 * A wave to come stands whole in the picture (trunk check B, defect 2, 2026-12-07: the Glass Plates' told wave of three,
 * side by side about its way at x 0.97, stood its third figure past the screen's right edge at every size). A group
 * that stands at a spot, not in an opening, and reaches past the picture's edge moves in, whole, by as much; one wider
 * than the picture stands about its middle. A group in an opening is clipped to it and stays.
 */
function insidePicture(layout: EncounterLayout, waiting: readonly StageWaiting[]): StageWaiting[] {
  const left = layout.picture.x;
  const right = layout.picture.x + layout.picture.w;
  const groups = new Map<string, number[]>();
  waiting.forEach((w, i) => {
    if (w.clip !== null) return;
    const group = w.key.split(":").slice(0, 2).join(":");
    groups.set(group, [...(groups.get(group) ?? []), i]);
  });
  const out = [...waiting];
  for (const members of groups.values()) {
    const lo = Math.min(...members.map((i) => out[i]!.feet.x - HALF_W * out[i]!.height));
    const hi = Math.max(...members.map((i) => out[i]!.feet.x + HALF_W * out[i]!.height));
    const dx = hi - lo > right - left ? (left + right - lo - hi) / 2 : lo < left ? left - lo : hi > right ? right - hi : 0;
    if (dx === 0) continue;
    for (const i of members) out[i] = { ...out[i]!, feet: { x: out[i]!.feet.x + dx, y: out[i]!.feet.y } };
  }
  return out;
}

/**
 * A wave to come stands where it is seen (screen look 5, defect 4, 2026-12-05: the Homburg's and the Paddy Wagon's told figures stood
 * behind a fighter, the Ragman's Cart's and the Shell Game's waiting pair behind the fourth, the coal heap's told rats on
 * the first rat). A wave any of whose figures would stand with its face behind a fighter or Augie stands instead, a
 * step upstage and side by side as at its spot, in the free stretch of the picture nearest it; where no stretch is wide
 * enough, it stays. Who the room brings in (`r:`) stands at the room's opening, which the room's own chips mark.
 */
function clearOfFighters(layout: EncounterLayout, waiting: StageWaiting[], spots: ReadonlyMap<string, { readonly at: Mark; readonly share: number }>, upstage: (at: Mark, share: number) => { feet: Point; height: number; clip: null; face: null }, people: readonly StagePerson[] = []): StageWaiting[] {
  const fighters: (readonly [number, number])[] = layout.enemyFeet.map((f, i) => {
    const half = Math.max((layout.enemySlots[i]?.w ?? 0) / 2, HALF_W * (layout.enemyHeights[i] ?? layout.figureH));
    return [f.x - half, f.x + half] as const;
  });
  // A group moved off a fighter never lands on a bystander either: a told wave's figure was moved in front of Sorkin while
  // his line's tail pointed at him (the words build's screen look, 2026-12-09). Only a fighter moves a group.
  const bystanders: (readonly [number, number])[] = people.map((p) => [p.feet.x - HALF_W * p.height, p.feet.x + HALF_W * p.height] as const);
  // Augie's poses reach out further than a fighter stands: a boot, a jab, a hand held out.
  fighters.push([layout.augie.feet.x - 1.4 * HALF_W * layout.augie.height, layout.augie.feet.x + 1.4 * HALF_W * layout.augie.height]);
  const hidden = (x: number, h: number) => fighters.some(([a, b]) => x + HALF_FACE * h > a && x - HALF_FACE * h < b);
  const left = layout.picture.x;
  const right = layout.picture.x + layout.picture.w;
  const out = [...waiting];
  for (const prefix of new Set(waiting.filter((w) => !w.key.startsWith("r:")).map((w) => w.key.split(":").slice(0, 2).join(":")))) {
    const group = out.map((w, i) => ({ w, i })).filter(({ w }) => w.key.startsWith(`${prefix}:`));
    if (!group.some(({ w }) => hidden(w.face?.x ?? w.feet.x, w.height))) continue;
    // Standing free: a step upstage of the fight line (off its spot, off the stairs or the sill its lift stood on),
    // half a figure apart about the group's middle.
    const stood = group.map(({ w, i }) => ({ i, w, s: upstage(markX(spots.get(w.key)!.at), spots.get(w.key)!.share) }));
    const tall = Math.max(...stood.map((x) => x.s.height));
    const pad = HALF_W * tall;
    const want = group.reduce((sum, { w }) => sum + w.feet.x, 0) / group.length;
    const gaps = Math.max(1, stood.length - 1);
    // The free stretches between what it must stand clear of; in each the group fits half a figure apart, or closer
    // down to a quarter. Clear of the bystanders too where it can be, else as before, clear of the fighters alone.
    const fitsAmong = (blocks: readonly (readonly [number, number])[]) => {
      const edges = [...blocks].sort((a, b) => a[0] - b[0]);
      const free: [number, number][] = [];
      let from = left;
      for (const [a, b] of edges) {
        if (a > from) free.push([from, a]);
        from = Math.max(from, b);
      }
      if (from < right) free.push([from, right]);
      return free.flatMap(([a, b]) => {
        const spread = stood.length === 1 ? 0 : Math.min(0.36 * tall, (b - a - 2 * pad) / gaps);
        if (b - a < 2 * pad || (stood.length > 1 && spread < 0.24 * tall)) return [];
        const half = ((stood.length - 1) * spread) / 2 + pad;
        return [{ x: Math.max(a + half, Math.min(b - half, want)), spread }];
      });
    };
    const clear = fitsAmong([...fighters, ...bystanders]);
    const fits = clear.length > 0 ? clear : fitsAmong(fighters);
    if (fits.length === 0) continue;
    const at = fits.reduce((best, c) => (Math.abs(c.x - want) < Math.abs(best.x - want) ? c : best));
    const offs = stood.map((_, n) => (n - (stood.length - 1) / 2) * at.spread);
    const x = at.x;
    stood.forEach(({ i, w, s }, n) => {
      out[i] = { ...w, ...s, feet: { x: x + offs[n]!, y: s.feet.y } };
    });
  }
  return out;
}

/** A step up out of where he waits, towards the detective, and into the light; in an opening he only comes nearer, or its edge would cut him. */
const STEP_UP = { x: 0.24, grow: 1.08 } as const;
export function stepUp(w: StageWaiting, towards: number): StageWaiting {
  const x = w.clip !== null ? 0 : Math.sign(towards - w.feet.x) * STEP_UP.x * w.height;
  return { ...w, feet: { x: w.feet.x + x, y: w.feet.y }, height: w.height * STEP_UP.grow, up: true };
}

/**
 * The scene from one encounter layout: Augie at his spot and the presented View's enemies in their slots at the
 * layout's heights, each enemy's kind as the encounter model knows it and its role from content; the bystanders and
 * the waiting figures behind them (`standersOf`).
 */
export function sceneOf(i: SceneInput): StageScene {
  const rests = (uid: number, figure: string): { readonly rests?: string } => {
    const waits = waitsIn(figure);
    if (waits === undefined) return {};
    const next = i.intents.has(`e${uid}`) ? i.intents.get(`e${uid}`)! : (i.enc.enemies.find((e) => e.uid === uid)?.intent ?? null);
    return next === null ? {} : { rests: next.parts.length === 0 && !next.hesitate ? waits : "idle" };
  };
  const { layout, presented, enc, act, content } = i;
  const place = i.stage?.place ?? enc.stage.place;
  const plateKey = plateOf(place.plate, enc.case.id, act);
  const standers = standersOf(layout, i.stage === null ? standingOf(enc, content) : { ...i.stage, woken: wokenIn(enc, content), lean: leanOf(enc), room: { at: enc.scene.at, arrivals: arrivalsOf(i.roomIntent) } }, content, enc.case.id, i.known);
  const look = lookOf({ layout, enc, act, plateKey, mirror: place.mirror, dark: place.dark === true, ways: place.ways, people: standers.people, augieHeight: layout.augie.height, windows: windowsLit(content.cases[enc.case.id]!, presented) });
  return {
    width: layout.backdrop.w,
    height: layout.backdrop.h,
    act,
    caseId: enc.case.id,
    plateKey,
    mirror: place.mirror,
    raining: rainsOn(plateKey),
    picture: layout.picture,
    unit: layout.unit,
    bandTop: layout.bottom.y,
    floor: layout.floor,
    augie: { ...dressedIn(enc.case.id, layout.augie.height), feet: layout.augie.feet, ...(ON_HIS_BACK_IN.has(enc.case.id) ? { pose: "idle", lies: true as const } : { pose: drawnPose(i.pose, i.faces) }), ...(i.outside === true ? { outside: true as const } : {}), ...doneTo(i, standers.people) },
    enemies: [...presented.enemies.map((e, n) => ({ uid: e.uid, feet: layout.enemyFeet[n], height: layout.enemyHeights[n], slot: layout.enemySlots[n], down: false })), ...i.lying.map((d) => ({ uid: d.uid, feet: d.feet, height: d.height, slot: d.slot, down: true }))].map((e) => {
      const def = i.kindOf(e.uid);
      const role = def === null ? "minion" : (content.enemies[def as EnemyId]?.role ?? "minion");
      const id = i.drawnAs(e.uid) ?? def ?? "goon";
      return { uid: e.uid, id, role, feet: e.feet ?? { x: 0, y: 0 }, height: e.height ?? layout.augie.height, slotWidth: e.slot?.w ?? 100, ...((i.known.get(e.uid)?.coat ?? 0) === 0 ? {} : { coat: i.known.get(e.uid)!.coat }), ...(e.down ? { down: true as const } : {}), ...(e.feet !== undefined && e.feet.y < layout.floor ? { sits: true as const } : {}), ...(i.enc.enemies.some((x) => x.uid === e.uid && x.traits?.some((t) => DARK.has(t.id))) ? { dark: true as const } : {}), ...(e.down ? {} : rests(e.uid, id)) };
    }),
    gone: new Set([...i.known.keys()].filter((uid) => !presented.enemies.some((e) => e.uid === uid) && !i.lying.some((d) => d.uid === uid))),
    people: wadeIn(standers.people, look, layout.picture),
    waiting: standers.waiting.map((w) => (w.wave === i.comesNow ? stepUp(w, layout.augie.feet.x) : w)),
    reducedMotion: i.reducedMotion,
    look,
    strikes: roomStrikes(plateKey, i.roomIntent?.action ?? null, layout.picture, place.mirror),
    ...airOf(enc),
  };
}

/**
 * The people who stand in the water upstage, drawn down to their own waterline and no further (look.ts `Wading`): the
 * painted water below it shows where their legs would be. Regression (the Her Mark 4b look, finding 5): Sluice Gate's
 * strikers stood on the gate's wheel above the drawn water, dry; the plan has them waist-deep by the far wall.
 */
export function wadeIn(people: readonly StagePerson[], look: StageLook, pic: Rect): readonly StagePerson[] {
  const wading = look.level?.wading ?? [];
  if (wading.length === 0) return people;
  return people.map((p) => {
    const w = wading.find((x) => x.who === p.who);
    return w === undefined ? p : { ...p, clip: [{ x: pic.x, y: pic.y }, { x: pic.x + pic.w, y: pic.y }, { x: pic.x + pic.w, y: w.top }, { x: pic.x, y: w.top }] };
  });
}
