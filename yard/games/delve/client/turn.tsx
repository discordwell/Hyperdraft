// The course's turn as the fight's page reads it (shape.tsx `CourseTurn`): where each hand card may be laid and why not,
// each card's width, what the row as laid fires, and the fight after its Work. Every answer is the pack's own: a spot is
// legal when the pack takes the row with that card added, its refusal is the course's words, and the forecast is the
// module's (course/forecast.ts). Reads the state; writes nothing.

import type { Game, GameEvent, GameState, IntentView, LogEntry, Observation } from "../../../packages/core/src/index.ts";
import { createLog, encSim, endTurnPlan, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { cardData, cardWidth, courseOf, rowView } from "../mechanics/course/data.ts";
import { forecast, forecastWork } from "../mechanics/course/forecast.ts";
import { payloadOf, rowName } from "../mechanics/course/row.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import type { NoiseView } from "../mechanics/noise/index.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import { KEY } from "./shape.tsx";
import type { CourseTurn, Fire, HitPart, Idle, Laid, Outcome, Spot, TurnOf } from "./shape.tsx";

/** Whether a fight waits on the player's row: the pack takes an end of the turn now (core step.ts `payloadLegal`), on a course. */
export function waits(inner: GameState): boolean {
  const s = inner.screen;
  return s.screen === "encounter" && s.enc.outcome === null && s.enc.pending === null && s.enc.phase === "player" && s.enc.mech?.[COURSE] !== undefined;
}

/** The row with one more card laid, sorted by block. */
export const withCard = (row: readonly Laid[], laid: Laid): Laid[] => [...row, laid].sort((a, b) => a.at - b.at);

/** The pack's key for working a row: its end of the turn with the row's payload. */
const workKey = (row: readonly Laid[]): string => `endTurn:${payloadOf(row)}`;

/** Whether the pack takes the row as the turn's end now. */
export const takes = (game: Game, inner: GameState, row: readonly Laid[]): boolean => legalAction(game, inner, workKey(row)) !== null;

/** A card of the run by its name, as the hand shows it. */
function cardName(game: Game, inner: GameState, uid: number): string {
  const id = inner.run.deck[uid as keyof GameState["run"]["deck"]]?.card;
  return id === undefined ? "a card" : (game.content.cards[id]?.name ?? id);
}

/** Said when the pack refuses a row and gives no words of its own; the course always gives some. */
const NO_ROOM = "That card can't go there.";

/** Where `uid` may be laid on each block, with the row as laid: the lay's key, or the course's words for why not. */
function spotsOf(game: Game, inner: GameState, row: readonly Laid[], uid: number, len: number): Spot[] {
  return Array.from({ length: len }, (_, at): Spot => {
    const next = withCard(row, { uid, at });
    if (takes(game, inner, next)) return { key: KEY.lay(uid, at) };
    const r = step(game, inner, { t: "endTurn", payload: payloadOf(next) });
    return { why: (!r.ok && r.rejected.reason === "illegal" && r.rejected.why) || NO_ROOM };
  });
}

/** A card's width on the course: the row's rule for a card the course lays, the card's own words for any other. */
function widthsOf(game: Game, inner: GameState, hand: readonly number[]): Record<number, number> {
  const es = encSim({ game, state: inner, log: createLog(false) });
  const view = rowView(es, courseOf(es));
  const t = courseTuning(game);
  const out: Record<number, number> = {};
  for (const uid of hand) {
    const laid = view.hand.find((h) => h.uid === uid)?.width;
    const id = inner.run.deck[uid as keyof GameState["run"]["deck"]]?.card;
    const def = id === undefined ? undefined : game.content.cards[id];
    const data = id === undefined ? null : cardData(game, id);
    out[uid] = laid ?? (def === undefined || data === null ? 1 : cardWidth(def, data, t));
  }
  return out;
}

type Forecast = ReturnType<typeof forecastWork>;

/**
 * A move's hits as its intent shows them, each part a number and how many times it lands; null for a move that hits
 * nothing, a lost move, and one that will do nothing.
 */
export function hitsOf(i: IntentView | null | undefined): HitPart[] | null {
  if (i === null || i === undefined || i.hesitate || (i.nothing ?? null) !== null) return null;
  const hits = i.parts.flatMap((p) => (p.part === "hit" ? [{ n: p.perHit, times: p.hits }] : []));
  return hits.length === 0 ? null : hits;
}

const sameHits = (a: readonly HitPart[], b: readonly HitPart[]): boolean => a.length === b.length && a.every((x, k) => x.n === b[k]!.n && x.times === b[k]!.times);

/** The fight once the row's Work is done, before the foes' turn (course/forecast.ts `forecastWork`), as `observe` shows it. */
function outcomeOf(game: Game, inner: GameState, before: Observation, f: Forecast, struck: number): Outcome {
  const after = f === null ? inner : f.after;
  const o = observe(game, after);
  const enc = o.screen.view === "encounter" ? o.screen : null;
  const was = before.screen.view === "encounter" ? before.screen.enemies : [];
  // A move the row takes away: the foe's intent is a lost move once the Work is done and was not before it (T7 r2
  // fixer, 2026-12-09, looker-first-timer F1, looker-rules 3: the forecast kept only health and Guard, so a light's shy
  // and the Pail's stone, often the turn's biggest effect, showed only after the Work).
  // What a shown move hits for, once the Work is done (T7 r3 fixer, 2026-12-09, looker-rules 1: a Lampstone laid in the
  // Salt put the eels' Ravenous to sleep, so each bit for 12, and before Work the screen still said 15).
  // A move lost in the Work is read from its log, not from the foe as the Work leaves it: a night thing that shies from
  // the light and then falls to a blow to its right lost its move all the same (T7 r5 fixer, 2026-12-09, looker-rules 4:
  // its mark said "The light in your row won't do that", and the Work's line said it shied).
  const shied = new Set(f === null ? [] : flat(f.events).flatMap((x) => (x.e === "intent" && x.hesitate === true && x.actor !== null ? [x.actor as number] : [])));
  const foes = was.map((e) => {
    const now = enc?.enemies.find((x) => x.uid === e.uid);
    const down = now === undefined || now.hp <= 0;
    const lost = shied.has(e.uid as number) && e.intent?.hesitate !== true;
    const was1 = e.intentHidden === true ? null : hitsOf(e.intent);
    const is1 = now === undefined || now.intentHidden === true ? null : hitsOf(now.intent);
    const seen = !down && e.intentHidden === true && now !== undefined && now.intentHidden !== true ? now.intent : null;
    return { uid: e.uid as number, hp: now?.hp ?? 0, block: now?.block ?? 0, down, lost, hit: !down && !lost && was1 !== null && is1 !== null && !sameHits(is1, was1) ? is1 : null, seen };
  });
  const won = after.screen.screen === "encounter" && after.screen.enc.outcome === "victory";
  // The walls as the Work leaves them (T7 r2 fixer, 2026-12-09, looker-rules 5: a standing wall's mend, at the tier the
  // row raised it to, showed only after the Work).
  const course = enc?.mech?.[COURSE] as CourseView | undefined;
  const walls = (course?.blocks ?? []).flatMap((b) => (b.stands?.wall === true && !b.stands.flat ? [{ at: b.at, health: b.stands.health }] : []));
  // What the snaps take from Wren in the Work (T7 r3 fixer, 2026-12-09, looker-first-timer F8: her tag read "28 health
  // left" and nothing said three snaps cost the 18).
  const snapped = f === null ? 0 : flat(f.events).filter((e) => e.e === "mech" && e.by === COURSE && e.ev === "snapped").length;
  return { hero: { hp: o.run.hp, block: enc?.block ?? 0, snapped, struck: won ? 0 : struck }, foes, won, walls, noise: (enc?.mech?.[NOISE] as NoiseView | undefined) ?? null };
}

/** Every event of a log, depth first. */
const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/**
 * Each fire of the forecast's Work that changes nothing: the course says `nothing` or `alone` after the fire it is about.
 * And each card of the row that never fires, once the course says the fight ended first (`unfired`; T7 r3 fixer,
 * 2026-12-09, looker-rules 2: a Pick on the face right of the winning blow showed no mark, and the face still said a Pick
 * laid there digs, though the Work stopped before it).
 */
export function idleOf(f: Forecast, fires: readonly Fire[], row: readonly Laid[] = []): Idle[] {
  if (f === null) return [];
  const out: Idle[] = [];
  let k = 0;
  let ended = false;
  for (const e of flat(f.events)) {
    if (e.e !== "mech" || e.by !== COURSE) continue;
    if (e.ev === "fired") k++;
    if (e.ev === "unfired") ended = true;
    const fire = fires[k - 1];
    if ((e.ev === "nothing" || e.ev === "alone") && fire !== undefined && !out.some((x) => x.at === fire.at && x.why === e.ev)) out.push({ at: fire.at, uid: fire.uid, why: e.ev });
  }
  if (ended) for (const l of row) if (!fires.some((x) => x.uid === l.uid)) out.push({ at: l.at, uid: l.uid, why: "unfired" });
  return out;
}

/** Each fire's hits on the foes, by the fire's place in `fires`: the amount of each hit it deals. */
export function struckBy(f: Forecast, fires: readonly Fire[]): number[][] {
  const out = fires.map((): number[] => []);
  if (f === null) return out;
  let k = 0;
  for (const e of flat(f.events)) {
    if (e.e === "mech" && e.by === COURSE && e.ev === "fired") k++;
    else if (e.e === "hit" && e.target.unit === "enemy" && k > 0) out[k - 1]?.push(e.amount);
  }
  return out;
}

/**
 * The cards of the Work that hit for a count (`hitPer`): what each strikes a foe for at its fire, by uid; and each fire
 * of a card that only counts and strikes nothing, as an idle `empty` (T7 r6 fixer, 2026-12-09, looker-first-timer F4:
 * Burst the Vein laid with no ore dug hit for nothing, and nothing on the course said so or counted the ore).
 */
function countsOf(game: Game, inner: GameState, f: Forecast, fires: readonly Fire[]): { readonly counted: Record<number, number>; readonly empty: Idle[] } {
  const struck = struckBy(f, fires);
  const counted: Record<number, number> = {};
  const empty: Idle[] = [];
  fires.forEach((x, k) => {
    const id = inner.run.deck[x.uid as keyof GameState["run"]["deck"]]?.card;
    const ops = (id === undefined ? null : cardData(game, id))?.ops ?? [];
    if (!ops.some((op) => op.op === "hitPer")) return;
    const hits = struck[k] ?? [];
    counted[x.uid] = Math.max(counted[x.uid] ?? 0, 0, ...hits);
    if (hits.length === 0 && ops.every((op) => op.op === "hitPer") && !empty.some((i) => i.at === x.at)) empty.push({ at: x.at, uid: x.uid, why: "empty" });
  });
  return { counted, empty };
}

export const turnOf: TurnOf = (game, inner, row) => {
  if (!waits(inner)) return null;
  const o = observe(game, inner);
  if (o.screen.view !== "encounter") return null;
  const course = o.screen.mech?.[COURSE] as CourseView | undefined;
  if (course === undefined) return null;
  const laid = new Set(row.map((l) => l.uid));
  const hand = o.screen.hand.map((h) => h.uid as number);
  const spots: Record<number, readonly Spot[]> = {};
  for (const uid of hand) if (!laid.has(uid)) spots[uid] = spotsOf(game, inner, row, uid, course.len);
  const payload = payloadOf(row);
  const fires = forecast(game, inner, payload) ?? [];
  const work = forecastWork(game, inner, payload);
  const counts = countsOf(game, inner, work, fires);
  return {
    course,
    noise: (o.screen.mech?.[NOISE] as NoiseView | undefined) ?? null,
    spots,
    widths: widthsOf(game, inner, hand),
    fires,
    idle: [...idleOf(work, fires, row), ...counts.empty],
    counted: counts.counted,
    // What the foes' shown hits take in their turn after the Work, past Guard and the walls (T7 r6 fixer, 2026-12-09,
    // looker-first-timer F1: a Work that left Wren to a hit that ended the run carried no mark).
    after: outcomeOf(game, inner, o, work, endTurnPlan(game, inner, payload)?.afterBlock ?? 0),
    work: { key: KEY.work, name: rowName(row, (uid) => cardName(game, inner, uid)) },
  };
};
