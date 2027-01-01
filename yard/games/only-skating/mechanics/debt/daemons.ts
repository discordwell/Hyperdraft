// The gods' daemons (docs/yard/only-skating/daemons.md): three ranks for each god, the small ones who come in numbers, the middle
// one and the great one. Who comes to which act, with how much health, and how they stand in a fight: at his own stop on the
// road, his people first and he last; beside an act's boss, alone and one size bigger; and one whom a card calls in. What each of
// them does is the line's to say (`line/daemons.ts`), for it all goes by what she does with her line; his numbers are `tuning.ts`.
//
// A daemon on the board is a foe with a place in `DebtState.standing`, which has the debt he came for. When the last who came for it
// is gone the debt is gone with him: beaten, or sent home by the trick he wants to see (`fight.ts`).

import type { CaseId, EncSim, EnemyDef, EnemyId, EnemyUid, Game } from "../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, caseId, defeatEnemies, emitMech, enemyByUid } from "../../../../packages/core/src/index.ts";
import type { FoeKey } from "../../content/keys.ts";
import { foe } from "../../content/keys.ts";
import { numberWord } from "../line/say.ts";
import { blessingWorks } from "../state.ts";
import type { DaemonNumbers, DaemonOn, Debt, DebtState, DebtTuning, FoeDebt, Kind, PerAct, Size } from "../types.ts";
import { DEBT, DEBT_EV, KINDS } from "../types.ts";
import { debtTuning } from "./tuning.ts";

/** Each god's three, by rank. */
export const DAEMONS: Readonly<Record<Kind, Readonly<Record<Size, DaemonKey>>>> = {
  spin: { small: "skinner", middle: "hill_bomb", great: "butchers_bill" },
  grind: { small: "weeper", middle: "good_boy", great: "old_bellyful" },
  flip: { small: "heel", middle: "seen_it", great: "too_much" },
  hands: { small: "two_for_one", middle: "fine_print", great: "told_you_so" },
};
/** What climbs out of a Two-for-One she fells. */
export const HALF: DaemonKey = "two_for_one_half";
export const SIZES: readonly Size[] = ["small", "middle", "great"];

/** What each is called; of the small ones, one and several. */
export const NAMES = {
  skinner: { one: "Skinner", many: "Skinners" },
  hill_bomb: { one: "Hill Bomb", many: "Hill Bomb" },
  butchers_bill: { one: "Butcher's Bill", many: "Butcher's Bill" },
  weeper: { one: "Weeper", many: "Weepers" },
  good_boy: { one: "Good Boy", many: "Good Boy" },
  old_bellyful: { one: "Old Bellyful", many: "Old Bellyful" },
  heel: { one: "Heel", many: "Heels" },
  seen_it: { one: "Seen It", many: "Seen It" },
  too_much: { one: "Too Much", many: "Too Much" },
  two_for_one: { one: "Two-for-One", many: "Two-for-Ones" },
  two_for_one_half: { one: "Half of One", many: "Halves" },
  fine_print: { one: "The Fine Print", many: "The Fine Print" },
  told_you_so: { one: "Told You So", many: "Told You So" },
} as const satisfies Readonly<Partial<Record<FoeKey, { readonly one: string; readonly many: string }>>>;
export type DaemonKey = keyof typeof NAMES;
const isDaemon = (key: string): key is DaemonKey => key in NAMES;
/** One of them on the board, as the log names him. */
export function nameIn(es: EncSim, uid: number): string {
  const key = String(enemyByUid(es, uid as EnemyUid)?.enemy);
  return !isDaemon(key) ? "one of them" : key === "weeper" ? "one of the Weepers" : NAMES[key].one;
}

/** Who stands on the road and who beside the boss, by act: one size bigger at the gate, as far as there is one. */
const RANK: Readonly<Record<"road" | "gate", readonly [Size, Size, Size]>> = { road: ["small", "middle", "great"], gate: ["middle", "great", "great"] };
export type Where = keyof typeof RANK;
const at = (act: number): 0 | 1 | 2 => (Math.min(3, Math.max(1, Math.floor(act))) - 1) as 0 | 1 | 2;
export const sizeAt = (act: number, where: Where): Size => RANK[where][at(act)];
export const daemonAt = (god: Kind, act: number, where: Where): DaemonKey => DAEMONS[god][sizeAt(act, where)];

/** Whose a foe is, and which of that god's three, or null for a foe that is no god's. */
export function daemonOf(def: EnemyDef | undefined): FoeDebt | null {
  const data = def?.mech?.[DEBT] as Partial<FoeDebt> | undefined;
  return data !== undefined && typeof data.god === "string" && (KINDS as readonly string[]).includes(data.god) && (SIZES as readonly (string | undefined)[]).includes(data.size) ? (data as FoeDebt) : null;
}

/** A key's own numbers; a half has those of the one it climbed out of. */
export const numbersOf = (t: DebtTuning, key: string): DaemonNumbers => t.daemons[key === HALF ? "two_for_one" : key]!;
/** One of a daemon's numbers in an act, as the setting has it: Regular has its share of all health, and of the blows of Act 1. */
export const numberAt = (t: DebtTuning, n: PerAct | undefined, act: number, hard: boolean, is: "health" | "blow", times = 1): number => {
  const whole = (n?.[at(act)] ?? 0) * times;
  return Math.round(hard ? whole : is === "health" ? whole * t.regular.hp : at(act) === 0 ? whole * t.regular.hit : whole);
};
/** How many times his own numbers he is who comes for a blessing taken with so many held. */
export const timesAt = (t: DebtTuning, held: number | undefined): number => 1 + t.perHeld * (held ?? 0);
/** Whose blow goes past her Block, for she could have kept it off altogether. */
export const PAST: ReadonlySet<string> = new Set<DaemonKey>(["good_boy", "seen_it", "fine_print", "told_you_so"]);
/** How many times his own blow that is: one that no Block stops never grows, or a turn with nothing to choose in it would take all she has. */
export const blowTimes = (key: string, times: number | undefined): number => (PAST.has(key) ? 1 : (times ?? 1));
/** His health, for one body of him. */
export const healthAt = (t: DebtTuning, key: string, act: number, where: Where, hard: boolean, times = 1): number => numberAt(t, key === HALF ? numbersOf(t, key).half : numbersOf(t, key)[where], act, hard, "health", times);
/** Of his health as he comes, the most Old Bellyful's number is: more, and only one landing for all of him would open him. */
const BELLY_MOST = 0.75;
/** What a landing has to reach or it goes into Old Bellyful's belly, as he comes. */
export const swallowsAt = (t: DebtTuning, act: number, where: Where, hard: boolean, times = 1): number =>
  Math.round(Math.min(numberAt(t, numbersOf(t, "old_bellyful").under, act, hard, "health", times), BELLY_MOST * healthAt(t, "old_bellyful", act, where, hard, times)));
/** How many of a small one come at once. */
export const manyAt = (t: DebtTuning, key: string, act: number): number => Math.max(1, numbersOf(t, key).n?.[at(act)] ?? 1);
/** The Weepers are one foe with one bar, however many of them hold one another up. */
export const ONE_BAR: ReadonlySet<string> = new Set<FoeKey>(["weeper"]);

// ---- what is said of him --------------------------------------------------------------------------------------------------

/** What each does, as he is pointed at on the map, on the offer and in the fight: the whole of it, for somebody who has never met him. His numbers stand beside it. */
export const DOES: Readonly<Record<DaemonKey, string>> = {
  skinner: "Land, and one of them swings. Ride on, and all of them do.",
  weeper: "They hold each other up: one bar for all of them, and nobody falls until they all do.",
  heel: "Every second turn they're in the air. Nothing you land reaches them there, and as that turn ends they come down on you.",
  two_for_one: "Fell one, and two small blue ones climb out of him.",
  two_for_one_half: "There are two of him now, and they're cross.",
  hill_bomb: "Each turn you don't land on him he hits twice as hard. Land on him and he starts again.",
  good_boy: "Land on him without felling him, and he jumps up at you. Leave him alone and he sits.",
  seen_it: "Do a kind of trick you didn't do last turn, or the whip cracks.",
  fine_print: "It hits you for what the last trick in your line is worth, several times over. Always read the last line.",
  butchers_bill: "Every second turn the axe comes down. What you land on him in that turn knocks it aside. In the turns between he cracks the whip.",
  old_bellyful: "A small landing goes into his belly. A big one opens him up, and everything he has swallowed counts with it. Each turn he rings his bell at you.",
  too_much: "Four arms, four blows a turn. Each kind of trick in your line holds one back. With all four they stand there enchanted.",
  told_you_so: "His boards say what he has seen you do, this turn and the next two: LAND or RIDE, never three times the same. Do it, and the staff hits you. Do the other, and he can't believe it.",
};
/** His blow in a sentence, at the numbers of the act and the setting. */
export function blowWords(t: DebtTuning, key: DaemonKey, act: number, where: Where, hard: boolean, times = 1): string {
  const n = numbersOf(t, key), blow = (x: PerAct | undefined): number => numberAt(t, x, act, hard, "blow", times), size = (x: PerAct | undefined): number => numberAt(t, x, act, hard, "health", times), hit = numberAt(t, key === HALF ? n.halfHit : n.hit, act, hard, "blow", blowTimes(key, times));
  const past = "Block doesn't stop it.";
  switch (key) {
    case "skinner": return `A swing hits you for ${hit}.`;
    case "hill_bomb": return `He hits you for ${hit} at first, and for ${blow(n.most)} at the most.`;
    case "good_boy": return `He jumps for ${hit}. ${past}`;
    case "seen_it": return `The whip takes ${hit}. ${past}`;
    case "fine_print": return `${hit === 1 ? "Here it is once what that trick is worth." : hit === 2 ? "Here it is twice what that trick is worth." : `Here it is ${numberWord(hit)} times what that trick is worth.`} ${past}`;
    case "butchers_bill": return `The axe hits you for ${hit}, and ${blow(n.less)} less for each ${size(n.per)} you land on him in that turn. The whip hits you for ${blow(n.whip)}.`;
    case "old_bellyful": return `He swallows a landing under ${swallowsAt(t, act, where, hard, times)}. The bell hits you for ${hit}.`;
    case "too_much": return `Each arm hits you for ${hit}.`;
    case "told_you_so": return `The staff takes ${hit}. ${past}`;
    default: return `Each hits you for ${hit}.`;
  }
}

/** One of them in a sentence about sending him home: each of the small ones is one of several, and two of the Kick's are they. */
export const him = (key: DaemonKey, several: boolean): string => (several ? "one of them" : key === "too_much" || key === "seen_it" ? "them" : "him");

// ---- his own fight ---------------------------------------------------------------------------------------------------

/** One lot of his fight: who comes, how many bodies, and what he hits for as he steps in. */
export type DaemonLot = { readonly key: DaemonKey; readonly n: number; readonly stepsIn: number };
/** Who comes to his own fight in an act, one lot after another: his people first, and he last, who alone is `times` himself. */
export function lotsOf(t: DebtTuning, god: Kind, act: number, hard: boolean, times = 1): readonly DaemonLot[] {
  return SIZES.slice(0, at(act) + 1).map((size, i) => {
    const key = DAEMONS[god][size];
    return { key, n: size === "small" ? manyAt(t, key, act) : 1, stepsIn: numberAt(t, numbersOf(t, key).stepsIn, act, hard, "blow", i === at(act) ? times : 1) };
  });
}

/** The fight at a god's daemon's own stop, by the act (content/gods.ts makes the twelve). */
export const fightOf = (god: Kind, act: number): CaseId => caseId(`daemon_${at(act) + 1}_${god}`);
/** The god whose daemon's own fight a case is, or null. */
export const godOfFight = (kase: string): Kind | null => KINDS.find((k) => kase === fightOf(k, 1) || kase === fightOf(k, 2) || kase === fightOf(k, 3)) ?? null;

// ---- in a fight --------------------------------------------------------------------------------------------------------

const hardIn = (es: EncSim): boolean => es.run.difficulty === "hard";
/** The turn from which whoever is there from the start, or has come in during this one, does anything; a turn more under Loophole. */
const firstTurn = (es: EncSim, turn: number): number => turn + (blessingWorks(es, "loophole") ? (debtTuning(es.game).blessings.loophole?.["daemons"] ?? 0) : 0);

/** How big whoever stands for a debt is: by what she held as she took it, and in his own fight he alone, not his people. */
const timesHere = (es: EncSim, s: DebtState, debt: number, size: Size): number =>
  s.here?.is === "him" && size !== sizeAt(es.run.act, "road") ? 1 : timesAt(debtTuning(es.game), s.owed.find((d) => d.id === debt)?.held);

/** Writes a foe on the board down as one of the gods', for a debt (0: for none). */
function stands(es: EncSim, s: DebtState, uid: EnemyUid, debt: number, from: number): void {
  const e = enemyByUid(es, uid), his = e === null ? null : daemonOf(es.game.content.enemies[e.enemy]);
  if (e === null || his === null) return;
  const key = e.enemy as string, times = timesHere(es, s, debt, his.size);
  s.standing.push({ uid: uid as number, debt, god: his.god, size: his.size, ...(times === 1 ? {} : { times }), from: firstTurn(es, from), looks: firstTurn(es, from) + debtTuning(es.game).looks, bodies: ONE_BAR.has(key) ? manyAt(debtTuning(es.game), key, es.run.act) : 1, ...(key === DAEMONS.hands.great ? { roll: (Math.imul(s.dice ?? Number(es.run.seed), 31) + 977 * debt) | 0 } : {}) });
}

/** Puts one of them on the board: he sits out the turn he comes in, as anybody does. */
function bring(es: EncSim, s: DebtState, key: DaemonKey, debt: number, hp: number, at?: number): EnemyUid {
  const id = foe(key), uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, hp, ...(at === undefined ? {} : { at }) });
  // Whoever comes in is written down as he comes (`daemonCame`), for nobody's debt: his own is known here alone.
  const on = s.standing.find((x) => x.uid === (uid as number));
  // Nobody strikes on a fight's first turn who is there as it opens.
  if (on === undefined) stands(es, s, uid, debt, Math.max(2, es.enc.turn + 1));
  else s.standing[s.standing.indexOf(on)] = { ...on, debt, ...((times) => (times === 1 ? {} : { times }))(timesHere(es, s, debt, on.size)) };
  return uid;
}

/** His own fight opens: everybody in the room is his. In Act 1 they strike from the first turn, as everybody there does. */
export function roomIsHis(es: EncSim, s: DebtState, debt: number): void {
  for (const e of es.enc.enemies) stands(es, s, e.uid, debt, 1);
}

/** Whoever steps in, or is called, or climbs out of another: one of the gods' is written down as he comes. In his own fight he is there for the debt. */
export function daemonCame(es: EncSim, s: DebtState, uid: EnemyUid): void {
  if (s.standing.some((x) => x.uid === (uid as number))) return;
  const e = enemyByUid(es, uid);
  if (e === null || daemonOf(es.game.content.enemies[e.enemy]) === null || isExhibit(es)) return;
  stands(es, s, uid, s.here?.is === "him" ? s.here.debt : 0, es.enc.turn + 1);
}
/** The Collector's own collection of them (content/act3.ts `a3-early`) stands on its bases, for no debt and no trick. */
const isExhibit = (es: EncSim): boolean => (es.enc.caseId as string) === "a3_early";

/** The next debt's daemon steps in beside the act's boss, one size bigger than on the road: at once as the fight opens, and then he does nothing on its first turn. */
export function bringNext(es: EncSim, s: DebtState): void {
  const id = s.waiting.shift(), debt = s.owed.find((d) => d.id === id);
  if (debt === undefined) return;
  const key = daemonAt(debt.god, es.run.act, "gate"), uid = bring(es, s, key, debt.id, healthAt(debtTuning(es.game), key, es.run.act, "gate", hardIn(es), timesAt(debtTuning(es.game), debt.held)));
  emitMech(es, DEBT, DEBT_EV.daemon, debt.id, () => `${NAMES[key].one} comes for what you owe.`, { foe: uid });
}

/** The god whose small one Sign Here calls in: the Catch, who deals. */
export const SIGNED_GOD: Kind = "hands";
/** One of them walks in for this fight and for no debt (Sign Here). */
export function callIn(es: EncSim, s: DebtState): void {
  if (es.enc.outcome !== null) return;
  const key = DAEMONS[SIGNED_GOD].small, uid = bring(es, s, key, 0, healthAt(debtTuning(es.game), key, es.run.act, "road", hardIn(es)));
  emitMech(es, DEBT, DEBT_EV.daemon, 0, () => `A ${NAMES[key].one} walks in for this fight.`, { foe: uid });
}

/** Two halves climb out of a Two-for-One who has been felled, where he stood. */
export function comesApart(es: EncSim, s: DebtState, was: DaemonOn, place: number): void {
  for (let k = 0; k < HALVES; k++) bring(es, s, HALF, was.debt, healthAt(debtTuning(es.game), HALF, es.run.act, "road", hardIn(es), was.times), place + k);
}
export const HALVES = 2;

/** Those of a debt who still stand. */
export const ofDebt = (es: EncSim, s: DebtState, debt: number): readonly DaemonOn[] => s.standing.filter((x) => x.debt === debt && x.down !== true && enemyByUid(es, x.uid as EnemyUid) !== null);
/** Whether anybody is still to come for it: the lots of his own fight that wait for the room, or his place behind another at the boss. */
export const toCome = (es: EncSim, s: DebtState, debt: number): boolean => s.waiting.includes(debt) || (s.here?.is === "him" && s.here.debt === debt && es.enc.waves.some((w) => w.came === 0));

/** How many of her turns go by before one of them does anything: 0 once he acts in the turn to come. */
export const waitsFor = (es: EncSim, x: DaemonOn): number => Math.max(0, x.from - Math.max(1, es.enc.turn));
/** Whoever does nothing yet is just in, as anybody new is (core rule 54). The owner: "Taking unavoidable T1 damage feels bad." (2026-12-21) New foes "should not attack right away". (2026-12-06) */
export function sitsOut(es: EncSim, s: DebtState): void {
  for (const x of s.standing) {
    const e = enemyByUid(es, x.uid as EnemyUid);
    if (e !== null && waitsFor(es, x) > 0) e.justIn = true;
  }
}

/** Sends one of them off the board (core `defeatEnemies`, fled). */
export const sendOff = (es: EncSim, uid: number): void => void defeatEnemies(es, [uid as EnemyUid], "fled");

/** Forgets those who are gone, once every landing that felled them has been heard. */
export function forget(es: EncSim, s: DebtState): void {
  s.standing = s.standing.filter((x) => enemyByUid(es, x.uid as EnemyUid) !== null);
}

/** The enemy a debt has at a boss in this act, for who waits on NEXT. */
export const atGate = (game: Game, debt: Debt): EnemyId => game.content.enemies[foe(daemonAt(debt.god, debt.act, "gate"))]!.id;
