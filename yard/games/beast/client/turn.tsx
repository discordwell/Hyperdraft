// The fight's turn as the page reads it (shape.tsx `CageTurn`): the cage and the dares as the pack shows them, each end
// of the turn the pack offers with what its press does, and what each card would do to the cage if played now. Every
// answer is the pack's own: the ends are its legal end-turn actions (cage `endTurn.menu`: `press` always, `hold` while
// the cage is short and holding leaves him alive), an end's offer is core's `endTurnPlan` (the press run on a copy, its
// `mech` events) beside the cage's forecast, and a card's preview is the pack's step of it on a copy, read through the
// cage's own view. What is shown is what happens (synthesis 2.4, 2.6). Reads the state; writes nothing.

import type { Game, GameState, LegalAction, MechEvent, Observation } from "../../../packages/core/src/index.ts";
import { createLog, encSim, endTurnPlan, observe, observeMech, step } from "../../../packages/core/src/index.ts";
import { spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { CAGE, DARE, PAYLOADS } from "../mechanics/types.ts";
import type { CageState } from "../mechanics/types.ts";
import type { CageTurn, CageView, DareView, DoorPayload, EndOffer, PlayPreview, TurnOf } from "./shape.tsx";

/** Whether a fight waits on the player's turn: in a fight, not over, not waiting on a choice from the hand, his phase. */
export function waits(state: GameState): boolean {
  const s = state.screen;
  return s.screen === "encounter" && s.enc.outcome === null && s.enc.pending === null && s.enc.phase === "player";
}

const NO_DARE: DareView = { open: [], due: [], mat: null };

/** The cage's own state in a fight (its run-in order), or null off one. */
function cageStateOf(state: GameState): CageState | null {
  const s = state.screen;
  return s.screen === "encounter" ? ((s.enc.mech?.[CAGE] as unknown as CageState | null | undefined) ?? null) : null;
}

/** A module's events of a plan, by module and event, each its number. */
const said = (mech: readonly MechEvent[], by: string, ev: string): number[] => mech.flatMap((m) => (m.by === by && m.ev === ev ? [m.n] : []));

/**
 * One end of the turn, as its press would play it (core `endTurnPlan` on a copy): what the door does (the cage's `shut`
 * or `burst` event, nothing on an empty cage), the health a held door takes (its `held` event), who it shuts in or lets
 * out (everything in the cage: nothing runs in as the turn ends, promise 9), whether it clears the room, the hits after
 * it, and the dares it judges. Null when the pack does not take this end now.
 */
export function offerOf(game: Game, state: GameState, o: Observation, l: LegalAction): EndOffer | null {
  if (l.action.t !== "endTurn" || !(PAYLOADS as readonly string[]).includes(l.action.payload)) return null;
  const payload = l.action.payload as DoorPayload;
  const p = endTurnPlan(game, state, payload);
  if (p === null) return null;
  const mech = p.mech ?? [];
  const does = said(mech, CAGE, "shut").length > 0 ? "shut" : said(mech, CAGE, "burst").length > 0 ? "burst" : "none";
  const inside = (cageStateOf(state)?.inCage ?? []).slice();
  const key = l.key as string as ActionKey;
  return {
    payload,
    key,
    // The pack's own name for it (`endTurnNames`), as the engine's `name` says it: the disc's words and its tooltip agree.
    name: spokenName(o, key),
    does,
    takes: said(mech, CAGE, "held").reduce((a, n) => a + n, 0),
    caught: does === "shut" ? inside : [],
    out: does === "burst" ? inside : [],
    clears: p.closes,
    // Any part that cannot be known (a hidden intent, a card not yet seen): the numbers are then the known part.
    hits: { total: p.total, afterBlock: p.afterBlock, unknown: p.unknown.length > 0 },
    dare: { won: said(mech, DARE, "won"), lost: said(mech, DARE, "lost"), owed: said(mech, DARE, "owed") },
  };
}

/** The ends the pack offers now, `press` first (cage `endTurn.menu`). */
export function endsOf(game: Game, state: GameState, o: Observation): EndOffer[] {
  const ends = o.legal.flatMap((l) => {
    const offer = offerOf(game, state, o, l);
    return offer === null ? [] : [offer];
  });
  return ends.sort((a, b) => PAYLOADS.indexOf(a.payload) - PAYLOADS.indexOf(b.payload));
}

/**
 * What each legal play would do to the cage (2.4: the push a thing will have is on the screen before the play that
 * pushes it past its nerve): the play stepped on a copy, and the cage's view and his Block after it. Nothing else of the
 * step is read, so a card that draws shows nothing of what it would draw. A play that ends the fight (the room's last
 * thing locked in) leaves no cage to read, and has no preview.
 */
export function previewsOf(game: Game, state: GameState, legal: readonly LegalAction[]): Record<string, PlayPreview> {
  const out: Record<string, PlayPreview> = {};
  const was = new Set(cageStateOf(state)?.inCage ?? []);
  for (const l of legal) {
    if (l.action.t !== "play") continue;
    const r = step(game, state, l.action, { events: false });
    if (!r.ok || r.state.screen.screen !== "encounter") continue;
    const cage = observeMech(encSim({ game, state: r.state, log: createLog(false) }))?.[CAGE] as unknown as CageView | undefined;
    if (cage === undefined) continue;
    out[l.key as string] = {
      bars: cage.bars,
      push: cage.push,
      door: cage.door,
      block: r.state.screen.enc.player.block,
      hype: cage.hype,
      noise: cage.noise,
      runsIn: (cageStateOf(r.state)?.inCage ?? []).filter((u) => !was.has(u)),
      things: Object.fromEntries(cage.things.map((t) => [String(t.uid), { fright: t.fright, panic: t.panic, push: t.push, inCage: t.inCage }])),
    };
  }
  return out;
}

/** The turn from an observation already made of `state` (engine.tsx `observe` makes it once). */
export function turnFrom(game: Game, state: GameState, o: Observation): CageTurn | null {
  if (!waits(state) || o.screen.view !== "encounter" || state.screen.screen !== "encounter") return null;
  const cage = o.screen.mech?.[CAGE] as unknown as CageView | undefined;
  if (cage === undefined) return null;
  return {
    cage,
    dare: (o.screen.mech?.[DARE] as unknown as DareView | undefined) ?? NO_DARE,
    ends: endsOf(game, state, o),
    previews: previewsOf(game, state, o.legal),
    played: (state.screen.enc.turnState.out ?? []).map((u) => u as unknown as number),
    // Ask T5-chalk-shown: the Stick of Chalk's waiting Fright, once the module's view carries it.
    chalk: (cage as CageView & { readonly chalk?: number }).chalk ?? 0,
  };
}

export const turnOf: TurnOf = (game, state) => turnFrom(game, state, observe(game, state));
