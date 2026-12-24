// A way to set out at the last fight (2026-12-23, asked for so): the page of `?variant=gate` lays out three decks
// (content/gate-decks.ts), and a press on one stands him before the Front Gate with it, on Hard, with 66 of his 70
// health; `gate-chains` and `gate-fire` do so before the other two ways the Doorman fights there (2026-12-24). It is
// one of the shell's starts (`Engine.starts`): for looking and trying, it counts in no row of wins, it is written nowhere,
// and the run he has under way stays as he left it. A reload opens the same start again.

import type { CaseId, FlagId, GameState, MapState, MapStop, StopId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, cardId, createLog, dealOnEntry, ensureMap, flagId, newRun, relicId, seed } from "../../../packages/core/src/index.ts";
import { ACT_THREE } from "../content/act3/index.ts";
import { LOOSE } from "../content/fights.ts";
import type { GateDeck } from "../content/gate-decks.ts";
import { GATE_DECKS } from "../content/gate-decks.ts";
import { game } from "../content/index.ts";
import type { GateWay } from "../mechanics/types.ts";
import { GATE_WAYS } from "../mechanics/types.ts";
import { comesBy, gameOf } from "./acts.ts";

/** What he stands there with: "66 of 70 health" (2026-12-23, asked for so). */
export const GATE_HEALTH = 66;

/** The name each way's page goes by in its address: `?variant=gate`. */
export const GATE_PAGES: Readonly<Record<GateWay, string>> = { queue: "gate", chains: "gate-chains", fire: "gate-fire" };
const startOf = (d: GateDeck, way: GateWay): string => `${GATE_PAGES[way]}-${d.id}`;
/** The flag a run from here is known by, whatever page it comes to. No fight and no picture reads it. */
const markOf = (d: GateDeck, way: GateWay): FlagId => flagId(`beast_from_${startOf(d, way).replaceAll("-", "_")}`);
const STARTS = GATE_WAYS.flatMap((way) => GATE_DECKS.map((deck) => ({ way, deck, name: startOf(deck, way) })));

/** The way through the act's plan with the most of the Hard rooms the run was in, and the fewest others. */
function wayOf(map: Pick<MapState, "stops">, fought: ReadonlySet<CaseId>): MapStop[] {
  const at = new Map<StopId, MapStop>(map.stops.map((s) => [s.id, s]));
  const best = new Map<StopId, { readonly worth: number; readonly way: readonly MapStop[] }>();
  for (const s of [...map.stops].sort((a, b) => b.row - a.row)) {
    const on = s.to.flatMap((id) => (at.has(id) ? [best.get(id)!] : [])).reduce<{ worth: number; way: readonly MapStop[] } | null>((a, b) => (a === null || b.worth > a.worth ? b : a), null);
    const own = s.case === null || LOOSE[s.case] === undefined ? 0 : fought.has(s.case) ? 1 : -1;
    best.set(s.id, { worth: own + (on?.worth ?? 0), way: [s, ...(on?.way ?? [])] });
  }
  const first = Math.min(...map.stops.map((s) => s.row));
  return [...map.stops.filter((s) => s.row === first).map((s) => best.get(s.id)!).reduce((a, b) => (b.worth > a.worth ? b : a)).way];
}

/** Hard, Act 3, the bunk room behind him and the Front Gate the one door left, with this deck and its trophies; `way`, how the Doorman fights there. */
export function beforeGate(n: number, d: GateDeck, way: GateWay = "queue"): GameState {
  const fought = new Set(d.fought.map((k) => `beast_${k}` as CaseId));
  const card = (k: string) => ({ card: cardId(`beast_${k.replace(/\+$/, "")}`), upgraded: k.endsWith("+") });
  const state = newRun(game, { seed: seed(n >>> 0), difficulty: "hard", profile: NEW_PROFILE, deck: d.cards.map(card), relics: d.trophies.map((k) => relicId(`beast_${k}`)), hp: GATE_HEALTH, flags: [markOf(d, way)] });
  const run = state.run;
  comesBy(run, way);
  // The run opens on its first room, where a trophy may heal him already (the Biscuit Tin): he stands at the gate with his 66.
  run.hp = GATE_HEALTH;
  run.act = ACT_THREE.act.act;
  run.day = 1;
  delete run.map;
  const g = gameOf(state);
  const map = ensureMap({ game: g, state, log: createLog(false) });
  const rooms = wayOf(map, fought);
  const last = rooms.at(-1)!;
  if (last.kind !== LAST_STOP) throw new Error(`gate.ts: the way through the act ends on ${last.id}, a ${last.kind}`);
  const passed: CaseId[] = [];
  for (const s of rooms.slice(0, -1)) {
    map.at = s.id;
    map.taken.push(s.id);
    if (g.content.map!.kinds[s.kind]?.dealt === "entered" && s.case === null) map.dealt = { ...map.dealt, [s.id]: dealOnEntry(g, run, map, s)! };
    for (const o of map.stops) if (o.row === s.row && o.id !== s.id) map.passed.push(o.id);
  }
  // Every Hard room the run was not in, in all three acts, was walked past, and what stood in it waits at the gate.
  for (const c of Object.keys(LOOSE) as CaseId[]) if (!fought.has(c)) passed.push(c);
  run.flags.push(...passed.map((c) => LOOSE[c]!));
  run.day = last.row + 1;
  state.screen = { screen: "board" };
  return state;
}

/** The game's starts, by the names the page's address says (`?start=gate-dread`). */
export const GATE_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries(STARTS.map((s) => [s.name, (n: number) => beforeGate(n, s.deck, s.way)]));

/** The start a run came from, by its name, or null for every other run. */
export const gateStartOf = (o: { readonly run: { readonly flags: readonly string[] } } | null): string | null => STARTS.find((s) => o?.run.flags.includes(markOf(s.deck, s.way)) === true)?.name ?? null;

export const gateStart = startOf;

/** The way whose page this one was opened at by its address, or null at the game's own; and the way off it to the game's own title. */
export const gateAsked = (): GateWay | null => (typeof location === "undefined" ? null : (GATE_WAYS.find((w) => GATE_PAGES[w] === new URLSearchParams(location.search).get("variant")) ?? null));
export function leaveGate(): void {
  const url = new URL(location.href);
  url.searchParams.delete("variant");
  history.replaceState(history.state, "", url);
}
