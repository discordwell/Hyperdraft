// What is said over a lost run (end.tsx): the one thing that would have kept her up, or the thing that brought her down,
// and only what the run itself proves. `roadAfter` keeps, as the run is played, what of an act its last page can no longer
// see: the Rest she went past, the shop she left with coin, the fight that took half of her.

import { capitalize } from "../../../packages/core/src/index.ts";
import { numberWord } from "../mechanics/line/words.ts";
import type { Left } from "./counted.ts";
import { heldWords } from "./counted.ts";
import type { SkateObs } from "./shape.tsx";

/** An act so far: the health she went past its last Rest with, at half of it or less; whether she went by a shop with coin to spend; the fight she never got over, with what it took; her health as the fight she is in began; and the stops where the place's own trick came off, for the map. */
export type Road = { readonly act: number; readonly rest: number | null; readonly shop: boolean; readonly hard: { readonly name: string; readonly took: number } | null; readonly from: number | null; readonly came: readonly string[] };
export const NEW_ROAD: Road = { act: 0, rest: null, shop: false, hard: null, from: null, came: [] };

/** The coin that makes a shop worth going to, and the coin that is a shame to fall with. */
const WORTH_A_SHOP = 200;
const TOO_MUCH = 300;

type Step = { readonly key: unknown; readonly before: SkateObs; readonly after: SkateObs; /** Whether the place's trick was done in it. */ readonly came?: boolean };

export function roadAfter(step: Step, was: Road): Road {
  const { before: b, after: a } = step;
  let r: Road = b.run.act === was.act ? was : { ...was, act: b.run.act, rest: null, shop: false, came: [] };
  const { hp, maxHp, gold } = b.run;
  const map = b.run.map;
  const to = a.run.map?.at ?? null;
  // The fight she stands in is the stop she stood at as the step began, or came to in it.
  const at = b.screen.view === "encounter" ? (map?.at ?? null) : to;
  if (step.came === true && at !== null && !r.came.includes(at)) r = { ...r, came: [...r.came, at] };
  if (map !== undefined && a.run.act === b.run.act && to !== null && to !== map.at) {
    const kindOf = (id: unknown): string | undefined => map.stops.find((s) => s.id === id)?.kind as string | undefined;
    const went = kindOf(to);
    const open = map.next.map(kindOf);
    if (went === "rest") r = { ...r, rest: null };
    else if (open.includes("rest") && hp * 2 <= maxHp) r = { ...r, rest: hp };
    if (went !== "shop" && open.includes("shop") && gold >= WORTH_A_SHOP) r = { ...r, shop: true };
  }
  if (b.screen.view === "fence" && a.screen.view !== "fence" && a.run.gold >= WORTH_A_SHOP) r = { ...r, shop: true };
  const fought = b.screen.view === "encounter" ? b.screen : null;
  if (fought === null && a.screen.view === "encounter") r = { ...r, from: a.run.hp };
  if (fought !== null && a.screen.view !== "encounter" && a.screen.view !== "over") {
    const took = (r.from ?? hp) - a.run.hp;
    const most = [...fought.enemies].sort((x, y) => y.maxHp - x.maxHp)[0];
    if (took * 2 >= a.run.maxHp && most !== undefined) r = { ...r, hard: { name: most.name, took } };
    r = { ...r, from: null };
  }
  if (a.screen.view !== "encounter" && a.screen.view !== "over" && a.run.hp * 2 > a.run.maxHp) r = { ...r, hard: null };
  return r;
}

/** "The Receiver" inside a sentence. */
const inside = (name: string): string => name.replace(/^The /, "the ");

/** What is said of a lost run, the first of these that is so; null where none is. `step` is the one that lost it, `left` the boss that stood over her. */
export function hindsight(step: Step, left: Left | null, road: Road): string | null {
  const { before: b, after: a } = step;
  if (a.screen.view !== "over" || a.screen.result === "won") return null;
  // She was holding what wins it: that is said already, and is the line.
  if (left === null || heldWords(left) === null || left.line < left.hp) {
    const ends = b.turn?.ends ?? [];
    const lost = ends.find((e) => e.key === step.key);
    const other = lost?.after == null ? undefined : ends.find((e) => e !== lost && e.after !== null && e.after.takes < b.run.hp);
    if (other?.kind === "ride") return "Riding on was the one. You'd still be up.";
    if (other?.kind === "land") {
      const on = b.screen.view === "encounter" ? b.screen.enemies.find((e) => (e.uid as number) === other.foe)?.name : undefined;
      if (on !== undefined) return `Landing on ${inside(on)} was the one. You'd still be up.`;
    }
    const chance = a.chance ?? null;
    if (chance !== null && chance.card !== null) return `You still had ${chance.card}.`;
    if (chance !== null && chance.block !== null) return `${capitalize(numberWord(chance.block))} more Block and you're still up.`;
  }
  if (road.rest !== null) return `You went right past a Rest on ${road.rest} health.`;
  if (road.shop && a.run.gold >= TOO_MUCH) return `You went past a Shop with ${a.run.gold} coin.`;
  if (road.hard !== null) return `${road.hard.name} had ${road.hard.took} health off you.`;
  return null;
}

/** Read back from a save, each part checked. */
export function roadRead(raw: unknown): Road {
  const x = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Record<keyof Road, unknown>>;
  const hard = x.hard as { readonly name?: unknown; readonly took?: unknown } | null | undefined;
  const num = (v: unknown): number | null => (typeof v === "number" ? v : null);
  return { act: num(x.act) ?? 0, rest: num(x.rest), shop: x.shop === true, hard: typeof hard?.name === "string" && typeof hard.took === "number" ? { name: hard.name, took: hard.took } : null, from: num(x.from), came: Array.isArray(x.came) ? x.came.filter((id): id is string => typeof id === "string") : [] };
}
