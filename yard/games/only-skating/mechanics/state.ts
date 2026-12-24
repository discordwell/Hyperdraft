// The two modules' state as each reads the other's (the T4 architect, round 4, 2026-12-20). Read-only: nothing here
// writes. The debt reads the line's public state; the line reads the debt's for the blessings that change the line (Edge,
// Again, Afterglow, Foresight, Loophole, Blood In), for the readers and parts that count blessings or debts (Owe It, Pay
// Them Back, the Dark God's Wheels, Cracked Deck), for the foes that read them (the Lantern Men, the Oathless) and for the
// counter's words (`featsInput`). In a fight the fight's copy counts, as it changes; between fights the run's.

import type { CardFace, EncSim, RunState } from "../../../packages/core/src/index.ts";
import type { SettleIn } from "./feats.ts";
import { debtTuning } from "./debt/tuning.ts";
import type { BailiffOn, BailiffWith, BarRead, Blessing, BlessingId, Debt, DebtRun, DebtState, LineRun, LineState, Notches, Seen } from "./types.ts";
import { DEBT, LINE, emptyBar } from "./types.ts";

/** The line's state in this fight, or null before its `init` (between fights). */
export const lineOf = (es: EncSim): LineState | null => (es.enc.mech?.[LINE] as unknown as LineState | undefined) ?? null;

/** What the line keeps in the run, or null where it keeps nothing. */
export const lineRunOf = (run: RunState): LineRun | null => (run.mech?.[LINE] as unknown as LineRun | null | undefined) ?? null;

/** The points each card of the run has for good (`Notches`): the fight's own count in one, the run's off it. */
export const notchesOf = (run: RunState, fight: EncSim | null = null): Notches => (fight === null ? null : lineOf(fight))?.notches ?? lineRunOf(run)?.notches ?? {};

/** How many Bailiffs a card walks in with when it is played. */
export const bailiffsCalled = (face: Pick<CardFace, "effect">): number => face.effect.reduce((n, o) => n + (o.op === "mech" && o.id === DEBT && o.ev === "call" && typeof o.n === "number" ? o.n : 0), 0);

/** The debt's state in this fight, or null before its `init`. */
export const debtOf = (es: EncSim): DebtState | null => (es.enc.mech?.[DEBT] as unknown as DebtState | undefined) ?? null;

/** The debt's run state, or null for a run that has none yet. */
export const debtRunOf = (run: RunState): DebtRun | null => (run.mech?.[DEBT] as unknown as DebtRun | undefined) ?? null;

/** The debt's state as it stands now: the fight's copy in a fight, else the run's. */
function gods(es: EncSim): Pick<DebtState, "blessings" | "owed" | "letGo" | "seen"> | null {
  return debtOf(es) ?? debtRunOf(es.run);
}

/** The blessings she holds now. */
export const blessingsHeld = (es: EncSim): readonly Blessing[] => gods(es)?.blessings ?? [];

/** Whether she holds a blessing: it works from the moment she takes it. */
export const blessingWorks = (es: EncSim, id: BlessingId): boolean => blessingsHeld(es).some((b) => b.id === id);

/** The blessings a reader or a part counts (Owe It, Cracked Deck, the Wheels): every one she holds. */
export const blessingsCounted = (es: EncSim): number => blessingsHeld(es).length;

/** The debts owed now, oldest first. */
export const debtsOwed = (es: EncSim): readonly Debt[] => gods(es)?.owed ?? [];

/** Debts let go this run (Pay Them Back). */
export const debtsLetGo = (es: EncSim): number => gods(es)?.letGo.length ?? 0;

/** Act 1's feats the gods have seen. */
export const seenNow = (es: EncSim): readonly Seen[] => gods(es)?.seen ?? [];

/** The Bailiffs on her side: one for each blessing whose debt a feat has paid, or pays now (`paying`), first taken first. */
export function bailiffsYours(es: EncSim, paying: readonly number[] = []): readonly BailiffWith[] {
  const g = gods(es);
  return g === null ? [] : g.blessings.filter((b) => g.letGo.includes(b.debt) || paying.includes(b.debt)).map((b) => ({ debt: b.debt, god: b.god }));
}

/** The tricks of each kind she has landed this fight. */
export const landedNow = (es: EncSim): BarRead => debtOf(es)?.landed ?? emptyBar();

/** The Bailiffs of her debts standing now. */
export function bailiffsStanding(es: EncSim): readonly BailiffOn[] {
  const d = debtOf(es);
  if (d === null) return [];
  const on = new Set(es.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number));
  return d.standing.filter((b) => on.has(b.uid));
}

/**
 * What `feats.ts` `settle` reads in this fight, for a bar: the act, the seen rule, the feats seen, and the debts a feat may
 * let go now, oldest first: those whose Bailiff stood as her turn began (the debt's own list, `DebtState.standing`,
 * reconciled at each turn's start and end). A debt is let go only while he stands, and the bar is read before the landing's
 * damage (7.1), so a Bailiff the landing fells still takes his feat. The line words the counter from it and the debt settles
 * from it, so both read the same list.
 */
export function featsInput(es: EncSim, bar: BarRead): SettleIn {
  const standing = new Set((debtOf(es)?.standing ?? []).map((b) => b.debt));
  const debts = debtsOwed(es).filter((d) => standing.has(d.id));
  return { bar, act: es.run.act, debts: debts.map((d) => ({ id: d.id, god: d.god })), seen: seenNow(es), seenRule: debtTuning(es.game).seen === "act1" };
}
