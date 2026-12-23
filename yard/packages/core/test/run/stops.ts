// The map's fixture with a module's acts at its stops and in a row scene (content `StopDoes` mech, `RowScene.does`;
// last-train A1, asks T2-herd-count and T2-scene-stop). The stub map (games/stub-map) with two more kinds whose acts are
// the yard's, the fixture's own module on the scaffold's defining module:
//
// - `pickup`: the act "pick-up", one forced offer, a rider picked up (last-train's Pick-up);
// - `deal`: the act "offer", one offer for each of the deck's first two cards, each left behind for 5 gold, or none
//   (last-train's The Offer);
// - the row scene `row-three` on row 3 does the act "scene" (last-train's The Back Car);
// - with `board`, the module lists an act of the board's own too, a Berth, until it is taken.

import type { CardUid, Game, HubActs, HubAt, Json, MapRules, Mechanic, RunState, Sim } from "../../src/index.ts";
import { cloneState, deckCards, dropFromRun, legalActions, newRun, seed, step } from "../../src/index.ts";
import type { GameState } from "../../src/index.ts";
import { MAP, game as mapGame } from "../../../../games/stub-map/content/index.ts";

/** The module whose acts the stops do: the scaffold's defining module, given a hub. */
export const BY = mapGame.rules.mechanics.defining.id;

/** The module's run state: riders picked up, the cards left behind, the scenes' acts done, whether the Berth is taken. */
export type Yard = { readonly picked: number; readonly left: readonly number[]; readonly scenes: number; readonly berth: boolean };
const NONE: Yard = { picked: 0, left: [], scenes: 0, berth: false };
export const yardOf = (run: RunState): Yard => (run.mech?.[BY] as Yard | undefined) ?? NONE;

export const STOP_RULES: MapRules = {
  ...MAP,
  kinds: {
    ...MAP.kinds,
    pickup: { does: { does: "mech", id: BY, act: "pick-up" }, word: "Pick-up", weight: 2 },
    deal: { does: { does: "mech", id: BY, act: "offer" }, word: "The Offer", weight: 2 },
  },
  counts: { pickup: { least: 1 }, deal: { least: 1 } },
  scenes: [{ id: "row-three", act: 1, row: 2, panels: [], does: { id: BY, payload: "scene" } }],
};

export type StopsOptions = {
  /** The module lists a Berth on the board too, until it is taken. */
  readonly board?: boolean;
  /** What the sim's players price each offer at (HubActs.leave), in health a fight. Absent: no `leave`. */
  readonly worth?: (payload: string) => number;
  /** The map's rules, the fixture's by default. */
  readonly rules?: MapRules;
  /** The Offer's offers are given (HubOffer.forced): one of them must be taken before going on. */
  readonly forcedOffer?: boolean;
};

function menu(o: StopsOptions) {
  return (_game: Game, run: RunState, r: Json | null, at?: HubAt) => {
    const y = (r as Yard | null) ?? NONE;
    if (at?.screen === "stop") {
      if (at.act === "pick-up") return [{ payload: "pick-up", name: "Pick up a rider", price: "free", forced: true as const }];
      if (at.act === "offer")
        return deckCards(run)
          .slice(0, 2)
          .map((c) => ({ payload: `offer:${c.uid}`, name: `Leave card ${c.uid}`, price: "pays 5 gold", ...(o.forcedOffer === true ? { forced: true as const } : {}) }));
      return [];
    }
    if (at === undefined || at.screen === "board") return o.board === true && !y.berth ? [{ payload: "berth", name: "Berth a card", price: "free" }] : [];
    return [];
  };
}

function apply(sim: Sim, r: Json | null, payload: string): Json {
  const y = (r as Yard | null) ?? NONE;
  sim.log.emit({ e: "mech", by: BY, ev: payload.split(":")[0]!, n: 1 });
  if (payload === "pick-up") return { ...y, picked: y.picked + 1 };
  if (payload === "scene") return { ...y, scenes: y.scenes + 1 };
  if (payload === "berth") return { ...y, berth: true };
  const uid = Number(payload.slice("offer:".length)) as CardUid;
  dropFromRun(sim, uid);
  sim.state.run.gold += 5;
  return { ...y, left: [...y.left, uid] };
}

/** The fixture game: the stub map with the yard's stops, the defining module given the yard's hub. */
export function stopsGame(o: StopsOptions = {}): Game {
  const worth = o.worth;
  const hub: HubActs = {
    menu: menu(o),
    apply,
    says: (_g, _run, _r, act) => (act === "pick-up" ? "a rider climbs aboard" : act === "offer" ? "leave a card for its price" : ""),
    ...(worth === undefined ? {} : { leave: { worth: (_g: Game, payload: string) => worth(payload) } }),
  };
  const defining: Mechanic = { ...mapGame.rules.mechanics.defining, hub };
  return { ...mapGame, content: { ...mapGame.content, map: o.rules ?? STOP_RULES }, rules: { ...mapGame.rules, mechanics: { ...mapGame.rules.mechanics, defining } } };
}

/** One legal action by key, stepped. */
export function act(game: Game, s: GameState, key: string): GameState {
  const l = legalActions(game, s).find((x) => x.key === key);
  if (l === undefined) throw new Error(`${key} is not legal: ${legalActions(game, s).map((x) => x.key).join(" ")}`);
  const r = step(game, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${key} refused`);
  return r.state;
}

/**
 * A run of `seed` walked to the board in front of a stop of `kind`, by a bare loop of first-listed actions that never
 * takes a stop's act; null where no route of its maps offers one before the run ends.
 */
export function boardBefore(game: Game, n: number, kind: string): GameState | null {
  let s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
  for (let i = 0; i < 4000 && s.screen.screen !== "over"; i++) {
    const map = s.run.map;
    const legal = legalActions(game, s);
    if (s.screen.screen === "board" && map !== undefined && legal.some((l) => l.action.t === "travel" && map.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind === kind)) return s;
    const pick = legal.find((l) => l.action.t !== "mech") ?? legal[0]!;
    s = act(game, s, pick.key);
  }
  return null;
}

/** The travel action's key to the first stop of `kind` listed on this board. */
export function travelTo(game: Game, s: GameState, kind: string): string {
  const map = s.run.map!;
  const l = legalActions(game, s).find((x) => x.action.t === "travel" && map.stops.find((y) => y.id === (x.action as { stop: string }).stop)?.kind === kind);
  if (l === undefined) throw new Error(`no way on to a ${kind}`);
  return l.key;
}
