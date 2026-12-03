// Previews (SPEC §6.4): the client never places a symbol or computes a hit
// itself. Each preview runs the core's `step` on `publicSample`, which redraws
// every hidden part of the state, and keeps the events before the first
// reveal, so a preview cannot show what the player cannot know. What it cuts
// shows as words ("then draws").

import type { Action, EventBlock, Game, GameEvent, GameState, LogEntry, Observation, StepKey } from "@yard/core";
import { observe, publicSample, seed, step } from "@yard/core";

export const PREVIEW_SEED = seed(0x5eed_0001);

/** What a preview stopped at. */
export type Reveal = "draw" | "scry" | "shuffle" | "intent" | "arrival";

export type Preview = {
  /** The sampled step's events before the first reveal, blocks kept as far as they got. */
  readonly events: readonly EventBlock[];
  readonly cut: Reveal | null;
  /** The blocks around the cut event, outermost first, or null when nothing was cut. */
  readonly cutWithin: readonly EventBlock["block"][] | null;
  /** observe() of the sampled result when nothing was cut. */
  readonly obs: Observation | null;
};

/** The reveal an event is, or null (SPEC §6.4's list). */
export function revealOf(e: GameEvent): Reveal | null {
  switch (e.e) {
    case "cardMoved":
      if (e.from === "unseen") return "draw";
      if (e.to === "revealed") return "scry";
      return null;
    case "shuffled":
      return "shuffle";
    case "intent":
      return "intent";
    case "arrived":
      return "arrival";
    default:
      return null;
  }
}

type CutState = { cut: Reveal | null; within: readonly EventBlock["block"][] | null };

/** The entries before the first reveal, depth first. */
function cut(entries: readonly LogEntry[], out: CutState, within: readonly EventBlock["block"][]): LogEntry[] {
  const kept: LogEntry[] = [];
  for (const x of entries) {
    if (out.cut !== null) break;
    if ("block" in x) {
      kept.push({ ...x, children: cut(x.children, out, [...within, x.block]) });
    } else {
      const r = revealOf(x);
      if (r !== null) {
        out.cut = r;
        out.within = within;
        break;
      }
      kept.push(x);
    }
  }
  return kept;
}

/** Runs `action` on a public sample of `state` and keeps what the player may know of the result. Null when the action is not legal. */
export function previewAction(game: Game, state: GameState, action: Action): Preview | null {
  const sample = publicSample(game, state, PREVIEW_SEED);
  const r = step(game, sample, action);
  if (!r.ok) return null;
  const out: CutState = { cut: null, within: null };
  const events = cut(r.events, out, []) as EventBlock[];
  return { events, cut: out.cut, cutWithin: out.within, obs: out.cut === null ? observe(game, r.state) : null };
}

export function* eventsOf(entries: readonly LogEntry[], within: readonly EventBlock["block"][] = []): Generator<{ readonly e: GameEvent; readonly within: readonly EventBlock["block"][] }> {
  for (const x of entries) {
    if ("block" in x) yield* eventsOf(x.children, [...within, x.block]);
    else yield { e: x, within };
  }
}

/** What END TURN's line and the clip read from a spend preview (SPEC §5.8, §6.4). */
export type SpendSummary = {
  /** Main steps the spend fills. */
  readonly fills: number;
  /** The spend closes the case: the button reads CLOSE THE CASE (rule 39). */
  readonly closes: boolean;
  /** HP the coming enemy turn takes, or null when hidden intents or a reveal make it unknown (fall back to Incoming). */
  readonly hpLoss: number | null;
  /** The preview's prefix brings HP to 0 or ends the encounter in a loss: END TURN arms in two presses (SPEC §6.8). */
  readonly kills: boolean;
  /** Each step's placed count after the spend, for dotted rings; the optional step under its own key. */
  readonly placed: ReadonlyMap<StepKey, number>;
  readonly filled: ReadonlySet<StepKey>;
  readonly hunchWilds: number;
  readonly floorWilds: number;
  readonly lost: number;
};

export function summarizeSpend(p: Preview, intentsHidden: boolean): SpendSummary {
  let fills = 0;
  let closes = false;
  let loss = 0;
  let kills = false;
  let enemyTurnDone = false;
  let drew = false;
  let hunchWilds = 0;
  let floorWilds = 0;
  let lost = 0;
  const placed = new Map<StepKey, number>();
  const filled = new Set<StepKey>();
  for (const { e, within } of eventsOf(p.events)) {
    const inSpend = within.includes("spend");
    if (e.e === "stepFilled" && inSpend) {
      filled.add(e.step);
      if (!e.optional) fills++;
    }
    if (e.e === "placed" && inSpend) placed.set(e.step, e.after);
    if (e.e === "hunch" && inSpend) hunchWilds += e.wilds;
    if (e.e === "floor" && inSpend) floorWilds += e.wilds;
    if (e.e === "symbolsLost" && inSpend) lost += e.n;
    if (e.e === "encounterEnded") {
      if (e.result === "victory") closes = true;
      else kills = true;
    }
    if (e.e === "hp" && e.unit.unit === "player") {
      if (e.after <= 0) kills = true;
      const counted = within.includes("enemyTurn") || (within.includes("turnStart") && !drew);
      if (counted && e.delta < 0) loss -= e.delta;
    }
    if (e.e === "cardMoved" && e.to === "hand" && within.includes("turnStart")) drew = true;
    if (e.e === "turnStarted") enemyTurnDone = true;
  }
  // Every enemy has acted once the cut falls in the enemy turn outside an enemy's own act: the Scene's act and the
  // new intents come after the enemies' (core/src/engine/enemy-turn.ts), so their hits are all in the kept prefix.
  const afterActs = p.cutWithin !== null && p.cutWithin.includes("enemyTurn") && !p.cutWithin.includes("enemyAct");
  const known = !intentsHidden && (p.cut === null || enemyTurnDone || afterActs);
  return { fills, closes, hpLoss: closes ? 0 : known ? loss : null, kills, placed, filled, hunchWilds, floorWilds, lost };
}

/** Rest's heal from a sampled Rest step (SPEC §6.4): the first heal, or null at full HP. */
export function restHeal(p: Preview): { readonly heal: number; readonly after: number } | null {
  for (const { e } of eventsOf(p.events)) if (e.e === "hp" && e.unit.unit === "player" && e.cause === "heal") return { heal: e.delta, after: e.after };
  return null;
}
