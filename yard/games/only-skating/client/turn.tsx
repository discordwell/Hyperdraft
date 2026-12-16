// What each end of the turn will do, priced by the engine's own step, and the run's debts (T7 r1, unit engine,
// 2026-12-14; the contract is shape.tsx `End`, `LineTurn` and `Owed`).
//
// Each end open now is stepped with its key (core `step` works on its own copy, so the state is never touched) and read
// off that step's own log up to her next turn: what the landing deals and spins, what each foe is down by then and who
// falls, the debt a 720 lets go, what their turn takes off her in health and coin, and what a riding line meets. A foe
// is read by the health it is down when her next turn starts, a mend in their turn counted, because that is the number
// a page's `hits` claim is held to (B5.29-page-says). Where core's own plan of that end says part of their turn cannot be
// known (an intent hidden, a card she has not seen), `after` is null: the copy saw the real one, and the page shows none
// of it.

import type { Game, GameEvent, GameState, LegalAction, LogEntry, Observation } from "../../../packages/core/src/index.ts";
import { createLog, encSim, endTurnPlan, gameForRun, observe, payloadsOf, step } from "../../../packages/core/src/index.ts";
import { spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { debtRunOf } from "../mechanics/state.ts";
import type { DebtRun, DebtState } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, LINE, LINE_EV } from "../mechanics/types.ts";
import type { End, EndKind, LineTurn, Owed, OwedOf, Took, TurnOf } from "./shape.tsx";
import { mechOf, planHides, readEnd } from "./shape.tsx";

type Meets = NonNullable<NonNullable<End["after"]>["meets"]>;

/** What a riding line meets in their turn, by the line's event; a bail outranks a save, a save a Hold spent (each comes only after the one before it is used up). */
const MEETS: Readonly<Record<string, Meets["what"]>> = { [LINE_EV.held]: "hold", [LINE_EV.saved]: "save", [LINE_EV.bailed]: "bail" };
const RANK: Readonly<Record<Meets["what"], number>> = { hold: 0, save: 1, bail: 2 };

/** What one end's step did, up to her next turn. */
type Read = {
  deals: number | null;
  half: number;
  letGo: number | null;
  /** By foe, in the order the step first touched its health: what it is down, and whether it fell. */
  readonly foes: Map<number, { down: number; falls: boolean }>;
  /** Her health and coin, as the step moved them (negative: taken). */
  hers: number;
  coin: number;
  /** Their turn ran (not when the landing ended the fight). */
  theirs: boolean;
  meets: Meets | null;
};

const foeAt = (r: Read, uid: number) => {
  const at = r.foes.get(uid) ?? { down: 0, falls: false };
  r.foes.set(uid, at);
  return at;
};

function readEvent(r: Read, e: GameEvent): void {
  switch (e.e) {
    case "hp":
      if (e.unit.unit === "player") r.hers += e.delta;
      else foeAt(r, e.unit.uid).down -= e.delta;
      return;
    case "gold":
      r.coin += e.delta;
      return;
    case "defeated":
      if (e.how !== "fled") foeAt(r, e.enemy).falls = true;
      return;
    case "mech":
      if (!r.theirs && e.by === LINE && e.ev === LINE_EV.landed) r.deals ??= e.n;
      else if (!r.theirs && e.by === LINE && e.ev === LINE_EV.spun) r.half = e.n;
      else if (!r.theirs && e.by === DEBT && e.ev === DEBT_EV.letOff) r.letGo ??= e.n;
      else if (r.theirs && e.by === LINE && MEETS[e.ev] !== undefined) {
        const what = MEETS[e.ev]!;
        if (r.meets === null || RANK[what] > RANK[r.meets.what]) r.meets = { what, by: e.about?.foe ?? null };
      }
      return;
    default:
      return;
  }
}

/** Reads a step's log in order until her next turn starts or the fight ends. */
function readStep(log: readonly LogEntry[]): Read {
  const r: Read = { deals: null, half: 0, letGo: null, foes: new Map(), hers: 0, coin: 0, theirs: false, meets: null };
  let done = false;
  const visit = (x: LogEntry): void => {
    if (done) return;
    if ("block" in x) {
      if (x.block === "turnStart") {
        done = true;
        return;
      }
      if (x.block === "enemyTurn") r.theirs = true;
      for (const c of x.children) visit(c);
      return;
    }
    if (x.e === "turnStarted" || x.e === "encounterEnded") {
      done = true;
      return;
    }
    readEvent(r, x);
  };
  for (const x of log) visit(x);
  return r;
}

/** The debt's state in the state's fight, or null off a fight. */
function debtInFight(state: GameState): DebtState | null {
  if (state.screen.screen !== "encounter") return null;
  return (state.screen.enc.mech?.[DEBT] as unknown as DebtState | undefined) ?? null;
}

const KIND: Readonly<Record<"land" | "ride" | "empty", EndKind>> = { land: "land", ride: "ride", empty: "empty" };

/** One end of the turn, priced by its own step. */
function priced(g: Game, state: GameState, l: LegalAction, name: string): End | null {
  const end = readEnd(l.key);
  if (end === null || l.action.t !== "endTurn") return null;
  const done = step(g, state, l.action);
  if (!done.ok) throw new Error(`turn.tsx: the engine refused ${l.key}, which it lists as legal`);
  const r = readStep(done.events);
  const owed = debtInFight(state)?.owed ?? [];
  const took: Took[] = [...r.foes].flatMap(([uid, f]) => (f.down > 0 ? [{ uid, hp: f.down, falls: f.falls }] : []));
  const known = { takes: Math.max(0, -r.hers), coin: Math.max(0, -r.coin), meets: r.meets };
  return {
    key: l.key as string as ActionKey,
    kind: KIND[end.t],
    foe: end.t === "land" ? end.foe : null,
    name,
    deals: r.deals,
    half: r.half,
    took,
    letsGo: r.letGo === null ? null : { gift: owed.find((d) => d.id === r.letGo)?.gift ?? null },
    // Their turn did not come (the landing won the fight): nothing in it is hidden.
    after: !r.theirs ? known : planHides(endTurnPlan(g, state, l.action.payload)) ? null : known,
  };
}

/** Why she cannot ride with a line open, in a person's words, from the line's own view; else the pack's own refusal. */
function noRideOf(g: Game, state: GameState, obs: Observation): string | null {
  const line = mechOf(obs)?.line;
  if (line === undefined) return null;
  if (line.grabbedBy !== null) return `${line.grabbedBy} has you Grabbed: land on him to get free.`;
  if (line.whistled) return "You are Whistled: you can't ride on this turn.";
  return payloadsOf(g).problem(encSim({ game: g, state, log: createLog(false) }), "ride");
}

/** The fight's turn of a state and its observation (engine.tsx's `observe` has the observation already). */
export function turnIn(g: Game, state: GameState, obs: Observation): LineTurn | null {
  if (state.screen.screen !== "encounter") return null;
  const enc = state.screen.enc;
  if (enc.phase !== "player" || enc.outcome !== null || enc.pending !== null) return null;
  const legal = obs.legal.filter((l) => l.action.t === "endTurn");
  if (legal.length === 0) return null;
  const ends = legal.flatMap((l) => priced(g, state, l, obs.endTurnNames?.[l.key] ?? spokenName(obs, l.key)) ?? []);
  const open = (mechOf(obs)?.line.tricks.length ?? 0) > 0;
  const ride = ends.find((e) => e.kind === "ride")?.key ?? null;
  const empty = ends.find((e) => e.kind === "empty")?.key ?? null;
  return { ends, sticker: open ? ride : empty, noRide: open && ride === null ? noRideOf(g, state, obs) : null };
}

/** The fight's turn of a state: null off a fight's player turn and while a choice is pending. Reads the state; writes nothing. */
export const turnOf: TurnOf = (state) => {
  const g = gameForRun(game, state.run);
  return turnIn(g, state, observe(g, state));
};

const NOTHING_OWED: Owed = { owed: [], free: [] };

/** The run's debts: the fight's list while a fight stands (a card or a foe may change it), the run's otherwise. */
export const owedOf: OwedOf = (state) => {
  const r: Pick<DebtRun, "owed" | "free"> | null = debtInFight(state) ?? debtRunOf(state.run);
  return r === null ? NOTHING_OWED : { owed: r.owed.map((d) => ({ ...d })), free: [...r.free] };
};
