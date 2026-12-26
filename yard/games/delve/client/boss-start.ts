// A way to set out at a boss (2026-12-23, asked for so, for The King; every new boss has his since 2026-12-24): the page of
// `?variant=king` lays out three packs (content/boss-decks.ts), and a press on one stands her before The King's hall with it,
// on Hard. He waits there behind his men; at `?variant=king-house` and `?variant=king-gold` he comes the other two ways
// (content/act3/ways.ts), to the same packs. `BOSS_PAGES` has them all: a boss's row there is his whole page. Each is one of
// the shell's starts (`Engine.starts`): for looking and trying, it counts in no row of wins, it is written nowhere, and the
// run she has under way stays as it was. A reload opens the same start again.

import type { ActNo, CaseId, EnemyId, FlagId, GameState, MapState, MapStop, StopId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, cardId, createLog, dealOnEntry, enemyId, ensureMap, flagId, newRun, relicId, seed } from "../../../packages/core/src/index.ts";
import { IDS as ACT_ONE } from "../content/act1/index.ts";
import { fightsIn } from "../content/act2/fights.ts";
import { act3FightId } from "../content/act3/fights.ts";
import type { KingsWay } from "../content/act3/ways.ts";
import { KING_COMES } from "../content/act3/ways.ts";
import type { BossDeck } from "../content/boss-decks.ts";
import { ACT_ONE_DECKS, ACT_TWO_DECKS, KING_DECKS } from "../content/boss-decks.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { game } from "../content/index.ts";
import { KIT } from "../content/kit.ts";
import type { Hour } from "./plan.ts";
import type { DelveObs, DelveState, Place } from "./shape.tsx";

/** A boss's own page: who waits, where, and the packs she can come to him with. */
export type BossPage = {
  /** The name it goes by in its address: `?variant=king`. */
  readonly page: string;
  readonly act: ActNo;
  readonly fight: CaseId;
  /** Whose figure stands on the page. */
  readonly foe: EnemyId;
  /** The room he waits in, as his fight has it. */
  readonly place: Place;
  readonly hour: Hour;
  readonly title: string;
  /** Him, or it. */
  readonly whom: "him" | "it";
  readonly line: string;
  /** Where a pack stands her, after "before". */
  readonly before: string;
  readonly decks: readonly BossDeck[];
};

const kingPage = (way: KingsWay): string => (way === "men" ? "king" : `king-${way}`);
const AIR = fightsIn("boss").find((f) => f.key === "a2.boss.air")!.id;
const GEODE = fightsIn("boss").find((f) => f.key === "a2.boss.geode")!.id;
export const BOSS_PAGES: readonly BossPage[] = [
  ...KING_COMES.map(({ way, fight }): BossPage => ({ page: kingPage(way), act: 3, fight, foe: enemyId("delve_stowe"), place: "hall", hour: { gone: 0, round: "place", fight: act3FightId(20) }, title: "The King", whom: "him", line: "The last fight, on Hard. Pick a pack.", before: "The King's hall", decks: KING_DECKS })),
  { page: "boss-badger", act: 1, fight: ACT_ONE.badger, foe: enemyId("delve_badger"), place: "fell", hour: { gone: 1, round: "cave", deep: 6, fight: ACT_ONE.badger }, title: "The Badger", whom: "him", line: "The end of Act 1, on Hard. Pick a pack.", before: "his sett", decks: ACT_ONE_DECKS },
  { page: "boss-adder", act: 1, fight: ACT_ONE.adder, foe: enemyId("delve_adder"), place: "fell", hour: { gone: 1, round: "cave", deep: 6, fight: ACT_ONE.adder }, title: "The Adder", whom: "it", line: "The end of Act 1, on Hard. Pick a pack.", before: "the hole in the mountain", decks: ACT_ONE_DECKS },
  { page: "boss-air", act: 2, fight: AIR, foe: enemyId("delve_toad"), place: "salt", hour: { gone: 0, round: "place", fight: AIR }, title: "The Gas Toad", whom: "it", line: "The end of Act 2, on Hard. Pick a pack.", before: "its cave", decks: ACT_TWO_DECKS },
  { page: "boss-geode", act: 2, fight: GEODE, foe: enemyId("delve_geode"), place: "salt", hour: { gone: 0, round: "place", fight: GEODE }, title: "The Geode", whom: "it", line: "The end of Act 2, on Hard. Pick a pack.", before: "it", decks: ACT_TWO_DECKS },
];

export const startName = (b: BossPage, d: BossDeck): string => `${b.page}-${d.id}`;
/** The flag a run from here is known by, whatever page it comes to. No fight and no picture reads it. */
const markOf = (name: string): FlagId => flagId(`delve_from_${name.replaceAll("-", "_")}`);
/** Every start there is. */
const STARTS = BOSS_PAGES.flatMap((boss) => boss.decks.map((deck) => ({ boss, deck, name: startName(boss, deck) })));

export const packName = (d: BossDeck): string => DECK_KINDS.find((k) => k.id === d.kind)!.name;

/** A card of a pack by its key: which it is, and its tier. */
export function cardOf(key: string): { readonly id: string; readonly tier: number } {
  const plain = key.replace(/\++$/, "");
  return { id: `delve_${plain}`, tier: (game.content.tuning.starterTier ?? 0) + key.length - plain.length };
}

/** The way through the act's plan with the most of the fights the run was in. */
function wayOf(map: Pick<MapState, "stops">, fought: ReadonlySet<string>): readonly MapStop[] {
  const best = new Map<StopId, { readonly worth: number; readonly way: readonly MapStop[] }>();
  const better = (all: readonly { readonly worth: number; readonly way: readonly MapStop[] }[]) => all.reduce((a, b) => (b.worth > a.worth ? b : a));
  for (const s of [...map.stops].sort((a, b) => b.row - a.row)) {
    const on = s.to.flatMap((id) => best.get(id) ?? []);
    best.set(s.id, { worth: (s.case !== null && fought.has(s.case) ? 1 : 0) + (on.length === 0 ? 0 : better(on).worth), way: [s, ...(on.length === 0 ? [] : better(on).way)] });
  }
  const first = Math.min(...map.stops.map((s) => s.row));
  return better(map.stops.filter((s) => s.row === first).map((s) => best.get(s.id)!)).way;
}

/** What she comes to a fight with, and the fights that lie behind her where the act's map has them. */
export type Came = Pick<BossDeck, "cards" | "keepsakes" | "kit" | "fought" | "gold" | "health">;

/** On Hard, before this fight of the act on the map this seed deals, everything on the way to it behind her; null where the map has no such fight. A boss is always there. */
export function standsBefore(n: number, name: string, act: ActNo, fight: CaseId, d: Came): DelveState | null {
  const deck = d.cards.map(cardOf).map((c) => ({ card: cardId(c.id), upgraded: false, tier: c.tier }));
  const began = newRun(game, { seed: seed(n >>> 0), difficulty: "hard", profile: NEW_PROFILE, deck, relics: d.keepsakes.map((k) => relicId(`delve_${k}`)), flags: [markOf(name), ...d.kit.map((p) => KIT[p])] });
  const boss = game.content.cases[fight]!.tier === "boss";
  const inner: GameState = !boss ? began : { ...began, run: { ...began.run, deal: { last: [], ...began.run.deal, places: { ...began.run.deal?.places, [act]: { ...began.run.deal?.places[act], boss: fight } } } } };
  const run = inner.run;
  run.act = act;
  run.hp = d.health;
  run.gold = d.gold;
  delete run.map;
  const map = ensureMap({ game, state: inner, log: createLog(false) });
  const way = wayOf(map, new Set([...d.fought, ...(boss ? [] : [fight])]));
  const at = boss ? way.length - 1 : way.findIndex((s) => s.case === fight);
  if (at < 0) return null;
  const stop = way[at]!;
  if (boss && stop.kind !== LAST_STOP) throw new Error(`boss-start.ts: the way through the act ends on ${stop.id}, a ${stop.kind}`);
  for (const s of way.slice(0, at)) {
    map.at = s.id;
    map.taken.push(s.id);
    if (game.content.map!.kinds[s.kind]?.dealt === "entered" && s.case === null) map.dealt = { ...map.dealt, [s.id]: dealOnEntry(game, run, map, s)! };
    for (const o of map.stops) if (o.row === s.row && o.id !== s.id) map.passed.push(o.id);
  }
  run.day = stop.row + 1;
  inner.screen = { screen: "board" };
  return { inner, row: [] };
}

/** Hard, his act, the bunk behind her and him the one way on, with this pack. */
export const beforeBoss = (n: number, b: BossPage, d: BossDeck): DelveState => standsBefore(n, startName(b, d), b.act, b.fight, d)!;

/** The game's starts at a boss, by the names the page's address says (`?start=king-walls`). */
export const BOSS_STARTS: Readonly<Record<string, (n: number) => DelveState>> = Object.fromEntries(STARTS.map(({ name, boss, deck }) => [name, (n: number) => beforeBoss(n, boss, deck)]));

/** The start a run came from, or null for every other run. */
export function startOf(o: DelveObs | null): { readonly name: string; readonly boss: BossPage } | null {
  return o === null ? null : (STARTS.find((s) => o.inner.run.flags.some((f) => (f as string) === (markOf(s.name) as string))) ?? null);
}

/** Whose page this address opens, or null at every other address; and the way off it to the game's own title. */
export function bossAsked(): BossPage | null {
  const asked = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("variant");
  return BOSS_PAGES.find((b) => b.page === asked) ?? null;
}
export function leaveBoss(): void {
  const url = new URL(location.href);
  url.searchParams.delete("variant");
  history.replaceState(history.state, "", url);
}
