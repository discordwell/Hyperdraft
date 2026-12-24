// A card's act on the stage, read off the Work's log (../../../packages/shell/src/game.ts Beat "pose"): the pose beat
// that names the card, with where it acts, on whom, how many blows, what it digs and what acts after it (plan.ts). The
// skin plays it (skin/actor.ts, skin/acts.ts).
//
// A turn is a chain: she acts along her row and each act runs straight into the next. So the more things a Work fires,
// the shorter each one's way in, and a long turn never gets slow (BRIEF 5.99, 2026-12-22).

import type { Block, FigureId, Log } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { cardData, cardWidth } from "../mechanics/course/data.ts";
import { signIn, startsFire } from "../mechanics/course/forecast.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import type { FoeSign } from "../mechanics/types.ts";
import { COURSE, TIER_NAMES } from "../mechanics/types.ts";
import type { ActBeat, Plan, Spot } from "./plan.ts";
import type { DelveEvent, DelveObs, DelveView } from "./shape.tsx";
import { HERO, foeFigure } from "./shape.tsx";
import { moveOf } from "./skin/acts.ts";
import { METAL } from "./skin.tsx";
import { courseOf, noiseOf } from "./table.tsx";

type At = { readonly view: DelveView; readonly obs: DelveObs | null; readonly before?: DelveObs | null };
type Mech = Extract<DelveEvent, { readonly e: "mech" }>;

const isMech = (e: DelveEvent): e is Mech => e.e === "mech" && e.by === COURSE;
const isCourse = (e: DelveEvent, ev: string): e is Mech => isMech(e) && e.ev === ev;
const flat = (x: DelveEvent | Block<DelveEvent>): DelveEvent[] => (isBlock(x) ? x.children.flatMap(flat) : [x]);

/** The way in to an act, in ms at Normal: from the card's beat to its blow, or to its work done. */
const LEAD = {
  /** From her own place to a foe, and to the rock face. */
  far: 330,
  /** From one foe's side, or the block before, to the next: she set off as the last blow landed. */
  chained: 250,
  /** To a block, for what no blow follows. */
  block: 270,
  /** A thing that stands already, or stands beside the course: seen to, not built again. */
  tended: 190,
  /** The same card once more: drawn back and done again where she is. */
  again: 170,
  /** To the thing that stands, and two pats on it. */
  pats: 520,
  /** The grease rubbed in, before she sets out. */
  rubs: 320,
} as const;
/** The shell starts nothing after a pose sooner than this (packages/shell/src/stage/timing.ts `pose`). */
const LEAST = 140;

/** How much of its way in an act keeps in a Work that fires `n` things. */
export const paceOf = (n: number): number => (n <= 3 ? 1 : n >= 10 ? .5 : [.9, .8, .72, .65, .6, .55][n-4]!);

/** The things a list of a Work's events fires, or has do their work after it, each with what it does: the events up to the next. */
function firesOf(list: Log<DelveEvent>): { readonly fired: Mech; readonly does: readonly DelveEvent[] }[] {
  const out: { fired: Mech; does: DelveEvent[] }[] = [];
  for (const x of list) {
    if (!isBlock(x) && isMech(x) && startsFire(x.ev)) out.push({ fired: x, does: [] });
    else out.at(-1)?.does.push(...flat(x));
  }
  return out;
}

/** The card of a uid, by its id, or null where no page knows it (a log made by hand). */
export function cardOf(uid: number | undefined, at: At): string | null {
  if (uid === undefined) return null;
  for (const o of [at.before, at.obs]) {
    const card = o?.inner.run.deck?.find((c) => (c.uid as unknown as number) === uid)?.card;
    if (card !== undefined) return card;
  }
  return null;
}

/** The middle of the blocks a card lies on. */
function spotOf(fired: Mech, card: string): Spot {
  const block = fired.about?.block ?? -1;
  if (block < 0) return null;
  return block + (Math.max(1, widthOf(card)) - 1) / 2;
}

/** How many blocks a card of the pack takes as it is printed. */
export function widthOf(card: string): number {
  const def = game.content.cards[card as keyof typeof game.content.cards], data = cardData(game, card);
  return def === undefined || data === null ? 1 : cardWidth(def, data, COURSE_TUNING);
}

/**
 * The foe whose own rule stopped a card's blow (a shell, a shield, a stone it sticks in), or null. The rules tell no hit
 * of such a blow. Regression (2026-12-22, seen at the Risen Stone): she never swung, and what came of it came at once.
 * And again at a shell that had grown its rings (2026-12-23): the card that broke one was fired, and nobody struck. And at
 * the shut Geode (2026-12-24): its ore fell out as the card lit up, with no blow.
 */
export function stoppedBy(e: DelveEvent): number | null {
  const sign = e.e === "mech" ? signIn(e) : null;
  return sign !== null && (sign.kind === "stops" || sign.kind === "sticks" || sign.kind === "ring" || sign.kind === "knocks" || (sign.kind === "chips" && "card" in sign.on)) ? sign.foe : null;
}

/** Whom a blow of hers lands on, one that is stopped too; null for any other event. */
export function struckBy(e: DelveEvent): number | null {
  return e.e === "hit" && e.attack && e.target.unit === "enemy" ? (e.target.uid as unknown as number) : stoppedBy(e);
}

/** The blows of a fire that are Wren's own, in the order they land: all but her walls', each of which the log says first (`wallHits`). */
export function herBlows(does: readonly DelveEvent[]): DelveEvent[] {
  let wall: number | null = null;
  return does.filter((e) => {
    if (e.e === "mech" && e.by === COURSE && e.ev === "wallHits") wall = (e.about?.foe as unknown as number | undefined) ?? null;
    const foe = struckBy(e);
    if (foe === null) return false;
    const hers = foe !== wall;
    if (!hers) wall = null;
    return hers;
  });
}

/** What a foe does as it falls, told right after its fall; null for one that only falls. */
export function lastActOf(rest: readonly DelveEvent[], foe: number): FoeSign | null {
  const sign = rest.find((e) => e.e === "mech" && e.by === COURSE), said = sign === undefined ? null : signIn(sign as Mech);
  return said !== null && said.foe === foe && (said.kind === "spear" || said.kind === "topples") ? said : null;
}

/** Whom she lands the blows of a fire on, a blow each. */
const blowsOf = (does: readonly DelveEvent[]): FigureId[] => herBlows(does).map((e) => foeFigure(struckBy(e)!));
/** Whom a fire is done to: those it strikes, else those it marks. */
function onOf(does: readonly DelveEvent[]): FigureId[] {
  const struck = blowsOf(does);
  const marked = does.flatMap((e) => ((e.e === "status" || e.e === "block") && e.unit.unit === "enemy" ? [foeFigure(e.unit.uid)] : []));
  return [...new Set(struck.length > 0 ? struck : marked)];
}
const digsOf = (does: readonly DelveEvent[]): number => {
  const first = does[0];
  return first !== undefined && (isCourse(first, "dug") || isCourse(first, "quiet")) ? first.n : 0;
};

/** The metal of the seam being dug, as its ink, or null in a fight with none. */
function metalOf(at: At): string | null {
  const seam = courseOf(at.before ?? at.obs)?.seam;
  const name = seam === undefined ? undefined : TIER_NAMES[seam.metal];
  return name === undefined ? null : METAL[name];
}

/** The thing that stands which a card is laid on to have it go its last times, and its block: told as it is thrown down, and before that as it goes. */
function jobOf(fired: Mech, card: string, list: Log<DelveEvent>, at: At): { readonly thing: string; readonly spot: Spot } | null {
  if (!(cardData(game, card)?.ops ?? []).some((op) => op.op === "lastJob")) return null;
  const from = list.indexOf(fired) + 1, rest = list.slice(from).flatMap(flat);
  const told = rest.find((e): e is Mech => isCourse(e, "downed")) ?? rest.find((e): e is Mech => isCourse(e, "fired") && e.about?.block === fired.about?.block);
  const thing = cardOf(told?.about?.card, at);
  return told === undefined || thing === null ? null : { thing, spot: spotOf(told, thing) };
}

/** The card in the hand by which a card that dug does what it does elsewhere too (Elbow Grease), or null. */
const greaseOf = (fired: Mech, at: At): string | null => {
  const own = fired.about?.own as { readonly by?: number } | undefined;
  return cardOf(own?.by, at);
};

/** Which of a Work's fires has her put the grease on: the first that is by it, and -1 for none. */
const firstGrease = (fires: ReturnType<typeof firesOf>, at: At): number => fires.findIndex((f) => greaseOf(f.fired, at) !== null);

/** Whether a card's fire only sets it going: what it does comes after this Work (the op's `after`). */
const setsOf = (fired: Mech, card: string): boolean => fired.ev === "fired" && (cardData(game, card)?.ops ?? []).some((op) => op.op === "roll" || ("after" in op && op.after === true));
/** Whether a card's fire is nothing to be seen: it rolls once the row is through, and has stood there since an earlier Work (Runaway Cart: she set it down anew each turn). */
export const waitsOn = (fired: Mech, list: Log<DelveEvent>, at: At): boolean => {
  const card = fired.ev === "fired" ? cardOf(fired.about?.card, at) : null;
  return card !== null && (cardData(game, card)?.ops ?? []).some((op) => op.op === "roll") && firesOf(list).every((f) => f.fired.about?.card !== fired.about?.card || !f.does.some((e) => isCourse(e, "built")));
};
/** Where a card that rolls goes as it does (Runaway Cart), and what stands on its way. */
function rollsOf(fired: Mech, does: readonly DelveEvent[], at: At): NonNullable<Plan["rolls"]> | null {
  const e = does.find((x) => isCourse(x, "rolled") || isCourse(x, "rolledOff")), from = fired.about?.block;
  if (e === undefined || e.e !== "mech" || from === undefined) return null;
  const to = e.ev === "rolled" ? (e.about?.block ?? null) : null, blocks = courseOf(at.before ?? at.obs)?.blocks ?? [];
  return { to, over: blocks.flatMap((b) => ((card) => (b.at <= from || (to !== null && b.at >= to) || card === null ? [] : [{ card, spot: b.at }]))(cardOf(b.stands?.uid, at))) };
}

/** Whom she throws a bone: the first the noise has up as the Work begins, or who sleeps by the seam yet. */
function tossedTo(does: readonly DelveEvent[], at: At): FigureId | "den" | null {
  if (!does.some((e) => e.e === "mech" && e.by === "noise" && e.ev === "bone")) return null;
  const up = at.view.inner.encounter?.enemies.map((e) => e.uid as unknown as number) ?? [], his = noiseOf(at.obs)?.bone?.foes.find((uid) => up.includes(uid));
  return his === undefined ? "den" : foeFigure(his as never);
}

/** The pose beat of a `fired` or an `acted` event of the Work whose events are `list`, or null where nobody knows its card. */
export function playOf(fired: Mech, list: Log<DelveEvent>, at: At): ActBeat | null {
  const fires = firesOf(list);
  const i = fires.findIndex((f) => f.fired === fired);
  const card = cardOf(fired.about?.card, at);
  if (i < 0 || card === null) return null;
  const { does } = fires[i]!;
  const job = jobOf(fired, card, list, at), by = greaseOf(fired, at), rubs = by !== null && firstGrease(fires, at) === i ? LEAD.rubs : 0;
  const spot = job?.spot ?? spotOf(fired, card), digs = digsOf(does), blows = blowsOf(does), sets = setsOf(fired, card);
  const move = moveOf(card, digs > 0, sets), rolls = rollsOf(fired, does, at), tosses = tossedTo(does, at);
  let on = onOf(does);
  if (on.length === 0 && move.stand === "foe") {
    const front = at.view.inner.encounter?.enemies.find((e) => e.hp > 0);
    if (front !== undefined) on = [foeFigure(front.uid)];
  }
  let nth = 1;
  while (fires[i-nth]?.fired.about?.card === fired.about?.card && fires[i-nth]?.fired.ev === fired.ev) nth++;
  const built = fires.slice(0, i+1).some((f) => f.does.some((e) => isCourse(e, "built") && e.about?.card === fired.about?.card));
  const type = move.pieces.some((p) => p.of === "wall" || p.of === "cairn" || p.of === "prop" || p.of === "glow") && move.stand === "block";
  const stood = spot === null || (type && !built && at.view.row.every((l) => l.uid !== (fired.about?.card as unknown as number)));
  const next = fires[i+1], then = next === undefined ? null : cardOf(next.fired.about?.card, at);
  const hers = herBlows(does), last = hers.length === 0 ? -1 : does.lastIndexOf(hers.at(-1)!);
  // What a felled foe sends after her finds her on her way.
  const after = does.slice(last+1), fell = after.findIndex((e) => e.e === "defeated"), sent = fell < 0 ? null : lastActOf(after.slice(fell+1), (after[fell] as Extract<DelveEvent, { readonly e: "defeated" }>).enemy as unknown as number);
  const answered = last >= 0 && sent === null && after.some((e) => e.e === "hit" && e.attack && e.target.unit === "player");
  const plan: Plan = {
    spot, on, blows, ...(answered ? { answered } : {}), digs, sets, nth, stood, ...(does.some((e) => isCourse(e, "thrown") || isCourse(e, "toppled")) ? { falls: true as const } : {}),
    ...(job === null ? {} : { thing: job.thing }), ...(move.pieces.some((p) => p.of === "burns") ? { burns: true as const } : {}), ...(rolls === null ? {} : { rolls }), ...(tosses === null ? {} : { tosses }), ...(by === null ? {} : { by: { card: by, ms: Math.round(paceOf(fires.length) * rubs) } }),
    metal: metalOf(at),
    lead: Math.max(LEAST, Math.round(paceOf(fires.length) * (rubs + (job !== null ? LEAD.pats : nth > 1 ? LEAD.again : stood ? LEAD.tended : move.stand === "foe" || move.stand === "face" ? (i > 0 && rubs === 0 ? LEAD.chained : LEAD.far) : LEAD.block)))),
    then: next === undefined || then === null ? null : { card: then, spot: spotOf(next.fired, then), digs: digsOf(next.does) > 0, sets: setsOf(next.fired, then), on: onOf(next.does)[0] ?? null, ...(firstGrease(fires, at) === i + 1 ? { rubs: true as const } : {}) },
  };
  return { beat: "pose", who: HERO, pose: card, as: "idle", plan };
}
