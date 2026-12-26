// What a foe's blow does to the walls it meets (2.5, 2.8): how much each takes, whether it breaks or lies flat, and what
// it does back. A blow at Wren goes through them from the one nearest the foes (index.ts `beforeBlock`); one that comes
// down on a wall's own block strikes that wall alone (course/foes, 2026-12-22).

import type { CardUid, EncSim, EnemyUid, LandedOnYou } from "../../../../packages/core/src/index.ts";
import { emitMech } from "../../../../packages/core/src/index.ts";
import type { Built, CourseCardData, CourseState, CourseTuning, WallStruck } from "../types.ts";
import { COURSE } from "../types.ts";
import { cardData, dataFn } from "./data.ts";
import { getsUp } from "./deals.ts";
import { onCourse } from "./ops/counts.ts";
import { gapsOf, mark, rowMarks } from "./ops/marks.ts";
import { falls, gained, hitBacks, unbattered } from "./ops/walls.ts";
import { cardName, coursePort, emitAbout, hitOutside } from "./port.ts";
import { sizeAt, standingTier } from "./tiers.ts";
import { courseTuning } from "./tuning.ts";

/** One wall takes a blow of `amount`, `times` as hard. Its health and block change now; what it did is told once the blow has landed (`tellWalls`). */
export function strikeWall(es: EncSim, c: CourseState, w: Built, amount: number, times: number, by: EnemyUid): WallStruck {
  const t = courseTuning(es.game);
  const d = dataFn(es.game)(w.card);
  const took = Math.min(w.health, amount * times);
  // Is That All? (2026-12-24): what the hit would take is what the wall gains, and none is taken.
  const gains = took * (rowMarks(c).packs ?? 0);
  w.health += gains > 0 ? gains : -took;
  // A3 r1 S16 `bites` (Shale Wall): the foe whose hit the wall takes gains the status, sized at the tier the wall last fired at.
  const bites = d.wall!.bites !== undefined && took > 0 ? { status: d.wall!.bites.status, n: sizeAt(t, d.wall!.bites.stacks, standingTier(w)) } : null;
  const fell = w.health > 0 ? null : wallLeaves(d, t) ? "broke" : "flat";
  if (fell !== null) w.flat = true;
  if (fell === "broke") c.built = c.built.filter((b) => b !== w);
  return { uid: w.uid, at: w.at, took, times, by, bites, ...(d.wall!.turns === true && took > 0 ? { turns: true as const } : {}), fell, gains };
}

/**
 * A hit strikes the walls (2.5, 2.8): the standing wall nearest the foes first; a battering hit strikes them `times` as
 * hard. `past`, a hit that reaches past walls, meets only those a Gatepost stands left of, and none meets those of `unmet`. A wall at no health lies flat
 * and keeps its block, or under `wallFlat` "leaves" leaves the course (a spike that is a wall always keeps its block).
 * Returns what passes them, and each wall struck, told once the hit has landed (`tellWalls`); the walls' health and
 * blocks change now, so the hit's next blow meets them as they are.
 */
export function strikeWalls(es: EncSim, c: CourseState, amount: number, batter: number, past: boolean, by: EnemyUid, unmet: readonly number[] = []): { readonly pass: number; readonly struck: readonly WallStruck[] } {
  let pass = amount;
  const struck: WallStruck[] = [];
  const walls = c.built.filter((b) => onCourse(b) && b.health > 0 && !c.unmet?.includes(b.uid) && !unmet.includes(b.uid) && cardData(es.game, b.card)?.wall !== undefined).sort((a, b) => b.at - a.at);
  for (const w of walls) {
    if (pass <= 0) break;
    // A3 r1 S19: a Gatepost to its left has a batter hit strike this wall as a plain one, and a hit that reaches past
    // walls meet it (ops/walls.ts `unbattered`).
    const posted = unbattered(c, dataFn(es.game), w.at);
    if (past && !posted) continue;
    const hit = strikeWall(es, c, w, pass, posted ? 1 : batter, by);
    pass -= Math.ceil(hit.took / hit.times);
    struck.push(hit);
  }
  return { pass: Math.max(0, pass), struck };
}

/** The walls a foe's hit struck, told after the hit: what each took, the status it gave the foe, whether it lies flat or leaves; then what strikes the foe back. */
export function tellWalls(es: EncSim, c: CourseState, struck: readonly WallStruck[]): void {
  for (const w of struck) tellStruck(es, c, w);
  // Bounce Back (2026-12-22): the hit is hit back once, however many walls it went through, a wall's last hit too. A foe
  // felled so does no more: core's attack stops at the hit under way.
  const by = struck[0]?.by;
  if (by === undefined) return;
  for (const back of hitBacks(c, dataFn(es.game), courseTuning(es.game), struck.map((w) => w.at))) hitOutside(es, c, by, back);
}

/**
 * A foe's hit has fallen into a gap (Burn That Bridge, 2026-12-24): told, and the foe is hit once for each bridge burnt, the
 * first time a hit of its own falls there. A foe felled so does no more: core's attack stops at the hit under way.
 */
export function tellGap(es: EncSim, c: CourseState, hit: LandedOnYou): void {
  const [first] = gapsOf(c);
  if (first === undefined || hit.source.src !== "enemy") return;
  const by = hit.source.enemy;
  emitAbout(es, "bridged", hit.amount, { card: first.card, block: first.block, foe: by });
  const due = gapsOf(c).filter((g) => !g.hit.includes(by));
  mark(c, { gaps: gapsOf(c).map((g) => (g.hit.includes(by) ? g : { ...g, hit: [...g.hit, by] })) });
  for (const g of due) if (es.enc.enemies.some((e) => e.uid === by)) hitOutside(es, c, by, { card: g.card, block: g.block, width: 1, laid: false, edge: false, amount: g.size });
}

function tellStruck(es: EncSim, c: CourseState, w: WallStruck): void {
  const about = { card: w.uid, block: w.at };
  const wall = w.gains > 0 ? c.built.find((b) => b.uid === w.uid) : undefined;
  // A battered wall says why it took more than the hit line's share for the walls (T5 r4 looker-screen S28: "takes 24"
  // beside "12 taken by your walls").
  // It carries its about as every other wall event does (LN38), so a screen knows which wall took the batter.
  if (wall !== undefined) gained(c, dataFn(es.game), coursePort(es), wall, w.gains, w.by);
  else if (w.times > 1) emitMech(es, COURSE, "walled", w.took, () => `${cardName(es, w.uid)} on block ${w.at + 1} takes ${w.took}: a battering hit of ${Math.ceil(w.took / w.times)} strikes a wall ${w.times === 2 ? "twice" : `${w.times} times`} as hard.`, { card: w.uid as CardUid, block: w.at });
  else emitAbout(es, "walled", w.took, about);
  if (w.bites !== null) coursePort(es).status(w.by, w.bites.status, w.bites.n, w.uid);
  // Swinging Gate (2026-12-24): its other hits of this turn land all the same, and it acts no second time (core `enemyPhase`).
  if (w.turns === true) sendsBack(es, w);
  if (w.fell === "broke" && !getsUp(es, c, w)) {
    // It leaves: narrated as leaving, never as lying flat (T5 r2 looker-rules F5).
    emitAbout(es, "broke", 1, about);
    falls(c, dataFn(es.game), coursePort(es), { uid: w.uid, card: es.run.deck[w.uid as CardUid]!.card });
  } else if (w.fell === "flat") emitAbout(es, "flat", 1, about);
}

/** The foe that hit the wall goes to the end of the line, but one that is there already, or stands in none (course/foes `line`). */
function sendsBack(es: EncSim, w: WallStruck): void {
  const port = coursePort(es), line = port.foesAsk!.line("farthest", -1, -1);
  if (!line.includes(w.by) || line.at(-1) === w.by) return;
  port.sendBack(w.by);
  emitAbout(es, "sentBack", 1, { card: w.uid, block: w.at, foe: w.by });
}

/**
 * What a wall does at no health (2.5): a spike that is a wall lies flat; another wall by its own `fall` (A3 r1 S16: Turf
 * Wall "flat"), else by the tuning's `wallFlat` ("leaves" to the discard pile; "flat" and "open" lie flat).
 */
function wallLeaves(d: CourseCardData, t: CourseTuning): boolean {
  if (d.kind === "spike") return false;
  return (d.wall?.fall ?? (t.wallFlat === "leaves" ? "leaves" : "flat")) === "leaves";
}
