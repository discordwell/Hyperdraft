// The slice of the shell's store (packages/shell/src/game.ts `Slice`; the client template's, T7 r1 unit engine,
// 2026-12-14). What a view holds before an action: the card picked up and waiting for its foe; a rest just taken, shown
// on its own page until the next step (or over the page the run went straight on to, until it is pressed); and how far
// the player has gone through the scenes the run plays now. The model is what a player may see, the numbers as
// presented, and those. A step clears the pick and the scenes gone through; a pick whose card left the hand goes; Escape
// lets go of it. The run is travelled on the map, which the observation holds, so a reload shows a map's scene again; a
// seam between acts is the step's log alone, so a reload keeps the seam not yet gone through (`kept`). During a replay it
// also holds what the replay has shown so far that the step's first observation does not: the gods' moment said over the
// stage (T7 r2; since T4 r4 the line is never lost, so nothing of it is drawn lost: LN501).

import type { Action, EndingPanel, EndingSlot, GameEvent } from "../../../packages/core/src/index.ts";
import type { Block, Delivered, Log, Slice } from "../../../packages/shell/src/game.ts";
import type { Fired } from "../../../packages/shell/src/ui/InPlay.tsx";
import type { PartPop } from "./pops.tsx";
import { poppedAt } from "./pops.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { FOE_EV } from "../mechanics/line/foes.ts";
import type { SpotPay } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, KINDS, LINE, LINE_EV } from "../mechanics/types.ts";
import { bestOf, bestRead, leftOf, leftRead } from "./end.tsx";
import { NEW_ROAD, hindsight, roadAfter, roadRead } from "./hindsight.ts";
import { cardLanding, landedIn, landedOn } from "./playback.ts";
import type { Answer, Beaten, EndingKey, Fallen, Gods, Local, Paid, Said, SeamPicture, Shape, SkateObs, Turned } from "./shape.tsx";
import { ART, FIG, placeOfFight, readHub } from "./shape.tsx";

const NONE: Local = { aim: null, rest: null, scene: 0, said: null, answer: null, seam: null };

type Of<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;

/** Every event of a step's log, depth first. */
const flat = (xs: readonly (GameEvent | Block<GameEvent>)[]): GameEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children) : [x]));

/** A cutscene's picture as the shell's scene panel draws it: its art key, its lines by who says them, narration by none. */
export const pictureOf = (p: EndingPanel): SeamPicture => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) });

/** The act card's words: the story's (`seams`, an `act-card` step), else the act's number and name. */
function actCardWords(act: number, name: string): string {
  const seam = story.seams.find((x) => x.to === act);
  const card = seam?.steps.find((x): x is Extract<typeof x, { readonly kind: "act-card" }> => x.kind === "act-card");
  return card?.words ?? `Act ${act}: ${name}`;
}

/** The next act's card: its place, its number and name, and the health the way between acts gave back. */
function actCard(act: number, name: string, heal: number): SeamPicture {
  return { picture: ART.plate(act), lines: [{ by: null, text: actCardWords(act, name) }, ...(heal > 0 ? [{ by: null, text: `You heal ${heal} on the way.` }] : [])] };
}

/**
 * The seam a step played between two acts (core rule 186: the ending act's closing, the heal between acts, the next act's
 * card and its opening; core run/days.ts `endDay`), as pictures over the page, or null for a step that ends no act.
 * T7 r2 (looker-rules 1): since T5 the acts place their seams, and the client drew none of them; the act's heal was
 * said as a rest she never took.
 */
export function seamOf(shown: Log<GameEvent>): readonly SeamPicture[] | null {
  const evs = flat(shown);
  const ended = evs.find((e): e is Of<"actEnded"> => e.e === "actEnded");
  const started = evs.find((e): e is Of<"actStarted"> => e.e === "actStarted");
  if (ended === undefined && started === undefined) return null;
  const from = ended === undefined ? 0 : evs.indexOf(ended);
  const to = started === undefined ? evs.length : evs.indexOf(started);
  const heal = evs.slice(from, to).reduce((n, e) => (e.e === "hp" && e.cause === "heal" && e.unit.unit === "player" && e.delta > 0 ? n + e.delta : n), 0);
  return [...(ended?.panels ?? []).map(pictureOf), ...(started === undefined ? [] : [actCard(started.act, started.name, heal)]), ...(started?.panels ?? []).map(pictureOf)];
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

/** The seam after act `from` as the pack places it, for a frame of it (facts.tsx `seam:<act>`): no heal is said, none being played. */
export function seamFromContent(from: number): readonly SeamPicture[] | null {
  const acts = game.content.acts;
  const ended = acts.find((a) => a.act === from);
  const next = acts.find((a) => a.act === from + 1);
  if (ended === undefined || next === undefined) return null;
  return [...slotPictures(ended.closing ?? []), actCard(next.act, next.name, 0), ...slotPictures(next.opening ?? [])];
}

const NONE_TURNED: readonly Turned[] = [];

/** The Bailiff a cue says has come over to her (the debt's `turned`), or null. */
function turnedIn(d: Pick<Delivered<GameEvent>, "cue">): Turned | null {
  const c = d.cue;
  if (c.t !== "event" || c.event.e !== "mech" || c.event.by !== DEBT || c.event.ev !== DEBT_EV.turned) return null;
  return { id: c.event.n, god: (c.event.about?.own as unknown as Pick<Turned, "god">).god };
}

/** The gods' moments said over the stage (fight.tsx `saidLines`), by the debt's own event (types.ts `DEBT_EV`). */
const SAID: Readonly<Record<string, Said["ev"]>> = { [DEBT_EV.letGo]: "letGo", [DEBT_EV.seen]: "seen", [DEBT_EV.away]: "away", [DEBT_EV.bailiff]: "bailiff", [DEBT_EV.turned]: "turned" };
/** The turns of a fight, by the line's event: the last one's, and any fight's when they have had enough. Each changes what the fight asks of her, so its lines stay to be read until she acts. */
const SAID_TO_READ: Readonly<Record<string, Said["ev"]>> = { [LINE_EV.velvet]: "hangs", [LINE_EV.receiver]: "receiver", [LINE_EV.enough]: "enough" };
const toRead = (said: Said | null): boolean => said !== null && (said.ev === "away" || Object.values(SAID_TO_READ).includes(said.ev));

/**
 * What a cue says over the stage (T7 r1 p1 fixer, 2026-12-15; the lookers' found 1, 2 and 7): a moment of the gods
 * starts a line, and the light moving on (a figure's turn) or the page cutting ends it; any other cue leaves it. A feat
 * that let a debt go held the replay for the owner's line (LN264) with nothing drawn: the line lived only in the screen
 * reader's region.
 */
export function saidAt(d: Pick<Delivered<GameEvent>, "cue" | "beats">, said: Said | null): Said | null {
  const c = d.cue;
  if (c.t === "event" && c.event.e === "mech" && c.event.by === DEBT) {
    const ev = SAID[c.event.ev];
    if (ev === "turned") return { ev, n: KINDS.indexOf(turnedIn(d)?.god ?? "spin") };
    if (ev !== undefined) return { ev, n: c.event.n };
  }
  if (c.t === "event" && c.event.e === "mech" && c.event.by === LINE) {
    const ev = SAID_TO_READ[c.event.ev];
    if (ev !== undefined) return { ev, n: c.event.n };
  }
  if (said === null) return null;
  if (toRead(said)) return d.beats.some((b) => b.beat === "cut") ? null : said;
  // The gods' own lines go as the light moves on. A Bailiff come in stays to be read until her own turn or
  // the page cuts (first-timer 9: each was gone as the next foe acted).
  const ends = said.ev === "letGo" || said.ev === "turned" || said.ev === "seen" ? d.beats.some((b) => b.beat === "turn" || b.beat === "cut") : d.beats.some((b) => b.beat === "cut" || (b.beat === "turn" && b.who === FIG.hero));
  return ends ? null : said;
}

/** The foe a cue gets back up from the floor, or says is kept down; any other cue leaves the last one's, for its own clock to end. */
export function fallenAt(d: Pick<Delivered<GameEvent>, "cue" | "beats" | "replay" | "at">, fallen: Fallen | null): Fallen | null {
  if (d.cue.t !== "event") return fallen;
  const e = d.cue.event;
  if (e.e === "arrived" && d.beats.some((b) => b.beat === "arrive" && b.from === "floor")) return { uid: e.enemy as number, up: e.hp, replay: d.replay, at: d.at };
  if (e.e === "mech" && e.by === LINE && e.ev === FOE_EV.staysDown && e.about?.foe !== undefined) return { uid: e.about.foe as number, up: null, replay: d.replay, at: d.at };
  return fallen;
}

/** The spot's trick as it is done (the line's `spotDone`), with what it pays; any other cue leaves it. */
export function paidAt(d: Pick<Delivered<GameEvent>, "cue" | "replay" | "at">, paid: Paid | null): Paid | null {
  const e = d.cue.t === "event" ? d.cue.event : null;
  return e === null || e.e !== "mech" || e.by !== LINE || e.ev !== LINE_EV.spotDone ? paid : { pays: (e.about?.own as unknown as readonly SpotPay[] | undefined) ?? [], replay: d.replay, at: d.at };
}

/** The card a cue says did something (the line's `fired`), counted on so the same card twice lights twice; any other cue leaves it. */
export function firedAt(d: Pick<Delivered<GameEvent>, "cue">, fired: Fired | null): Fired | null {
  const c = d.cue;
  if (c.t !== "event" || c.event.e !== "mech" || c.event.by !== LINE || c.event.ev !== LINE_EV.fired) return fired;
  const uid = c.event.about?.card;
  return uid === undefined ? fired : { uid: uid as number, n: (fired?.n ?? 0) + 1 };
}

/**
 * What she says as a fight she won closes (the case's `told`, core rewards.ts: logged as its rewards open), said on the
 * fight's reward pages as its coin is (`wonOf`), and gone with it. T7 r6 (first-timer 2): "Get your own!" lived only in
 * the screen reader's region.
 */
export function toldOf(step: { readonly before: Pick<SkateObsLike, "screen">; readonly after: Pick<SkateObsLike, "screen">; readonly shown: Log<GameEvent> }, local: Pick<Local, "told">): string | null {
  if (step.before.screen.view === "encounter" && step.after.screen.view === "reward") return flat(step.shown).find((e): e is Of<"told"> => e.e === "told")?.says ?? null;
  if (paysFight(step.before.screen) && paysFight(step.after.screen)) return local.told ?? null;
  return null;
}

/** The gods' answer to a step on their offer: a blessing taken (by its god), or walked on by who took nothing in this act (`gods`, as the step found them); null for any other step. */
export function answerOf(action: Action, key: string, gods: Gods, act: number): Answer | null {
  if (action.t !== "mech") return null;
  const h = readHub(key);
  if (h === null) return null;
  if (h.t === "walk") return gods.places.some((p) => p.act === act && p.blessing !== null) ? null : { t: "refused" };
  return { t: "taken", god: blessingDef(h.id).god };
}

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/**
 * What a step healed the hero before a fight began in it, or null: a rest taken (a day off, a map's rest stop), and on
 * a run that goes straight on from a stop with one way on, the fight it came to in the same step (ask beast
 * T7-rest-seen: the rest happened off screen, the page opening on the next fight).
 */
export function healedBefore(shown: Log<GameEvent>): number | null {
  let heal = 0;
  // The heal between acts is the seam's, which its act card says (`seamOf`): no rest was taken (T7 r2, looker-rules 1).
  let between = false;
  const walk = (xs: readonly (GameEvent | Block<GameEvent>)[]): boolean => {
    for (const x of xs) {
      if ("children" in x) {
        if (walk(x.children)) return true;
        continue;
      }
      if (x.e === "encounterStarted") return true;
      if (x.e === "actEnded") between = true;
      if (x.e === "actStarted") between = false;
      if (!between && x.e === "hp" && x.cause === "heal" && x.unit.unit === "player" && x.delta > 0) heal += x.delta;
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

/**
 * What a fight won says on its reward pages: the coin it paid (T7 r2, first-timer 12: the fight's 15 coin arrived with no
 * word). A step from one reward page to the next (a hard fight's part, then its card) keeps it (looker-screen 10,
 * first-timer 11: the part page after a hard fight had no heading and no coin line).
 */
export function wonOf(step: { readonly before: Pick<SkateObsLike, "screen" | "run">; readonly after: Pick<SkateObsLike, "screen" | "run"> }, local: Pick<Local, "won">): number | null {
  if (step.before.screen.view === "encounter" && step.after.screen.view === "reward") return Math.max(0, step.after.run.gold - step.before.run.gold);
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
  const enemy = fight?.tier === "boss" ? fight.enemies.find((e) => game.content.enemies[e.enemy]?.role === "boss")?.enemy : undefined;
  return enemy === undefined ? null : { enemy: String(enemy), name: game.content.enemies[enemy]!.name };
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
  const pictures: { n: number; lines: { by: string | null; text: string }[] }[] = [{ n: 1, lines: [] }];
  for (const l of all) {
    const n = pictureNo(l.when);
    if (n !== null && n > pictures.at(-1)!.n) pictures.push({ n, lines: [] });
    if (l.text === "") continue;
    const by = l.by === "narrator" ? null : l.by === "player" ? HERO_NAME : (story.cast.find((c) => c.id === l.by)?.name ?? null);
    pictures.at(-1)!.lines.push({ by: by === null ? null : `${by.charAt(0).toUpperCase()}${by.slice(1)}`, text: l.text });
  }
  const out: SeamPicture[] = [];
  for (const p of pictures) {
    const picture = scenePictureKey(key, p.n);
    // A later picture the bible gives no words is drawn with none; a scene with no words at all plays nothing, as before.
    if (p.lines.length === 0) {
      if (p.n > 1) out.push({ picture, lines: [] });
      continue;
    }
    for (let i = 0; i < p.lines.length; i += 2) out.push({ picture, lines: p.lines.slice(i, i + 2) });
  }
  return out;
}
/** Her name as the scenes say it. */
const HERO_NAME = game.words?.hero ?? "Scuff";

/** The parts of an observation `wonOf` reads. */
type SkateObsLike = { readonly screen: { readonly view: string; readonly opening?: true; readonly choice?: { readonly choice: string } }; readonly run: { readonly gold: number; readonly maxHp: number } };

const NO_POPS: readonly PartPop[] = [];
const kept = (raw: unknown, key: string): unknown => (typeof raw === "object" && raw !== null ? (raw as Readonly<Record<string, unknown>>)[key] : undefined);

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, rest: i.local.rest, scene: i.local.scene, said: i.local.said, landed: i.local.landed ?? null, fallen: i.local.fallen ?? null, paid: i.local.paid ?? null, answer: i.local.answer, seam: i.local.seam ?? null, won: i.local.won ?? null, turned: i.local.turned ?? NONE_TURNED, beaten: i.local.beaten ?? null, told: i.local.told ?? null, ending: i.local.ending ?? null, fired: i.local.fired ?? null, pops: i.local.pops ?? NO_POPS, greeted: i.local.greeted ?? false, best: i.local.best ?? null, left: i.local.left ?? null, nibs: i.local.nibs ?? null, shell: i.shell }),
  update: (local, msg) => {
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
        const seam = local.seam?.length ?? 0;
        return seam > 0 && local.scene + 1 >= seam ? { ...local, seam: null, scene: 0 } : { ...local, scene: local.scene + 1 };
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
    // A rest taken: a day off's, or a stop's whose step went straight on into what came next.
    const healed = step.action.t === "offDuty" && step.action.what === "rest" ? step.after.run.hp - step.before.run.hp : step.before.screen.view === "encounter" ? null : healedBefore(step.shown);
    // The scenes a step comes to are the step's own: none of their pictures has been gone on from yet.
    const left = leftOf(step);
    const road = roadAfter(step, local.road ?? NEW_ROAD);
    return { aim: null, rest: healed === null ? null : { heal: healed }, scene: 0, said: null, answer: answerOf(step.action, step.key as string, step.before.gods, step.before.run.act), seam: seamOf(step.shown), won: wonOf(step, local), beaten: beatenOf(step, local), told: toldOf(step, local), ending: endingOf(step), best: bestOf(step, local.best ?? null), left, road, nibs: hindsight(step, left, road) };
  },
  onCue: (d, local) => {
    // The golden hand has the stage to itself: what is said over it, and the landing's sum, step aside until it is gone.
    if (d.cue.t === "event" && d.cue.event.e === "mech" && d.cue.event.by === LINE && d.cue.event.ev === LINE_EV.hand) return { ...local, said: null, landed: null, greeted: true };
    const said = saidAt(d, local.said);
    const own = d.cue.t === "event" ? cardLanding(d.cue.event) : null;
    const landed = own !== null ? { foe: null, own: own.landing, replay: d.replay, at: d.at } : d.cue.t === "block" && d.cue.edge === "start" && landedIn(d.cue.block) !== null ? { foe: landedOn(d.cue.block.children), replay: d.replay, at: d.at } : (local.landed ?? null);
    const fallen = fallenAt(d, local.fallen ?? null);
    const paid = paidAt(d, local.paid ?? null);
    const fired = firedAt(d, local.fired ?? null);
    const pops = poppedAt(d, local.pops ?? NO_POPS);
    const over = turnedIn(d);
    const turned = over === null ? (local.turned ?? NONE_TURNED) : [...(local.turned ?? NONE_TURNED), over];
    return said === local.said && landed === (local.landed ?? null) && fallen === (local.fallen ?? null) && paid === (local.paid ?? null) && fired === (local.fired ?? null) && pops === (local.pops ?? NO_POPS) && over === null ? local : { ...local, said, landed, fallen, paid, fired, pops, turned, greeted: said === local.said && local.greeted === true };
  },
  // Once the player can act, nothing is said over the stage any more, but the last fight's turns (`SAID_TO_READ`): a line said is a moment of the replay, never a word at rest.
  onSettle: (obs, local) => ({ ...local, said: toRead(local.said) ? local.said : null, landed: null, fallen: null, paid: null, greeted: false, aim: local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local.aim : null }),
  cancel,
  // A seam not yet gone through: core keeps it in the step's log alone, so a reload on it would lose it.
  // The story's ending a Last Park win plays: the step chose it, and the over view does not say which (`endingOf`).
  kept: {
    write: (local) => ({ seam: local.seam ?? null, ...(local.ending == null ? {} : { ending: local.ending }), ...(local.best == null ? {} : { best: local.best }), ...(local.left == null ? {} : { left: local.left }), ...(local.road === undefined ? {} : { road: local.road }), ...(local.nibs == null ? {} : { nibs: local.nibs }) }),
    read: (raw) => {
      const seam = typeof raw === "object" && raw !== null ? seamRead((raw as { readonly seam?: unknown }).seam) : null;
      const e = typeof raw === "object" && raw !== null ? (raw as { readonly ending?: unknown }).ending : null;
      return { ...NONE, seam, ending: e === "a4-free" || e === "a4-down" ? e : null, best: bestRead(raw), left: leftRead(raw), road: roadRead(kept(raw, "road")), nibs: typeof kept(raw, "nibs") === "string" ? (kept(raw, "nibs") as string) : null };
    },
  },
};
