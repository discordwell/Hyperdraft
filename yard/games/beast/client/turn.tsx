// The fight's turn as the page reads it (shape.tsx `PenTurn`): the pen and the dares as the pack shows them, the doors
// the pen offers and the one the press uses, what the press does with each door, and what each card would do to the pen
// if played now. Every answer is the pack's own: the doors are its legal ends of the turn, a door's plan is core's
// `endTurnPlan` (the press run on a copy, its `mech` events with `about`), and a card's preview is the pack's step of it
// on a copy, read through the pen's own view. What is shown is what happens (synthesis 2.4, promise 11). Reads the
// state; writes nothing.

import type { Game, GameState, LegalAction, MechEvent, Observation } from "../../../packages/core/src/index.ts";
import { endTurnPlan, observe, step } from "../../../packages/core/src/index.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import { doorName, numberWord } from "../mechanics/pen/words.ts";
import { DARE, DOORS, PEN } from "../mechanics/types.ts";
import { KEY } from "./shape.tsx";
import type { Door, DoorPlan, PenShown, PenTurn, PlayPreview, TurnOf } from "./shape.tsx";

/** Whether a fight waits on the player's turn: in a fight, not over, not waiting on a choice from the hand, his phase. */
export function waits(inner: GameState): boolean {
  const s = inner.screen;
  return s.screen === "encounter" && s.enc.outcome === null && s.enc.pending === null && s.enc.phase === "player";
}

/** The doors the pen offers now: the pack's legal ends of the turn (pen `endTurn.menu`), in the pack's order. */
export const menuOf = (legal: readonly LegalAction[]): Door[] =>
  legal.flatMap((l) => (l.action.t === "endTurn" && (DOORS as readonly string[]).includes(l.action.payload) ? [l.action.payload as Door] : []));

/** The door the press uses: the player's setting when the pen offers it, else the pen's first. */
export const inForce = (menu: readonly Door[], door: Door): Door => (menu.includes(door) ? door : (menu[0] ?? "hold"));

const NO_DARE: DareView = { open: [], due: [], pays: "gold", mat: null, cheer: 0 };

/** The pen's events of a plan about a thing, by uid, in order (the press emits `ran`, `lured` and `held` with `about.foe`). */
const about = (mech: readonly MechEvent[], ev: string): number[] => mech.flatMap((m) => (m.by === PEN && m.ev === ev && m.about?.foe !== undefined ? [m.about.foe as number] : []));
const says = (mech: readonly MechEvent[], ev: string): boolean => mech.some((m) => m.by === PEN && m.ev === ev);

/**
 * What the play disc says for a door's press, with the head count the pack's own name cannot give (ask T4-door-heads):
 * the door's name as the pen words it ("End turn: shut the door on two"), or, where the press does something the door
 * does not choose, that: the hundred days' lock, whatever the door ("End turn: the door locks on two"), and a burst
 * ("End turn: the pen bursts"). Its label chip still says "End turn" (LN24).
 */
function pressName(door: Door, caught: number, locks: boolean, bursts: boolean, empty: boolean): string {
  if (locks) return `End turn: the door locks on ${numberWord(caught)}`;
  if (bursts) return "End turn: the pen bursts";
  // With nothing in the pen and nothing running in, there is nothing to hold. Regression (the looker-rules, T7 r3,
  // 2026-12-12): the disc said "End turn: hold the door" while the pen said "Door stays open" and the hold's own tooltip
  // said there was nothing to shut.
  if (door === "hold" && empty) return "End turn";
  return doorName(door, door === "shut" ? caught : 0);
}

/**
 * The press of the door in force as the play disc's tooltip and its accessible name both say it: the press's name, or,
 * with one setting offered, the door as its switch says it ("End turn: the door stays open"), and plain "End turn" over
 * an empty pen. Regression (the looker-rules, T7 r5, 2026-12-12): under the Ceiling the switch said "Door stays open"
 * and the forecast was titled "End turn: hold the door". Regression (the looker-screen, T7 r7, 2026-12-12): the title
 * was mended and the disc's own name still said "End turn: hold the door"; both read this now.
 */
export function pressTitle(turn: PenTurn): string {
  const plan = turn.plans[turn.door] ?? null;
  if (plan === null) return "End turn";
  if (turn.menu.length >= 2 || turn.door === "shut") return plan.name;
  if (plan.bursts || turn.pen.bursts) return "End turn: the pen bursts";
  return plan.name === "End turn" ? plan.name : "End turn: the door stays open";
}

/**
 * One door's press, read from core's `endTurnPlan`: who runs in and who the pot brings in (`ran`, `lured`), who is caught
 * as one cell (everything in the pen once it is shut or locks: those in it now and those that run in), who is held
 * (`held`), a burst, the lock, whether it clears the room (the fight ends before the things act), and the hits after it.
 * Null when the pack does not take the door now.
 */
export function planOf(game: Game, inner: GameState, door: Door, pen: PenShown): DoorPlan | null {
  const p = endTurnPlan(game, inner, door);
  if (p === null) return null;
  const mech = p.mech ?? [];
  const runs = about(mech, "ran");
  const lured = about(mech, "lured");
  const locks = says(mech, "locked");
  const bursts = says(mech, "burst");
  const inside = pen.things.filter((t) => t.inside).map((t) => t.uid);
  const caught = locks || says(mech, "shut") ? [...new Set([...inside, ...runs, ...lured])] : [];
  return {
    door,
    key: KEY.press(door),
    name: pressName(door, caught.length, locks, bursts, inside.length + runs.length + lured.length === 0),
    runs,
    lured,
    caught,
    held: about(mech, "held"),
    bursts,
    locks,
    clears: p.closes,
    // Any part that cannot be known (a hidden intent, a card not yet seen): the numbers are then the known part.
    hits: { total: p.total, afterBlock: p.afterBlock, unknown: p.unknown.length > 0 },
    dare: { won: dareSays(mech, "won"), lost: dareSays(mech, "lost"), owed: dareSays(mech, "owed") },
  };
}

/** The dare's events of a plan of one kind, each its number: what a won dare pays, a lost one's forfeit. */
const dareSays = (mech: readonly MechEvent[], ev: string): number[] => mech.flatMap((m) => (m.by === DARE && m.ev === ev ? [m.n] : []));

/**
 * What each legal play would do to the pen (M1, LN43): the play stepped on a copy, and the pen's numbers and his Block
 * as the pen's own view shows them after it. Nothing else of the step is read, so a card that draws shows nothing of
 * what it would draw.
 */
export function previewsOf(game: Game, inner: GameState, legal: readonly LegalAction[], door: Door = "hold"): Record<string, PlayPreview> {
  const out: Record<string, PlayPreview> = {};
  for (const l of legal) {
    if (l.action.t !== "play") continue;
    const r = step(game, inner, l.action, { events: false });
    if (!r.ok) continue;
    const seen = observe(game, r.state);
    const after = seen.screen;
    const pen = after.view === "encounter" ? (after.mech?.[PEN] as PenShown | undefined) : undefined;
    if (after.view !== "encounter" || pen === undefined) continue;
    // The hits after the play, with the door the press would use then: the hits strip previews them as the plates do.
    // Regression (the looker-rules, T7 r6, 2026-12-12): with Duck held, the plates and the pen drew its calm, and the hits
    // strip still read 12 and −7, where the press would catch the moth and its Block stop the rest.
    // So does each thing the press would then catch: its intent is the cage's, as at rest.
    const plan = waits(r.state) ? planOf(game, r.state, inForce(menuOf(seen.legal), door), pen) : null;
    out[l.key as string] = {
      ...(plan === null ? {} : { hits: plan.hits, caught: plan.caught }),
      bars: pen.bars,
      pushAtPress: pen.pushAtPress,
      bursts: pen.bursts,
      locks: pen.locks,
      block: after.block,
      things: Object.fromEntries(pen.things.map((t) => [String(t.uid), { fright: t.fright, push: t.push, runs: t.runs }])),
    };
  }
  return out;
}

/** The turn from an observation already made of `inner` (engine.tsx `observe` makes it once). */
export function turnFrom(game: Game, inner: GameState, door: Door, o: Observation): PenTurn | null {
  if (!waits(inner) || o.screen.view !== "encounter") return null;
  const pen = o.screen.mech?.[PEN] as PenShown | undefined;
  const menu = menuOf(o.legal);
  if (pen === undefined || menu.length === 0) return null;
  const plans: Partial<Record<Door, DoorPlan>> = {};
  for (const d of menu) {
    const plan = planOf(game, inner, d, pen);
    if (plan !== null) plans[d] = plan;
  }
  return {
    pen,
    dare: (o.screen.mech?.[DARE] as DareView | undefined) ?? NO_DARE,
    menu,
    door: inForce(menu, door),
    plans,
    previews: previewsOf(game, inner, o.legal, inForce(menu, door)),
    played: inner.screen.screen === "encounter" ? (inner.screen.enc.turnState.out ?? []).map((u) => u as unknown as number) : [],
  };
}

export const turnOf: TurnOf = (game, state) => turnFrom(game, state.inner, state.door, observe(game, state.inner));
