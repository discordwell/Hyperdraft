// What plays under each page: the train rolling as it does there, and the music over it. A fight has its own, and a boss
// his; fire on the train and the last third of a boss each lay a part of their own over it, and take it away again.

import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { BedAt, PageKind } from "../../../packages/shell/src/game.ts";
import type { BedName } from "../audio/beds.ts";
import { OPENS } from "../audio/score-list.ts";
import { TRACK } from "../audio/track.ts";
import { standsOf } from "../content/keys.ts";
import type { LtObs } from "./shape.tsx";

/** What the page's music follows, as bits of `BedAt.part`. */
export const PART = { fire: 1, late: 2, bossNext: 4, lost: 8, low: 16, comes: 32, rides: 64, coupled: 128 } as const;

/** Under this share of his health a boss is in his last third. */
const LATE = 1 / 3;

/** Whether she is near her end: her bell is heard under the wheels, and her whistle has no breath left. */
export const nearEnd = (o: LtObs): boolean => isLow(o.inner.run.hp, o.inner.run.maxHp);
/** The same of her health as a turn plays out. */
export const isLow = (hp: number, maxHp: number): boolean => hp > 0 && hp * 4 < maxHp;

const roleOf = (kind: string): string | undefined => (game.content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>)[kind]?.role;

export function bedAt(o: LtObs): BedAt {
  const { run, screen } = o.inner;
  // The Hangman hauls a car with a boss's part of its own: he is the larger.
  const boss = screen.view === "encounter" ? screen.enemies.filter((e) => roleOf(e.enemy) === "boss").sort((a, b) => b.maxHp - a.maxHp)[0] : undefined;
  const ahead = run.map?.next.some((id) => run.map!.stops.find((s) => s.id === id)?.kind === LAST_STOP) === true;
  const part =
    (o.fight?.train.flatcars.some((f) => f.card !== null) === true ? PART.coupled : 0) |
    (o.fight?.train.flatcars.some((f) => f.alight !== null) === true ? PART.fire : 0) |
    (boss !== undefined && boss.hp <= boss.maxHp * LATE ? PART.late : 0) |
    (ahead ? PART.bossNext : 0) |
    (screen.view === "over" && screen.result === "lost" ? PART.lost : 0) |
    (nearEnd(o) ? PART.low : 0) |
    // He draws up on the first turn, and by the second he has long been there. One in the sky has no wheels to be heard.
    (screen.view === "encounter" && boss !== undefined && screen.turn === 1 && standsOf(boss.enemy)?.on !== "sky" ? PART.comes : 0) |
    (boss?.enemy.startsWith("devil") === true && standsOf(boss.enemy)?.on !== "rails" ? PART.rides : 0);
  return { act: run.act, boss: boss !== undefined, part };
}

const has = (at: BedAt, part: number): boolean => ((at.part ?? 0) & part) !== 0;

/** The first of each is the page's ground, and plays on until the next page's is there. */
export function bedsUnder(page: PageKind, at: BedAt): readonly BedName[] {
  const low = has(at, PART.low) ? (["bell.low"] as const) : [];
  switch (page) {
    case "title":
    case "newRun":
      return ["roll.near", TRACK];
    case "run":
      return ["roll.far", TRACK];
    case "service":
    case "rest":
      return ["roll.stands", TRACK];
    case "reward":
      // She stands beside what the fight paid: her steam, and no wheel of hers.
      return ["roll.stands", TRACK, ...(has(at, PART.low) ? (["bell.rests"] as const) : [])];
    case "fight":
      if (at.boss) return ["roll.near", "boss", ...(has(at, PART.comes) ? [has(at, PART.rides) ? ("roll.rides" as const) : ("roll.comes" as const)] : []), ...(has(at, PART.fire) ? (["fire-boss"] as const) : []), ...(has(at, PART.late) ? (["boss-late"] as const) : []), ...low];
      return ["roll.near", "fight", ...(has(at, PART.fire) ? (["fire"] as const) : []), ...low];
    case "ending":
      return has(at, PART.lost) ? ["roll.wind"] : ["roll.stands", "won"];
  }
}

/**
 * What plays where a page has the track: the whole of it, or its first bars (`OPENS`) until the whole is `here`, as of the
 * next page she comes to. Regression (a first visit filmed on the owner's line, 2026-12-24): the track, 2.5 MB and 19 s of
 * that line, was not heard before the first fight, and came side by side with all that is seen by.
 */
export function trackOn(here: () => boolean): (page: PageKind) => BedName {
  let on: PageKind | null = null, plays: BedName = TRACK;
  return (page) => {
    if (page !== on) plays = here() ? TRACK : OPENS.id;
    on = page;
    return plays;
  };
}

/**
 * What to have ready: from the chart, the fight that may be next; in a fight, the parts that may come into it. Nothing burns
 * before a carriage is coupled: `fire`, 260 KB, had the line before the first hand's cards (a first visit filmed, 2026-12-24).
 */
export function bedsAhead(page: PageKind, at: BedAt): readonly BedName[] {
  if (page === "fight") return at.boss ? ["boss-late", "fire-boss"] : [...(has(at, PART.coupled) ? (["fire"] as const) : []), "roll.far"];
  return has(at, PART.bossNext) ? ["roll.near", at.act === 3 ? "roll.rides" : "roll.comes", "boss"] : ["roll.near", "fight"];
}
