// The slice of the shell's store (packages/shell/src/game.ts `Slice`; the client template's, T7 r1 unit engine,
// 2026-12-14). What a view holds before an action: the card picked up and waiting for its foe; a rest just taken, shown
// on its own page until the next step (or over the page the run went straight on to, until it is pressed); and how far
// the player has gone through the scenes the run plays now. The model is what a player may see, the numbers as
// presented, and those. A step clears the pick and the scenes gone through; a pick whose card left the hand goes; Escape
// lets go of it. The run is travelled on the map, which the observation holds with its scene; a
// seam between acts is the step's log alone, so a reload keeps the seam not yet gone through (`kept`). During a replay it
// also holds what the replay has shown so far that the step's first observation does not: the gods' moment said over the
// stage (T7 r2; since T4 r4 the line is never lost, so nothing of it is drawn lost: LN501).

import type { Action, EndingPanel, EndingSlot, GameEvent } from "../../../packages/core/src/index.ts";
import type { Block, Delivered, Log, Slice } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import type { Fired } from "../../../packages/shell/src/ui/InPlay.tsx";
import { bossIn, endingIn } from "./beats.tsx";
import { played } from "./played.ts";
import type { PartPop } from "./pops.tsx";
import { poppedAt } from "./pops.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import type { Hung, Polished } from "../mechanics/line/foes.ts";
import { FOE_EV } from "../mechanics/line/foes.ts";
import type { Thrown } from "../mechanics/line/park.ts";
import type { SpotDone, SpotMoved, SpotPay } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, KINDS, LINE, LINE_EV } from "../mechanics/types.ts";
import { bestOf, bestRead, leftOf, leftRead } from "./counted.ts";
import { stoodOf, stoodRead } from "./stood.ts";
import { NEW_ROAD, hindsight, roadAfter, roadRead } from "./hindsight.ts";
import { cardLanding, landedIn, landedOn } from "./playback.ts";
import { risesFor } from "./bodies.ts";
import type { Beaten, Draws, EndingKey, Fallen, Flung, Framed, Landed, Lifted, Local, Paid, PlacePaid, Said, SeamPicture, Shape, SkateObs, Wiped } from "./shape.tsx";
import { ART, FIG, foeOfFigure, placeOfFight, readHub } from "./shape.tsx";
import { BOOT } from "./skin/below/names.ts";

const NONE: Local = { aim: null, rest: null, scene: 0, said: null, seam: null };
const NONE_WIPED: Wiped = [];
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
const SAID: Readonly<Record<string, Said["ev"]>> = { [DEBT_EV.letGo]: "letGo", [DEBT_EV.bailiff]: "bailiff" };
/** The turns of a fight, by the line's event: the last one's, and any fight's when they have had enough. Each changes what the fight asks of her, so its lines stay to be read until she acts. */
const SAID_TO_READ: Readonly<Record<string, Said["ev"]>> = { [LINE_EV.velvet]: "hangs", [LINE_EV.receiver]: "receiver", [LINE_EV.enough]: "enough" };
const toRead = (said: Said | null): boolean => said !== null && (said.ev === "letGo" || Object.values(SAID_TO_READ).includes(said.ev));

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
    if (ev !== undefined) return { ev, n: c.event.n, ...(ev === "letGo" && foe !== undefined ? { foe: foe as number } : {}) };
  }
  if (c.t === "event" && c.event.e === "mech" && c.event.by === LINE) {
    const ev = SAID_TO_READ[c.event.ev];
    if (ev !== undefined) return { ev, n: c.event.n };
  }
  if (said === null) return null;
  if (toRead(said)) return d.beats.some((b) => b.beat === "cut") ? null : said;
  // The gods' own lines go as the light moves on. A Bailiff come in stays to be read until her own turn or
  // the page cuts (first-timer 9: each was gone as the next foe acted).
  const ends = d.beats.some((b) => b.beat === "cut" || (b.beat === "turn" && b.who === FIG.hero));
  return ends ? null : said;
}

/** The foe a cue gets back up from the floor, or says is kept down; any other cue leaves the last one's, for its own clock to end. */
export function fallenAt(d: Pick<Delivered<GameEvent>, "cue" | "beats" | "replay" | "at">, fallen: Fallen | null): Fallen | null {
  if (d.cue.t !== "event") return fallen;
  const e = d.cue.event;
  if (e.e === "arrived" && d.beats.some((b) => b.beat === "arrive" && b.from === "floor")) {
    const mine = risesFor(e.def as string);
    return { uid: e.enemy as number, up: e.hp, ...(mine === null ? {} : { ms: mine.ms }), replay: d.replay, at: d.at };
  }
  if (e.e === "mech" && e.by === LINE && e.ev === FOE_EV.staysDown && e.about?.foe !== undefined) return { uid: e.about.foe as number, up: null, replay: d.replay, at: d.at };
  return fallen;
}

/** The foe who draws back for the blow of his own turn: his sign answers (answers.tsx). A boot as she rides by is none that it promised. */
export function drawsAt(d: Pick<Delivered<GameEvent>, "beats" | "replay" | "at">, draws: Draws | null): Draws | null {
  const b = d.beats.find((x) => x.beat === "attack");
  if (b?.beat !== "attack" || b.hits === 0 || b.with === BOOT) return draws;
  const foe = foeOfFigure(b.who);
  return foe === null ? draws : { foe, replay: d.replay, at: d.at };
}

/** A card of her next hand as a foe takes it; any other cue leaves the last one's, for its own clock to end. */
export function liftedAt(d: Pick<Delivered<GameEvent>, "cue" | "replay" | "at">, lifted: Lifted | null): Lifted | null {
  const e = d.cue.t === "event" ? d.cue.event : null;
  return e !== null && e.e === "mech" && e.by === LINE && e.ev === FOE_EV.lifted && e.about?.foe !== undefined ? { foe: e.about.foe as number, n: e.n, replay: d.replay, at: d.at } : lifted;
}

/** The tricks a foe has taken off her line so far; any other cue leaves them off. */
export function wipedAt(d: Pick<Delivered<GameEvent>, "cue">, wiped: Wiped): Wiped {
  const e = d.cue.t === "event" ? d.cue.event : null;
  return e !== null && e.e === "mech" && e.by === LINE && e.ev === FOE_EV.polished ? [...wiped, ...((e.about?.own as unknown as Polished | undefined)?.cards ?? [])] : wiped;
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

/** Her cards as the last boss throws them at her (the line's `thrown`); any other cue leaves the last ones, for their own clock to end. */
export function flungAt(d: Pick<Delivered<GameEvent>, "cue" | "replay" | "at">, flung: Flung | null): Flung | null {
  const e = d.cue.t === "event" ? d.cue.event : null;
  if (e === null || e.e !== "mech" || e.by !== LINE || e.ev !== FOE_EV.thrown || e.about?.foe === undefined) return flung;
  return { ...(e.about.own as unknown as Thrown), n: e.n, foe: e.about.foe as number, replay: d.replay, at: d.at };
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

/** The card a cue says did something (the line's `fired`), counted on so the same card twice lights twice; any other cue leaves it. */
export function firedAt(d: Pick<Delivered<GameEvent>, "cue">, fired: Fired | null): Fired | null {
  const c = d.cue;
  if (c.t !== "event" || c.event.e !== "mech" || c.event.by !== LINE || c.event.ev !== LINE_EV.fired) return fired;
  const uid = c.event.about?.card;
  return uid === undefined ? fired : { uid: uid as number, n: (fired?.n ?? 0) + 1 };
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

/** What the spot's tricks done in a step paid, one after another. */
const paidIn = (evs: readonly GameEvent[]): readonly SpotPay[] => evs.flatMap((e) => (e.e === "mech" && e.by === LINE && e.ev === LINE_EV.spotDone ? ((e.about?.own as unknown as SpotDone | undefined)?.pays ?? []) : []));
const coinOf = (pays: readonly SpotPay[]): number => pays.reduce((n, p) => n + (p.pays === "coin" ? p.n : 0), 0);

/**
 * What a fight won says on its reward pages: the coin it paid (T7 r2, first-timer 12: the fight's 15 coin arrived with no
 * word). A step from one reward page to the next (a hard fight's part, then its card) keeps it (looker-screen 10,
 * first-timer 11: the part page after a hard fight had no heading and no coin line). The coin its place paid is never in
 * it: that stands beside it by the place's name (`placeOf`). Regression (2026-12-23, a fresh player): it was counted in
 * where the trick came with the last blow, and nowhere where it came before.
 */
export function wonOf(step: { readonly before: Pick<SkateObsLike, "screen" | "run">; readonly after: Pick<SkateObsLike, "screen" | "run">; readonly shown?: Log<GameEvent> }, local: Pick<Local, "won">): number | null {
  if (step.before.screen.view === "encounter" && step.after.screen.view === "reward") return Math.max(0, step.after.run.gold - step.before.run.gold - coinOf(paidIn(flat(step.shown ?? []))));
  return paysFight(step.before.screen) && paysFight(step.after.screen) ? (local.won ?? null) : null;
}

/**
 * Who a fight won was, where it was a boss (`Beaten`). Regression (2026-12-22): a boss won like any trooper, "Fight won"
 * and the coin.
 */
export function beatenOf(step: { readonly before: { readonly screen: { readonly view: string; readonly case?: { readonly id: unknown } } }; readonly after: { readonly screen: { readonly view: string } } }, local: Pick<Local, "beaten">): Beaten | null {
  if (step.after.screen.view !== "reward") return null;
  if (step.before.screen.view !== "encounter") return paysFight(step.before.screen) && paysFight(step.after.screen) && local.beaten != null ? local.beaten : null;
  const fight = game.content.cases[step.before.screen.case?.id as keyof typeof game.content.cases];
  // Most of them come in last, behind their own people's rooms.
  const enemy = fight?.tier === "boss" ? [fight, ...fight.waves].flatMap((room) => room.enemies).find((e) => game.content.enemies[e.enemy]?.role === "boss")?.enemy : undefined;
  return enemy === undefined ? null : { enemy: String(enemy), name: game.content.enemies[enemy]!.name };
}

/** What each work on a card of the deck is as a pay. */
const WORKS: Readonly<Record<string, SpotPay["pays"]>> = { upgrade: "fix", remove: "throw", copy: "double" };

/** Which of what a place paid a page of the fight's pay is there for, or null: its own cards come after the fight's, or on them where a hard fight's are its take; then the work on her deck. */
function hereOf(s: SkateObsLike["screen"], pays: readonly SpotPay[], cards: number): number | null {
  const at = (is: (p: SpotPay) => boolean, n = 0): number | null => pays.flatMap((p, i) => (is(p) ? [i] : []))[n] ?? null;
  if (s.view === "study") return at((p) => p.pays === WORKS[s.does ?? "upgrade"]);
  // Of the fights whose trick pays a part none is a hard one, which has parts of its own.
  if (s.choice?.choice === "eliteRelic") return at((p) => p.pays === "part");
  if (s.choice?.choice !== "card") return null;
  return s.choice.take != null ? at((p) => p.pays === "rare") : cards === 0 ? null : at((p) => p.pays === "card" || p.pays === "rare", cards - 1);
}

/**
 * What the place of a fight has paid for its trick, as the fight goes and on every page it pays after it: who paid, in the
 * place's own name, and what. Null for a fight whose trick paid nothing. Regressions (2026-12-23, fresh players): the
 * trick a run was proudest of was never seen to pay at all; the Crater's part was on her board without a word.
 */
export function placeOf(step: { readonly before: { readonly screen: SkateObsLike["screen"] }; readonly after: { readonly screen: SkateObsLike["screen"] }; readonly shown: Log<GameEvent> }, local: Pick<Local, "place">): PlacePaid | null {
  const [b, a] = [step.before.screen, step.after.screen];
  const paysOn = paysFight(a) || (a.view === "study" && a.paid === true);
  if (b.view !== "encounter" && a.view !== "encounter") {
    const was = paysOn ? (local.place ?? null) : null;
    if (was === null) return null;
    const cards = was.cards + (b.choice?.choice === "card" ? 1 : 0);
    return { ...was, cards, here: hereOf(a, was.pays, cards) };
  }
  if (a.view !== "encounter" && !paysOn) return null;
  const evs = flat(step.shown), begun = evs.findLastIndex((e) => e.e === "encounterStarted");
  const was = begun >= 0 || b.view !== "encounter" ? null : (local.place ?? null);
  const pays = [...(was?.pays ?? []), ...paidIn(evs.slice(begun + 1))];
  const place = (b.view === "encounter" && begun < 0 ? b : a).case?.name;
  if (pays.length === 0 || place === undefined) return null;
  const coin = coinOf(pays), rest = pays.filter((p) => p.pays !== "coin");
  const all: readonly SpotPay[] = coin === 0 ? rest : [...rest, { pays: "coin", n: coin }];
  return { place, pays: all, here: hereOf(a, all, 0), cards: 0 };
}

/**
 * Whether a page is a fight's pay: a reward page of cards or of a hard fight's or a boss's part. A Stash's things and the
 * run's first pick are no fight's pay, though they are reward pages too. T7 r6 (looker-screen 6): a run that went from
 * a fight's cards straight into a Stash headed the Stash "Fight won +15", the fight's coin said again over parts it did
 * not pay.
 */
const paysFight = (s: SkateObsLike["screen"]): boolean => s.view === "reward" && s.opening !== true && s.choice?.choice !== "prizeRelic" && s.choice?.choice !== "thing";

/**
 * The story's ending a step that won the run in the Last Park plays: the secret one (`a4-free`) where the line skated
 * with Velvet (LN622: the line's `skated`), else Down at Last (`a4-down`); null for any other step. T7 r5 p1 (looker-rules
 * 4, looker-screen 2): a run won by Skate with her ended on a bare "You won" over Act 3's dome, as a plain win did.
 */
export function endingOf(step: { readonly before: SkateObs; readonly after: SkateObs; readonly shown: Log<GameEvent> }): EndingKey | null {
  const b = step.before.screen;
  const a = step.after.screen;
  if (b.view !== "encounter" || a.view !== "over" || a.result !== "won") return null;
  if (placeOfFight(step.before.run.act, String(b.case.id)) !== "last-park") return null;
  return flat(step.shown).some((e) => e.e === "mech" && e.by === LINE && e.ev === LINE_EV.skated) ? "a4-free" : "a4-down";
}

/** The ordinal a line's note gives the picture it opens ("the fourth picture: ..."), or null. */
const ORDINAL: Readonly<Record<string, number>> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8 };
const pictureNo = (when: string | undefined): number | null => {
  const m = /\b(first|second|third|fourth|fifth|sixth|seventh|eighth) picture\b/i.exec(when ?? "");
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
/** Her name as the scenes say it. */
const HERO_NAME = game.words?.hero ?? "Scuff";

/** The parts of an observation `wonOf` reads. */
type SkateObsLike = { readonly screen: { readonly view: string; readonly case?: { readonly id?: unknown; readonly name?: string }; readonly opening?: true; readonly paid?: boolean; readonly does?: string; readonly choice?: { readonly choice: string; readonly take?: string | null } }; readonly run: { readonly gold: number; readonly maxHp: number } };

const NO_POPS: readonly PartPop[] = [];
const NO_STOPS: readonly string[] = [];
const kept = (raw: unknown, key: string): unknown => (typeof raw === "object" && raw !== null ? (raw as Readonly<Record<string, unknown>>)[key] : undefined);

const numberRead = (raw: unknown, key: string): number | null => ((x) => (typeof x === "number" && Number.isInteger(x) && x >= 0 ? x : null))(kept(raw, key));
/** Who went down in the fight just won, as a save keeps it. */
function beatenRead(raw: unknown): Beaten | null {
  const enemy = kept(raw, "enemy"), def = typeof enemy === "string" ? game.content.enemies[enemy as keyof typeof game.content.enemies] : undefined;
  return def === undefined ? null : { enemy: enemy as string, name: def.name };
}
/** What a place paid as a save keeps it, each part checked, or null. */
function placeRead(raw: unknown): PlacePaid | null {
  const x = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Record<keyof PlacePaid, unknown>>;
  const ok = typeof x.place === "string" && Array.isArray(x.pays) && x.pays.every((p) => PAYS.has((p as { readonly pays?: unknown } | null)?.pays as string)) && typeof x.cards === "number";
  return ok ? { place: x.place as string, pays: x.pays as readonly SpotPay[], cards: x.cards as number, here: typeof x.here === "number" ? x.here : null } : null;
}
const PAYS: ReadonlySet<string> = new Set<SpotPay["pays"]>(["coin", "most", "card", "rare", "fixed", "tip", "fix", "throw", "double", "part", "better", "here"]);

/** What a fight paid and who went down in it, as the page that stands says it: a step's page keeps its own until the next one is drawn. */
const paidNow = (i: { readonly obs: unknown; readonly shown: unknown; readonly local: Local }): { readonly won: number | null; readonly beaten: Beaten | null; readonly place: PlacePaid | null } => {
  const of = i.shown === i.obs ? i.local : i.local.was;
  return { won: of?.won ?? null, beaten: of?.beaten ?? null, place: of?.place ?? null };
};

/** The scene of a map last gone on from, and how far; kept with the run (`saved`: read from its save), so that an undo after a reload plays none of it again. */
let told: { readonly of: string | null; readonly scene: number; readonly saved?: true } = { of: null, scene: 0 };
/** A scene by the run's map and where on it she stands; null for a page that plays none. */
const sceneOf = (o: SkateObs | null): string | null => (o?.run.map?.scenes === undefined ? null : JSON.stringify([o.run.act, o.run.map.at, o.run.map.stops.map((s) => [s.id, s.kind]), o.run.map.scenes.map((x) => x.id)]));
const toldOf = (o: SkateObs): number => (told.of !== null && told.of === sceneOf(o) ? told.scene : 0);

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, play: i.local.play ?? null, rest: i.local.rest, scene: i.local.scene, said: i.local.said, landed: i.local.landed ?? null, ends: i.local.ends ?? null, comes: i.local.comes ?? null, fallen: i.local.fallen ?? null, paid: i.local.paid ?? null, lifted: i.local.lifted ?? null, wiped: i.local.wiped ?? NONE_WIPED, framed: i.local.framed ?? NONE_FRAMED, draws: i.local.draws ?? null, flung: i.local.flung ?? null, seam: i.local.seam ?? null, ...paidNow(i), ending: i.local.ending ?? null, fired: i.local.fired ?? null, pops: i.local.pops ?? NO_POPS, greeted: i.local.greeted ?? false, best: i.local.best ?? null, stood: i.local.stood ?? null, left: i.local.left ?? null, came: i.local.road?.came ?? NO_STOPS, hindsight: i.local.hindsight ?? null, shell: i.shell }),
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
        if (seam > 0) return local.scene + 1 >= seam ? { ...local, seam: null, scene: 0 } : { ...local, scene: local.scene + 1 };
        told = { of: sceneOf(obs), scene: local.scene + 1 };
        return { ...local, scene: told.scene };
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
    const left = leftOf(step);
    const road = roadAfter({ ...step, came: flat(step.shown).some((e) => e.e === "mech" && e.by === LINE && e.ev === LINE_EV.spotDone) }, local.road ?? NEW_ROAD);
    return { aim: null, play: step.action.t === "play" ? step.key : null, rest: healed === null ? null : { heal: healed }, scene: toldOf(step.after), said: null, seam: seamOf(step.shown), won: wonOf(step, local), beaten: beatenOf(step, local), place: placeOf(step, local), was: { won: local.won ?? null, beaten: local.beaten ?? null, place: local.place ?? null }, ending: endingOf(step), best: bestOf(step, local.best ?? null), left, stood: stoodOf(step), road, hindsight: hindsight(step, left, road) };
  },
  onCue: (d, local) => {
    // The golden hand has the stage to itself: what is said over it, and the landing's sum, step aside until it is gone.
    if (d.cue.t === "event" && d.cue.event.e === "mech" && d.cue.event.by === LINE && d.cue.event.ev === LINE_EV.hand) return { ...local, said: null, landed: null, greeted: true };
    const said = saidAt(d, local.said);
    const own = d.cue.t === "event" ? cardLanding(d.cue.event) : null;
    const landed = own !== null ? { foe: null, own: own.landing, replay: d.replay, at: d.at } : d.cue.t === "block" && d.cue.edge === "start" && landedIn(d.cue.block) !== null ? { foe: landedOn(d.cue.block.children), replay: d.replay, at: d.at } : (local.landed ?? null);
    const fallen = fallenAt(d, local.fallen ?? null);
    const paid = paidAt(d, local.paid ?? null);
    const lifted = liftedAt(d, local.lifted ?? null);
    const wiped = wipedAt(d, local.wiped ?? NONE_WIPED);
    const framed = framedAt(d, local.framed ?? NONE_FRAMED, landed);
    const draws = drawsAt(d, local.draws ?? null);
    const flung = flungAt(d, local.flung ?? null);
    const fired = firedAt(d, local.fired ?? null);
    const pops = poppedAt(d, local.pops ?? NO_POPS);
    const ends = endingIn(d) ?? local.ends ?? null;
    const comes = bossIn(d.beats) ? { replay: d.replay, at: d.at } : (local.comes ?? null);
    return said === local.said && landed === (local.landed ?? null) && ends === (local.ends ?? null) && comes === (local.comes ?? null) && fallen === (local.fallen ?? null) && paid === (local.paid ?? null) && lifted === (local.lifted ?? null) && wiped === (local.wiped ?? NONE_WIPED) && framed === (local.framed ?? NONE_FRAMED) && draws === (local.draws ?? null) && flung === (local.flung ?? null) && fired === (local.fired ?? null) && pops === (local.pops ?? NO_POPS) ? local : { ...local, said, landed, ends, comes, fallen, paid, lifted, wiped, framed, draws, flung, fired, pops, greeted: said === local.said && local.greeted === true };
  },
  // Once the player can act, nothing is said over the stage any more, but the last fight's turns (`SAID_TO_READ`): a line said is a moment of the replay, never a word at rest.
  // A page an undo brings back after a reload has no memory of its own from before the choice: its scene is as far as it was told.
  onSettle: (obs, local) => ({ ...local, ...(told.saved === true && local.scene === 0 && local.seam == null ? { scene: toldOf(obs) } : {}), said: toRead(local.said) ? local.said : null, landed: null, ends: null, comes: null, fallen: null, paid: null, lifted: null, wiped: NONE_WIPED, framed: NONE_FRAMED, draws: null, flung: null, greeted: false, aim: local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local.aim : null }),
  cancel,
  // A seam not yet gone through: core keeps it in the step's log alone, so a reload on it would lose it. How many of a
  // scene's pictures were gone on from, so that none is shown again; and what a fight paid, which its pages say.
  // The story's ending a Last Park win plays: the step chose it, and the over view does not say which (`endingOf`).
  kept: {
    write: (local) => ({ seam: local.seam ?? null, ...(local.ending == null ? {} : { ending: local.ending }), ...(local.best == null ? {} : { best: local.best }), ...(local.left == null ? {} : { left: local.left }), ...(local.stood == null ? {} : { stood: local.stood }), ...(local.road === undefined ? {} : { road: local.road }), ...(local.hindsight == null ? {} : { hindsight: local.hindsight }), ...(local.place == null ? {} : { place: local.place }), ...(local.won == null ? {} : { won: local.won }), ...(local.beaten == null ? {} : { beaten: local.beaten }), ...(local.scene === 0 ? {} : { scene: local.scene }), ...(told.of === null ? {} : { told: { of: told.of, scene: told.scene } }) }),
    read: (raw) => {
      const seam = typeof raw === "object" && raw !== null ? seamRead((raw as { readonly seam?: unknown }).seam) : null;
      const e = typeof raw === "object" && raw !== null ? (raw as { readonly ending?: unknown }).ending : null;
      const of = kept(kept(raw, "told"), "of");
      told = { of: typeof of === "string" ? of : null, scene: numberRead(kept(raw, "told"), "scene") ?? 0, saved: true };
      return { ...NONE, seam, ending: e === "a4-free" || e === "a4-down" ? e : null, best: bestRead(raw), left: leftRead(raw), stood: stoodRead(kept(raw, "stood")), road: roadRead(kept(raw, "road")), hindsight: typeof kept(raw, "hindsight") === "string" ? (kept(raw, "hindsight") as string) : null, place: placeRead(kept(raw, "place")), won: numberRead(raw, "won"), beaten: beatenRead(kept(raw, "beaten")), scene: numberRead(raw, "scene") ?? 0 };
    },
  },
};
