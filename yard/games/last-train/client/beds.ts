// What plays under each page: the train rolling as it does there (audio/roll.ts), and the song over it (tune.ts).

import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { BedAt, PageKind } from "../../../packages/shell/src/game.ts";
import type { ROLL } from "../audio/roll.ts";
import { standsOf } from "../content/keys.ts";
import { comingIn, fightOf } from "./arrival.ts";
import type { LtObs, Model } from "./shape.tsx";
import type { Boss, Stands } from "./tune.ts";

export type BedName = keyof typeof ROLL | "songs";

/** What the page's wheels follow, as bits of `BedAt.part`. */
const PART = { bossNext: 4, lost: 8, low: 16, comes: 32, rides: 64 } as const;

/** Whether she is near her end: her bell is heard under the wheels, and her whistle has no breath left. */
export const nearEnd = (o: LtObs): boolean => isLow(o.inner.run.hp, o.inner.run.maxHp);
/** The same of her health as a turn plays out. */
export const isLow = (hp: number, maxHp: number): boolean => hp > 0 && hp * 4 < maxHp;

const roleOf = (kind: string): string | undefined => (game.content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>)[kind]?.role;

/** The act's boss in the fight on the page. The Hangman hauls a car with a boss's part of its own: he is the larger. */
function bossOn(o: LtObs) {
  const { screen } = o.inner;
  return screen.view === "encounter" ? screen.enemies.filter((e) => roleOf(e.enemy) === "boss").sort((a, b) => b.maxHp - a.maxHp)[0] : undefined;
}
const isDevil = (enemy: string): boolean => enemy.startsWith("devil");
const bossNext = ({ run }: LtObs["inner"]): boolean => run.map?.next.some((id) => run.map!.stops.find((s) => s.id === id)?.kind === LAST_STOP) === true;

export function bedAt(o: LtObs): BedAt {
  const { run, screen } = o.inner, boss = bossOn(o);
  const part =
    (bossNext(o.inner) ? PART.bossNext : 0) |
    (screen.view === "over" && screen.result === "lost" ? PART.lost : 0) |
    (nearEnd(o) ? PART.low : 0) |
    // He draws up on the first turn, and by the second he has long been there. One in the sky has no wheels to be heard.
    (screen.view === "encounter" && boss !== undefined && screen.turn === 1 && standsOf(boss.enemy)?.on !== "sky" ? PART.comes : 0) |
    (boss !== undefined && isDevil(boss.enemy) && standsOf(boss.enemy)?.on !== "rails" ? PART.rides : 0);
  return { act: run.act, boss: boss !== undefined, part };
}

/** Where the songs take the page to stand, and how long the wheels of a boss are heard coming, ms: no song is heard until he is beside her. */
export function songAt(o: LtObs, m: Pick<Model, "shell">): Omit<Stands, "page"> & { readonly comes: number } {
  const { run, screen } = o.inner, boss = bossOn(o);
  const whose = (devil: boolean): Boss => (devil ? "devil" : "other");
  return {
    fight: screen.view === "encounter" ? fightOf(m, run.day) : null,
    boss: boss === undefined ? null : whose(isDevil(boss.enemy)),
    lost: screen.view === "over" && screen.result === "lost",
    nears: bossNext(o.inner) ? whose(run.act === 3) : null,
    comes: screen.view === "encounter" && has(bedAt(o), PART.comes) ? (comingIn(m, screen, run.day)?.beside ?? 0) : 0,
  };
}

const has = (at: BedAt, part: number): boolean => ((at.part ?? 0) & part) !== 0;

/** The first of each is the page's ground, and plays on until the next page's is there. */
export function bedsUnder(page: PageKind, at: BedAt): readonly BedName[] {
  const low = has(at, PART.low);
  switch (page) {
    case "title":
    case "newRun":
      return ["roll.near", "songs"];
    case "run":
      return ["roll.far", "songs"];
    case "service":
    case "rest":
      return ["roll.stands", "songs"];
    case "reward":
      // She stands beside what the fight paid: her steam, and no wheel of hers.
      return ["roll.stands", "songs", ...(low ? (["bell.rests"] as const) : [])];
    case "fight":
      return ["roll.near", "songs", ...(at.boss && has(at, PART.comes) ? [has(at, PART.rides) ? ("roll.rides" as const) : ("roll.comes" as const)] : []), ...(low ? (["bell.low"] as const) : [])];
    case "ending":
      return has(at, PART.lost) ? ["roll.wind"] : ["roll.stands", "songs"];
  }
}

/** What of the train to have drawn for the pages ahead. */
export function bedsAhead(page: PageKind, at: BedAt): readonly BedName[] {
  if (page === "fight") return ["roll.far", "roll.stands"];
  return has(at, PART.bossNext) ? ["roll.near", at.act === 3 ? "roll.rides" : "roll.comes"] : ["roll.near"];
}
