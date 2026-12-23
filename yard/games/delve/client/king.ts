// A way to set out at the last fight (2026-12-23, asked for so): the page of `?variant=king` lays out three packs
// (content/king-decks.ts), and a press on one stands her before The King's hall with it, on Hard. It is one of the shell's
// starts (`Engine.starts`): for looking and trying, it counts in no row of wins, it is written nowhere, and the run she has
// under way stays as it was. A reload opens the same start again.

import type { FlagId, GameState, MapState, MapStop, StopId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, cardId, createLog, dealOnEntry, ensureMap, flagId, newRun, relicId, seed } from "../../../packages/core/src/index.ts";
import { act3FightId } from "../content/act3/fights.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { game } from "../content/index.ts";
import type { KingDeck } from "../content/king-decks.ts";
import { KING_DECKS } from "../content/king-decks.ts";
import { KIT } from "../content/kit.ts";
import type { DelveObs, DelveState } from "./shape.tsx";

/** The name the page goes by in its address: `?variant=king`. */
export const KING_PAGE = "king";
export const kingStart = (d: KingDeck): string => `${KING_PAGE}-${d.id}`;
/** The flag a run from here is known by, whatever page it comes to. No fight and no picture reads it. */
const markOf = (d: KingDeck): FlagId => flagId(`delve_from_king_${d.id}`);

export const packName = (d: KingDeck): string => DECK_KINDS.find((k) => k.id === d.kind)!.name;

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

/** Hard, the last act, the bunk behind her and The King's hall the one way on, with this pack. */
export function beforeKing(n: number, d: KingDeck): DelveState {
  const deck = d.cards.map(cardOf).map((c) => ({ card: cardId(c.id), upgraded: false, tier: c.tier }));
  const inner: GameState = newRun(game, { seed: seed(n >>> 0), difficulty: "hard", profile: NEW_PROFILE, deck, relics: d.keepsakes.map((k) => relicId(`delve_${k}`)), flags: [markOf(d), ...d.kit.map((p) => KIT[p])] });
  const run = inner.run;
  run.act = 3;
  run.hp = d.health;
  run.gold = d.gold;
  delete run.map;
  const map = ensureMap({ game, state: inner, log: createLog(false) });
  const way = wayOf(map, new Set(d.fought.map((k) => act3FightId(k) as string)));
  const last = way.at(-1)!;
  if (last.kind !== LAST_STOP) throw new Error(`king.ts: the way through the act ends on ${last.id}, a ${last.kind}`);
  for (const s of way.slice(0, -1)) {
    map.at = s.id;
    map.taken.push(s.id);
    if (game.content.map!.kinds[s.kind]?.dealt === "entered" && s.case === null) map.dealt = { ...map.dealt, [s.id]: dealOnEntry(game, run, map, s)! };
    for (const o of map.stops) if (o.row === s.row && o.id !== s.id) map.passed.push(o.id);
  }
  run.day = last.row + 1;
  inner.screen = { screen: "board" };
  return { inner, row: [] };
}

/** The game's starts at the last fight, by the names the page's address says (`?start=king-walls`). */
export const KING_STARTS: Readonly<Record<string, (n: number) => DelveState>> = Object.fromEntries(KING_DECKS.map((d) => [kingStart(d), (n: number) => beforeKing(n, d)]));

/** The start a run came from, by its name, or null for every other run. */
export function kingStartOf(o: DelveObs | null): string | null {
  const d = o === null ? undefined : KING_DECKS.find((x) => o.inner.run.flags.some((f) => (f as string) === (markOf(x) as string)));
  return d === undefined ? null : kingStart(d);
}

/** Whether this page was opened at the last fight's own address, and the way off it to the game's own title. */
export const kingAsked = (): boolean => typeof location !== "undefined" && new URLSearchParams(location.search).get("variant") === KING_PAGE;
/** The alternate frame study. It is deliberately a query switch so the ordinary page remains unchanged. */
export const frameAsked = (): boolean => {
  if (typeof location === "undefined") return false;
  const q = new URLSearchParams(location.search);
  return q.get("look") === "frame" || q.get("variant") === "frame";
};
export function leaveKing(): void {
  const url = new URL(location.href);
  url.searchParams.delete("variant");
  history.replaceState(history.state, "", url);
}
