// A Bailiff (synthesis 2.8, 3; promises 26, 44, 45): his size by act and by the blessings she held when she took his
// debt, his doubling hit, his manner in his god's coin as a hit flag, and the rails' Bailiffs of the Last Park. Unit
// `debt-fight`.
//
// A Bailiff is any foe whose definition carries `mech.debt.god` (the four gods' collectors, content/gods.ts) or whose
// `mech.line.role` is "rails" (the Last Park's). The debt sizes each one's hit as the Dues he wears past his face's hit,
// from the first turn he hits: his first hit, doubled for each turn since (`sizeHits`). That is worked out again at every
// turn's start from what he is and when he came, and is never kept as a count, so a save, a forecast's copy and a replay
// all read the same hit. Those who come for her debts take turns (`lineUp`): one of them hits a turn, whoever has not had
// his the longest, and the others wait and show what theirs will be. The Carver's manner is in his first hit; the Scab's is the debt's `beforeBlock`; the Kick's and
// the Catch's are flags on his attack that the line reads (types.ts `HitFlag`, L62).

import type { EncSim, EnemyDef, EnemyId, EnemyState, EnemyUid, Game, RunState, StatusDef } from "../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, changeStacks, defeatEnemies, emitMech, opsIn } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import { caseLineOf, foeLineOf } from "../line/data.ts";
import { bailiffsYours, blessingWorks, debtOf, debtRunOf, landedNow } from "../state.ts";
import type { BailiffOn, BarRead, Debt, DebtState, FoeDebt, Kind } from "../types.ts";
import { DEBT, DEBT_EV, KINDS } from "../types.ts";
import { part } from "../../content/keys.ts";
import { lineTuning } from "../line/tuning.ts";
import { debtTuning } from "./tuning.ts";

/**
 * The status a Bailiff wears for his hit past his face's: a `hitBonus` that lasts the fight (content/keys.ts `STATUS`).
 * The intent shows his hit with it. The pack states it in its status table (`debtCheck` asks for it).
 */
export const DUES = "dues";
export const DUES_STATUS: StatusDef = { id: DUES, behaviour: "hitBonus", ticks: "never", name: "Dues", note: "Dues: what he collects. His hit doubles each turn he stands." };

/** The god a foe's definition collects for (`mech.debt.god`), or null for a foe that is no god's Bailiff. */
export function godOf(def: EnemyDef | undefined): Kind | null {
  const data = def?.mech?.[DEBT];
  if (data === null || data === undefined || typeof data !== "object" || Array.isArray(data)) return null;
  const god = (data as Partial<FoeDebt>).god;
  return typeof god === "string" && (KINDS as readonly string[]).includes(god) ? god : null;
}

/** The Bailiff enemy of a god (content/keys.ts `bailiff_<kind>`), or null when the game has none. */
export function bailiffOf(game: Game, god: Kind): EnemyId | null {
  for (const def of Object.values(game.content.enemies)) if (godOf(def) === god) return def.id;
  return null;
}

/** The Last Park's rails' Bailiff (`mech.line.role` "rails"), or null. */
export function railsOf(game: Game): EnemyId | null {
  for (const def of Object.values(game.content.enemies)) if (foeLineOf(game, def.id)?.role === "rails") return def.id;
  return null;
}

/** The hit on a foe's own face: the largest number an attack of his pattern deals (his Dues are what he hits past it). */
export function faceHit(game: Game, id: EnemyId): number {
  let most = 0;
  for (const a of game.content.enemies[id]?.pattern.actions ?? []) for (const op of opsIn(a.effect)) if (op.op === "attack" && typeof op.amount === "number") most = Math.max(most, op.amount);
  return most;
}

/** The tuning's index for an act: Acts 1 to 4. */
const actAt = (act: number): number => Math.min(4, Math.max(1, Math.floor(act))) - 1;

/** The blessings she held when she took this debt: those whose debt is older than it (promise 45). */
function heldWhenTaken(run: RunState, debt: Debt): number {
  return (debtRunOf(run)?.blessings ?? []).filter((b) => b.debt < debt.id).length;
}

/** A first hit at an act: the act's hit, `perBlessing` more for each blessing held, and the Carver's half again. */
function firstHit(game: Game, act: number, held: number, god: Kind): number {
  const t = debtTuning(game).bailiff;
  return hitFrom(game, t.hit[actAt(act)]! * (1 + t.perBlessing * held), god);
}

/** A first hit in his god's manner: the Carver's half again. */
const hitFrom = (game: Game, hit: number, god: Kind): number => Math.max(0, Math.round(hit * (god === "spin" ? debtTuning(game).manners.cut : 1)));

/** His health and first hit for a debt: by act, `perBlessing` harder for each blessing she held when she took it, the Carver's half again. */
export function bailiffSize(game: Game, run: RunState, debt: Debt): { readonly hp: number; readonly hit: number } {
  return bailiffFor(game, debt.god, run.act, heldWhenTaken(run, debt));
}

/** The Bailiff a debt to this god would send in an act, taken with `held` blessings held: his health and his first hit (the offer's price). */
export function bailiffFor(game: Game, god: Kind, act: number, held: number): { readonly hp: number; readonly hit: number } {
  return { hp: debtTuning(game).bailiff.hp[actAt(act)]!, hit: firstHit(game, act, held, god) };
}

/** What a Bailiff on her side hits for in an act, for each trick of his god's kind she has landed this fight. */
export const perTrick = (game: Game, act: number): number => debtTuning(game).yours.per[actAt(act)]!;

/** What each Bailiff on her side hits for as this bar lands, harder under the Crossed Ledger, counting those of the debts it pays (`paying`). */
export function yoursHits(es: EncSim, bar: BarRead, paying: readonly number[] = []): readonly { readonly debt: number; readonly god: Kind; readonly per: number; readonly hits: number }[] {
  const per = perTrick(es.game, es.run.act) * (es.run.relics.includes(part("crossed_ledger")) ? lineTuning(es.game).parts.ledgerTimes : 1);
  const landed = landedNow(es);
  return bailiffsYours(es, paying).map((b) => ({ ...b, per, hits: per * (landed[b.god] + bar[b.god]) }));
}

/** The god whose Bailiff Sign Here calls in: the Catch, who deals. */
export const SIGNED_GOD: Kind = "hands";

/** The size of a Bailiff who walks in for no debt (Sign Here): the act's, sized by every blessing she holds now. */
export function walkInSize(es: EncSim, s: DebtState): { readonly hp: number; readonly hit: number } {
  const act = es.run.act;
  return { hp: debtTuning(es.game).bailiff.hp[actAt(act)]!, hit: firstHit(es.game, act, s.blessings.length, SIGNED_GOD) };
}

/** The least first hit a god's Bailiff is sized to, in any act, with no blessing held before his (`debtCheck` holds his face under it). */
export const leastHit = (game: Game, god: Kind): number => Math.min(...[1, 2, 3, 4].map((act) => firstHit(game, act, 0, god)));

/** A god's Bailiff as the board names him: "the Carver's Bailiff". */
export const bailiffName = (god: Kind): string => `${gods[god].name}'s Bailiff`;

/** The turn a foe came in, from its origin (`t3p/...`); 0 for one the case placed or one that came before the first turn. */
function cameIn(e: EnemyState): number {
  const m = /^t(\d+)[pe]\//.exec(e.origin);
  return m === null ? 0 : Number(m[1]);
}

/** A foe the case placed in its room (core rule 129's slot origin `s<i>`), not one that came in. */
const placed = (e: EnemyState): boolean => /^s\d+$/.test(e.origin);

/**
 * A foe's first hit, if the debt sizes it: a debt's Bailiff by his debt, the rails' Bailiffs by the park, a Bailiff who
 * walked in by what she holds. A god's Bailiff the case placed in its room comes for nobody's blessing, so he is the smaller one a room has (`room`).
 */
function firstHitOf(es: EncSim, s: DebtState, e: EnemyState): number | null {
  const on = s.standing.find((b) => b.uid === (e.uid as number));
  if (on !== undefined) {
    const debt = s.owed.find((d) => d.id === on.debt);
    if (debt !== undefined) return bailiffSize(es.game, es.run, debt).hit;
  }
  if (foeLineOf(es.game, e.enemy)?.role === "rails") return debtTuning(es.game).park.hit;
  const god = godOf(es.game.content.enemies[e.enemy]);
  if (god === null) return null;
  return placed(e) ? hitFrom(es.game, debtTuning(es.game).bailiff.room.hit[actAt(es.run.act)]!, god) : walkInSize(es, s).hit;
}

/** The health and first hit of a god's Bailiff a fight has in its own room, by act. */
export function roomSize(game: Game, act: number, god: Kind): { readonly hp: number; readonly hit: number } {
  const { hp, hit } = debtTuning(game).bailiff.room;
  return { hp: hp[actAt(act)]!, hit: hitFrom(game, hit[actAt(act)]!, god) };
}

/** The gods' Bailiffs a fight has in its room stand at the health the act gives those (`room`). */
export function sizePlaced(es: EncSim): void {
  const hp = debtTuning(es.game).bailiff.room.hp[actAt(es.run.act)]!;
  es.enc.enemies = es.enc.enemies.map((e) => (placed(e) && godOf(es.game.content.enemies[e.enemy]) !== null ? { ...e, hp, maxHp: hp } : e));
}

/** How many of the Bailiffs she owes for stand there as a fight of this act opens: the act's number, so a debt left unpaid weighs more in each act. */
export const atTheDoor = (game: Game, act: number): number => debtTuning(game).bailiff.door[actAt(act)]!;

/** What a Bailiff who is still standing hits for the time after the hit he shows, and whether that is the very next turn; null for any other foe. */
export function hitAfter(es: EncSim, e: EnemyState): { readonly hit: number; readonly every: boolean } | null {
  const s = debtOf(es);
  if (s === null) return null;
  const then = turnAfter(es, s, e);
  const hit = hitOn(es, s, e, then);
  return hit === null ? null : { hit, every: then === turnOf(es, s, e) + 1 };
}

/** A debt's Bailiff in the line of those who take turns, or undefined for any other foe. */
const inLine = (s: DebtState, uid: number): BailiffOn | undefined => s.standing.find((b) => b.uid === uid);

/** The back of the line: the turn after the last that one of these has, and no sooner than `from`. */
const backOf = (line: readonly { readonly turn: number }[], from: number): number => Math.max(from, ...line.map((b) => b.turn + 1));

/** The turn a foe the debt sizes hits on next: his own in the line, or for one who came for no debt this turn, once he hits at all. */
const turnOf = (es: EncSim, s: DebtState, e: EnemyState): number => inLine(s, e.uid as number)?.turn ?? Math.max(1, es.enc.turn, hitsFrom(es, s, e));

/** The turn he hits on after that one, with everybody who stands there now standing. */
function turnAfter(es: EncSim, s: DebtState, e: EnemyState): number {
  const line = s.standing.map((b) => ({ uid: b.uid, turn: b.turn }));
  const his = line.find((b) => b.uid === (e.uid as number));
  if (his === undefined) return turnOf(es, s, e) + 1;
  for (;;) {
    const first = line.reduce((a, b) => (b.turn < a.turn ? b : a));
    const next = backOf(line.filter((b) => b !== first), first.turn + 1);
    if (first === his) return next;
    first.turn = next;
  }
}

/**
 * The debts' Bailiffs take turns: whoever has had his goes to the back of the line, so one of them hits a turn. The turn
 * a Bailiff shows is never brought forward: one knocked out or paid leaves his turn empty.
 * The owner: "Taking unavoidable T1 damage feels bad." (2026-12-21) Two at the door hit for 40 to 120 on one turn between them.
 */
export function lineUp(es: EncSim, s: DebtState): void {
  for (const b of [...s.standing].sort((x, y) => x.turn - y.turn)) if (b.turn < es.enc.turn) b.turn = backOf(s.standing.filter((x) => x !== b), es.enc.turn);
}

/** The line as a fight opens: of those at the door whoever hits hardest has the first turn, since every hit doubles while its man waits; the older debt's first where two hit alike. */
export function lineAtDoor(es: EncSim, s: DebtState): void {
  const turns = s.standing.map((b) => b.turn).sort((a, b) => a - b);
  const first = (b: BailiffOn): number => bailiffSize(es.game, es.run, s.owed.find((d) => d.id === b.debt)!).hit;
  [...s.standing].sort((a, b) => first(b) - first(a) || a.debt - b.debt).forEach((b, i) => (b.turn = turns[i]!));
  sizeHits(es, s);
}

/** How many of their turns a foe still waits before the one he hits on: 0 for one who hits this turn, and for any foe the debt does not size. */
export function waitsFor(es: EncSim, e: EnemyState): number {
  const s = debtOf(es);
  return s === null || firstHitOf(es, s, e) === null ? 0 : Math.max(0, turnOf(es, s, e) - Math.max(1, es.enc.turn));
}

/** A Bailiff who stands by while another has his turn: he could hit by now, and has not just come in. */
export function standsBy(es: EncSim, e: EnemyState): boolean {
  const s = debtOf(es);
  return s !== null && inLine(s, e.uid as number) !== undefined && es.enc.turn >= hitsFrom(es, s, e) && waitsFor(es, e) > 0;
}

/** A god's Bailiff who stands there as a fight opens: he came for a debt, or the room has him. */
const opens = (es: EncSim, s: DebtState, e: EnemyState): boolean =>
  s.standing.some((b) => b.uid === (e.uid as number)) || (placed(e) && godOf(es.game.content.enemies[e.enemy]) !== null);

/**
 * A Bailiff who stands as a fight opens (`opens`) is just in, as anyone new is (core rule 54): turn 1 shows his hit and
 * waits, and he hits from turn 2; under Loophole each of them waits longer (`hitsFrom`), and one of several waits for his
 * turn (`lineUp`). The owner: "Taking unavoidable T1 damage feels bad." (2026-12-21) New foes "should not attack right
 * away". (2026-12-06)
 */
export function waitsFirst(es: EncSim, s: DebtState): void {
  for (const e of es.enc.enemies) if (firstHitOf(es, s, e) !== null && es.enc.turn < turnOf(es, s, e)) e.justIn = true;
}

/** The first turn a foe could hit: the one after he came in, and for a god's Bailiff never a fight's first (`waitsFirst`), and later still under Loophole. */
const hitsFrom = (es: EncSim, s: DebtState, e: EnemyState): number => Math.max(cameIn(e) + 1, opens(es, s, e) ? 2 : 1) + (blessingWorks(es, "loophole") ? (debtTuning(es.game).blessings.loophole?.["bailiffs"] ?? 0) : 0);

/** What a Bailiff's hit is on a turn: his first hit on the first he could hit on (`hitsFrom`), and doubled each turn he stands after it, his or not; null for a foe the debt does not size. */
function hitOn(es: EncSim, s: DebtState, e: EnemyState, turn: number): number | null {
  const first = firstHitOf(es, s, e);
  return first === null ? null : Math.round(first * debtTuning(es.game).bailiff.times ** Math.max(0, turn - hitsFrom(es, s, e)));
}

/**
 * Sets every Bailiff's hit to what it is on the turn he hits next (promise 45, `hitOn`, `turnOf`), so the hit he shows while he waits is the one that comes. A foe that came in during a turn sits that turn out
 * (core rule 54) and first hits in the next. Idempotent: it sets the Dues the turn asks, whatever they were.
 */
export function sizeHits(es: EncSim, s: DebtState): void {
  for (const e of es.enc.enemies) {
    if (e.hp <= 0) continue;
    const want = hitOn(es, s, e, turnOf(es, s, e));
    if (want === null) continue;
    const dues = Math.max(0, want - faceHit(es.game, e.enemy));
    const has = (e.statuses as Readonly<Record<string, number>>)[DUES] ?? 0;
    if (has !== dues) changeStacks(es, { unit: "enemy", uid: e.uid }, DUES, dues - has);
  }
}

/** Brings a debt's Bailiff in (core `addEnemy`) at his size, at the back of the line, his hit set; the debt says he came. */
export function bringBailiff(es: EncSim, s: DebtState, debt: Debt): BailiffOn {
  const id = bailiffOf(es.game, debt.god);
  if (id === null) throw new Error(`debt: the content has no Bailiff of ${gods[debt.god].name}, a foe whose mech.debt.god is "${debt.god}" (debt.check)`);
  const size = bailiffSize(es.game, es.run, debt);
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, hp: size.hp });
  const back = backOf(s.standing, 1);
  const on: BailiffOn = { uid: uid as number, debt: debt.id, god: debt.god, turn: back };
  s.standing.push(on);
  on.turn = Math.max(back, hitsFrom(es, s, es.enc.enemies.find((e) => e.uid === uid)!));
  sizeHits(es, s);
  emitMech(es, DEBT, DEBT_EV.bailiff, debt.id, () => `${capital(bailiffName(debt.god))} comes for what you owe.`, { foe: uid });
  return on;
}

/** A Bailiff who walks in for no debt (Sign Here): the Catch's, for this fight, collecting nothing. */
export function walkIn(es: EncSim, s: DebtState): EnemyUid | null {
  const id = bailiffOf(es.game, SIGNED_GOD);
  if (id === null || es.enc.outcome !== null) return null;
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, hp: walkInSize(es, s).hp });
  sizeHits(es, s);
  emitMech(es, DEBT, DEBT_EV.bailiff, 0, () => `${capital(bailiffName(SIGNED_GOD))} walks in for this fight.`, { foe: uid });
  return uid;
}

/**
 * The Last Park's rails' Bailiffs as it opens (2.10, LN633): `park.rails` of them sit on the rails, on Velvet's account,
 * at `park.hp` health and a first hit of `park.hit`; those the case placed count. Under `park.bailiffs` "own" none sits
 * there, and any the case placed leave.
 */
export function seatRails(es: EncSim, s: DebtState): void {
  if (caseLineOf(es.game, es.enc.caseId)?.park !== true) return;
  const t = debtTuning(es.game).park;
  const id = railsOf(es.game);
  if (id === null) return;
  const seated = es.enc.enemies.filter((e) => e.enemy === id).map((e) => e.uid);
  if (t.bailiffs === "own") {
    defeatEnemies(es, seated, "fled");
    return;
  }
  for (let k = seated.length; k < t.rails; k++) addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, hp: t.hp });
  sizeHits(es, s);
}

/** Sends a Bailiff off when his debt goes (core `defeatEnemies`, fled). */
export function sendOff(es: EncSim, s: DebtState, uid: EnemyUid): void {
  s.standing = s.standing.filter((b) => b.uid !== (uid as number));
  if (es.enc.enemies.some((e) => e.uid === uid)) defeatEnemies(es, [uid], "fled");
}

/** Each debt's Bailiff no longer on the board was knocked out: gone for this fight, and the debt stands (promise 45). */
export function markOut(es: EncSim, s: DebtState): void {
  for (const b of [...s.standing]) {
    if (es.enc.enemies.some((e) => (e.uid as number) === b.uid && e.hp > 0)) continue;
    s.standing = s.standing.filter((x) => x !== b);
    if (!s.out.includes(b.debt) && s.owed.some((d) => d.id === b.debt)) s.out.push(b.debt);
  }
}

const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
