// The course's turn as the fight's page reads it (shape.tsx `CourseTurn`): where each hand card may be laid and why not,
// each card's width, what the row as laid fires, what stands beside the course, what each road's scaler counts, and the
// fight after its Work. Every answer is the pack's own: a spot is legal when the pack takes the row with that card
// added, its refusal is the course's words, the forecast is the module's (course/forecast.ts), and a count is read by
// the module's own functions (course/standing.ts) on the course as the module's own Work fires it. Reads the state;
// writes nothing.

import type { EndTurnPlan, Game, GameEvent, GameState, IntentView, LogEntry, Observation, RelicId } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, endTurnPlan, legalAction, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { cardData, cardWidth, courseOf, heldData, laidCards, rowView, workRules } from "../mechanics/course/data.ts";
import type { Counted, Preview, Struck } from "../mechanics/course/forecast.ts";
import { foesTurn, idleIn, preview, startsFire, turnSigns } from "../mechanics/course/forecast.ts";
import { KEEP, keptRow, withHeld } from "../mechanics/course/keepsakes.ts";
import { coursePort, ownName } from "../mechanics/course/port.ts";
import { payloadOf, rowName, rowOf, rowProblem, under } from "../mechanics/course/row.ts";
import { countEdges, onBlocks } from "../mechanics/course/ops/edges.ts";
import { driveHits, foldCounted, foldGives, foldsStanding, temperMore, temperTiers } from "../mechanics/course/standing.ts";
import { cairnStands, countsAs, fedCount } from "../mechanics/course/ops/counts.ts";
import { weighingTold } from "../mechanics/course/cards-now.ts";
import { closedUp } from "../mechanics/course/foes/gaps.ts";
import { heldCards } from "../mechanics/course/foes/holds.ts";
import { gapsOf as burntIn } from "../mechanics/course/ops/marks.ts";
import { againIdle } from "../mechanics/course/ops/index.ts";
import { alongHand, handStays } from "../mechanics/course/ops/row.ts";
import { magnitudeAt, standingTier, stepsAt } from "../mechanics/course/tiers.ts";
import { harmsNone } from "../mechanics/course/deals.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { kindNamed } from "../mechanics/course/who.ts";
import { work } from "../mechanics/course/work.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import type { NoiseView } from "../mechanics/noise/index.ts";
import type { CourseCardData, CourseOp, CourseState, Tier, WorkRules } from "../mechanics/types.ts";
import { COURSE, FROM_HAND, NOISE } from "../mechanics/types.ts";
import { CRACKS } from "../content/statuses.ts";
import type { Ground, Put } from "./rearrange.ts";
import { putInto } from "./rearrange.ts";
import { flungAfter } from "./heard.ts";
import { KEY, isBlow } from "./shape.tsx";
import type { Beside, CourseTurn, Fire, HitPart, Idle, Laid, LaidOn, LeftInHand, OnThing, Outcome, Scale, Spot, TurnOf } from "./shape.tsx";

/** Whether a fight waits on the player's row: the pack takes an end of the turn now (core step.ts `payloadLegal`), on a course. */
export function waits(inner: GameState): boolean {
  const s = inner.screen;
  return s.screen === "encounter" && s.enc.outcome === null && s.enc.pending === null && s.enc.phase === "player" && s.enc.mech?.[COURSE] !== undefined;
}

/** The row with one more card laid, sorted by block. */
export const withCard = (row: readonly Laid[], laid: Laid): Laid[] => [...row, laid].sort((a, b) => a.at - b.at);

/** The pack's key for working a row: its end of the turn with the row's payload, and the hand as the player has laid it. */
const workKey = (row: readonly Laid[], hand: readonly number[] | null): string => `endTurn:${payloadOf(row)}${hand === null ? "" : `~${hand.join(",")}`}`;

/** Whether the pack takes the row as the turn's end now. */
export const takes = (game: Game, inner: GameState, row: readonly Laid[], hand: readonly number[] | null = null): boolean => legalAction(game, inner, workKey(row, hand)) !== null;

/** The cards of a fight's hand by uid, in the rules' order, the laid ones too: they are in it until the Work. */
export const uidsIn = (inner: GameState): readonly number[] => (inner.screen.screen === "encounter" ? inner.screen.enc.piles.hand.map((h) => h.uid as number) : []);

/**
 * The cards left in the hand from the left as the player has laid it (`hand`), where a Work of this row goes along them and
 * the rules have them otherwise; else null, and the Work says no order (BRIEF 5.182, 2026-12-26).
 */
export function orderFor(game: Game, inner: GameState, row: readonly Laid[], hand: readonly number[]): readonly number[] | null {
  const left = (uids: readonly number[]) => uids.filter((uid) => !row.some((l) => l.uid === uid)), by = left(hand), ruled = left(uidsIn(inner));
  if (by.every((uid, i) => uid === ruled[i])) return null;
  return payloadsOf(game).readsHand?.(encSim({ game, state: inner, log: createLog(false) }), payloadOf(row)) === true ? by : null;
}

/** Whether some Work of this turn could go along the hand: with nothing laid, or with a card of the hand that does. */
export const alongSoon = (game: Game, inner: GameState): boolean => {
  const along = (uid: number): boolean => ((d) => d !== null && alongHand(d))(cardData(game, inner.run.deck[uid as keyof GameState["run"]["deck"]]?.card ?? ""));
  return payloadsOf(game).readsHand?.(encSim({ game, state: inner, log: createLog(false) }), "") === true || uidsIn(inner).some(along);
};

/** A card of the run by its name, as the hand shows it. */
function cardName(game: Game, inner: GameState, uid: number): string {
  return inner.run.deck[uid as keyof GameState["run"]["deck"]] === undefined ? "a card" : ownName(game, inner.run.deck, uid);
}

/** Said when the pack refuses a row and gives no words of its own; the course always gives some. */
const NO_ROOM = "That card can't go there.";

/**
 * A refusal as the page says it: the course's clause made a whole sentence, a capital first and a full stop last. The
 * course words every refusal as a clause, as the engine does (the text game prints it after "cannot be done now:"), and
 * the page drew it as it came, "block 3 is frozen" with no stop on the block's tooltip and in the refusal's line (ask
 * A1-refusal-stop, T7 r9 looker-rules 7; the G2 fight unit, 2026-12-12).
 */
export function wholeSentence(clause: string): string {
  const t = clause.trim();
  if (t === "") return t;
  const capital = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.!?]$/.test(capital) ? capital : `${capital}.`;
}

/** Why the pack refuses a row, as the page says it. */
function refusalOf(game: Game, inner: GameState, row: readonly Laid[]): Spot {
  const r = step(game, inner, { t: "endTurn", payload: payloadOf(row) });
  return { why: wholeSentence((!r.ok && r.rejected.reason === "illegal" && r.rejected.why) || NO_ROOM) };
}

/** The course under a hand (rearrange.ts): a block with frost or a standing thing on it is closed, but where a card is laid over it. */
export function groundOf(game: Game, inner: GameState, row: readonly Laid[]): Ground {
  const es = encSim({ game, state: inner, log: createLog(false) });
  const c = courseOf(es);
  const view = rowView(es, c);
  const cardOf = (uid: number) => view.hand.find((h) => h.uid === uid);
  const thing = (uid: number, at: number) => ((card) => (card === undefined ? null : under(view, card, at)))(cardOf(uid));
  const width = (uid: number, at?: number): number => (at === undefined ? null : thing(uid, at))?.width ?? cardOf(uid)?.width ?? 1;
  // A card that goes on what stands lies where it is: what stands there never makes room (2026-12-24, One Last Job).
  const still = (uid: number, at: number): boolean => thing(uid, at) !== null;
  const covered = new Set(row.filter((l) => !still(l.uid, l.at)).flatMap((l) => Array.from({ length: width(l.uid) }, (_, i) => l.at + i)));
  const stands = (x: number): boolean => c.built.some((b) => b.at >= 0 && b.at <= x && x < b.at + b.width);
  return { len: view.len, width, still, closed: (x) => !covered.has(x) && (view.free[x] !== true || stands(x)), ...(view.one === true ? { one: true as const } : {}) };
}

/** The row with `uid` put on block `at` by hand, the others making room (rearrange.ts `putInto`), or null where none is made. */
export const putOf = (game: Game, inner: GameState, row: readonly Laid[], uid: number, at: number, ground: Ground = groundOf(game, inner, row)): Put | null =>
  putInto(row, uid, at, ground, (next) => takes(game, inner, next));

/**
 * Where the hand's card `uid` goes on each block, with the row as laid: the lay's key where it fits; where a laid card
 * is in its way, the key of the move that makes room (none where the block is a wide card's second and it fits from the
 * one before: table.tsx `layFor`); or the course's words for why not.
 */
function spotsOf(game: Game, inner: GameState, row: readonly Laid[], uid: number, ground: Ground): Spot[] {
  const fits = Array.from({ length: ground.len }, (_, at) => takes(game, inner, withCard(row, { uid, at })));
  return fits.map((fit, at): Spot => {
    if (fit) return { key: KEY.lay(uid, at) };
    const covered = fits.some((f, from) => f && from < at && at < from + ground.width(uid, from));
    const put = covered || row.length === 0 ? null : putOf(game, inner, row, uid, at, ground);
    return put === null ? refusalOf(game, inner, withCard(row, { uid, at })) : { key: KEY.move(uid, at), back: put.back };
  });
}

/** Where the laid card `uid` goes from each block its first may stand on: the move's key, null where it lies now, or why not. A wide one may be given to a thing on the last block too. */
function movesOf(game: Game, inner: GameState, row: readonly Laid[], uid: number, ground: Ground): (Spot | null)[] {
  const now = payloadOf(row);
  const fits = Math.max(0, ground.len - ground.width(uid) + 1), on = (at: number): boolean => ground.still?.(uid, at) === true;
  return Array.from({ length: Array.from({ length: ground.len }, (_, at) => at).some((at) => at >= fits && on(at)) ? ground.len : fits }, (_, at): Spot | null => {
    const put = at >= fits && !on(at) ? null : putOf(game, inner, row, uid, at, ground);
    if (put === null) return { ...refusalOf(game, inner, withCard(row.filter((l) => l.uid !== uid), { uid, at })), ...(at >= fits ? { past: true as const } : {}) };
    return payloadOf(put.row) === now ? null : { key: KEY.move(uid, at), back: put.back };
  });
}

/** The things each hand card may be laid on, by the card and the thing's first block (2026-12-24). */
function onThingOf(game: Game, inner: GameState): Record<number, Record<number, OnThing>> {
  const es = encSim({ game, state: inner, log: createLog(false) }), view = rowView(es, courseOf(es)), out: Record<number, Record<number, OnThing>> = {};
  for (const card of view.hand)
    for (let at = 0; at < view.len; at++) {
      const thing = under(view, card, at);
      if (thing !== null) (out[card.uid] ??= {})[at] = { width: thing.width, ...(card.on === undefined ? { given: true as const } : {}) };
    }
  return out;
}

/** What each card laid on a thing comes to in the Work as laid (2026-12-24): the thing's own words, once the Work has done them. */
function laidOnOf(game: Game, inner: GameState, p: Preview | null, row: readonly Laid[], onThing: CourseTurn["onThing"]): LaidOn[] {
  const on = row.filter((l) => onThing[l.uid]?.[l.at] !== undefined);
  if (p === null || on.length === 0) return [];
  const es = encSim({ game, state: inner, log: createLog(false) }), c = courseOf(es), told = flat(p.events).flatMap((e) => (e.e === "mech" && e.by === COURSE ? [e] : []));
  const does = (ev: string, l: Laid, card = l.uid) => told.filter((e) => e.ev === ev && e.about?.block === l.at && (e.about?.card as unknown as number) === card).reduce((n, e) => n + e.n, 0);
  return on.flatMap((l): readonly LaidOn[] => {
    const thing = c.built.find((b) => b.at === l.at)!, heaped = does("heaped", l), reworked = does("reworked", l);
    if (heaped > 0) return [{ uid: l.uid, at: l.at, does: "heaped", n: heaped + countsAs(c, heldData(es), "cairn", thing) }];
    if (reworked > 0) return [{ uid: l.uid, at: l.at, does: "reworked", n: reworked }];
    return does("beside", l, thing.uid) > 0 ? [{ uid: l.uid, at: l.at, does: "beside", n: thing.width }] : [];
  });
}

/** A card's width on the course: the row's rule for a card the course lays, the card's own words for any other. A card laid on a thing is as wide as the thing. */
function widthsOf(game: Game, inner: GameState, hand: readonly number[], row: readonly Laid[], onThing: CourseTurn["onThing"]): Record<number, number> {
  const es = encSim({ game, state: inner, log: createLog(false) });
  const view = rowView(es, courseOf(es));
  const t = courseTuning(game);
  const out: Record<number, number> = {};
  for (const uid of hand) {
    const laid = view.hand.find((h) => h.uid === uid)?.width;
    const id = inner.run.deck[uid as keyof GameState["run"]["deck"]]?.card;
    const def = id === undefined ? undefined : game.content.cards[id];
    const data = id === undefined ? null : cardData(game, id);
    const lies = row.find((l) => l.uid === uid);
    out[uid] = (lies === undefined ? undefined : onThing[uid]?.[lies.at]?.width) ?? laid ?? (def === undefined || data === null ? 1 : cardWidth(def, data, t));
  }
  return out;
}

/**
 * Each hit the Work as laid deals a foe, by the uid of the card or thing that dealt it, in the Work's order: the amounts
 * core deals, read off the preview's own turn end (A4 r2, LN446). A laid card's face shows these, not its size at a tier.
 * Or, of the hits a foe stops, what each would have dealt; or what is left of a hit as its foe falls and goes on (Long
 * Handle, 28 December 2026), which is on no face: a card's hit is its own size.
 */
export function dealtOf(p: Preview | null, which: "dealt" | "stopped" | "carried" = "dealt"): Record<number, Struck[]> {
  const out: Record<number, Struck[]> = {};
  for (const d of p?.[which === "carried" ? "dealt" : which] ?? []) if (which === "stopped" || (d.carried === true) === (which === "carried")) (out[d.card] ??= []).push({ amount: d.amount, fire: d.fire, strike: d.strike, ...(d.all === undefined ? {} : { all: d.all }), foe: d.foe, ...(d.piece === undefined ? {} : { piece: d.piece }), ...(d.guard === undefined ? {} : { guard: d.guard }) });
  return out;
}

/** What each laid card that is still waiting as the fight is won heals, by its uid (Early Supper, 28 December 2026): nothing of what she has no room for. */
function healsOf(p: Preview | null): Record<number, number> {
  const out: Record<number, number> = {}, all = p === null ? [] : flat(p.events), at = all.findIndex((e) => e.e === "mech" && e.by === COURSE && e.ev === "fed");
  const mend = at < 0 ? undefined : all.slice(at).find((e) => e.e === "hp" && e.unit.unit === "player");
  let left = mend?.e === "hp" ? mend.delta : 0;
  for (const uid of p?.late ?? []) if (left > 0) left -= out[uid] = Math.min(KEEP.supper.heals, left);
  return out;
}

/** The ore a keepsake shakes loose in the Work as laid, with the card whose dig did it: none of it is in that card's own number. */
const shakenOf = (game: Game, p: Preview | null): CourseTurn["shaken"] =>
  (p === null ? [] : flat(p.events)).flatMap((e) =>
    e.e === "mech" && e.by === COURSE && e.ev === "loosed" && e.about?.relic !== undefined && e.about.card !== undefined && e.about.block !== undefined ? [{ uid: e.about.card as unknown as number, at: e.about.block as unknown as number, n: e.n, by: game.content.relics[e.about.relic]!.name }] : [],
  );

/**
 * The seam's ore each fire of a card digs in the Work as laid, by the card's uid, a number for each of its fires (0 where
 * a fire digs none), off the preview's own turn end (A4 r2 fixer, 2026-12-19; LN446: the face's chip sized the dig by a
 * rule of its own). Only a card one of whose fires digs is here.
 */
export function dugOf(p: Preview | null): Record<number, number[]> {
  const out: Record<number, number[]> = {};
  const fires = p?.fires ?? [];
  for (const d of p?.dug ?? []) out[d.card] ??= [];
  for (const [k, f] of fires.entries()) {
    const mine = out[f.uid];
    if (mine !== undefined && f.after !== true) mine.push(p!.dug.filter((d) => d.fire === k).reduce((a, d) => a + d.n, 0));
  }
  return out;
}

/**
 * A move's hits as its intent shows them, each part a number and how many times it lands; null for a move that hits
 * nothing, a lost move, and one that will do nothing.
 */
export function hitsOf(i: IntentView | null | undefined): HitPart[] | null {
  if (i === null || i === undefined || i.hesitate || (i.nothing ?? null) !== null) return null;
  const hits = i.parts.flatMap((p) => (p.part === "hit" && isBlow(p) ? [{ n: p.perHit, times: p.hits }] : []));
  return hits.length === 0 ? null : hits;
}

const sameHits = (a: readonly HitPart[], b: readonly HitPart[]): boolean => a.length === b.length && a.every((x, k) => x.n === b[k]!.n && x.times === b[k]!.times);

/** The Guard her keepsakes give in the Work as laid, by their names: no card of the row shows it (2026-12-28, Loud Hammer). */
function guardKeepsakes(game: Game, f: Preview | null): readonly { readonly name: string; readonly n: number }[] {
  const out = new Map<RelicId, number>(), all = f === null ? [] : flat(f.events);
  for (const [k, e] of all.entries()) {
    const by = all[k - 1];
    if (e.e === "block" && e.unit.unit === "player" && e.delta > 0 && by?.e === "triggered" && by.by.src === "relic") out.set(by.by.relic, (out.get(by.by.relic) ?? 0) + e.delta);
  }
  return [...out].map(([relic, n]) => ({ name: game.content.relics[relic]!.name, n }));
}

/** The fight once the row's Work is done, before the foes' turn (course/forecast.ts `forecastWork`), as `observe` shows it. */
function outcomeOf(game: Game, inner: GameState, before: Observation, f: Preview | null, plan: EndTurnPlan | null, payload: string): Outcome {
  const after = f === null ? inner : f.after;
  // What the foes' turn does to them and the walls, and the Guard it leaves Wren (2026-12-22; Bounce Back, Rebuild, Standing Stone, Get Behind the Wall).
  const then = f === null ? { hits: [], walls: [], guard: 0, bites: [], splits: [], signs: [], sent: [], rolls: [], past: new Map<number, number>() } : foesTurn(game, inner, payload, after);
  const o = observe(game, after);
  const enc = o.screen.view === "encounter" ? o.screen : null;
  const was = before.screen.view === "encounter" ? before.screen.enemies : [];
  const came = cameIn(game, inner, f, was.map((e) => e.uid as number));
  // A move the row takes away: the foe's intent is a lost move once the Work is done and was not before it (T7 r2
  // fixer, 2026-12-09, looker-first-timer F1, looker-rules 3: the forecast kept only health and Guard, so a light's shy
  // and the Pail's stone, often the turn's biggest effect, showed only after the Work).
  // What a shown move hits for, once the Work is done (T7 r3 fixer, 2026-12-09, looker-rules 1: a Lampstone laid in the
  // Salt put the eels' Ravenous to sleep, so each bit for 12, and before Work the screen still said 15).
  // A move lost in the Work is read from its log, not from the foe as the Work leaves it: a night thing that shies from
  // the light and then falls to a blow to its right lost its move all the same (T7 r5 fixer, 2026-12-09, looker-rules 4:
  // its mark said "The light in your row won't do that", and the Work's line said it shied).
  const shied = new Set(f === null ? [] : flat(f.events).flatMap((x) => (x.e === "intent" && x.hesitate === true && x.actor !== null ? [x.actor as number] : [])));
  // A move counted from her row reads as the foes' turn after this row lands it (2026-12-22): `after` alone would be
  // counted again, from a Work with nothing laid. So does one that comes to nothing while nothing is laid (2026-12-28, a player by
  // hand: a Pick beside his Rocking Stone kept the foe on its feet, and over its head its move stayed crossed out).
  const countsRow = new Set((before.screen.view === "encounter" ? (before.screen.mech?.[COURSE] as CourseView | undefined) : undefined)?.foes.filter((x) => x.counts === true).map((x) => x.uid));
  // Who flees as the boss falls (2026-12-22, a first player: the tag said 0, and the log that the wolf flees), or leaves otherwise.
  const ran = leftIn(game, f);
  // Whom who the Work wakes takes the lamplight from: he steps in front, and no light stands (2026-12-22, a first player:
  // it was understood only afterwards).
  const seen0 = before.screen.view === "encounter" ? (before.screen.mech?.[COURSE] as CourseView | undefined) : undefined, seen1 = enc?.mech?.[COURSE] as CourseView | undefined;
  const noise = (enc?.mech?.[NOISE] as NoiseView | undefined) ?? null;
  // Whoever she has thrown a bone, once the Work is done (2026-12-24): their blows and their snaps are for the front foe, and the page says so there.
  const turned = new Set(noise?.bone?.foes);
  const woke = seen0?.place === "fell" && seen1?.lit === false && noise?.woke != null && noise.bone === undefined && !(after.screen.screen === "encounter" && after.screen.enc.outcome !== null);
  const dims = new Set(woke ? seen0!.foes.filter((x) => x.lit).map((x) => x.uid) : []);
  // What each foe snaps back for in the Work, by its size (2026-12-23).
  const snaps = new Map<number, Map<number, number>>();
  for (const e of f === null ? [] : flat(f.events)) if (e.e === "mech" && e.by === COURSE && e.ev === "snapped" && e.about?.foe !== undefined && !turned.has(e.about.foe)) {
    const by = snaps.get(e.about.foe) ?? new Map<number, number>();
    snaps.set(e.about.foe, by.set(e.n, (by.get(e.n) ?? 0) + 1));
  }
  const hitsBy = (foe: number, ...by: readonly string[]): number[] => then.hits.flatMap((h) => (h.foe === foe && by.includes(h.by) ? [h.amount] : []));
  const course = enc?.mech?.[COURSE] as CourseView | undefined;
  const foes = was.map((e) => {
    const now = enc?.enemies.find((x) => x.uid === e.uid);
    const down = now === undefined || now.hp <= 0;
    const lost = shied.has(e.uid as number) && e.intent?.hesitate !== true;
    const was1 = e.intentHidden === true ? null : hitsOf(e.intent);
    const is1 = now === undefined || now.intentHidden === true ? null : hitsOf(now.intent);
    const seen = !down && e.intentHidden === true && now !== undefined && now.intentHidden !== true ? now.intent : null;
    const counts = countsRow.has(e.uid as number) || (e.intent?.nothing ?? null) !== null;
    const bite = then.bites.reduce((n, b) => (b.foe === (e.uid as number) ? n + b.n : n), 0), left = ran.get(e.uid as number);
    // Whom the row fells, or his Cracks before he moves, does not act: over his head his move is crossed out. Regression (a player by hand,
    // 2026-12-28): the blow stood there as it had, over a health of 0, and where he counts her row it was the count with nothing laid.
    const falls = left === undefined && (down || (bite > 0 && bite >= now.hp)) && (e.intent?.hesitate ?? true) === false;
    const planned = lost || e.justIn === true ? undefined : falls ? { ...e.intent!, nothing: "falls" as const } : !counts || down ? undefined : plan?.actors.find((a) => a.uid === e.uid)?.intent;
    // Whoever has just come in sits this turn out, and the Cracks it gets wait with it. Regression (a player by hand, 2026-12-28): of two
    // Crawlers the second got 72 as the first did, and nothing on the page showed that anything would come to it.
    const waits = e.justIn === true && !down && (now.statuses[CRACKS] ?? 0) > (e.statuses[CRACKS] ?? 0) ? now.statuses[CRACKS]! : 0;
    return { uid: e.uid as number, ...(waits > 0 ? { waits } : {}), ...(planned == null ? {} : { counted: planned }), ...(snaps.has(e.uid as number) ? { snaps: [...snaps.get(e.uid as number)!].map(([n, times]) => ({ n, times })) } : {}), hp: now?.hp ?? 0, block: now?.block ?? 0, down, ...left, ...(dims.has(e.uid as number) && !down ? { dims: true as const } : {}), lost, hit: !counts && !down && !lost && !turned.has(e.uid as number) && was1 !== null && is1 !== null && !sameHits(is1, was1) ? is1 : null, back: [...hitsBy(e.uid as number, "wall", "gap"), ...hitsBy(e.uid as number, "cart"), ...hitsBy(e.uid as number, "bone"), ...hitsBy(e.uid as number, "rest")], ...(harmsNone(game) ? { sent: true as const } : {}), ...(then.hits.some((h) => h.by === "gap") ? { gap: true as const } : {}), ...((carts) => (carts.length === 0 ? {} : { carts }))(hitsBy(e.uid as number, "cart")), ...((bones) => (bones.length === 0 ? {} : { bones }))(hitsBy(e.uid as number, "bone")), guarded: then.hits.reduce((a, h) => (h.by === "guard" && h.foe === (e.uid as number) ? a + h.amount : a), 0), seen, bite, ...((split) => (split === undefined ? {} : { splits: { n: split.n, last: split.last } }))(then.splits.find((b) => b.foe === (e.uid as number))) };
  });
  // What a Lake Eel's Shock hits for goes by the row she lays next, so it has no number yet.
  const blowOf = (uid: number): number | null => {
    const e = turned.has(uid) ? enc?.enemies.find((x) => (x.uid as number) === uid) : undefined;
    const hits = e === undefined || e.intentHidden === true || e.intent?.parts.some((p) => p.part === "hit" && p.flags?.includes("stretch") === true) === true ? null : hitsOf(e.intent);
    return hits === null ? null : hits.reduce((n, h) => n + h.n * h.times, 0) * noise!.bone!.times;
  };
  const won = after.screen.screen === "encounter" && after.screen.enc.outcome === "victory";
  // The walls as the Work leaves them (T7 r2 fixer, 2026-12-09, looker-rules 5: a standing wall's mend, at the tier the
  // row raised it to, showed only after the Work).
  const robbed = new Map<number, number>();
  for (const e of f === null ? [] : flat(f.events)) if (e.e === "mech" && e.by === COURSE && e.ev === "robbed" && e.about?.card !== undefined) robbed.set(e.about.card, (robbed.get(e.about.card) ?? 0) + e.n);
  const walls: Outcome["walls"][number][] = (course?.blocks ?? []).flatMap((b) => {
    const s = b.stands;
    if (s?.wall !== true || s.flat) return [];
    const struck = then.walls.find((w) => w.uid === s.uid);
    return [{ at: b.at, health: s.health, left: struck?.health ?? s.health, back: struck?.back ?? 0, ...(robbed.has(s.uid) ? { robbed: robbed.get(s.uid)! } : {}) }];
  });
  // And those the Work itself throws down with a Rebuild standing (2026-12-22): none left on the block, and the hand they come back to.
  const stood = new Map((before.screen.view === "encounter" ? (before.screen.mech?.[COURSE] as CourseView | undefined) : undefined)?.blocks.flatMap((b) => (b.stands === null ? [] : [[b.stands.uid, b.at] as const])));
  for (const l of rowOf(payload) ?? []) stood.set(l.uid, l.at);
  for (const e of f === null ? [] : flat(f.events)) {
    const at = e.e === "mech" && e.by === COURSE && e.ev === "rebuilt" ? stood.get(e.about?.card ?? -1) : undefined;
    if (at !== undefined && e.e === "mech") walls.push({ at, health: 0, left: 0, back: e.n });
  }
  // Where what rolls goes in this Work, and when it is off the end (2026-12-24, Runaway Cart).
  const off = f === null ? [] : flat(f.events).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "rolledOff" ? [{ uid: e.about!.card as unknown as number, works: 0, hits: e.n }] : []));
  const goes = new Map((course?.blocks ?? []).flatMap((b) => (b.stands === null ? [] : [[b.stands.uid, b.at] as const])));
  const rolls = [...off, ...then.rolls].flatMap(({ uid, works, hits }) => ((at) => (at === undefined ? [] : [{ uid, at, to: off.some((x) => x.uid === uid) ? null : (goes.get(uid) ?? null), turns: off.some((x) => x.uid === uid) ? 1 : works + 1, hits }]))(stood.get(uid)));
  // What the snaps take from Wren in the Work (T7 r3 fixer, 2026-12-09, looker-first-timer F8: her tag read "28 health
  // left" and nothing said three snaps cost the 18).
  const snapped = f === null ? 0 : flat(f.events).filter((e) => e.e === "mech" && e.by === COURSE && e.ev === "snapped" && !turned.has(e.about?.foe ?? -1)).length + f.signs.filter((s) => s.kind === "snaps").length;
  // The King strikes back (2026-12-28): how often, said beside the snaps.
  const answered = f === null ? 0 : f.signs.filter((s) => s.kind === "answers").length;
  // What stands on the last block as the Work leaves the course (LN106): the forecast's own Work says which thing keeps
  // its block and which goes beside the course, so the page keeps no rule of its own on it.
  const onFace = course?.blocks[course.len - 1]?.stands?.uid ?? null;
  // Her health as her next turn starts (ADDENDUM-13 item 1, 2026-12-20; LN446): her health now, less core's number for
  // this end, which counts what the Work itself takes. `struck` is what of it the foes' shown hits take past her Guard and walls.
  const struck = won ? 0 : (plan?.afterBlock ?? 0);
  const next = won ? o.run.hp : Math.max(0, before.run.hp - (plan?.lost ?? 0));
  return { hero: { was: before.run.hp, hp: o.run.hp, block: enc?.block ?? 0, snapped, answered, struck, hits: won ? 0 : (plan?.total ?? 0), next, kept: then.guard, given: guardKeepsakes(game, f) }, foes, came: came.map((c) => ((n) => (n === null ? c : { ...c, blow: n }))(blowOf(c.uid))), won, signs: turnSigns(f, then), walls, sent: then.sent, honed: course?.honed ?? {}, onFace, blocks: won ? [] : (course?.blocks ?? []), ...(rolls.length === 0 ? {} : { rolls }), noise };
}

/**
 * Each foe that comes in during the Work as laid, in the order it came (its uid): a wave a cleared room brings at once
 * (core waves.ts `checkCleared`), which the fires after the felling blow strike, as the preview's own turn end deals them.
 * A4 carry (2026-12-19; ADDENDUM 10 item 4): in Act 2 Hail of Stones struck such a foe for 5 and 5, and the page drew
 * only the foes standing before the Work. One that falls in the same Work is read off the fight's fallen, in the order
 * the log says they fell.
 */
function cameIn(game: Game, inner: GameState, f: Preview | null, was: readonly number[]): Outcome["came"] {
  if (f === null || inner.screen.screen !== "encounter" || f.after.screen.screen !== "encounter") return [];
  const before = new Set(was);
  const enc = f.after.screen.enc;
  const fell = flat(f.events).flatMap((e) => (e.e === "defeated" ? [e.enemy as unknown as number] : []));
  const fallen = enc.defeated.slice(inner.screen.enc.defeated.length);
  const ran = leftIn(game, f);
  const kindOf = new Map<number, string>(fell.map((uid, k) => [uid, fallen[k]?.enemy as string]));
  for (const e of enc.enemies) kindOf.set(e.uid as unknown as number, e.enemy as string);
  const struck = new Map<number, number>();
  for (const d of f.dealt) if (!before.has(d.foe)) struck.set(d.foe, (struck.get(d.foe) ?? 0) + d.amount);
  const standing = enc.enemies.filter((e) => !before.has(e.uid as unknown as number)).map((e) => e.uid as unknown as number);
  const uids = [...new Set([...standing, ...fell.filter((u) => !before.has(u)), ...struck.keys()])].sort((a, b) => a - b);
  return uids.flatMap((uid) => {
    const kind = kindOf.get(uid);
    if (kind === undefined) return [];
    const now = enc.enemies.find((e) => (e.uid as unknown as number) === uid);
    return [{ uid, enemy: kind, hp: now?.hp ?? 0, block: now?.block ?? 0, down: now === undefined || now.hp <= 0, ...ran.get(uid), struck: struck.get(uid) ?? 0 }];
  });
}

/** Who leaves the fight in the Work and does not fall, by uid, and how: as the boss falls, down a hole, or as the last of the others is gone. */
function leftIn(game: Game, f: Preview | null): ReadonlyMap<number, Pick<Outcome["foes"][number], "flees" | "drops">> {
  const all = f === null ? [] : flat(f.events), enc = f?.after.screen.screen === "encounter" ? f.after.screen.enc : null;
  const dropped = new Map(all.flatMap((x) => (x.e === "mech" && x.by === COURSE && x.ev === "dropped" ? [[x.about!.foe as unknown as number, x.n] as const] : [])));
  const boss = enc?.defeated.some((d) => game.content.enemies[d.enemy]?.role === "boss") === true;
  return new Map(all.flatMap((x) => {
    if (x.e !== "defeated" || x.how !== "fled") return [];
    const uid = x.enemy as unknown as number, drops = dropped.get(uid);
    return [[uid, drops === undefined ? { flees: boss ? true : "bone" } : { drops }] as const];
  }));
}

/** Every event of a log, depth first. */
const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/**
 * Whether the fight is over in this Work before the card or thing `uid` goes: nothing it would do comes, and nothing it is given.
 * ADDENDUM-16 item 1 (2026-12-20): read off the fight after the Work. A Work Wren goes down in says its unfired cards as the
 * fight closes (course/port.ts), which the forecast's turn end does not reach.
 */
const tooLate = (f: Pick<Preview, "after">, fires: readonly Fire[], uid: number): boolean => isOver(f) && !fires.some((x) => x.uid === uid);
/** Whether the fight is over in this Work. */
const isOver = (f: Pick<Preview, "after">): boolean => f.after.screen.screen === "encounter" && f.after.screen.enc.outcome !== null;

/**
 * Each fire of the forecast's Work that changes nothing: the course says `nothing` or `alone` after the fire it is about.
 * `alone` carries the count of cards to the fire's right, the event's own n (ask T5-alone-line: a Temper before a Once
 * More and a Drive Home was said to have nothing to its right). And each card of the row that never fires, the fight
 * over in the Work first (`unfired`; T7 r3 fixer, 2026-12-09, looker-rules 2: a Pick on the face right of the
 * winning blow showed no mark, and the face still said a Pick laid there digs, though the Work stopped before it): the
 * Work's own count of them, which one spent on a stone before that blow is not in (28 December 2026). And
 * each card that spends ore with too little in the pack at every fire (`short`; 2026-12-22, Throw Ore).
 */
export function idleOf(f: Preview | null, fires: readonly Fire[], row: readonly Laid[] = []): Idle[] {
  if (f === null) return [];
  const out: Idle[] = [];
  const paid = new Set<number>();
  let k = 0;
  for (const e of flat(f.events)) {
    if (e.e !== "mech" || e.by !== COURSE) continue;
    if (startsFire(e.ev)) k++;
    const fire = fires[k - 1];
    if (e.ev === "spent" && fire !== undefined) paid.add(fire.uid);
    if ((e.ev !== "nothing" && e.ev !== "alone" && e.ev !== "short") || fire === undefined || out.some((x) => x.at === fire.at && x.why === e.ev)) continue;
    if (e.ev === "short" && paid.has(fire.uid)) continue;
    const at = { at: fire.at, uid: fire.uid };
    out.push(e.ev === "alone" ? { ...at, why: "alone", right: e.n } : e.ev === "short" ? { ...at, why: "short", held: e.n } : { ...at, why: "nothing" });
  }
  for (const l of row) if (f.late.includes(l.uid)) out.push({ at: l.at, uid: l.uid, why: "unfired" });
  return out;
}

/**
 * Whether all a card does is by counts, and every one read 0, or to a kind of foe it found none of: a wall's whole health may be by a count (Dirt Heap), and
 * Clear the Rubble's junk is among the hand it counts.
 */
function countsNothing(data: CourseCardData, counted: Counted | undefined): boolean {
  if (counted === undefined) return false;
  const wall = data.wall;
  if (wall !== undefined && (wall.healthPer === undefined || counted[wall.healthPer.count] !== 0 || wall.health.m + wall.health.plus > 0)) return false;
  return data.ops.every((op) => {
    const kind = kindNamed(op);
    return op.op === "exhaustJunk" || ((op.op === "hitPer" || op.op === "guardPer" || op.op === "statusPer") && counted[op.count] === 0) || (kind !== null && counted[kind] === 0);
  });
}

/**
 * Each block whose card does only what it counts (Burst the Vein, Behind the Ore, Look for Flaws), and in the Work as laid
 * counted nothing, as an idle `empty` (T7 r6 fixer, 2026-12-09, looker-first-timer F4: Burst the Vein laid with no ore
 * dug hit for nothing, and nothing on the course said so). It reads the count the Work itself read (`Preview.counts`),
 * so a card that counts after this Work is not said to change nothing at its fire (2026-12-22). A wall whose whole health
 * is a count of nothing (Dirt Heap with no ore dug) is one too: it breaks as the Work ends.
 */
function emptyOf(game: Game, inner: GameState, p: Preview | null): Idle[] {
  const out: Idle[] = [];
  const { lost = 0, wallsLost = 0 } = courseOf(encSim({ game, state: inner, log: createLog(false) }));
  const walled = p !== null && walledIn(game, p);
  for (const x of p?.fires ?? []) {
    const id = inner.run.deck[x.uid as keyof GameState["run"]["deck"]]?.card;
    const data = id === undefined ? null : cardData(game, id);
    // One that gives Guard in the place of going (Hunker Down, 2026-12-24) does that, whatever it would have found.
    if (data === null || x.guards === true || out.some((i) => i.at === x.at)) continue;
    if (wantsMore(data, x.uid, p!, walled)) {
      out.push({ at: x.at, uid: x.uid, why: "wants" });
      continue;
    }
    // Crust of Bread with nothing to mend, and Bright as Day or Edge on Edge with nothing to throw (2026-12-22): laid, each does nothing.
    const spent = data.ops.some((op) => op.op === "mend") && lost + wallsLost === 0;
    const throws = data.ops.some((op) => op.op === "fireHand" || op.op === "edgesFromHand") && !p!.fires.some((y) => y.at === FROM_HAND);
    if (spent || throws || goesNowhere(data, x, p!) || countsNothing(data, p!.counts[x.uid])) out.push({ at: x.at, uid: x.uid, why: "empty" });
  }
  return out;
}

/**
 * Each laid card that the marks before this say nothing of (`told`), and the Work as laid is the same without what it does (2026-12-25,
 * course/forecast.ts `idleIn`): Staircase with nothing to its right it can raise. `wants`: all it is for is walls, and none stands (Build Higher).
 */
function stillOf(game: Game, inner: GameState, p: Preview | null, row: readonly Laid[], told: readonly Idle[]): Idle[] {
  if (p === null) return [];
  const still = new Set(idleIn(game, inner, payloadOf(row), p));
  return row.filter((l) => still.has(l.uid) && !told.some((x) => x.uid === l.uid)).map(({ uid, at }) => {
    const data = cardData(game, inner.run.deck[uid as keyof GameState["run"]["deck"]]!.card)!;
    return !walledIn(game, p) && data.ops.some(ofWalls) ? { at, uid, why: "wants" } : { at, uid, why: "still", over: isOver(p) };
  });
}
const OF_WALLS: ReadonlySet<CourseOp["op"]> = new Set(["mendWalls", "robWalls", "stagger", "packWalls", "lampWalls"]);
const ofWalls = (op: CourseOp): boolean => OF_WALLS.has(op.op) || ("count" in op && op.count === "wall");
/** Whether a wall stands on the course once the Work is done. */
const walledIn = (game: Game, p: Preview): boolean => p.after.screen.screen === "encounter" && courseOf(encSim({ game, state: p.after, log: createLog(false) })).built.some((b) => b.at >= 0 && b.health > 0 && cardData(game, b.card)?.wall !== undefined);

/**
 * A card or thing that finds nothing in the Work as laid by where it lies (2026-12-24): Every Weak Spot before the front foe has
 * lost health, Drop Your Guard with no Guard to its right, Counting Stones on the block it names.
 */
function goesNowhere(data: CourseCardData, x: Fire, p: Preview): boolean {
  const hits = [...p.dealt, ...p.stopped];
  return data.ops.some((op) => (op.op === "hitLost" ? !hits.some((d) => d.card === x.uid && d.amount > 0) : op.op === "guardHits" ? !hits.some((d) => d.guard === true) : op.op === "blockTimes" && op.block === x.at + 1));
}

/**
 * Each empty block a Counting Stones gives more goes, laid or standing, with how many times what is laid there would go (two
 * stones each add their own). Right of a Hunker Down what lies there gives Guard alone (ops/row.ts `blockTimes`), so no mark
 * says more.
 */
function namedOf(game: Game, inner: GameState, row: readonly Laid[], p: Preview | null): CourseTurn["named"] {
  const out: Record<number, { times: number; up: number; by: number[] }> = {};
  if (p === null) return out;
  const es = encSim({ game, state: inner, log: createLog(false) }), c = courseOf(es), r = withHeld(workRules(game, c.place), es.run.relics);
  const laid = keptRow(es.run.relics, laidCards(es, row, r.t)), all = [...c.built.map((b) => ({ uid: b.uid, at: b.at, width: b.width, tier: b.tier, data: r.data(b.card) })), ...laid];
  const guards = Math.min(...laid.filter((l) => l.data.ops.some((op) => op.op === "hunker")).map((l) => l.at));
  for (const x of all) for (const op of x.data?.ops ?? []) {
    if (op.op !== "blockTimes" || op.block > c.len || guards < op.block - 1 || all.some((y) => y.at < op.block && op.block <= y.at + y.width)) continue;
    const named = (out[op.block - 1] ??= { times: 1, up: 0, by: [] });
    named.times += stepsAt(op.times, x.tier) - 1;
    named.up += stepsAt(op.up, x.tier);
    named.by.push(x.uid);
  }
  return out;
}

/**
 * Whether what a card is for is not there at all in the Work as laid (2026-12-24): no wall stands for the foes' hits to feed
 * (Is That All?), no ore was dug that is still hers to put back (Put It Back), nobody sleeps here or came for her noise (Throw It a Bone),
 * or no foe stands in front (See You Downstairs).
 */
function wantsMore(data: CourseCardData, uid: number, p: Preview, walled: boolean): boolean {
  return data.ops.some((op) => (op.op === "packWalls" && !walled) || ((op.op === "putBack" || op.op === "drop") && !flat(p.events).some((e) => e.e === "mech" && e.by === COURSE && e.ev === (op.op === "drop" ? "dropped" : "putBack") && (e.about?.card as unknown as number) === uid)) || (op.op === "bone" && !flat(p.events).some((e) => e.e === "mech" && e.by === NOISE && e.ev === "bone")));
}

/** The ore the Work as laid puts back in the seam (Put It Back, 2026-12-24). */
const putBackIn = (p: Preview | null): number => (p === null ? 0 : flat(p.events).reduce((n, e) => n + (e.e === "mech" && e.by === COURSE && e.ev === "putBack" ? e.n : 0), 0));

/** The blocks the Work as laid burns, and where what stands right of them will stand (Burn That Bridge, 2026-12-24). */
function burnsIn(game: Game, p: Preview | null): Pick<CourseTurn, "burns"> {
  if (p === null || p.after.screen.screen !== "encounter" || p.after.screen.enc.outcome !== null) return {};
  const c = courseOf(encSim({ game, state: p.after, log: createLog(false) })), gaps = [...new Set(burntIn(c).map((g) => g.block))];
  if (gaps.length === 0) return {};
  const then = new Map(closedUp(c).built.map((b) => [b.uid as number, b.at]));
  return { burns: { gaps, moves: c.built.flatMap((b) => ((to) => (b.at < 0 || to === undefined || to === b.at ? [] : [{ uid: b.uid as number, at: b.at, to, width: b.width }]))(then.get(b.uid as number))) } };
}

/** Each card laid on a thing that stands and gains nothing by going again (One Last Job, 2026-12-24): all it does is throw it down. */
function fallsOf(game: Game, inner: GameState, p: Preview | null, row: readonly Laid[]): Idle[] {
  const dataOf = (uid: number) => ((id) => (id === undefined ? null : cardData(game, id)))(inner.run.deck[uid as keyof GameState["run"]["deck"]]?.card);
  const over = p === null ? [] : row.filter((l) => dataOf(l.uid)?.on === "standing" && p.fires.some((x) => x.uid === l.uid));
  if (over.length === 0) return [];
  const { built } = courseOf(encSim({ game, state: inner, log: createLog(false) }));
  const rang = flat(p!.events).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "rang" ? [e.about?.card as unknown as number] : []));
  return over.flatMap((l) => {
    const thing = built.find((b) => b.at === l.at), data = thing === undefined ? null : dataOf(thing.uid);
    return data === null || !againIdle(data, thing!.tier) ? [] : [{ at: l.at, uid: l.uid, why: "falls" as const, rings: rang.filter((uid) => uid === thing!.uid).length > 1 }];
  });
}

/**
 * How many foes each card left in the hand would find of the kind it names (types.ts `FoeKind`), by its uid: laid now, on
 * the last block the row leaves it, so past the lights laid before it, or alone where the row leaves it none. A card is
 * absent that names no kind, and one the fight would be over before.
 */
function wouldFind(game: Game, inner: GameState, row: readonly Laid[], hand: readonly number[], len: number): Record<number, Counted> {
  const out: Record<number, Counted> = {};
  for (const uid of hand) {
    const id = inner.run.deck[uid as keyof GameState["run"]["deck"]]?.card;
    const kinds = (id === undefined ? null : cardData(game, id))?.ops.flatMap((op) => kindNamed(op) ?? []) ?? [];
    if (kinds.length === 0) continue;
    const blocks = Array.from({ length: len }, (_, k) => len - 1 - k);
    const laid = [row, []].flatMap((r) => blocks.map((at) => withCard(r, { uid, at }))).find((r) => takes(game, inner, r));
    const read = laid === undefined ? undefined : preview(game, inner, payloadOf(laid))?.counts[uid];
    if (read !== undefined) out[uid] = Object.fromEntries(kinds.flatMap((k) => (read[k] === undefined ? [] : [[k, read[k]]])));
  }
  return out;
}

/** The Guard each fire of a card gives in the Work as laid, by the card's uid, in order, off the preview's own turn end (2026-12-22). */
export function guardsOf(p: Preview | null): Record<number, number[]> {
  const out: Record<number, number[]> = {};
  for (const x of p?.guards ?? []) (out[x.card] ??= []).push(x.n);
  return out;
}

/** What a run of the Work does with the cards left in the hand (`LeftInHand`): its fires from the hand, and the cards the course keeps there after it. */
function leftOf(game: Game, inner: GameState, f: Preview | null): LeftInHand {
  const screen = f?.after.screen;
  if (f === null || screen?.screen !== "encounter") return { stay: [], fires: [], gone: [], works: [] };
  const fires = new Map<number, { readonly uid: number; readonly tier: number; readonly times: number }>();
  for (const x of f.fires) if (x.at === FROM_HAND && x.after !== true) fires.set(x.uid, { uid: x.uid, tier: x.tier, times: x.times });
  const read = (state: GameState) => courseOf(encSim({ game, state, log: createLog(false) }));
  const [was, now] = [read(inner), read(f.after)];
  const kept = (c: typeof was, uid: number): number => c.kept?.[String(uid)] ?? 0;
  // A Work that ends the fight leaves no next turn to stay for.
  const stay = screen.enc.outcome === null ? handStays(now) : [];
  const hand = inner.screen.screen === "encounter" ? inner.screen.enc.piles.hand : [];
  // One a foe takes waits in the exhausted pile too, and comes back; and one she lays goes by its own words.
  const held = heldCards(now), laid = f.fires.flatMap((x) => (x.at === FROM_HAND ? [] : [x.uid]));
  const gone = hand.filter((h) => screen.enc.piles.exhausted.includes(h.uid) && ![...held, ...laid].includes(h.uid as number) && game.content.cards[inner.run.deck[h.uid]!.card]?.type === "junk");
  // What has a card that dug hit too (Elbow Grease, 2026-12-24): one entry for each card in the hand and the card it does it for.
  const works = new Map<string, LeftInHand["works"][number]>();
  for (const [k, x] of f.fires.entries()) {
    if (x.by === undefined) continue;
    const key = `${x.by}:${x.uid}`;
    works.set(key, { uid: x.by, to: x.uid, name: cardName(game, inner, x.uid), hits: [...(works.get(key)?.hits ?? []), ...f.dealt.filter((d) => d.fire === k && d.card === x.uid)] });
  }
  return { stay: stay.map((uid) => ({ uid, up: kept(now, uid) - kept(was, uid) })), fires: [...fires.values()], gone: gone.map((h) => h.uid), works: [...works.values()] };
}

/** The ops of a card that acts on the cards left in the hand. */
const ON_HAND: ReadonlySet<CourseOp["op"]> = new Set(["keep", "fireHand", "edgesFromHand", "exhaustJunk"]);

/** `leftOf` with each hand card that acts on the hand laid too, on the first block that takes it, by its uid. */
export function leftIfOf(game: Game, inner: GameState, row: readonly Laid[], spots: Readonly<Record<number, readonly Spot[]>>): Record<number, LeftInHand> {
  const out: Record<number, LeftInHand> = {};
  for (const [key, at] of Object.entries(spots)) {
    const uid = Number(key);
    const id = inner.run.deck[uid as keyof GameState["run"]["deck"]]?.card;
    const first = at.findIndex((s) => "key" in s);
    if (id === undefined || first < 0 || cardData(game, id)?.ops.some((op) => ON_HAND.has(op.op)) !== true) continue;
    out[uid] = leftOf(game, inner, preview(game, inner, payloadOf(withCard(row, { uid, at: first }))));
  }
  return out;
}

/**
 * The cards of hers that would hold The King's blow off her, put on the block it comes up through (2026-12-23, as asked:
 * "with a card that stands picked up, the marked block shows that it would hold"), as the turn with each of them there says.
 */
function holdersOf(game: Game, inner: GameState, row: readonly Laid[], hand: readonly number[], signs: Outcome["signs"], ground: Ground): Readonly<Record<number, number>> {
  const on = signs.find((s) => s.kind === "heaves")?.on, out: Record<number, number> = {};
  if (on === undefined || !("block" in on)) return out;
  for (const uid of hand) {
    const id = inner.run.deck[uid as keyof GameState["run"]["deck"]]?.card, data = id === undefined ? null : cardData(game, id);
    if (data === null || (data.kind !== "stands" && data.kind !== "spike" && data.wall === undefined)) continue;
    const put = putOf(game, inner, row, uid, on.block, ground);
    if (put === null) continue;
    const payload = payloadOf(put.row), after = preview(game, inner, payload)?.after;
    const told = after === undefined ? [] : foesTurn(game, inner, payload, after).signs;
    if (told.some((s) => s.kind === "holds" && s.by === uid)) out[uid] = told.find((s) => s.kind === "heaves")?.n ?? 0;
  }
  return out;
}

/**
 * The empty blocks a laid card counts to its right (Leave a Gap), as the Work itself says them (`gapped`). The card past them
 * activates once by itself and then once a block, left to right, so where the fight ends on the way the last blocks give nothing.
 */
function gapsOf(f: Preview | null, widths: Readonly<Record<number, number>>, fires: readonly Fire[]): CourseTurn["gaps"] {
  const out: Record<number, CourseTurn["gaps"][number]> = {};
  for (const e of f === null ? [] : flat(f.events)) {
    if (e.e !== "mech" || e.by !== COURSE || e.ev !== "gapped" || e.about?.card === undefined || e.about.block === undefined) continue;
    const first = e.about.block + (widths[e.about.card] ?? 1);
    const came = fires.filter((x) => x.at === first + e.n && x.guards !== true && x.after !== true).length - 1;
    for (let k = 0; k < e.n; k++) out[first + k] = { by: e.about.card, late: isOver(f!) && k >= came };
  }
  return out;
}

/**
 * What stands beside the course (the course view's `beside`, in its order), each with its card and its own fires in the
 * Work as laid (`Fire.at` -1), so two things beside the course are never one card firing twice (asks T4-beside,
 * T5-beside-marks). Its number is the view's for a thing that grows or is several lights (Glowworm Jar), 0 for any other.
 */
function besideOf(inner: GameState, course: CourseView, fires: readonly Fire[]): Beside[] {
  return course.beside.map((b) => ({
    uid: b.uid,
    card: inner.run.deck[b.uid as keyof GameState["run"]["deck"]]?.card ?? "",
    name: b.name,
    n: b.grows > 0 ? b.n : (b.lights ?? 0),
    grows: b.grows,
    fires: fires.filter((x) => x.at < 0 && x.uid === b.uid && x.after !== true),
  }));
}

/** The op by which a card reads a count (a road's scaler: Drive Home, Ring Wall, Temper), if it has one. */
type ScaleOp = Extract<CourseOp, { readonly op: Scale["op"] }>;
const scaleOpOf = (d: CourseCardData | null): ScaleOp | undefined => d?.ops.find((op): op is ScaleOp => op.op === "hitStanding" || op.op === "foldMend" || op.op === "edgeTier" || op.op === "balance");

/**
 * Each card that reads a count, by uid: laid in the row, standing on a block or beside the course (asks T4-drive-op,
 * T4-road-ops, T5-fold-chip). The row's Work runs on a copy of the fight through the module's own port, as the forecast
 * runs it (course/forecast.ts `forecast`), and each count is read by standing.ts's own functions on the course as that
 * Work fires the card or leaves the course, so no rule of a count is copied here:
 *
 * - Drive Home: the Cairns standing as it fires (those built to its left this Work count, those to its right do not
 *   yet), and its hits in sizes (`driveHits`);
 * - Ring Wall: the other walls standing once the Work is done (`foldCounted`), and what it gives (`foldGives`);
 * - Temper: its tiers, the lift the Work gave it as it fired it (its number, promise 29), and the edges it read
 *   for that lift (`temperTiers`: every one from beside the course, those to its right from its block);
 * - Rocking Stone: the cards left and right of it as it fires (`balance`, ops/row.ts; `weighingTold`).
 *
 * Whether the Work counts a Fold or a Temper: under `foldCopies` and `temperCopies` "add" (A3 r1 caps 4 and 5, as
 * decided) every one counts. Under "largest" it is read off the Work's own events: the one it counts rings (work.ts: a
 * Fold that gives nothing rings nothing, LN111), and the only one of its kind counts.
 */
export function scalesOf(game: Game, inner: GameState, payload: string): Record<number, Scale> {
  const es = encSim({ game, state: cloneState(inner), log: createLog(false) });
  const row = rowOf(payload);
  const c = courseOf(es);
  if (row === null || rowProblem(rowView(es, c), row) !== null) return {};
  // The rules and the row as the turn's end and the forecast make them, with the keepsakes held (course/forecast.ts).
  const r = withHeld(workRules(game, c.place), es.run.relics);
  const laid = keptRow(es.run.relics, laidCards(es, row, r.t));
  /** Each scaler of the Work: its op, its metal, the last block it stands on (-1 beside the course), and whether it is laid now. */
  const scalers = new Map<number, { readonly op: ScaleOp; readonly tier: Tier; readonly end: number; readonly laid: boolean }>();
  for (const b of c.built) {
    const op = scaleOpOf(r.data(b.card));
    if (op !== undefined) scalers.set(b.uid, { op, tier: b.tier, end: b.at < 0 ? -1 : b.at + b.width - 1, laid: false });
  }
  for (const l of laid) {
    const op = scaleOpOf(l.data);
    if (op !== undefined) scalers.set(l.uid, { op, tier: l.tier, end: l.at + l.width - 1, laid: true });
  }
  if (scalers.size === 0) return {};
  const edgesLaid = edgeSlots(c, r, laid);
  /** What stands before the Work, by the level it gives at till it activates again. */
  const stood = new Map(c.built.flatMap((b) => (cairnStands(b) ? [[b.uid, standingTier(b)] as const] : [])));
  const out: Record<number, Scale> = {};
  const drive = (op: Extract<ScaleOp, { readonly op: "hitStanding" }>): Scale => {
    const count = fedCount(c, r.data, op.count);
    return { op: "hitStanding", count, times: driveHits(op, count) };
  };
  const rang = new Set<number>();
  /** The cards this Work fired: a Temper among them holds this Work's lift as its number (work.ts, promise 29). */
  const firedNow = new Set<number>();
  const port = coursePort(es);
  work(
    c,
    laid,
    {
      ...port,
      emit: (ev, n, about) => {
        if (ev === "rang" && about?.card !== undefined) rang.add(about.card);
        port.emit(ev, n, about);
      },
      weighs: (by, l, r) => {
        const had = out[by], [left, right] = weighingTold(had?.op === "balance" ? [had.left, had.right] : undefined, l, r);
        out[by] = { op: "balance", left, right, counts: left === right };
      },
      fired: (_at, uid) => {
        const s = scalers.get(uid);
        if (s?.op.op === "hitStanding" && out[uid] === undefined) out[uid] = drive(s.op);
        firedNow.add(uid);
      },
    },
    r,
  );
  const only = (op: Scale["op"]): boolean => [...scalers.values()].filter((s) => s.op.op === op).length === 1;
  for (const [uid, s] of scalers) {
    const op = s.op;
    switch (op.op) {
      case "hitStanding":
        // A Drive Home the Work never reaches, the fight over first, reads the course where the Work stopped.
        out[uid] ??= drive(op);
        break;
      case "balance":
        // As it goes in the Work (`weighs`), so one the Work never reaches says nothing.
        break;
      case "foldMend": {
        const self = c.built.find((b) => b.uid === uid) ?? null, folds = foldsStanding(c, r.data).filter((other) => other !== uid).length;
        const gives = foldGives(op, c, r.data, r.t, self), now = self === null ? s.tier : standingTier(self), each = [stood.get(uid) ?? now, now].map((tier) => gives * magnitudeAt(r.t, tier));
        out[uid] = { op: "foldMend", count: foldCounted(op, c, r.data, self), gives, each: [Math.min(...each), Math.max(...each)], counts: r.t.foldCopies === "add" || only("foldMend") || rang.has(uid), ...(folds > 0 ? { folds } : {}), ...(op.who === null ? { hitsNone: true as const } : {}) };
        break;
      }
      case "edgeTier": {
        // The Work's own lift: a Temper it fired holds it as its number. The count is the one the Work makes for that lift,
        // by the one function it reads (2026-12-22: a Sledgehammer counts as two and a Draw the Edge makes one of any card, so a
        // count got back from the lift no longer names the cards).
        const lift = firedNow.has(uid) ? (c.built.find((b) => b.uid === uid)?.n ?? null) : null;
        const count = countEdges(edgesLaid, s.end, r.t, r.starterTier, c.seam.metal, op.at);
        out[uid] = { op: "edgeTier", count, tiers: lift ?? temperTiers(r.t, count, s.laid, c.built.find((b) => b.uid === uid)?.stood ?? 0, s.tier), more: temperMore(r.t, count, s.tier), counts: r.t.temperCopies === "add" || only("edgeTier") || rang.has(uid), ...(op.at === "next" ? { next: true as const } : {}) };
        break;
      }
    }
  }
  return out;
}

/** The course as a row lays it, block by block, for what counts its edges (ops/edges.ts). */
const edgeSlots = (c: CourseState, r: WorkRules, laid: ReturnType<typeof laidCards>) => onBlocks(c.len, [...c.built.map((b) => ({ uid: b.uid, at: b.at, tier: b.tier, width: b.width, data: r.data(b.card) })), ...laid]);

export const turnOf: TurnOf = (game, inner, row, reads = "all", made) => {
  if (!waits(inner)) return null;
  const o = made ?? observe(game, inner);
  if (o.screen.view !== "encounter") return null;
  const course = o.screen.mech?.[COURSE] as CourseView | undefined;
  if (course === undefined) return null;
  const laid = new Set(row.map((l) => l.uid));
  const hand = o.screen.hand.map((h) => h.uid as number);
  const spots: Record<number, readonly Spot[]> = {};
  const moves: Record<number, readonly (Spot | null)[]> = {};
  const ground = reads === "all" ? groundOf(game, inner, row) : null;
  if (ground !== null) {
    for (const uid of hand) if (!laid.has(uid)) spots[uid] = spotsOf(game, inner, row, uid, ground);
    for (const l of row) moves[l.uid] = movesOf(game, inner, row, l.uid, ground);
  }
  const payload = payloadOf(row);
  // A4 r2 (LN446, LN457): one run of the step's own turn end gives the fires, what is said, each hit and the fight
  // after (course/forecast.ts `preview`), so no number the page previews of the Work comes from a run of its own.
  const said = preview(game, inner, payload);
  const fires = said?.fires ?? [];
  const onThing = onThingOf(game, inner);
  const widths = widthsOf(game, inner, hand, row, onThing);
  const told = [...fallsOf(game, inner, said, row), ...idleOf(said, fires, row.filter((l) => onThing[l.uid]?.[l.at]?.given !== true)), ...emptyOf(game, inner, said)];
  const after = outcomeOf(game, inner, o, said, endTurnPlan(game, inner, payload), payload);
  return {
    course,
    noise: (o.screen.mech?.[NOISE] as NoiseView | undefined) ?? null,
    spots,
    moves,
    widths,
    onThing,
    laidOn: laidOnOf(game, inner, said, row, onThing),
    fires,
    idle: [...told, ...stillOf(game, inner, said, row, told)],
    counted: { ...said?.counts, ...wouldFind(game, inner, row, hand.filter((uid) => !laid.has(uid)), course.len) },
    dealt: dealtOf(said),
    stopped: dealtOf(said, "stopped"),
    carried: dealtOf(said, "carried"),
    strewn: said?.strewn ?? [],
    heals: healsOf(said),
    shaken: shakenOf(game, said),
    // Rubble has no level, so nothing raises it.
    lifts: said?.lifts.filter((l) => !tooLate(said, fires, l.to) && game.content.cards[inner.run.deck[l.to as keyof GameState["run"]["deck"]]!.card]?.type !== "junk") ?? [],
    pairs: said?.pairs ?? [],
    blockGave: said?.blockGave ?? [],
    guards: guardsOf(said),
    dug: dugOf(said),
    flung: flungAfter(flat(said?.events ?? [])),
    putBack: putBackIn(said),
    ...burnsIn(game, said),
    lit: said?.lit ?? [],
    beside: besideOf(inner, course, fires),
    scales: Object.fromEntries(Object.entries(scalesOf(game, inner, payload)).filter(([uid]) => said === null || !tooLate(said, fires, Number(uid)))),
    named: namedOf(game, inner, row, said),
    left: leftOf(game, inner, said),
    leftIf: leftIfOf(game, inner, row, spots),
    gaps: gapsOf(said, widths, fires),
    // What the foes' shown hits take in their turn after the Work, past Guard and the walls (T7 r6 fixer, 2026-12-09,
    // looker-first-timer F1: a Work that left Wren to a hit that ended the run carried no mark), and so her health as her
    // next turn starts (ADDENDUM-13 item 1).
    after,
    holders: ground === null ? {} : holdersOf(game, inner, row, hand, after.signs, ground),
    work: { key: KEY.work, name: rowName(row, (uid) => cardName(game, inner, uid)) },
  };
};
