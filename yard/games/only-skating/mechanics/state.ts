// The two modules' state as each reads the other's (the T4 architect, round 4, 2026-12-20). Read-only: nothing here
// writes. The debt reads the line's public state; the line reads the debt's for the blessings that change the line (Edge,
// Again, Afterglow, On Guard, Loophole, Blood In), for the readers and parts that count blessings or debts (Count Your Blessings, Pay
// Them Back, the Dark God's Wheels, Cracked Deck), for the foes that read them (the Lantern Men, the Oathless), for what the gods'
// daemons do (`line/daemons.ts`) and for the counter's words (`featsInput`). In a fight the fight's copy counts, as it changes; between fights the run's.

import type { CardFace, EncSim, RunState } from "../../../packages/core/src/index.ts";
import type { Ask, SettleIn } from "./feats.ts";
import type { BarRead, Blessing, BlessingId, DaemonOn, Debt, DebtRun, DebtState, LineRun, LineState, Notches } from "./types.ts";
import { DEBT, LINE, emptyBar } from "./types.ts";

/** The line's state in this fight, or null before its `init` (between fights). */
export const lineOf = (es: EncSim): LineState | null => (es.enc.mech?.[LINE] as unknown as LineState | undefined) ?? null;

/** What the line keeps in the run, or null where it keeps nothing. */
export const lineRunOf = (run: RunState): LineRun | null => (run.mech?.[LINE] as unknown as LineRun | null | undefined) ?? null;

/** The points each of her cards has over its own as the fight stands: those it has for good, and those of this fight alone (`honed`). */
export function gainedOf(s: Pick<LineState, "notches" | "honed">): Notches {
  if (s.honed === undefined) return s.notches;
  const all: Record<string, number> = { ...s.notches };
  for (const [uid, n] of Object.entries(s.honed)) all[uid] = (all[uid] ?? 0) + n;
  return all;
}

/** The points each card of the run has over its own (`Notches`): as the fight counts them in one, those it has for good off it. */
export const notchesOf = (run: RunState, fight: EncSim | null = null): Notches => {
  const s = fight === null ? null : lineOf(fight);
  return s === null ? (lineRunOf(run)?.notches ?? {}) : gainedOf(s);
};

/** How many of the gods' daemons a card calls in when it is played. */
export const daemonsCalled = (face: Pick<CardFace, "effect">): number => face.effect.reduce((n, o) => n + (o.op === "mech" && o.id === DEBT && o.ev === "call" && typeof o.n === "number" ? o.n : 0), 0);

/** The debt's state in this fight, or null before its `init`. */
export const debtOf = (es: EncSim): DebtState | null => (es.enc.mech?.[DEBT] as unknown as DebtState | undefined) ?? null;

/** The debt's run state, or null for a run that has none yet. */
export const debtRunOf = (run: RunState): DebtRun | null => (run.mech?.[DEBT] as unknown as DebtRun | undefined) ?? null;

/** The debt's state as it stands now: the fight's copy in a fight, else the run's. */
function gods(es: EncSim): Pick<DebtState, "blessings" | "owed" | "letGo"> | null {
  return debtOf(es) ?? debtRunOf(es.run);
}

/** The blessings she holds now. */
export const blessingsHeld = (es: EncSim): readonly Blessing[] => gods(es)?.blessings ?? [];

/** Whether she holds a blessing: it works from the moment she takes it. */
export const blessingWorks = (es: EncSim, id: BlessingId): boolean => blessingsHeld(es).some((b) => b.id === id);

/** The blessings a reader or a part counts (Count Your Blessings, Cracked Deck, the Wheels): every one she holds. */
export const blessingsCounted = (es: EncSim): number => blessingsHeld(es).length;

/** The debts owed now, oldest first. */
export const debtsOwed = (es: EncSim): readonly Debt[] => gods(es)?.owed ?? [];

/** The debts she is rid of this run, beaten or let go (Pay Them Back). */
export const debtsLetGo = (es: EncSim): number => gods(es)?.letGo.length ?? 0;

/** The gods' daemons standing now, left to right as they came: those who came for a debt, and whoever was called in. */
export function daemonsStanding(es: EncSim): readonly DaemonOn[] {
  const on = new Set(es.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number));
  return (debtOf(es)?.standing ?? []).filter((x) => on.has(x.uid));
}
/** One of them by his uid, or undefined for any other foe. */
export const daemonBy = (es: EncSim, uid: number): DaemonOn | undefined => debtOf(es)?.standing.find((x) => x.uid === uid);
/** Those standing, by uid, who came for one of these debts. */
export const daemonsOf = (es: EncSim, debts: readonly number[]): readonly number[] => daemonsStanding(es).filter((x) => debts.includes(x.debt)).map((x) => x.uid);

/** The last act, whose one boss the gods watch from the walls: a trick counts there for every debt she owes. */
const WATCHED = 4;

/**
 * What `feats.ts` `settle` reads in this fight, for a bar: those a feat may send home now. Everywhere but in the last fight that is
 * whoever stands right in front of her, each by his rank, and one who is several bodies once for each; those a landing `fells` come after those it leaves, so that
 * a trick goes to somebody who would still be there. In the last fight it is every debt she owes, and the gods ask for the Groove. The
 * line shows what a landing does from it and the debt does it from it, so both read the same list.
 */
export function featsInput(es: EncSim, bar: BarRead, fells: readonly number[] = []): SettleIn {
  if (Number(es.run.act) >= WATCHED) return { bar, asks: debtsOwed(es).map((d): Ask => ({ id: d.id, god: d.god, size: "great" })) };
  const felled = (x: DaemonOn): boolean => fells.includes(x.uid);
  // One who fell earlier in the turn has been beaten, and no trick is his any more. Regression (dealt, 2027-01-01): Gravel Rash felled the last
  // Skinner as the turn ended, and the 720 that then felled Hill Bomb let the debt go for him.
  const there = (debtOf(es)?.standing ?? []).filter((x) => x.down !== true && es.enc.enemies.some((e) => (e.uid as number) === x.uid && e.hp > 0));
  return { bar, asks: [...there.filter((x) => !felled(x)), ...there.filter(felled)].flatMap((x) => Array.from({ length: x.bodies }, (): Ask => ({ id: x.uid, god: x.god, size: x.size, ...(looksIn(es, x) > 0 ? { later: true as const } : {}) }))) };
}
/** How many of her turns go by before a trick sends this one home: 0 once it does. */
export const looksIn = (es: EncSim, x: DaemonOn): number => Math.max(0, (x.looks ?? 0) - es.enc.turn);
/** Whether what a feat does here it does to her debts themselves, and not to whoever stands there. */
export const godsWatch = (es: EncSim): boolean => Number(es.run.act) >= WATCHED;

/** Those the landing under way sends home by its tricks, whatever its blow does to them: nothing climbs out of one of these. Written as it is said, before the blow (`line/payload.ts` `emitSends`), and read by the debt as he falls. */
const homeward = new WeakMap<object, ReadonlySet<number>>();
export const sendsHome = (es: EncSim, uids: readonly number[]): void => void (uids.length === 0 ? homeward.delete(es.enc) : homeward.set(es.enc, new Set(uids)));
export const goesHomeNow = (es: EncSim, uid: number): boolean => homeward.get(es.enc)?.has(uid) === true;
