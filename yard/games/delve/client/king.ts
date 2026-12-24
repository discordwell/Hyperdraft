// A way to set out at the last fight (2026-12-23, asked for so): the page of `?variant=king` lays out three packs
// (content/king-decks.ts), and a press on one stands her before The King's hall with it, on Hard. He waits there behind his
// men; at `?variant=king-house` and `?variant=king-gold` he comes the other two ways (content/act3/ways.ts), to the same
// packs. It is one of the shell's starts (`Engine.starts`): for looking and trying, it counts in no row of wins, it is
// written nowhere, and the run she has under way stays as it was. A reload opens the same start again.

import type { FlagId, GameState, MapState, MapStop, StopId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, cardId, createLog, dealOnEntry, ensureMap, flagId, newRun, relicId, seed } from "../../../packages/core/src/index.ts";
import { act3FightId } from "../content/act3/fights.ts";
import type { KingComes, KingsWay } from "../content/act3/ways.ts";
import { KING_COMES } from "../content/act3/ways.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { game } from "../content/index.ts";
import type { KingDeck } from "../content/king-decks.ts";
import { KING_DECKS } from "../content/king-decks.ts";
import { KIT } from "../content/kit.ts";
import type { DelveObs, DelveState } from "./shape.tsx";

/** The name the page of a way he comes goes by in its address: `?variant=king`, `?variant=king-house`. */
export const kingPage = (way: KingsWay): string => (way === "men" ? "king" : `king-${way}`);
export const kingStart = (d: KingDeck, way: KingsWay): string => `${kingPage(way)}-${d.id}`;
/** The flag a run from here is known by, whatever page it comes to. No fight and no picture reads it. */
const markOf = (d: KingDeck, way: KingsWay): FlagId => flagId(`delve_from_${kingStart(d, way).replaceAll("-", "_")}`);
/** Every start there is. */
const STARTS = KING_COMES.flatMap((comes) => KING_DECKS.map((deck) => ({ comes, deck, name: kingStart(deck, comes.way) })));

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

/** Hard, the last act, the bunk behind her and The King's hall the one way on, with this pack; he comes as `comes` has it. */
export function beforeKing(n: number, d: KingDeck, comes: KingComes): DelveState {
  const deck = d.cards.map(cardOf).map((c) => ({ card: cardId(c.id), upgraded: false, tier: c.tier }));
  const began = newRun(game, { seed: seed(n >>> 0), difficulty: "hard", profile: NEW_PROFILE, deck, relics: d.keepsakes.map((k) => relicId(`delve_${k}`)), flags: [markOf(d, comes.way), ...d.kit.map((p) => KIT[p])] });
  const inner: GameState = { ...began, run: { ...began.run, deal: { last: [], ...began.run.deal, places: { ...began.run.deal?.places, 3: { ...began.run.deal?.places[3], boss: comes.fight } } } } };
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
export const KING_STARTS: Readonly<Record<string, (n: number) => DelveState>> = Object.fromEntries(STARTS.map(({ name, deck, comes }) => [name, (n: number) => beforeKing(n, deck, comes)]));

/** The start a run came from, by its name, or null for every other run. */
export function kingStartOf(o: DelveObs | null): string | null {
  return o === null ? null : (STARTS.find((s) => o.inner.run.flags.some((f) => (f as string) === (markOf(s.deck, s.comes.way) as string)))?.name ?? null);
}

/** The way he comes on the page this address opens, or null at every other address; and the way off it to the game's own title. */
export function kingAsked(): KingsWay | null {
  const asked = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("variant");
  return KING_COMES.find((k) => kingPage(k.way) === asked)?.way ?? null;
}
export function leaveKing(): void {
  const url = new URL(location.href);
  url.searchParams.delete("variant");
  history.replaceState(history.state, "", url);
}
