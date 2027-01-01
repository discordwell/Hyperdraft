// The slice of the shell's store (packages/shell/src/game.ts `Slice`; the client template's, T7 r1 unit engine,
// 2026-12-14). What a view holds before an action: the card picked up and waiting for its foe; a rest just taken, shown
// on its own page until the next step (or over the page the run went straight on to, until it is pressed); and how far
// the player has gone through the scenes the run plays now. The model is what a player may see, the numbers as
// presented, and those. A step clears the pick; a pick whose card left the hand goes; Escape lets go of it. The run is
// travelled on the map, which the observation holds with its scene; a seam between acts is the step's log alone, so a
// reload keeps the seam not yet gone through (`kept`); a boss's fall (fall.tsx) is a seam of one picture. What the run remembers of itself is no part of it (diary.ts).
// During a replay it
// also holds what the replay has shown so far that the step's first observation does not: the gods' moment said over the
// stage (T7 r2; since T4 r4 the line is never lost, so nothing of it is drawn lost: LN501).

import type { EndingPanel, EndingSlot, GameEvent } from "../../../packages/core/src/index.ts";
import type { Block, Delivered, Log, Slice } from "../../../packages/shell/src/game.ts";
import { stateHash } from "../../../packages/protocol/src/runlog/hash.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import type { Lit } from "./stopped.tsx";
import { bossIn, endingIn } from "./beats.tsx";
import { firstRound } from "./rounds.ts";
import { played } from "./played.ts";
import type { PartPop } from "./pops.tsx";
import { poppedAt } from "./pops.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import type { Hung, Polished } from "../mechanics/line/foes.ts";
import { FOE_EV } from "../mechanics/line/foes.ts";
import type { SpotDone, SpotMoved } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, LINE, LINE_EV } from "../mechanics/types.ts";
import { NEW_DIARY, beatenOf } from "./diary.ts";
import { fallOf } from "./fall.tsx";
import { cardLanding, landedIn, landedOn } from "./playback.ts";
import type { Draws, Fallen, Framed, Landed, Lifted, Local, MarkDone, Model, NextComes, Paid, Rounded, Said, SeamPicture, Shape, SkateObs, Taken, Wiped } from "./shape.tsx";
import { FIG, foeOfFigure, mechOf } from "./shape.tsx";
import { nextLine } from "./next-in.tsx";
import { BOOT } from "./skin/below/names.ts";

const NONE: Local = { aim: null, rest: null, scene: 0, said: null, seam: null };
const NONE_WIPED: Wiped = [];
const NONE_CRUMPLED: readonly number[] = [];
const NONE_FRAMED: Framed = {};

type Of<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;

/** Every event of a step's log, depth first. */
const flat = (xs: readonly (GameEvent | Block<GameEvent>)[]): GameEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children) : [x]));

/** A cutscene's picture as the shell's scene panel draws it: its art key, its lines by who says them, narration by none. */
export const pictureOf = (p: EndingPanel): SeamPicture => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) });

/**
 * The seam a step played between two acts (core rule 186: the ending act's closing and the next act's opening; core
 * run/days.ts `endDay`), as pictures over the page, or null for a step that ends no act or plays none. The next act's name
 * is in the run bar, and so is the health the way there gave back (`healedBefore`).
 */
export function seamOf(shown: Log<GameEvent>): readonly SeamPicture[] | null {
  const evs = flat(shown);
  const ended = evs.find((e): e is Of<"actEnded"> => e.e === "actEnded");
  const started = evs.find((e): e is Of<"actStarted"> => e.e === "actStarted");
  if (ended === undefined && started === undefined) return null;
  const pictures = [...(ended?.panels ?? []), ...(started?.panels ?? [])].map(pictureOf);
  return pictures.length > 0 ? pictures : null;
}

/** A cutscene's pictures as the pack places them, each slot's first choice, named as core names them (core run/rewards.ts `panelsOf`). */
function slotPictures(slots: readonly EndingSlot[]): SeamPicture[] {
  const hero = game.words?.hero ?? "You";
  return slots.flatMap((slot) => {
    const pick = slot[0];
    return [
      {
        picture: pick.panel,
        lines: (pick.says === null ? [] : "who" in pick.says ? [pick.says] : pick.says).map((l) => {
          const who = l.who as { readonly by: string; readonly person?: string };
          const name = who.by === "person" ? (game.content.people[who.person as keyof typeof game.content.people]?.name ?? null) : hero;
          return { by: l.narrated === true ? null : name, text: l.says };
        }),
      },
    ];
  });
}

/** The seam after act `from` as the pack places it, for a frame of it (facts.tsx `seam:<act>`): of a boss's scene and the one in its place for a run without him, his. */
export function seamFromContent(from: number): readonly SeamPicture[] | null {
  const acts = game.content.acts;
  const ended = acts.find((a) => a.act === from);
  const next = acts.find((a) => a.act === from + 1);
  if (ended === undefined || next === undefined) return null;
  return slotPictures([...(ended.closing ?? []), ...(next.opening ?? [])].filter((slot) => !slot[0].when.some((c) => c.cond === "boss" && !c.is)));
}

/** The gods' moments said over the stage (fight.tsx `saidLines`), by the debt's own event (types.ts `DEBT_EV`). */
const SAID: Readonly<Record<string, Said["ev"]>> = { [DEBT_EV.letGo]: "letGo", [DEBT_EV.beaten]: "beaten", [DEBT_EV.daemon]: "daemon" };
/** The turns of a fight, by the line's event: the last one's, and any fight's when they have had enough. Each changes what the fight asks of her, so its lines stay to be read until she acts. */
const SAID_TO_READ: Readonly<Record<string, Said["ev"]>> = { [LINE_EV.velvet]: "hangs", [LINE_EV.receiver]: "receiver", [LINE_EV.takesAll]: "takesAll", [LINE_EV.enough]: "enough" };
const toRead = (said: Said | null): boolean => said !== null && (said.ev === "letGo" || said.ev === "beaten" || Object.values(SAID_TO_READ).includes(said.ev));

/**
 * What a cue says over the stage (T7 r1 p1 fixer, 2026-12-15; the lookers' found 1, 2 and 7): a moment of the gods
 * starts a line, and the light moving on (a figure's turn) or the page cutting ends it; any other cue leaves it. A feat
 * that let a debt go held the replay for the owner's line (LN264) with nothing drawn: the line lived only in the screen
 * reader's region.
 */
export function saidAt(d: Pick<Delivered<GameEvent>, "cue" | "beats">, said: Said | null): Said | null {
  const c = d.cue;
  if (c.t === "event" && c.event.e === "mech" && c.event.by === DEBT) {
    const ev = SAID[c.event.ev], foe = c.event.about?.foe;
    // The god's own words stand between the quotes of what the rules say of it (mechanics/debt/said.ts).
    const [, who, says] = (ev === "letGo" ? /^(The \w+) .*“(.+)”/.exec(c.event.told ?? "") : null) ?? [];
    if (ev !== undefined) return { ev, n: c.event.n, ...(who === undefined || says === undefined ? (c.event.told === undefined || ev === "letGo" ? {} : { told: c.event.told }) : { told: says, who }), ...(ev === "letGo" && foe !== undefined ? { foe: foe as number } : {}) };
  }
  if (c.t === "event" && c.event.e === "mech" && c.event.by === LINE) {
    const ev = SAID_TO_READ[c.event.ev];
    if (ev !== undefined) return { ev, n: c.event.n, ...(c.event.told === undefined ? {} : { told: c.event.told }) };
  }
  if (said === null) return null;
  if (toRead(said)) return d.beats.some((b) => b.beat === "cut") ? null : said;
  // The gods' own lines go as the light moves on. One of them come in stays to be read until she can act (`onSettle`): her
  // cards are dealt under it (first-timer 9: each was gone as the next foe acted).
  const ends = d.beats.some((b) => b.beat === "cut" || (said.ev !== "daemon" && b.beat === "turn" && b.who === FIG.hero));
  return ends ? null : said;
}

/** The foe a cue gets back up from the floor, or says is kept down; any other cue leaves the last one's, for its own clock to end. */
function fallenAt(d: Pick<Delivered<GameEvent>, "cue" | "beats" | "replay" | "at">, fallen: Fallen | null): Fallen | null {
  if (d.cue.t !== "event") return fallen;
  const e = d.cue.event;
  if (e.e === "arrived" && d.beats.some((b) => b.beat === "arrive" && b.from === "floor")) {
    return { uid: e.enemy as number, up: e.hp, replay: d.replay, at: d.at };
  }
  if (e.e === "mech" && e.by === LINE && e.ev === FOE_EV.staysDown && e.about?.foe !== undefined) return { uid: e.about.foe as number, up: null, replay: d.replay, at: d.at };
  return fallen;
}

/** The foe who draws back for the blow of his own turn: his sign answers (answers.tsx). A boot as she rides by is none that it promised. */
export function drawsAt(d: Pick<Delivered<GameEvent>, "beats" | "replay" | "at">, draws: Draws | null): Draws | null {
  const b = d.beats.find((x) => x.beat === "attack");
  if (b?.beat !== "attack" || b.hits === 0 || b.with === BOOT) return draws;
  const foe = foeOfFigure(b.who);
  return foe === null ? draws : { foe, replay: d.replay, at: d.at, struck: [...(draws?.struck ?? []), foe] };
}

/** Whether a foe has set out for her: from his first blow or boot on, till she can act. */
const theirsAt = (d: Pick<Delivered<GameEvent>, "beats">, theirs: boolean): boolean => theirs || d.beats.some((b) => b.beat === "attack" && foeOfFigure(b.who) !== null);

/** Who is next in as a step begins, and who after it: NEXT goes on to those as the first of them runs in, and not when she can act again. */
const nextOf = (before: SkateObs, after: SkateObs): NextComes | null => {
  const now = mechOf(before)?.line, then = mechOf(after)?.line;
  return now === undefined || then === undefined || now.next.length === 0 ? null : { who: now.next.map((x) => x.foe), came: false, then: nextLine(then) };
};
/** They run in; whoever gets up from the floor was in the room before. */
export const nextInAt = (d: Pick<Delivered<GameEvent>, "cue" | "beats">, next: NextComes | null): NextComes | null =>
  next === null || next.came || d.cue.t !== "event" || d.cue.event.e !== "arrived" || !next.who.includes(String(d.cue.event.def)) || d.beats.some((b) => b.beat === "arrive" && b.from === "floor") ? next : { ...next, came: true };

/** A card of her next hand as a foe takes it; any other cue leaves the last one's, for its own clock to end. */
export function liftedAt(d: Pick<Delivered<GameEvent>, "cue" | "replay" | "at">, lifted: Lifted | null): Lifted | null {
  const e = d.cue.t === "event" ? d.cue.event : null;
  return e !== null && e.e === "mech" && e.by === LINE && e.ev === FOE_EV.lifted && e.about?.foe !== undefined ? { foe: e.about.foe as number, n: e.n, replay: d.replay, at: d.at } : lifted;
}

/** A trick of hers in the claw that has just struck her, his whose blow it is (`draws`): his from that blow on, which the log has before what it takes, until he is home and it is told that he has it. */
export function takenAt(d: Pick<Delivered<GameEvent>, "cue" | "replay" | "at">, taken: Taken | null, draws: Draws | null): Taken | null {
  if (d.cue.t !== "event") return taken;
  const e = d.cue.event, act = d.cue.within.at(-1)?.children ?? [], seized = (x: (typeof act)[number]): boolean => !isBlock(x) && x.e === "mech" && x.by === LINE && x.ev === FOE_EV.seized;
  if (seized(e)) return null;
  const takes = draws !== null && e.e === "hit" && e.target.unit === "player" && act.slice(act.indexOf(e) + 1).some(seized);
  return takes ? { foe: draws.foe, replay: d.replay, at: d.at } : taken;
}

/** The tricks a foe has taken off her line so far; any other cue leaves them off. */
export function wipedAt(d: Pick<Delivered<GameEvent>, "cue">, wiped: Wiped): Wiped {
  const e = d.cue.t === "event" ? d.cue.event : null;
  return e !== null && e.e === "mech" && e.by === LINE && e.ev === FOE_EV.polished ? [...wiped, ...((e.about?.own as unknown as Polished | undefined)?.cards ?? [])] : wiped;
}

/** The points of her line each of their hits has taken so far, for as long as the page is the one before them. */
export function crumpledAt(d: Pick<Delivered<GameEvent>, "cue" | "beats">, crumpled: readonly number[]): readonly number[] {
  const e = d.cue.t === "event" ? d.cue.event : null;
  if (d.beats.some((b) => b.beat === "cut")) return NONE_CRUMPLED;
  return e !== null && e.e === "mech" && e.by === LINE && e.ev === LINE_EV.crumpled ? [...crumpled, e.n] : crumpled;
}

/** Which trick of hers stands in whose frame: there as the blow meets her that he takes it with, which the log has before what it takes, and hers again as her landing meets him. */
export function framedAt(d: Pick<Delivered<GameEvent>, "cue">, framed: Framed, landed: Pick<Landed, "foe"> | null): Framed {
  if (d.cue.t !== "event") return framed;
  const e = d.cue.event, act = d.cue.within.at(-1)?.children ?? [], comes = e.e === "hit" && e.target.unit === "player" ? act.slice(act.indexOf(e) + 1) : [e];
  for (const x of comes) if (!isBlock(x) && x.e === "mech" && x.by === LINE && x.ev === FOE_EV.framed) {
    const hung = x.about?.own as unknown as Hung | undefined;
    return hung === undefined ? framed : { ...framed, [hung.by]: x.n };
  }
  const met = e.e === "hit" && e.target.unit === "enemy" ? (e.target.uid as number) : null;
  return met !== null && met === landed?.foe && framed[met] !== null ? { ...framed, [met]: null } : framed;
}

/** The spot's trick as it is done (the line's `spotDone`), with what it pays, or its thing as it moves (`spotMoved`); any other cue leaves it. */
export function paidAt(d: Pick<Delivered<GameEvent>, "cue" | "beats" | "replay" | "at">, paid: Paid | null): Paid | null {
  const e = d.cue.t === "event" ? d.cue.event : null;
  if (e === null || e.e !== "mech" || e.by !== LINE) return paid;
  const when = { foe: (e.about?.foe as number | undefined) ?? null, replay: d.replay, at: d.at };
  if (e.ev === LINE_EV.spotDone) {
    const own = e.about?.own as unknown as SpotDone | undefined;
    return { pays: own?.pays ?? [], n: e.n, thing: own?.thing ?? null, rests: own?.rests ?? 1, to: null, ...(endingIn(d)?.how === "won" ? { over: true as const } : {}), ...when };
  }
  if (e.ev === LINE_EV.spotMoved) {
    const own = e.about?.own as unknown as SpotMoved | undefined;
    return { pays: [], n: e.n, thing: own?.thing ?? null, to: own?.at ?? 0, ...when };
  }
  return paid;
}

/** The round she closes by a cue (No Brakes); any other cue leaves the last. */
export function roundAt(d: Pick<Delivered<GameEvent>, "cue" | "replay" | "at">, round: Rounded | null, went: boolean): Rounded | null {
  const e = d.cue.t === "event" ? d.cue.event : null;
  return e !== null && e.e === "mech" && e.by === LINE && e.ev === LINE_EV.round ? { n: e.n, first: firstRound(e, { diary: { went } }), replay: d.replay, at: d.at } : round;
}

/** Who of those who are one foe has been sent home by now, each time he is: the last of the Weepers goes as she lands, and not as she sets out. */
const sentAt = (d: Pick<Delivered<GameEvent>, "cue">, sent: readonly number[]): readonly number[] => (d.cue.t === "event" && d.cue.event.e === "mech" && d.cue.event.by === DEBT && d.cue.event.ev === DEBT_EV.sent ? [...sent, Number(d.cue.event.about?.foe)] : sent);
const NONE_SENT: readonly number[] = [];

/** What a god's mark over this fight does by a cue; any other leaves what it did last. */
function hungAt(d: Pick<Delivered<GameEvent>, "cue" | "replay" | "at">, hung: MarkDone | null): MarkDone | null {
  const e = d.cue.t === "event" ? d.cue.event : null, does = e === null || e.e !== "mech" || e.by !== LINE ? undefined : e.ev === LINE_EV.mark ? "strikes" as const : e.ev === LINE_EV.baited ? "takes" as const : e.ev === LINE_EV.givenBack ? "gives" as const : e.ev === LINE_EV.kept ? "keeps" as const : e.ev === FOE_EV.gotUp ? "raises" as const : undefined;
  return does === undefined || e === null || e.e !== "mech" ? hung : { does, n: does === "raises" ? Number(e.about?.foe) : e.n, replay: d.replay, at: d.at };
}

/** Whether the place's trick can't be done any more, by a cue: the sign strikes it out at that moment and not after the replay. */
const struckAt = (d: Pick<Delivered<GameEvent>, "cue">, struck: boolean): boolean => struck || (d.cue.t === "event" && d.cue.event.e === "mech" && d.cue.event.by === LINE && d.cue.event.ev === LINE_EV.spotLost);

/** The card a cue says did something (the line's `fired`), or does nothing more (`stopped`), counted on so the same card twice lights twice; any other cue leaves it. */
function firedAt(d: Pick<Delivered<GameEvent>, "cue">, fired: Lit | null): Lit | null {
  const c = d.cue;
  if (c.t !== "event" || c.event.e !== "mech" || c.event.by !== LINE || (c.event.ev !== LINE_EV.fired && c.event.ev !== LINE_EV.stopped)) return fired;
  const uid = c.event.about?.card;
  return uid === undefined ? fired : { uid: uid as number, n: (fired?.n ?? 0) + 1, ...(c.event.ev === LINE_EV.stopped ? { stops: true } : {}) };
}

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/**
 * What a step healed the hero before a fight began in it, or null: a rest taken (a day off, a map's rest stop), the way
 * from one act to the next, and on a run that goes straight on from a stop with one way on, the fight it came to in the
 * same step (ask beast T7-rest-seen: the rest happened off screen, the page opening on the next fight).
 */
export function healedBefore(shown: Log<GameEvent>): number | null {
  let heal = 0;
  const walk = (xs: readonly (GameEvent | Block<GameEvent>)[]): boolean => {
    for (const x of xs) {
      if ("children" in x) {
        if (walk(x.children)) return true;
        continue;
      }
      if (x.e === "encounterStarted") return true;
      if (x.e === "hp" && x.cause === "heal" && x.unit.unit === "player" && x.delta > 0) heal += x.delta;
    }
    return false;
  };
  walk(shown);
  return heal > 0 ? heal : null;
}

/** A seam as a save keeps it, or null: pictures of an art key or none, each with lines of words. */
function seamRead(raw: unknown): readonly SeamPicture[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const ok = raw.every((p) => typeof p === "object" && p !== null && (typeof p.picture === "string" || p.picture === null) && Array.isArray(p.lines) && p.lines.every((l: unknown) => typeof l === "object" && l !== null && typeof (l as { text?: unknown }).text === "string"));
  return ok ? (raw as readonly SeamPicture[]) : null;
}

/** The ordinal a line's note gives the picture it opens ("the fourth picture: ..."), or null. */
const ORDINAL: Readonly<Record<string, number>> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9 };
const pictureNo = (when: string | undefined): number | null => {
  const m = /\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth) picture\b/i.exec(when ?? "");
  return m === null ? null : (ORDINAL[m[1]!.toLowerCase()] ?? null);
};

/** A scene's nth picture's art key: its first `scene/<key>`, each after it `scene/<key>-<n>` (final `scene.<key>-<n>`). */
export const scenePictureKey = (key: string, n: number): string => (n <= 1 ? `scene/${key}` : `scene/${key}-${n}`);

/**
 * A scene of the story as the shell's scene panel draws it, as the pack places its scenes (content/map.ts `panelsOf`):
 * each of its pictures by its own art key (`scenePictureKey`), a line whose note names "the third picture" opening the
 * third, and each picture's lines two at a time, each said by its speaker's name (narration by none); a picture the
 * bible gives no words is drawn with none. T7 r6 (looker-rules 2): the secret ending's five pictures (the kiss, Velvet in
 * her naval coat flying the drop ship, the ship setting down) were drawn as its first one under every line.
 */
export function bibleScene(key: string): readonly SeamPicture[] {
  const scene = story.scenes.find((x) => x.key === key);
  if (scene === undefined) return [];
  const all = [...(scene.opening === undefined ? [] : [scene.opening]), ...(scene.lines ?? []), ...(scene.close === undefined ? [] : [scene.close])];
  const pictures: { n: number; shown?: true; lines: { by: string | null; text: string }[] }[] = [{ n: 1, lines: [] }];
  for (const l of all) {
    const n = pictureNo(l.when);
    if (n !== null && n > pictures.at(-1)!.n) pictures.push({ n, lines: [] });
    if (l.text === "") {
      pictures.at(-1)!.shown = true;
      continue;
    }
    const by = l.by === "narrator" ? null : l.by === "player" ? HERO_NAME : (story.cast.find((c) => c.id === l.by)?.name ?? null);
    pictures.at(-1)!.lines.push({ by: by === null ? null : `${by.charAt(0).toUpperCase()}${by.slice(1)}`, text: l.text });
  }
  const out: SeamPicture[] = [];
  for (const p of pictures) {
    const picture = scenePictureKey(key, p.n);
    if (p.lines.length === 0) {
      if (p.shown === true) out.push({ picture, lines: [] });
      continue;
    }
    for (let i = 0; i < p.lines.length; i += 2) out.push({ picture, lines: p.lines.slice(i, i + 2) });
  }
  return out;
}

/** The pictures a won run's ending is told in. On the run that brings Velvet down the zine's last page is drawn, and the Collector has the last word; the good one ends in the palace (the owner, 2026-12-31). */
export const endingScenes = (ending: "a4-free" | "a4-down"): readonly SeamPicture[] => (ending === "a4-free" ? [ending] : [ending, "a4-page", "a4-exhibit"]).flatMap(bibleScene);
/** Her name as the scenes say it. */
const HERO_NAME = game.words?.hero ?? "Scuff";

const NO_POPS: readonly PartPop[] = [];
const kept = (raw: unknown, key: string): unknown => (typeof raw === "object" && raw !== null ? (raw as Readonly<Record<string, unknown>>)[key] : undefined);

const numberRead = (raw: unknown, key: string): number | null => ((x) => (typeof x === "number" && Number.isInteger(x) && x >= 0 ? x : null))(kept(raw, key));
/**
 * What of the story she has gone on from on the map, by the map and where on it she stood: how many of its scenes, and
 * whether the pictures between two acts. What was told stays told wherever UNDO leads and whatever is chosen there then,
 * so it is no part of the run's state but kept beside it, over a reload too.
 */
let told: Readonly<Record<string, number>> = {};
/** A run comes to fewer places that tell anything. */
const TOLD_AT_MOST = 64;
const tell = (at: string | null, n: number): void => void (at !== null && (told = Object.fromEntries([...Object.entries(told).filter(([k]) => k !== at), [at, n]].slice(-TOLD_AT_MOST))));
const mapOf = (o: SkateObs): readonly unknown[] => [o.run.act, o.run.map?.stops.map((s) => [s.id, s.kind])];
/** The scenes a page plays, by name; null for one that plays none. */
const scenesOf = (o: SkateObs | null): string | null => (o?.run.map?.scenes === undefined ? null : stateHash([mapOf(o), o.run.map.at, o.run.map.scenes.map((x) => x.id)]));
/** The pictures between two acts, by the act they lead to; a boss's fall, by the act whose road he ends. */
const roadTo = (o: SkateObs): string => stateHash([o.screen.view === "reward" ? "down" : "to", mapOf(o)]);
const toldOf = (at: string | null): number => (at === null ? 0 : (told[at] ?? 0));

/** What the run has written down (diary.ts): of what a fight paid, as the page that stands says it, and of the run as it is now. */
const written = (i: { readonly obs: SkateObs | null; readonly shown: SkateObs | null; readonly local: Local }): Pick<Model, "won" | "beaten" | "place" | "rounds" | "ending" | "best" | "left" | "came" | "hindsight" | "stood"> => {
  const { won, beaten, place, rounds = null } = (i.shown ?? i.obs)?.diary ?? NEW_DIARY;
  const { best, left, road, hindsight, ending, stood } = i.obs?.diary ?? NEW_DIARY;
  return { won, beaten, place, rounds, best, left, hindsight, came: road.came, ending: i.local.ending ?? ending, stood };
};

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, play: i.local.play ?? null, rest: i.local.rest, scene: i.local.scene, said: i.local.said, landed: i.local.landed ?? null, ends: i.local.ends ?? null, comes: i.local.comes ?? null, fallen: i.local.fallen ?? null, paid: i.local.paid ?? null, round: i.local.round ?? null, hung: i.local.hung ?? null, sent: i.local.sent ?? NONE_SENT, struck: i.local.struck ?? false, lifted: i.local.lifted ?? null, taken: i.local.taken ?? null, wiped: i.local.wiped ?? NONE_WIPED, crumpled: i.local.crumpled ?? NONE_CRUMPLED, framed: i.local.framed ?? NONE_FRAMED, draws: i.local.draws ?? null, theirs: i.local.theirs ?? false, next: i.local.next?.came === true ? i.local.next.then : null, seam: i.local.seam ?? null, ...written(i), fired: i.local.fired ?? null, pops: i.local.pops ?? NO_POPS, greeted: i.local.greeted ?? false, lineOff: i.local.lineOff ?? false, shell: i.shell }),
  update: (local, msg, obs) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "rested":
        return { ...local, rest: { heal: msg.heal } };
      case "restSeen":
        return { ...local, rest: null };
      case "scene": {
        // The seam's pictures come first (views.tsx `overPictures`): gone on from its last, it is done, and the scenes
        // the map plays count from their first.
        const seam = msg.seam ?? local.seam?.length ?? 0;
        if (seam > 0) {
          if (local.scene + 1 < seam) return { ...local, scene: local.scene + 1 };
          if (obs !== null) tell(roadTo(obs), 1);
          return { ...local, seam: null, scene: toldOf(scenesOf(obs)) };
        }
        tell(scenesOf(obs), local.scene + 1);
        return { ...local, scene: local.scene + 1 };
      }
      case "seamOf":
        return { ...local, seam: seamFromContent(msg.act), scene: 0 };
      // A frame of a Last Park win's ending (facts.tsx `ending:<key>`): the step that chose it is not replayed there.
      case "ending":
        return { ...local, ending: msg.key, scene: 0 };
    }
  },
  // A rest taken opens the rest page with what it healed.
  onStep: (step, local) => {
    if (step.action.t === "play") played();
    // A rest taken: a day off's, or a stop's whose step went straight on into what came next.
    const healed = step.action.t === "offDuty" && step.action.what === "rest" ? step.after.run.hp - step.before.run.hp : step.before.screen.view === "encounter" ? null : healedBefore(step.shown);
    // The scenes a step comes to are the step's own: none of their pictures has been gone on from yet, but where she took
    // the choice before it back and made another.
    const beaten = beatenOf(step, NEW_DIARY), seam = beaten === null ? seamOf(step.shown) : [fallOf(beaten)];
    return { aim: null, play: step.action.t === "play" ? step.key : null, rest: healed === null ? null : { heal: healed }, scene: toldOf(scenesOf(step.after)), said: null, went: step.before.diary?.went === true, next: nextOf(step.before, step.after), seam: toldOf(roadTo(step.after)) > 0 ? null : seam };
  },
  onCue: (d, local) => {
    // The golden hand has the stage to itself: what is said over it, and the landing's sum, step aside until it is gone.
    if (d.cue.t === "event" && d.cue.event.e === "mech" && d.cue.event.by === LINE && d.cue.event.ev === LINE_EV.hand) return { ...local, said: null, landed: null, lineOff: true, greeted: true };
    const said = saidAt(d, local.said);
    const own = d.cue.t === "event" ? cardLanding(d.cue.event) : null;
    const landed = own !== null ? { foe: null, own: own.landing, ...(own.thing === true ? { thing: true as const } : {}), replay: d.replay, at: d.at } : d.cue.t === "block" && d.cue.edge === "start" && landedIn(d.cue.block) !== null ? { foe: landedOn(d.cue.block.children), replay: d.replay, at: d.at } : (local.landed ?? null);
    const fallen = fallenAt(d, local.fallen ?? null);
    const paid = paidAt(d, local.paid ?? null);
    const round = roundAt(d, local.round ?? null, local.went === true);
    const struck = struckAt(d, local.struck ?? false);
    const hung = hungAt(d, local.hung ?? null), sent = sentAt(d, local.sent ?? NONE_SENT);
    const lifted = liftedAt(d, local.lifted ?? null);
    const wiped = wipedAt(d, local.wiped ?? NONE_WIPED);
    const crumpled = crumpledAt(d, local.crumpled ?? NONE_CRUMPLED);
    const framed = framedAt(d, local.framed ?? NONE_FRAMED, landed);
    const draws = drawsAt(d, local.draws ?? null);
    const theirs = theirsAt(d, local.theirs ?? false);
    const next = nextInAt(d, local.next ?? null);
    const taken = takenAt(d, local.taken ?? null, draws);
    const fired = firedAt(d, local.fired ?? null);
    const pops = poppedAt(d, local.pops ?? NO_POPS);
    const ends = endingIn(d) ?? local.ends ?? null;
    const named = bossIn(d.beats), comes = named !== null ? { replay: d.replay, at: d.at, there: named } : (local.comes ?? null);
    return said === local.said && landed === (local.landed ?? null) && ends === (local.ends ?? null) && comes === (local.comes ?? null) && fallen === (local.fallen ?? null) && paid === (local.paid ?? null) && round === (local.round ?? null) && struck === (local.struck ?? false) && hung === (local.hung ?? null) && sent === (local.sent ?? NONE_SENT) && lifted === (local.lifted ?? null) && taken === (local.taken ?? null) && wiped === (local.wiped ?? NONE_WIPED) && crumpled === (local.crumpled ?? NONE_CRUMPLED) && framed === (local.framed ?? NONE_FRAMED) && draws === (local.draws ?? null) && theirs === (local.theirs ?? false) && next === (local.next ?? null) && fired === (local.fired ?? null) && pops === (local.pops ?? NO_POPS) ? local : { ...local, said, landed, ends, comes, fallen, paid, round, struck, hung, sent, lifted, taken, wiped, crumpled, framed, draws, theirs, next, fired, pops, greeted: said === local.said && local.greeted === true };
  },
  // Once the player can act, nothing is said over the stage any more, but the last fight's turns (`SAID_TO_READ`): a line said is a moment of the replay, never a word at rest.
  // A page gone back to plays nothing of the story again that she had gone on from.
  // A boss's name runs out over her first hand: it goes with her next step.
  onSettle: (obs, local) => ({ ...local, ...(local.seam == null ? { scene: Math.max(local.scene, toldOf(scenesOf(obs))) } : {}), said: toRead(local.said) ? local.said : null, landed: null, ends: null, fallen: null, paid: null, sent: NONE_SENT, struck: false, lifted: null, taken: null, wiped: NONE_WIPED, crumpled: NONE_CRUMPLED, framed: NONE_FRAMED, draws: null, theirs: false, next: null, greeted: false, lineOff: false, aim: local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local.aim : null }),
  cancel,
  // A seam not yet gone through: core keeps it in the step's log alone, so a reload on it would lose it. And what she has
  // gone on from.
  kept: {
    write: (local) => ({ seam: local.seam ?? null, ...(local.scene === 0 ? {} : { scene: local.scene }), ...(Object.keys(told).length === 0 ? {} : { told }) }),
    read: (raw) => {
      const was = kept(raw, "told");
      told = Object.fromEntries(Object.entries(typeof was === "object" && was !== null ? was : {}).filter((x): x is [string, number] => typeof x[1] === "number"));
      return { ...NONE, seam: seamRead(kept(raw, "seam")), scene: numberRead(raw, "scene") ?? 0 };
    },
  },
};
