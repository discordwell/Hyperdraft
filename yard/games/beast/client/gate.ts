// A way to set out at the last fight (2026-12-23, asked for so): the page of `?variant=gate` lays out three decks
// (content/gate-decks.ts), and a press on one stands him before the Front Gate with it, on Hard, with 66 of his 70
// health; `gate-chains` and `gate-fire` do so before the other two ways the Doorman fights there, `boss-939` and
// `boss-2006` before the other two bosses of Act 1, and `boss-1471` and `boss-3199` before the other two of Act 2, with
// decks that came to that act's end (2026-12-24); and `last` and `last-again` in the first and the second fight with
// SCP-3125, at once and at full health, with the three that beat the Doorman (2026-12-25). It is
// one of the shell's starts (`Engine.starts`): for looking and trying, it counts in no row of wins, it is written nowhere,
// and the run he has under way stays as he left it. A reload opens the same start again.

import type { ActNo, CaseId, FlagId, GameState, MapState, MapStop, StopId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, cardId, createLog, dealOnEntry, ensureMap, flagId, legalActions, newRun, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { ACT_ONE, pieceCaseId } from "../content/act1/index.ts";
import { ACT_TWO } from "../content/act2/index.ts";
import { ACT_THREE } from "../content/act3/index.ts";
import { LOOSE } from "../content/fights.ts";
import type { GateDeck } from "../content/gate-decks.ts";
import { ACT_ONE_DECKS, ACT_TWO_DECKS, GATE_DECKS } from "../content/gate-decks.ts";
import { game } from "../content/index.ts";
import { CAGE, type GateWay } from "../mechanics/types.ts";
import { BOSSES_LATER, endsOn, gameOf } from "./acts.ts";
import { asked } from "./older.ts";

/** What he stands there with: "66 of 70 health" (2026-12-23, asked for so). */
export const GATE_HEALTH = 66;

/** The last fight of an act he may set out at: the Front Gate in each of its ways, SCP-3125 the first and the second time, or another act's boss. */
export type LastFight = GateWay | "last" | "again" | keyof typeof ACT_ONE_DECKS | keyof typeof ACT_TWO_DECKS;
/** Its page's name in the address (`?variant=gate`) and at its head, whom a press stands him before, and with what. `won`: its decks' runs won this very fight, with the health they have `left`. `into`: the fight he stands in at once, the one before it won. */
type Stand = { readonly won: boolean; readonly page: string; readonly title: string; readonly before: string; readonly act: ActNo; readonly boss: CaseId; readonly health: number; readonly decks: readonly GateDeck[]; readonly into?: CaseId };
const gateBy = (way: GateWay, page: string): Stand => {
  const boss = BOSSES_LATER.cases.gates[way];
  return { won: way === "queue", page, title: game.content.cases[boss]!.name, before: "the Front Gate", act: ACT_THREE.act.act, boss, health: GATE_HEALTH, decks: GATE_DECKS };
};
/** An act's boss by the key of the room he is in. */
const bossBy = (act: ActNo, room: string, page: string, decks: readonly GateDeck[]): Stand => {
  const boss = pieceCaseId({ key: room }), name = game.content.enemies[game.content.cases[boss]!.enemies[0]!.enemy]!.name;
  return { won: true, page, title: name, before: name, act, boss, health: 70, decks };
};
/** One of SCP-3125's two fights, begun with a deck that came through the Doorman's. */
const pastHim = (into: CaseId, page: string): Stand => {
  const { name } = game.content.cases[into]!;
  return { ...gateBy("queue", page), won: false, title: name, before: name, health: 70, into };
};
export const LAST_FIGHTS: Readonly<Record<LastFight, Stand>> = {
  queue: gateBy("queue", "gate"),
  chains: gateBy("chains", "gate-chains"),
  fire: gateBy("fire", "gate-fire"),
  last: pastHim(BOSSES_LATER.cases.last[0], "last"),
  again: pastHim(BOSSES_LATER.cases.last[1], "last-again"),
  boss_939: bossBy(ACT_ONE.act.act, "boss_939", "boss-939", ACT_ONE_DECKS.boss_939),
  boss_2006: bossBy(ACT_ONE.act.act, "boss_2006", "boss-2006", ACT_ONE_DECKS.boss_2006),
  boss_1471: bossBy(ACT_TWO.act.act, "a2_boss_1471", "boss-1471", ACT_TWO_DECKS.boss_1471),
  boss_3199: bossBy(ACT_TWO.act.act, "a2_boss_3199", "boss-3199", ACT_TWO_DECKS.boss_3199),
};
const FIGHTS = Object.keys(LAST_FIGHTS) as readonly LastFight[];
const startOf = (d: GateDeck, at: LastFight): string => `${LAST_FIGHTS[at].page}-${d.id}`;
/** The flag a run from here is known by, whatever page it comes to. No fight and no picture reads it. */
const markOf = (d: GateDeck, at: LastFight): FlagId => flagId(`beast_from_${startOf(d, at).replaceAll("-", "_")}`);
const STARTS = FIGHTS.flatMap((at) => LAST_FIGHTS[at].decks.map((deck) => ({ at, deck, name: startOf(deck, at) })));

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

/** Hard, the act's bunk room behind him and its last fight, `at`, the one door left, with this deck and its trophies. */
export function beforeGate(n: number, d: GateDeck, at: LastFight = "queue"): GameState {
  const { act, boss, health, into } = LAST_FIGHTS[at];
  const fought = new Set(d.fought.map((k) => `beast_${k}` as CaseId));
  const card = (k: string) => ({ card: cardId(`beast_${k.replace(/\+$/, "")}`), upgraded: k.endsWith("+") });
  const state = newRun(game, { seed: seed(n >>> 0), difficulty: "hard", profile: NEW_PROFILE, deck: d.cards.map(card), relics: d.trophies.map((k) => relicId(`beast_${k}`)), hp: health, flags: [markOf(d, at)] });
  const run = state.run;
  endsOn(run, act, boss);
  // The run opens on its first room, where a trophy may heal him already (the Tickle Monster): he stands at the gate with his 66.
  run.hp = health;
  run.act = act;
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
    if (g.content.map!.kinds[s.kind]?.dealt !== undefined && s.case === null) map.dealt = { ...map.dealt, [s.id]: dealOnEntry(g, run, map, s)! };
    // It is behind him: a run whose first won fight this were would find its first lockers (LOW SECURITY) after the boss's.
    const room = s.case ?? map.dealt?.[s.id];
    if (room != null && g.content.cases[room] !== undefined) run.closed.push(room);
    for (const o of map.stops) if (o.row === s.row && o.id !== s.id) map.passed.push(o.id);
  }
  // Every Hard room the run was not in, in this act and those before it, was walked past, and what stood in it waits at the gate.
  for (const c of Object.keys(LOOSE) as CaseId[]) if (!fought.has(c) && g.content.cases[c]!.act <= act) passed.push(c);
  run.flags.push(...passed.map((c) => LOOSE[c]!));
  run.day = last.row + 1;
  state.screen = { screen: "board" };
  return into === undefined ? state : inThere(state, into);
}

/** Through the one door left, into its fight. */
function through(state: GameState): GameState {
  const g = gameOf(state), way = legalActions(g, state).find((l) => l.action.t === "travel");
  const r = way === undefined ? null : step(g, state, way.action, { events: false });
  if (r?.ok !== true) throw new Error("gate.ts: there is no way through the last door");
  return r.state;
}
/** The last fight behind him, and in `into`, which begins as any fight does. */
function inThere(before: GameState, into: CaseId): GameState {
  const state = asked(through(before));
  startEncounter({ game: gameOf(state), state, log: createLog(false) }, { caseId: into, soured: false, street: null });
  return state;
}

/** The hand of its first fight is in the cage, the turn that shuts it in still to end: to look at how the second one opens. */
const handCaught = (n: number): GameState => caught(beforeGate(n, GATE_DECKS[0]!, "last"));
/** Whoever is loose is in the cage, behind bars that hold. */
function caught(state: GameState): GameState {
  if (state.screen.screen !== "encounter") return state;
  const { enemies, mech } = state.screen.enc, cage = mech![CAGE] as unknown as { inCage: number[]; bars: number };
  for (const x of enemies) {
    if (x.enemy === BOSSES_LATER.enemies.portal || x.enemy === BOSSES_LATER.enemies.terminal) continue;
    x.hp = 0;
    cage.inCage.push(x.uid as unknown as number);
  }
  cage.bars = 999;
  return state;
}
/** SCP-3125's second fight so far on that `many` of its limbs stand in the room, his health full: to look at them. */
function amongItsLimbs(n: number, many: number): GameState {
  let state = beforeGate(n, GATE_DECKS[0]!, "again");
  const g = gameOf(state);
  for (let k = 0; k < many; k++) {
    // Nothing gets through to him on the way there.
    if (state.screen.screen === "encounter") state.screen.enc.player.block = 999;
    const r = step(g, state, legalActions(g, state).find((l) => l.action.t === "endTurn")!.action, { events: false });
    if (!r.ok) break;
    state = r.state;
  }
  // Enough for one blow of all of them to leave him standing.
  if (state.screen.screen === "encounter") state.screen.enc.player.block = 25 * many;
  return state;
}
/** The turn ended as it stands. */
function ended(state: GameState): GameState {
  const g = gameOf(state), r = step(g, state, legalActions(g, state).find((l) => l.action.t === "endTurn")!.action, { events: false });
  if (!r.ok) throw new Error("gate.ts: the turn does not end");
  return r.state;
}
/** The Doorman in the cage as he comes back, with everybody who is there, the turn that shuts him in for good still to end. */
const doormanCaught = (n: number): GameState => caught(ended(caught(through(beforeGate(n, GATE_DECKS[0]!)))));
/** All five of SCP-3125's limbs in the cage on the last turn of its second fight, that turn still to end. */
const lastTurn = (n: number): GameState => caught(amongItsLimbs(n, 6));
const afterTheDoorman = (n: number): GameState => asked(through(beforeGate(n, GATE_DECKS[0]!)));
/** The game's starts, by the names the page's address says (`?start=gate-dread`); `onward`, or `after-the-doorman`: he is shut in for good, and the scene after him stands there (after.tsx). */
export const GATE_STARTS: Readonly<Record<string, (n: number) => GameState>> = {
  ...Object.fromEntries(STARTS.map((s) => [s.name, (n: number) => beforeGate(n, s.deck, s.at)])),
  "doorman-caught": doormanCaught,
  "last-caught": handCaught,
  "last-turn": lastTurn,
  "last-limbs": (n: number) => amongItsLimbs(n, 5),
  "last-caged": (n: number) => caught(amongItsLimbs(n, 2)),
  "last-three": (n: number) => amongItsLimbs(n, 3),
  onward: afterTheDoorman,
  "after-the-doorman": afterTheDoorman,
};

/** The start a run came from, by its name, or null for every other run. */
export const gateStartOf = (o: { readonly run: { readonly flags: readonly string[] } } | null): string | null => STARTS.find((s) => o?.run.flags.includes(markOf(s.deck, s.at)) === true)?.name ?? null;

/** Whom such a start stands him before, by its name. */
export const gateBefore = (name: string): string => LAST_FIGHTS[STARTS.find((s) => s.name === name)!.at].before;

export const gateStart = startOf;

/** The fight whose page this one was opened at by its address, or null at the game's own; and the way off it to the game's own title. */
export const gateAsked = (): LastFight | null => (typeof location === "undefined" ? null : (FIGHTS.find((at) => LAST_FIGHTS[at].page === new URLSearchParams(location.search).get("variant")) ?? null));
export function leaveGate(): void {
  const url = new URL(location.href);
  url.searchParams.delete("variant");
  history.replaceState(history.state, "", url);
}
