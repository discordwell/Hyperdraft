// `noise`, delve's risk module (docs/yard/delve/mechanic/synthesis.md 2.10, 6.2, 6.3), behind the mechanic contract
// (docs/yard/harness/X4-contract.md). As a turn ends it hears the course's `dug`, `rang` and `hushed`, counts the
// fight's marks, and owes one tell for a Work that passed one. At the next turn's start the tell shows; at the start of
// the turn after the tell, or the one after that, the told arrival comes in through the chassis's arrival, at the fight's
// noise level. What a fight heard goes on to the act's count, and each later fight of the act opens at the level that
// count reached.
//
// It writes its own state, arrivals and an arrival's Rise, and none of the course's state (L62): it reads the course's
// public events and nothing else of it (6.3). A3 r1 (part P-noise): it hears `hushed` too (Hush, S43), and `fired` only
// to know whether a Muffle was laid in the Work (Rings of Felt); it records each arrival's uid and level, which the
// course's port reads (`marksOf`, `arrivedOf`; Deep Echo, Ambush); and it reads the noise keepsakes by id at their
// points (keepsakes.ts). At the search's leaf a told arrival is priced as the leaf prices the same enemy standing
// (`value`), and its events have words of their own (`tell`).

import type { CaseDef, CaseId, EncSim, EncounterKey, EnemyId, EnemyState, EnemyUid, Game, Json, Mechanic, MechEvent, MechFault, MechRule, RngKey, RunState, Words } from "../../../../packages/core/src/index.ts";
import { addBlock, addEnemy, applyStatus, arrivalOrigin, caseDef, changeStacks, emitMech, enemyDef, enemyId, enemyMaxHp, gainGold, rollIndex, statusTableOf } from "../../../../packages/core/src/index.ts";
import type { NoiseCaseData, NoiseEvent, NoiseRun, NoiseState, Told, Wait, WaitRoom } from "../types.ts";
import { COURSE, NOISE } from "../types.ts";
import { placeOf } from "../course/foes/arrive.ts";
import { holds, keepsakeId } from "./keepsakes.ts";
import type { NoiseTuningAll } from "./tuning.ts";
import { NOISE_TUNING, noiseNumber, noiseTuning } from "./tuning.ts";
import { noiseCounts } from "./counts.ts";
import { joined, toldIn, waitsIn } from "./waits.ts";

/** The pack's status an arrival gains for each level above the first (a `hitBonus`: each of its hits deals that much more). */
export const RISE = "rise";

/** The pack's status Cracked Bell gives every foe each time the dark hears you (content/statuses.ts, P-quarry's). */
export const CRACKS = "cracks";

/** An arrival that came in this fight: its uid and the level it came at (S44; Rope and Bell, Toll Jar). */
export type Came = { readonly uid: number; readonly level: number };

/**
 * `enc.mech.noise` as A3 r1 widens it (types.ts `NoiseState`, the contract's): each arrival that came, and the noise of
 * rings heard this fight in units (Sacking Cloth). Both absent in a fight saved before the pool: none. `least` is the
 * health each foe that must fall (`mustFall`) had, by its uid, as the count of Works that bring none nearer to falling last
 * started again, and `still` that count (`drawsIn`).
 */
export type NoiseFight = NoiseState & { came?: Came[]; rung?: number; alone?: number; least?: Record<string, number>; still?: number };

const st = (s: Json): NoiseFight => s as unknown as NoiseFight;
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const levelOf = (n: NoiseState): number => n.level0 + n.marks;
const markUnits = (t: NoiseTuningAll): number => t.mark * t.unit;

/**
 * The level an arrival woken at fight level `level` comes at, as the keepsakes the run holds change it: Night's Bargain
 * two higher, Listening Stick one lower, never below the first.
 */
export function arrivalLevel(game: Game, run: RunState, level: number): number {
  const t = noiseTuning(game);
  const up = holds(run, "bargain") ? t.bargainLevels : 0;
  const down = holds(run, "listening") ? t.stickLower : 0;
  return Math.max(1, level + up - down);
}

/** Whether the card a `fired` event names is a Muffle: its course data holds the op `muffle` (the content's own data). */
function muffles(es: EncSim, ev: MechEvent): boolean {
  const uid = ev.about?.card;
  const id = uid === undefined ? undefined : es.run.deck[uid]?.card;
  const def = id === undefined ? undefined : (es.game.content.cards[id] as { readonly mech?: Readonly<Record<string, Json>> } | undefined);
  const course = def?.mech?.[COURSE] as { readonly ops?: readonly { readonly op?: Json }[] } | undefined;
  return course?.ops?.some((o) => o.op === "muffle") === true;
}

/**
 * What one Work's public events add to the fight's noise, in units: each ore dug, each ring, less each hush (S43); and
 * the rings' share. Under Rings of Felt a Work with a Muffle laid in it rings nothing. The rest is not heard.
 */
export function workNoise(es: EncSim, t: NoiseTuningAll, heard: readonly MechEvent[]): { readonly units: number; readonly rings: number } {
  const course = heard.filter((ev) => ev.by === COURSE);
  const silent = holds(es.run, "felt") && course.some((ev) => ev.ev === "fired" && muffles(es, ev));
  let units = 0;
  let rings = 0;
  for (const ev of course) {
    if (ev.ev === "dug") units += ev.n * t.ore;
    else if (ev.ev === "rang" && !silent) rings += ev.n * t.ring;
    else if (ev.ev === "hushed") units -= ev.n * t.unit;
  }
  return { units: units + rings, rings };
}

/**
 * The fight's noise after a Work's: what it heard and what the Work made, summed as the Work ends, so a Hush anywhere in
 * the row lowers the Work's own noise; never below the last mark passed, since a hush takes back no time the dark heard
 * you (rule noise.hush). Returns the marks it passes.
 */
function hear(es: EncSim, n: NoiseFight, t: NoiseTuningAll, heard: readonly MechEvent[], into: "heard" | "marks"): number {
  const made = workNoise(es, t, heard);
  const after = Math.max(n.marks * markUnits(t), n.heard + made.units);
  const marks = Math.floor(after / markUnits(t));
  if (into === "heard") {
    n.heard = after;
    if (made.rings !== 0) n.rung = (n.rung ?? 0) + made.rings;
  }
  return Math.max(0, marks - n.marks);
}

/**
 * A Work passed `passed` marks: one arrival is owed at the level they reached (heavier, not a crowd), unless Felt Boots
 * spare the fight's first; Loud Hammer's Guard and Cracked Bell's Cracks come for each mark (noise@mark). Said.
 */
function marked(es: EncSim, n: NoiseFight, t: NoiseTuningAll, passed: number, clearing = false): void {
  const first = n.marks === 0;
  n.marks += passed;
  const spared = first && holds(es.run, "feltboots");
  // The A3 r1 fixer (2026-12-12; fights.every-fight-ends, LN30): while no foe of the fight's own stands (`ownFoesLeft`),
  // a mark wakes nothing; what was told still comes. Before it, a deck whose spikes ring at
  // every Work and whose Cracks felled each arrival a Work or two after it came never emptied the room: the King fell
  // and his folk came on for ever (the measuring player's dev seed 1000045, Hard), and the census's T2 stalled 100 turns
  // with the King's Folk. The marks still count, and the act's count still hears every noise.
  // As the room would be cleared under fork won-fight's "comes" (`clearedSay`), the mark wakes as that arm says.
  const quiet = !clearing && es.enc.outcome === null && !ownFoesLeft(es, n);
  // One already owed only comes heavier, so it is no more than the fight has.
  const enough = n.owed === null && full(es, n);
  if (!spared && !quiet && !enough) n.owed = Math.max(n.owed ?? 0, arrivalLevel(es.game, es.run, levelOf(n)));
  // T5 r8 F8 (player-first-timer-b, player-model-c: a dig of six passed two marks, said only "The dark heard you.",
  // and the player looked for two arrivals): a Work past more than one mark says that one thing wakes, heavier.
  emitMech(es, NOISE, "marked", levelOf(n), () => (quiet ? quietWords(passed) : spared ? sparedWords(passed) : enough ? enoughWords(passed, t.mostAtOnce) : markedWords(passed)));
  if (es.enc.outcome !== null) return;
  if (holds(es.run, "loudhammer")) addBlock(es, { unit: "player" }, t.loudGuard * passed);
  if (holds(es.run, "crackedbell")) {
    const ctx = { source: { src: "relic", relic: keepsakeId("crackedbell") }, target: null, subject: null, paired: false } as const;
    for (const e of [...es.enc.enemies]) applyStatus(es, { unit: "enemy", uid: e.uid }, CRACKS, t.bellCracks * passed, ctx);
  }
}

const emit = (es: EncSim, ev: NoiseEvent, n: number): void => emitMech(es, NOISE, ev, n);

// ---- what the course's port reads (ops/noise.ts `noisePort`) ----------------------------------------------------------

/** The noise's state in the fight under way, or null where the noise keeps none. */
const fightOf = (es: EncSim): NoiseFight | null => (es.enc.mech?.[NOISE] ?? null) as NoiseFight | null;

/** The times the dark has heard you this fight (its marks), as the course's port reads them (Deep Echo, Echo Stone). */
export const marksOf = (es: EncSim): number => fightOf(es)?.marks ?? 0;

/** The foes standing that arrived this fight, front to back, as the course's port reads them (S44; Ambush). */
export function arrivedOf(es: EncSim): readonly EnemyUid[] {
  const came = new Set((fightOf(es)?.came ?? []).map((c) => c.uid));
  return es.enc.enemies.filter((e) => came.has(e.uid)).map((e) => e.uid);
}

/** The arrivals told and not yet come, and how many of them Brace the Door never held back, as the course's port reads them. */
export function calledOf(es: EncSim): { readonly n: number; readonly fresh: number } {
  const told = fightOf(es)?.told ?? [];
  return { n: told.length, fresh: told.filter((x) => x.held === undefined).length };
}

/**
 * The noise heard toward the next mark, priced at its share of what that mark would wake (the A3 r1 fixer, 2026-12-12;
 * fights.every-fight-ends). Priced only at the mark, a ring cost nothing until it passed one and then a whole arrival, so
 * with the noise one short of a mark the searching player laid no edge a Temper would ring for: at the Great Tor it laid
 * Find the Grain on its one free block for 60 Works, a bluesilver Pick in hand (the census's T2, dev seed 1003181). The
 * share is nothing where the next mark wakes nothing: the fight's own foes are down, the noise has all it may at once,
 * or Felt Boots spare its first.
 */
export function towardNext(es: EncSim, n: NoiseFight): number {
  if (!ownFoesLeft(es, n) || full(es, n) || (n.marks === 0 && holds(es.run, "feltboots"))) return 0;
  const t = noiseTuning(es.game);
  const share = (n.heard % markUnits(t)) / markUnits(t);
  return share * arrivalCost(es.game, es.run, n.sends, arrivalLevel(es.game, es.run, levelOf(n) + 1));
}

/**
 * Whether a foe of the fight's own stands: one no noise woke, the fight's first foes and a wave of its own once it came.
 * A wave still to come does not count: a wave holds back while its kind stands up to its number (core rule 55), and
 * the caves send its kind, so a lake eel's wave waited on the eels the noise woke, and they came while it waited (Out of
 * the Lake ran 100 turns, the census's T2 on Regular dev seed 1003356).
 */
function ownFoesLeft(es: EncSim, n: NoiseFight): boolean {
  const came = new Set((n.came ?? []).map((c) => c.uid));
  return es.enc.enemies.some((e) => !came.has(e.uid));
}

/**
 * Whether the noise has all it may at once (`mostAtOnce`): what it woke that stands, and what is told and not yet in.
 * 2026-12-22 (the players' reading: a Mender's fight with seven or eight Stone Hounds in line): a mark woke one more
 * however many stood, so a player behind a wall who felled none of them had five beside the Shield-bearer by turn 8 and
 * nine by turn 11 (Hard, dev seed 1004266). The marks still count, so the next to wake comes heavier.
 */
function full(es: EncSim, n: NoiseFight): boolean {
  const came = new Set((n.came ?? []).map((c) => c.uid));
  return es.enc.enemies.filter((e) => came.has(e.uid)).length + n.told.length >= noiseTuning(es.game).mostAtOnce;
}

/**
 * The A3 r2 fixer (the referee's F3; LN291, B5.29-fights-end, LN154): while only foes the noise woke stand, at the start
 * of each turn each of them gains Rise, one more each turn: 1, then 2, then 3, so by the k-th turn alone a hit is
 * k(k+1)/2 harder. Once the fight's own foes were down a mark woke nothing (the A3 r1 fixer), so nothing in the fight grew
 * with its length: on the growth measure's dev seed 1001200 one King's Folk at 99 health stood behind a drystone wall
 * mended to 113,127 by turn 183, which no hit of its could pass, while the player laid no hit. A foe that grows to meet
 * the wall, never a turn limit: a wall that mends as much each Work falls in time, and a player who hits wins sooner.
 */
function bolderAlone(es: EncSim, n: NoiseFight): void {
  if (es.enc.outcome !== null) return;
  const woke = new Set((n.came ?? []).map((c) => c.uid as number));
  const standing = es.enc.enemies.filter((e) => woke.has(e.uid as number));
  if (standing.length === 0 || ownFoesLeft(es, n)) return;
  n.alone = (n.alone ?? 0) + 1;
  for (const e of standing) changeStacks(es, { unit: "enemy", uid: e.uid }, RISE, n.alone);
}

/**
 * No safe place to wait (2026-12-22; the players' reading of Delve!, "a fight can stand still for ever"): once
 * `drawsInAfter` Works in a row have brought no foe that counts (`mustFall`) nearer to falling, each turn starts with Rise
 * for every foe standing: 1, then 2, then 4, twice as much each turn, until one is nearer. `bolderAlone` waits for the
 * last of the fight's own foes, so two wolves nobody struck kept it from ever running (Caught Out, seed 2000150, Hard: a
 * wall at 823 on turn 8 and 31,639 on turn 40, a wolf in from the dark every third turn and felled as it came).
 *
 * Nearer is a quarter of its full health lost since the count last started again, or fallen. At first any blow that
 * brought a foe lower than ever was enough, and a deck whose standing things took 4 a turn off a Miner of 300 and a Mender
 * of 500 stood in front of them unhurt for 60 turns (A Mender at the Wall and The Keystone, the measurer's seeds 1004308
 * and 1004364, 2026-12-22). A foe has four quarters to lose and its count never goes back up, so a fight ends.
 *
 * It doubles because a wall fed by lights mends by more each Work, and Rise that only climbs falls behind it. It is no
 * turn limit: a blow that is worth something stops it. A fight saved before it has no `least`: its count starts at its next
 * turn.
 */
function drawsIn(es: EncSim, n: NoiseFight): void {
  if (es.enc.outcome !== null) return;
  const was = n.least;
  const standing = new Map(es.enc.enemies.map((e) => [e.uid as number, e]));
  const nearer = was === undefined || Object.keys(was).map(Number).some((uid) => !standing.has(uid) || toLose(n, standing.get(uid)!) <= 0);
  n.still = nearer ? 0 : (n.still ?? 0) + 1;
  n.least = Object.fromEntries(mustFall(es, n).map((e) => [e.uid, nearer ? Math.min(e.hp, was?.[e.uid] ?? e.hp) : (was[e.uid] ?? e.hp)]));
  const more = drawnRise(noiseTuning(es.game), n.still);
  if (more > 0) for (const e of es.enc.enemies) changeStacks(es, { unit: "enemy", uid: e.uid }, RISE, more);
}

/** The health a foe has still to lose before it has lost a quarter of its full health since the count last started again. */
const toLose = (n: NoiseFight, e: EnemyState): number => Math.ceil(e.maxHp / 4) - ((n.least?.[e.uid] ?? e.hp) - e.hp);

/**
 * The foes that must fall for the fight to end: those of its own (it opened with them or they came in a wave) while one
 * stands, and any foe at all once none does. The noise sends another for each it woke that falls, and a foe that calls
 * others in (the Foreman his Watch, the King his Miners) calls the next. An arrival of either kind is told by its origin
 * (core `arrivalOrigin`: "<moment>/<kind>#<n>").
 */
function mustFall(es: EncSim, n: NoiseFight): readonly EnemyState[] {
  const woke = new Set((n.came ?? []).map((c) => c.uid));
  const own = es.enc.enemies.filter((e) => !woke.has(e.uid) && !e.origin.includes("/"));
  return own.length > 0 ? own : es.enc.enemies;
}

/** The Rise every foe gains as a turn starts after `still` Works in a row that brought none nearer to falling (`drawsIn`). */
export const drawnRise = (t: NoiseTuningAll, still: number): number => (still < t.drawsInAfter ? 0 : 2 ** Math.min(30, still - t.drawsInAfter));

/**
 * Rope and Bell (noise@arrivalFelled): the ore of the place's metal a won fight pays for the foes the noise woke, each
 * felled (a fight is won only when none stands). The noise writes no ore (it is the course's run state, L62): the
 * course's close pays it with its own (the integrator joins it at the course's `close` point).
 */
export function noiseOre(es: EncSim): number {
  const n = fightOf(es);
  if (n === null || !holds(es.run, "ropebell")) return 0;
  const standing = new Set(es.enc.enemies.map((e) => e.uid as number));
  return noiseTuning(es.game).ropeOre * (n.came ?? []).filter((c) => !standing.has(c.uid)).length;
}

// ---- content data ------------------------------------------------------------------------------------------------

/** The kind a case's place sends (`mech.noise` on the case), or why it cannot be read. */
export function caseNoise(def: CaseDef): NoiseCaseData | { readonly fault: string } {
  const raw = def.mech?.[NOISE];
  if (raw === undefined) return { fault: "has no `mech.noise`: the kind its place sends when the noise wakes something" };
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return { fault: "has a `mech.noise` that is not a record" };
  const extra = Object.keys(raw).filter((k) => k !== "sends");
  if (extra.length > 0) return { fault: `has \`mech.noise\` fields the noise does not read: ${extra.join(", ")}` };
  const sends = (raw as { readonly sends?: Json }).sends;
  if (typeof sends !== "string" || sends === "") return { fault: "has a `mech.noise.sends` that is not a kind's id" };
  return { sends };
}

/** The kind most of an act's plain fights send, for what wakes with no fight at hand: at an event, on the map. */
export function actSends(game: Game, run: Pick<RunState, "act">): string {
  const n = new Map<string, number>();
  for (const c of Object.values(game.content.cases)) {
    const data = c.act === run.act && c.tier === "normal" ? caseNoise(c) : null;
    if (data !== null && !("fault" in data)) n.set(data.sends, (n.get(data.sends) ?? 0) + 1);
  }
  const most = [...n].sort((a, b) => b[1] - a[1])[0];
  if (most === undefined) throw new Error(`noise: no plain fight of act ${run.act} sends anything`);
  return most[0];
}

/** Whether an enemy's definition carries rime anywhere: an attack flagged `rime` or `rime:N`, or the operation `{ op: "mech", ev: "rime" }`. */
function carriesRime(v: unknown): boolean {
  if (Array.isArray(v)) return v.some(carriesRime);
  if (v === null || typeof v !== "object") return false;
  const o = v as Readonly<Record<string, unknown>>;
  const flags = o["flags"];
  if (o["op"] === "attack" && Array.isArray(flags) && flags.some((f) => f === "rime" || (typeof f === "string" && f.startsWith("rime:")))) return true;
  if (o["op"] === "mech" && o["ev"] === "rime") return true;
  return Object.values(o).some(carriesRime);
}

function tuningFaults(t: NoiseTuningAll): MechFault[] {
  const out: MechFault[] = [];
  const path = "tuning.mech.noise";
  for (const k of ["unit", "mark", "actStep", "drawsInAfter"] as const)
    if (!Number.isInteger(t[k]) || t[k] < 1) out.push({ code: "tuning", path: `${path}.${k}`, message: `${k} is ${t[k]}: a whole number of 1 or more` });
  for (const k of ["ore", "ring", "hpPerLevel", "hitPerLevel", "cell", "cellHarder", "loudGuard", "bellCracks", "ropeOre", "tollGold", "stickLower", "sackLevels", "bargainLevels"] as const)
    if (!Number.isInteger(t[k]) || t[k] < 0) out.push({ code: "tuning", path: `${path}.${k}`, message: `${k} is ${t[k]}: a whole number of 0 or more` });
  if (!["cancels", "comes", "waits"].includes(t.wonFight))
    out.push({ code: "tuning", path: `${path}.wonFight`, message: `wonFight is ${String(t.wonFight)}: "cancels" (what was told never comes), "comes" (it comes in as the room would be cleared) or "waits" (it waits with the act's boss)` });
  if (!Number.isInteger(t.waitTurn) || t.waitTurn < 2) out.push({ code: "tuning", path: `${path}.waitTurn`, message: `waitTurn is ${t.waitTurn}: a whole number of 2 or more, so he never comes in before a player has read him` });
  const [least, most] = t.delay;
  if (t.delay.length !== 2 || !Number.isInteger(least) || !Number.isInteger(most) || least! < 1 || most! < least!)
    out.push({ code: "tuning", path: `${path}.delay`, message: `delay is [${t.delay.join(", ")}]: the least and the most turns from a tell to its arrival, the least 1 or more, so the tell always shows first (2.10)` });
  return out;
}

// ---- an arrival's weight and turn ----------------------------------------------------------------------------------

/**
 * What an arrival of `kind` at noise `level` weighs (2.10: heavier, not a crowd): its health, the difficulty's
 * (`enemyMaxHp`, or `hardHp` where Hard's growth would make a long fight feed on itself) and `hpPerLevel` basis points of that for each level above the first, which it comes in at (core's
 * `Arrival.hp`); and its Rise, `hitPerLevel` for each level above the first.
 */
export function weightOf(game: Game, run: RunState, kind: string, level: number): { readonly hp: number; readonly rise: number } {
  const t = noiseTuning(game);
  const above = Math.max(0, level - 1);
  const own = (run.difficulty === "hard" ? t.hardHp?.[kind] : undefined) ?? enemyMaxHp(game, run, enemyDef(game.content, enemyId(kind)));
  return { hp: heavier(t, own, level), rise: t.hitPerLevel * above };
}

/** The health of a foe of `hp` that comes at noise `level`. */
export const heavier = (t: Pick<NoiseTuningAll, "hpPerLevel">, hp: number, level: number): number => Math.round((hp * (10_000 + t.hpPerLevel * Math.max(0, level - 1))) / 10_000);

/**
 * The roll that says when a tell's arrival comes in: one a tell, named by the fight and the turn the tell showed (at
 * most one tell shows a turn). It is drawn from the run's seed only as the arrival may come in, so the state holds no
 * hidden turn: a public sample (core engine/public-sample.ts) changes the seed and draws its own, and the screen shows
 * what the rule says, "a turn or two after the tell". Core's `rngKeys` has no builder for a module's roll, so the noise
 * names its stream in their pattern.
 */
export const tellKey = (enc: EncounterKey, toldAt: number): RngKey => `noise/${enc}/${toldAt}` as RngKey;

/**
 * The turn at whose start a told arrival comes in: its first turn (`due`), or up to `delay[1] - delay[0]` turns later, as
 * `sim.ts` draws `1 + rng.int(2)`; and one turn more once Brace the Door held it back (`Told.held`).
 */
export function comesAt(es: EncSim, t: NoiseTuningAll, x: Told): number {
  if (x.waited !== undefined) return x.due + (x.held === undefined ? 0 : 1);
  const least = t.delay[0]!;
  return x.due + rollIndex(es.run, tellKey(es.enc.key, x.due - least), t.delay[1]! - least + 1) + (x.held === undefined ? 0 : 1);
}

/**
 * The fewest and the most turns from `turn` a told arrival may still take, by what the screen has shown: one held back
 * in turn `held` had not come by then, so its roll says a later turn.
 */
function whenComes(t: NoiseTuningAll, x: Told, turn: number): { readonly soonest: number; readonly latest: number } {
  const spread = x.waited !== undefined ? 0 : t.delay[1]! - t.delay[0]!;
  const later = x.held === undefined ? 0 : 1;
  const first = x.held === undefined ? x.due : Math.max(x.due, x.held + 1);
  return { soonest: Math.max(1, first + later - turn), latest: Math.max(1, x.due + spread + later - turn) };
}

/**
 * One arrival comes in now (core `addEnemy` at its weight's health, its Rise by `changeStacks`), is recorded with its
 * uid and level (S44: what Ambush strikes; Rope and Bell's and Toll Jar's pay), and is said.
 */
function bringIn(es: EncSim, n: NoiseFight, kind: string, level: number, at?: number): void {
  const w = weightOf(es.game, es.run, kind, level);
  const k = enemyId(kind);
  const uid = addEnemy(es, k, { origin: arrivalOrigin(es, k), cast: null, ownStep: null, from: null, hp: w.hp, ...placeOf(es, k), ...(at === undefined ? {} : { at }) });
  if (w.rise > 0) changeStacks(es, { unit: "enemy", uid }, RISE, w.rise);
  n.arrived += 1;
  n.came = [...(n.came ?? []), { uid, level }];
  emit(es, "arrived", level);
}

/** What a fight won adds to the act's count beside what it heard (LN28; synthesis 12.1): its cell, louder for a harder fight. */
export function cellOf(game: Game, caseId: CaseId): number {
  const t = noiseTuning(game);
  return caseDef(game.content, caseId).tier === "elite" ? t.cellHarder : t.cell;
}

// ---- what a player sees --------------------------------------------------------------------------------------------

/** An arrival as the rim shows it: the kind, its name, its level and its weight. Never its turn: that is the roll's. */
export type ArrivalView = { readonly kind: string; readonly name: string; readonly level: number; readonly hp: number; readonly rise: number };

/**
 * `observe`'s view (6.2): the rings toward the next mark (the seam's face draws them; no number of noise is shown), the
 * noise level, a tell owed at the next turn's start, the arrivals told, and the price: what the next mark would wake.
 */
export type NoiseView = {
  readonly rings: number;
  /**
   * The noise heard toward the next mark, as a person counts it: `rings` with its part of a noise, where a ring makes one
   * and a half (T5 r6 F4: under ring-and-a-half the count said 1 of 3 after a ring of 1.5).
   */
  readonly heard: number;
  readonly of: number;
  readonly level: number;
  /**
   * The level the act's carried tell comes at, where the act's count carried noise into this fight (the noise of the
   * act's earlier fights); 0 where it carried none. A told arrival at this level is the carried one (client/table.tsx).
   */
  readonly carried: number;
  readonly owed: ArrivalView | null;
  /**
   * Each arrival told, with the fewest and the most turns from now it may come in (the roll is never shown). `waited`: it
   * waited here, and in the boss's room it steps in front of him.
   */
  readonly told: readonly (ArrivalView & { readonly soonest: number; readonly latest: number; readonly waited?: WaitRoom })[];
  /** The boss that what is told here goes on to wait with, once the fight is won first; null where it then never comes. */
  readonly ahead: string | null;
  readonly next: ArrivalView;
  /** Whether the noise has all it may at once: the next mark wakes nothing while it does. */
  readonly full: boolean;
  /** Listening Stick (noise@told): what the mark after the next would wake; null without it. */
  readonly after: ArrivalView | null;
  /** The dark drawing in on a fight that stands still, from `DRAWS_SHOWN` turns before its first Rise; null else. */
  readonly draws: DrawsView | null;
};

/**
 * The dark drawing in (`drawsIn`), as a turn shows it: the turns until every foe gains Rise, how much, the Works in a row
 * that brought none nearer to falling, the foes that count, each with the health it has to lose to stop it, and whether
 * they are the fight's own beside others that came in.
 */
export type DrawsView = { readonly turns: number; readonly rise: number; readonly still: number; readonly foes: readonly { readonly uid: number; readonly more: number }[]; readonly own: boolean };

/** How many turns before its first Rise the dark's drawing in shows. */
const DRAWS_SHOWN = 3;

function drawsView(es: EncSim, n: NoiseFight): DrawsView | null {
  const t = noiseTuning(es.game);
  const still = n.still ?? 0;
  const turns = Math.max(1, t.drawsInAfter - still);
  if (still === 0 || turns > DRAWS_SHOWN || es.enc.outcome !== null) return null;
  const foes = mustFall(es, n).map((e) => ({ uid: e.uid as number, more: Math.min(e.hp, toLose(n, e)) }));
  return { turns, rise: drawnRise(t, still + turns), still, foes, own: foes.length < es.enc.enemies.length };
}

/** The dark drawing in, said: in the text game's lines, and on the page by each foe that counts. */
export const drawsWords = (d: DrawsView): string =>
  `${d.own ? "None of the fight's own foes" : "No foe"} has fallen or lost a quarter of its health in ${d.still} turns. ${d.turns <= 1 ? "Next turn" : `In ${d.turns} turns`} the dark draws in: every foe gains Rise ${d.rise}, then twice as much each turn, until one has.`;

export function arrivalView(game: Game, run: RunState, kind: string, level: number): ArrivalView {
  const w = weightOf(game, run, kind, level);
  return { kind, name: enemyDef(game.content, enemyId(kind)).name, level, hp: w.hp, rise: w.rise };
}

export const oneOf = (name: string): string => `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`;

/**
 * An arrival as a person says it: "a Starving Wolf (26 health, each hit 2 harder)". No "noise level", "mark" or "tell":
 * the screen never shows what they are (T5 r4 looker-rules R7, looker-screen S29, looker-first-timer F3).
 */
const weightText = (a: ArrivalView): string => `${oneOf(a.name)} (${a.hp} health${a.rise > 0 ? `, each hit ${a.rise} harder` : ""})`;

/** When a told arrival comes in, from the fewest and the most turns from now. */
function whenText(soonest: number, latest: number): string {
  const turn = (n: number) => (n <= 1 ? "next turn" : `in ${n} turns`);
  return soonest >= latest ? `It gets here ${turn(latest)}.` : soonest <= 1 && latest === 2 ? "It gets here next turn or the one after." : `It gets here in ${soonest} to ${latest} turns.`;
}

// ---- its worth at the search's leaf, and its words ---------------------------------------------------------------------

/**
 * The leaf's prices, in one point of Wren's health (sim eval.ts `EVAL_WEIGHTS`: `enemyHp`, `enemyAlive`, and an enemy's
 * Grit, the leaf's hit bonus). Stated here, not imported, so the pack never loads the sim; the noise's test holds them
 * to the leaf's.
 */
export const LEAF_PRICES = { enemyHp: 0.6, enemyAlive: 4, hitBonus: 1.5 } as const;

/**
 * What an arrival told or owed costs at the leaf: what the leaf charges for the same enemy once it stands, at its
 * weight (as the leaf prices a wave still to come, sim eval.ts `wavesToCome`), so its coming in moves nothing but
 * where it is counted. Sized from the leaf's own prices, never fitted to a win rate (docs/yard/harness/X4-contract.md).
 */
export function arrivalCost(game: Game, run: RunState, kind: string, level: number): number {
  const w = weightOf(game, run, kind, level);
  return LEAF_PRICES.enemyHp * w.hp + LEAF_PRICES.enemyAlive + LEAF_PRICES.hitBonus * w.rise;
}

/** A mark's words: the Work that passed one, or several, which still wake one thing (rule noise.one-a-work). */
export const markedWords = (passed: number): string =>
  passed > 1 ? `The dark heard you ${passed === 2 ? "twice" : `${passed} times`} over. One thing wakes for it, and it will come heavier.` : "The dark heard you.";

/** A mark once the fight's own foes are down: heard, and nothing more comes to this fight (the A3 r1 fixer). */
export const quietWords = (passed: number): string => `The dark heard you${passed > 1 ? ` ${passed === 2 ? "twice" : `${passed} times`} over` : ""}, but nothing more comes to this fight.`;

/** What the noise has at once, as a rule and a mark say it: "Three things it woke are here or on their way". */
const allItHas = (most: number): string => `${most === 3 ? "three" : most} things it woke are here or on their way`;

/** A mark once the noise has all it may at once (`full`): heard, and nothing wakes for it. */
export const enoughWords = (passed: number, most: number): string => `The dark heard you${passed > 1 ? ` ${passed === 2 ? "twice" : `${passed} times`} over` : ""}, but ${allItHas(most)}, and nothing more wakes.`;

/** The fight's first mark under Felt Boots: heard, and nothing wakes for it (noise@mark). */
export const sparedWords = (passed: number): string => `The dark heard you${passed > 1 ? ` ${passed === 2 ? "twice" : `${passed} times`} over` : ""}, but nothing wakes this time.`;

/** What a won fight leaves behind it goes on to the act's boss, by the name of his fight. */
export const waitsWords = (n: number, boss: string): string => (n === 1 ? `What stirred in the dark goes on ahead. It waits with ${boss}.` : `${n} things that stirred in the dark go on ahead. They wait with ${boss}.`);

const TELLS: Readonly<Record<NoiseEvent, (n: number) => string>> = {
  marked: () => "The dark heard you.",
  told: () => "Something stirs out in the dark, and it is coming.",
  arrived: (n) => (n > 1 ? "Something comes in out of the dark, heavier for all the noise." : "Something comes in out of the dark."),
  neverCame: (n) => (n === 1 ? "What stirred in the dark never came." : `${n} things that stirred in the dark never came.`),
  waits: (n) => waitsWords(n, "the act's boss"),
};

/**
 * Fork won-fight's second arm (LN36 (3); docs/yard/harness X4c, item 3), the contract's `cleared` say: under "comes", as
 * the room would be cleared, the winning Work's noise so far is counted toward its marks (not into `heard`, which
 * `turnEnd` adds as it hears the same Work after, so nothing wakes twice), and everything told and owed comes in at once.
 * Under "cancels", the decided arm, it says nothing and the room is cleared.
 */
function clearedSay(es: EncSim, s: Json, heard: readonly MechEvent[]): void {
  const t = noiseTuning(es.game);
  if (t.wonFight !== "comes") return;
  const n = st(s);
  const passed = hear(es, n, t, heard, "marks");
  if (passed > 0) marked(es, n, t, passed, true);
  for (const x of n.told) bringIn(es, n, x.kind, x.level);
  if (n.owed !== null) bringIn(es, n, n.sends, n.owed);
  n.told = [];
  n.owed = null;
}

/** The fight of the boss of the act the run is in: where what a won fight leaves behind it waits. */
export const bossOf = (game: Game, run: Pick<RunState, "act">): CaseDef | undefined => {
  const act = game.content.acts.find((a) => a.act === run.act);
  return act === undefined ? undefined : game.content.cases[act.boss.fallback];
};

/** That boss as a sentence says him: "the Great Tor". */
export const bossName = (game: Game, run: Pick<RunState, "act">): string => (bossOf(game, run)?.name ?? "the act's boss").replace(/^The /, "the ");

/** What the noise had told or owed, and not brought in. */
const unmet = (n: NoiseState): readonly Wait[] => [...n.told.map(({ kind, level }) => ({ kind, level })), ...(n.owed === null ? [] : [{ kind: n.sends, level: n.owed }])];

/**
 * Who goes on to wait with the act's boss if this fight is won as it stands: what the noise had told or owed. None from
 * the boss's own fight, past which the act has no room, nor under the arms where a won fight cancels it.
 */
const goesOn = (es: EncSim, n: NoiseState): readonly Wait[] => (leadsOn(es) ? unmet(n) : []);

/** Whether what a won fight leaves behind it has a boss to wait with. */
const leadsOn = (es: EncSim): boolean => noiseTuning(es.game).wonFight === "waits" && caseDef(es.game.content, es.enc.caseId).tier !== "boss";

/** What he who waits costs at the leaf (`arrivalCost`). */
const waitsCost = (game: Game, run: RunState, w: Wait | null): number => (w === null ? 0 : arrivalCost(game, run, w.kind, w.level));

/** What a fight won as it stands costs at the act's boss, past who waits there already. */
function goneOnCost(es: EncSim, n: NoiseState): number {
  const waits = waitsIn(es.run);
  return waitsCost(es.game, es.run, joined(waits, goesOn(es, n))) - waitsCost(es.game, es.run, waits);
}

/** Who would wait in a room once one more goes there, and who waits now (`was`; null: nobody). */
export type OneMore = { readonly who: ArrivalView; readonly was: ArrivalView | null };

/** What `w` going to wait in a room would change there: `grows`, the levels he who waits there already gains for it. */
export const oneMore = (game: Game, run: RunState, w: Wait, grows: number, room: WaitRoom = "boss"): OneMore => {
  const then = joined(waitsIn(run, room), [w], grows)!;
  return { who: arrivalView(game, run, then.kind, then.level), was: waitsView(game, run, room) };
};

/** That in words: "A Starving Wolf (16 health) goes to wait with the Great Tor", or how the one who waits grows. */
export const oneMoreWords = (game: Game, run: RunState, m: OneMore, room: WaitRoom = "boss"): string => {
  const where = room === "boss" ? `with ${bossName(game, run)}` : "in the next fight";
  return m.was === null ? `${cap(weightText(m.who))} goes to wait ${where}` : `The ${m.was.name} waiting ${where} comes with ${m.who.hp} health, not ${m.was.hp}`;
};

/**
 * `w` goes to wait with the act's boss, or in the next fight's room: for the course's dig on (course/digon.ts) and events,
 * which write nothing of the noise's themselves (promise 11).
 */
export function sendAhead(run: RunState, w: Wait, grows: number, room: WaitRoom = "boss"): void {
  const r = (run.mech?.[NOISE] ?? null) as NoiseRun | null;
  const held: NoiseRun = r !== null && r.act === run.act ? r : { act: run.act, count: 0 };
  const next: NoiseRun = { ...held, [room === "boss" ? "waits" : "next"]: joined(waitsIn(run, room), [w], grows)! };
  run.mech = { ...(run.mech ?? {}), [NOISE]: next as unknown as Json };
}

/** Who waits with the act's boss, or in the next fight's room, as every screen shows them. */
export const waitsView = (game: Game, run: RunState, room: WaitRoom = "boss"): ArrivalView | null => {
  const w = waitsIn(run, room);
  return w === null ? null : arrivalView(game, run, w.kind, w.level);
};

// ---- the module ------------------------------------------------------------------------------------------------------

const T = NOISE_TUNING;
const noiseCount = (units: number): string => noiseNumber(units / T.unit);

/** A count of noise in units, as a rule says it: "one noise", "1.5 noise". */
function noiseSaid(units: number): string {
  const n = noiseNumber(units / NOISE_TUNING.unit);
  return n === "1" ? "one noise" : `${n} noise`;
}

const RULES: readonly MechRule[] = [
  // A1 r1 verifier finding 16: the noise of an ore and of a ring read off the tuning (`ore`, `ring` over `unit`).
  { id: "noise.heard", text: `Each ore dug makes ${noiseSaid(NOISE_TUNING.ore)}, unless a Muffle to its left quiets the dig. A spike rings ${noiseSaid(NOISE_TUNING.ring)} each time it fires, so twice when a Swing Through before it fires it twice. A Temper with no edge to lift rings nothing after the Work it was laid in. Struck Lode's ring is the ore it shakes loose. Ore shaken loose is no dig, so a Muffle does not quiet it. A card that says it makes noise rings as a spike does.` },
  // A3 r1 S43 (Hush): summed with the rest of its Work's noise as the Work ends, so its place in the row does not matter.
  { id: "noise.hush", text: "A card that lowers the noise lowers it as its Work ends, after the noise the Work made is added, so it cancels that noise wherever it lies in the row. It never takes back a time the dark heard you: the count does not fall below where it started after the last one." },
  { id: "noise.mark", text: `Each time the fight's noise reaches a multiple of ${T.mark}, the dark has heard: a mark. The fight's noise level is the level it opened at and its marks.` },
  {
    id: "noise.bill",
    text: "A Work that passes a mark owes a tell. It shows at the start of the next turn: \"Something stirs out in the dark, and it is coming.\" One thing of the place comes in at the start of the turn after the tell, or the one after that. It shows its intent at once, unless the place's dark hides it (on the meadow it comes in behind the front, unread unless a light stands), and first acts in the foes' turn after the turn it came in.",
  },
  // The A3 r1 fixer (2026-12-12; fights.every-fight-ends): while only the noise's arrivals stand, nothing more wakes.
  // The A3 r2 fixer (LN291): and they grow bolder each turn they stand alone (`bolderAlone`).
  { id: "noise.one-a-work", text: `One Work wakes one arrival, however many marks it passed. While ${allItHas(T.mostAtOnce)}, a mark wakes nothing. While only foes the noise woke stand, a mark wakes nothing, and what was told still comes. At the start of each turn they stand alone, each gains Rise, one more each turn: 1, then 2, then 3.` },
  // 2026-12-22 (the players' reading: a fight that stood still for ever): `drawsIn`.
  {
    id: "noise.draws-in",
    text: `There is no safe place to wait. When ${T.drawsInAfter} Works in a row bring no foe nearer to falling, the dark draws in: each turn starts with Rise for every foe standing, 1, then 2, then 4, twice as much each turn, until a foe is nearer. A foe is nearer once it has lost a quarter of its full health since that last happened, or it falls. A foe the noise woke, or another foe called in, counts only once none of the fight's own stands.`,
  },
  { id: "noise.level", text: `An arrival comes at the fight's noise level when its tell was owed. Each level above the first gives it ${T.hpPerLevel / 100}% more health and ${T.hitPerLevel} more on each hit. On Hard, what the noise wakes in the second and third acts has less health than a foe of its kind who belongs to the fight.` },
  // 2026-12-22 (Brace the Door): `Told.held`.
  { id: "noise.held-back", text: "A card that holds back what the noise called makes each thing told and not yet in come a turn later than it would have. Nothing is held back twice." },
  {
    id: "noise.won",
    text:
      T.wonFight === "comes"
        ? "When the room would be cleared, everything the noise told and had not brought in comes in at once, with what the winning Work woke. The room is cleared when they fall."
        : T.wonFight === "waits"
          ? "When the room is cleared, what the noise told and had not brought in goes on ahead, with what the winning Work woke, and waits with the act's boss. The room being empty does not bring it in early. In the boss's own fight it never comes: that fight ends as he falls."
          : "When the room is cleared, what the noise told and had not brought in never comes. The room being empty does not bring it in early.",
  },
  // 2026-12-22 (dig on; noise/waits.ts).
  {
    id: "noise.waits",
    text: `One waits with an act's boss: the first to go ahead. Each after him that a fight's noise told makes him come a level heavier instead. The boss's fight shows him from its first turn, and he steps in front of the boss at the start of turn ${T.waitTurn}. One that woke at an Event you dug waits in your next fight by the same rule, and goes on to the boss if that fight is won before he comes in. He does not wait past his act.`,
  },
  {
    id: "noise.act-count",
    text: `Everything heard goes on to the act's count: each ore dug, each ring, and each swing at an Event you dig at. Each fight won adds ${noiseCount(T.cell)} more noise to it, and a harder fight ${noiseCount(T.cellHarder)}. Each later fight of the act opens a noise level higher for every ${T.actStep} noise of it, with a tell on its first turn. The count starts again at each new act.`,
  },
];

export const noise: Mechanic = {
  id: NOISE,
  role: "risk",
  secondWay: false,
  // Its own state, the arrivals it brings in (core addEnemy), and an arrival's Rise (core changeStacks); A3 r1, its
  // keepsakes': Loud Hammer's Guard (block), Cracked Bell's Cracks (statuses), Toll Jar's gold. Nothing of the course's.
  writes: [NOISE, "arrivals", "statuses", "block", "gold"],
  tuning: NOISE_TUNING,
  rules: RULES,
  // A3 r2 (the buildable critic's B4; LN226): the count the fight's screen shows.
  counts: noiseCounts(),
  check: (game) => {
    const out: MechFault[] = [...tuningFaults(noiseTuning(game))];
    const rise = statusTableOf(game).find((d) => d.id === RISE);
    if (rise === undefined || rise.behaviour !== "hitBonus")
      out.push({ code: "rise", path: "statuses", message: `the pack states no \`${RISE}\` status that adds to hits: an arrival above the first level takes it` });
    // A3 r1: Cracked Bell gives every foe Cracks, so a pack that offers it states the status.
    if (game.content.relics[keepsakeId("crackedbell")] !== undefined && !statusTableOf(game).some((d) => d.id === CRACKS))
      out.push({ code: "cracks", path: "statuses", message: `the pack offers Cracked Bell and states no \`${CRACKS}\` status: each time the dark hears you it gives every foe Cracks` });
    const seen = new Set<string>();
    for (const def of Object.values(game.content.cases)) {
      const path = `cases.${def.id}.mech.noise`;
      const data = caseNoise(def);
      if ("fault" in data) {
        out.push({ code: "case", path, message: `the case ${data.fault}` });
        continue;
      }
      const kind = game.content.enemies[data.sends as EnemyId];
      if (kind === undefined) {
        out.push({ code: "kind", path, message: `the case sends ${data.sends}, which is no enemy of the content` });
        continue;
      }
      if (seen.has(kind.id)) continue;
      seen.add(kind.id);
      // 6.3: the bill never lands on the course's limit. Rime takes blocks, so no kind the noise brings carries it.
      if (carriesRime(kind)) out.push({ code: "rime", path: `enemies.${kind.id}`, message: `${kind.id}, a kind the noise sends, carries rime, which takes the course's blocks: the noise's bill would land on the course's limit` });
    }
    return out;
  },
  // The arrivals told and the one owed that have not come in (HG, LN38; T5 r10 looker-first-timer F2: the screen said "The
  // last of them are in: beat the 1 standing" beside "A Lake Eel ... is coming"), so it says the room must be cleared
  // before the one told comes in. The same count as a won fight's `neverCame`.
  coming: (_es, s) => {
    const n = st(s);
    return n.told.length + (n.owed === null ? 0 : 1);
  },
  init: (es, run) => {
    const t = noiseTuning(es.game);
    const data = caseNoise(caseDef(es.game.content, es.enc.caseId));
    if ("fault" in data) throw new Error(`noise: the case ${es.enc.caseId} ${data.fault} (noise.check)`);
    const r = run as unknown as NoiseRun | null;
    const count = r !== null && r.act === es.run.act ? r.count : 0;
    // A3 r1, Bottomless Sack's noise side: every fight opens a level higher.
    const level0 = Math.floor(count / (t.actStep * t.unit)) + (holds(es.run, "bottomless") ? t.sackLevels : 0);
    // A fight the act's count opens a level up shows a tell on its first turn (2.10), at the level an arrival comes at.
    const waited = toldIn(t, es.run, caseDef(es.game.content, es.enc.caseId).tier === "boss" ? "boss" : "next", run);
    const s: NoiseState = { sends: data.sends, level0, heard: 0, marks: 0, owed: level0 >= 1 ? arrivalLevel(es.game, es.run, level0) : null, told: waited, arrived: 0 };
    return s;
  },
  run: {
    // Who waits ahead, between fights: the text game's line beside the ore.
    carried: (game, _r, fight, run) => {
      if (fight !== undefined || run === undefined) return null;
      const [next, boss] = [waitsView(game, run, "next"), waitsView(game, run)];
      const lines = [...(next === null ? [] : [`waiting in the next fight: ${weightText(next)}`]), ...(boss === null ? [] : [`waiting with ${bossName(game, run)}: ${weightText(boss)}`])];
      return lines.length === 0 ? null : lines.join(", ");
    },
    init: (_game, run) => ({ act: run.act, count: 0 }) satisfies NoiseRun,
    // A won fight's noise goes on to the act's count, and its cell beside it (LN28: a harder fight's is louder); a new act
    // starts it again. (A lost fight ends the run: no close.) A3 r1: under Sacking Cloth (noise@actCount) the rings' noise
    // stays in the fight; Toll Jar (noise@arrivalFelled) pays for each arrival felled, all of them in a won fight.
    close: (es, s, r) => {
      const prev = r as unknown as NoiseRun;
      const n = s === null ? null : st(s);
      const heard = n === null ? 0 : holds(es.run, "cloth") ? Math.max(0, n.heard - (n.rung ?? 0)) : n.heard;
      if (n !== null && holds(es.run, "toll")) {
        const gold = noiseTuning(es.game).tollGold * (n.came ?? []).reduce((sum, c) => sum + c.level, 0);
        if (gold > 0) gainGold(es, gold);
      }
      const waits = joined(waitsIn(es.run, "boss", r), n === null ? [] : goesOn(es, n));
      return { act: es.run.act, count: (prev.act === es.run.act ? prev.count : 0) + heard + cellOf(es.game, es.enc.caseId), ...(waits === null ? {} : { waits }) } satisfies NoiseRun;
    },
  },
  cleared: { most: 1, say: clearedSay },
  hooks: {
    // After the risk module's guard, before the course's start (the engine's order, ask 8): what is due comes in, then
    // the tell owed shows. A tell's arrival is never due the turn it shows (`delay[0]` is 1 or more).
    turnStart: (es, s) => {
      const n = st(s);
      const t = noiseTuning(es.game);
      const turn = es.enc.turn;
      const waiting: Told[] = [];
      for (const x of n.told) {
        if (comesAt(es, t, x) > turn) {
          waiting.push(x);
          continue;
        }
        // In during the player's turn, so just in: it shows its intent now and sits out this turn's foes' turn (L117).
        // One that waited steps in front of the boss, so a row that would fell him meets it first.
        bringIn(es, n, x.kind, x.level, x.waited === "boss" ? 0 : undefined);
      }
      n.told = waiting;
      if (n.owed !== null) {
        n.told.push({ kind: n.sends, level: n.owed, due: turn + t.delay[0]! });
        emit(es, "told", n.owed);
        n.owed = null;
      }
      bolderAlone(es, n);
      drawsIn(es, n);
    },
    // After the course's Work (ask 8), on a turn end that won the fight too: everything heard counts.
    turnEnd: (es, s, end) => {
      const n = st(s);
      const t = noiseTuning(es.game);
      // Brace the Door (2026-12-22): what was told before this Work comes a turn later, once ever.
      if (end.heard.some((ev) => ev.by === COURSE && ev.ev === "barred")) n.told = n.told.map((x) => (x.held === undefined ? { ...x, held: es.enc.turn } : x));
      // One Work wakes one arrival, at the level its marks reached (heavier, not a crowd).
      const passed = hear(es, n, t, end.heard, "heard");
      if (passed > 0) marked(es, n, t, passed);
      if (es.enc.outcome === "victory") {
        const left = unmet(n).length;
        const on = goesOn(es, n).length;
        if (on > 0) emitMech(es, NOISE, "waits", on, () => waitsWords(on, bossName(es.game, es.run)));
        else if (left > 0) emit(es, "neverCame", left);
      }
    },
  },
  observe: (es, s) => {
    const n = st(s);
    const t = noiseTuning(es.game);
    const level = levelOf(n);
    // The act's count's share of the level the fight opened at (Bottomless Sack's is not the earlier fights' noise).
    const fromAct = n.level0 - (holds(es.run, "bottomless") ? t.sackLevels : 0);
    const comes = (at: number): ArrivalView => arrivalView(es.game, es.run, n.sends, arrivalLevel(es.game, es.run, at));
    const view: NoiseView = {
      rings: Math.floor((n.heard % markUnits(t)) / t.unit),
      heard: (n.heard % markUnits(t)) / t.unit,
      of: t.mark,
      level,
      carried: fromAct >= 1 ? arrivalLevel(es.game, es.run, n.level0) : 0,
      owed: n.owed === null ? null : arrivalView(es.game, es.run, n.sends, n.owed),
      told: n.told.map((x) => ({ ...arrivalView(es.game, es.run, x.kind, x.level), ...whenComes(t, x, es.enc.turn), ...(x.waited === undefined ? {} : { waited: x.waited }) })),
      ahead: leadsOn(es) ? bossName(es.game, es.run) : null,
      next: comes(level + 1),
      full: full(es, n),
      after: holds(es.run, "listening") ? comes(level + 2) : null,
      draws: drawsView(es, n),
    };
    return view;
  },
  narrate: (view) => {
    const v = view as unknown as NoiseView;
    // A count and what reaching it does, in words the screen has shown (T5 r4 looker-screen S29: "o.." had no legend, and
    // "mark" and "noise level" were never explained). After a mark the count starts again.
    const lines = [`Noise: ${noiseNumber(v.heard)} of ${v.of}. At ${v.of} the dark hears you, and ${v.full ? "nothing wakes while so many it woke are here or on their way" : `${weightText(v.next)} wakes`}.`];
    // Listening Stick: the one after it, which the next time after wakes.
    if (v.after !== null && v.after !== undefined && !v.full) lines.push(`The time after that, ${weightText(v.after)} wakes.`);
    // The act's noise carried into this fight, said where it shows (T5 r4 looker-first-timer F3: something stirred on a
    // boss fight's first turn before any dig, and no line said why).
    if (v.carried > 0) lines.push("The noise of your earlier fights in this act still carries here.");
    if (v.owed !== null) lines.push(`Next turn ${weightText(v.owed)} starts toward you.`);
    for (const a of v.told) lines.push(a.waited !== undefined ? `${cap(weightText(a))} has waited here for you. It ${a.waited === "boss" ? "steps in front of the boss" : "comes in"} ${a.latest <= 1 ? "next turn" : `in ${a.latest} turns`}.` : `${cap(weightText(a))} is coming. ${whenText(a.soonest, a.latest)}`);
    if (v.told.length > 0 && typeof v.ahead === "string") lines.push(`Win before it is in, and it waits with ${v.ahead}.`);
    if (v.draws !== null && v.draws !== undefined) lines.push(drawsWords(v.draws));
    return lines;
  },
  // Minus each arrival told or owed; once the fight is won, those that go on to the act's boss, who meet her there
  // (2026-12-22; until then nothing, since what was told never came). The A3 r1
  // fixer (2026-12-12; fights.every-fight-ends): minus too the noise heard toward the next mark, at its share of what that
  // mark would wake (`towardNext`).
  // A3 r2 fixer (LN291): a won fight holds none of the noise's worth but what goes on to the act's boss.
  wonValue: (es, s) => 0 - goneOnCost(es, st(s)),
  value: (es, s) => {
    const n = st(s);
    if (es.enc.outcome === "victory") return 0 - goneOnCost(es, n);
    let v = 0 - towardNext(es, n);
    for (const x of n.told) v -= arrivalCost(es.game, es.run, x.kind, x.level);
    if (n.owed !== null) v -= arrivalCost(es.game, es.run, n.sends, n.owed);
    return v;
  },
  tell: (ev: MechEvent, _words: Words) => (ev.by === NOISE && ev.ev in TELLS ? TELLS[ev.ev as NoiseEvent](ev.n) : null),
};

export type { NoiseRun, NoiseState };
