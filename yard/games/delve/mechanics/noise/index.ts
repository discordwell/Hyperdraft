// `noise`, delve's risk module (docs/yard/delve/mechanic/synthesis.md 2.10, 6.2, 6.3), behind the mechanic contract
// (docs/yard/harness/X4-contract.md). As a turn ends it hears the course's `dug`, `rang` and `hushed` and counts the
// fight's marks. One thing sleeps in the rock beside each fight's seam: the first mark of a fight wakes it in Act 1, the
// third in Act 2, the fourth in Act 3 (`wakingMark`), and each before that stirs it. The Work that passes the one that wakes
// it brings it in as it ends, through the chassis's arrival, at the fight's noise level (`comesIn`). What a fight heard goes on to
// the act's count, and each later fight of the act opens at the level that count reached, so who sleeps there is heavier.
//
// 2026-12-22 (dig in a fight): until then a mark owed a tell, and who it told came in a turn or two after that and first
// struck on turn 4 or 5, where a fight lasts 3.7 turns: over the same turns of Hard fights played with the dig and without
// it, a dig that passed a mark cost no more health than one that stayed short of it, so nothing heard her that mattered.
//
// It writes its own state, arrivals and an arrival's Rise, and none of the course's state (L62): it reads the course's
// public events and nothing else of it (6.3). A3 r1 (part P-noise): it hears `hushed` too (Hush, S43), and `fired` only
// to know whether a Muffle was laid in the Work (Rings of Felt); it records each arrival's uid and level, and the
// course's port reads its marks (`marksOf`; Deep Echo); and it reads the noise keepsakes by id at their
// points (keepsakes.ts). At the search's leaf a told arrival is priced as the leaf prices the same enemy standing
// (`value`), and its events have words of their own (`tell`).

import type { CaseDef, CaseId, EncSim, EncounterKey, EnemyId, EnemyState, EnemyUid, FlagId, Game, Json, Mechanic, MechEvent, MechFault, MechRule, RunState, Words } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, addBlock, addEnemy, applyStatus, arrivalOrigin, caseDef, changeStacks, dealtAct, defeatEnemies, defeatEnemy, emitMech, enemyByUid, enemyDef, enemyId, enemyMaxHp, gainGold, moveEnemy, statusTableOf } from "../../../../packages/core/src/index.ts";
import type { Down, NoiseCaseData, NoiseEvent, NoiseRun, NoiseState, Told, Wait, WaitRoom } from "../types.ts";
import { COURSE, NOISE } from "../types.ts";
import { moveHit } from "../course/foes/hits.ts";
import { foeListed } from "../course/names.ts";
import { acts } from "../acts.ts";
import { holds, keepsakeId } from "./keepsakes.ts";
import type { NoiseTuningAll } from "./tuning.ts";
import { NOISE_TUNING, noiseNumber, noiseTuning } from "./tuning.ts";
import { noiseCounts } from "./counts.ts";
import { type Deaf, made } from "./made.ts";
import { downIn, joined, lostWords, lowAt, stepsInWords, toldIn, waitsIn } from "./waits.ts";

/** The pack's status an arrival gains for each level above the first (a `hitBonus`: each of its hits deals that much more). */
export const RISE = "rise";

/** The pack's status Cracked Bell gives every foe each time the dark hears you (content/statuses.ts, P-quarry's). */
export const CRACKS = "cracks";

/** An arrival that came in this fight: its uid, the level it came at (S44; Rope and Bell, Toll Jar), the Rise it came with, whether she has dropped it into the next fight, so it is not felled here, and whether she dropped it into this one (`below`). */
export type Came = { readonly uid: number; readonly level: number; readonly rise?: number; readonly dropped?: true; readonly below?: true };

/**
 * `enc.mech.noise` as A3 r1 widens it (types.ts `NoiseState`, the contract's): each arrival that came, and the noise of
 * rings heard this fight in units (Sacking Cloth). Both absent in a fight saved before the pool: none. `least` is the
 * health each foe that must fall (`mustFall`) had, by its uid, as the count of Works that bring none nearer to falling last
 * started again, and `still` that count (`drawsIn`). `woke`: who this fight's noise woke, and the turn whose Work did.
 * `forward`: he who waited with the boss, and the turn in whose Work he stepped in (`comesForward`). `bone`: whom the noise
 * brings to this fight she has thrown a bone, and they hit the others that many times as hard (`throwsBone`). `below`: whom
 * she dropped down a hole in the last fight, till this one's first turn starts; `down`: whom she dropped in this one
 * (`dropsDown`).
 */
export type NoiseFight = NoiseState & { came?: Came[]; forward?: { readonly turn: number; readonly uid: number }; woke?: { readonly turn: number; readonly level: number }; rung?: number; digs?: number; bone?: number; below?: readonly Down[]; down?: readonly Down[]; alone?: number; least?: Record<string, number>; still?: number };

const st = (s: Json): NoiseFight => s as unknown as NoiseFight;
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const levelOf = (n: NoiseState): number => n.level0 + n.marks;
const markUnits = (t: NoiseTuningAll): number => t.mark * t.unit;

/**
 * The level an arrival woken at fight level `level` comes at, as the keepsakes the run holds change it: Night's Bargain
 * two higher, Listening Stick one lower, which at the first level is one under it (2026-12-23).
 */
function arrivalLevel(game: Game, run: RunState, level: number): number {
  const t = noiseTuning(game);
  const up = holds(run, "bargain") ? t.bargainLevels : 0;
  const down = holds(run, "listening") ? t.stickLower : 0;
  return Math.max(1, level + up) - down;
}

/** Whether the card a `fired` event names is a Muffle: its course data holds the op `muffle` (the content's own data). */
function muffles(es: EncSim, ev: MechEvent): boolean {
  const uid = ev.about?.card;
  const id = uid === undefined ? undefined : es.run.deck[uid]?.card;
  const def = id === undefined ? undefined : (es.game.content.cards[id] as { readonly mech?: Readonly<Record<string, Json>> } | undefined);
  const course = def?.mech?.[COURSE] as { readonly ops?: readonly { readonly op?: Json }[] } | undefined;
  return course?.ops?.some((o) => o.op === "muffle") === true;
}

/** What of a Work's noise the keepsakes keep from the dark, but for a Muffle laid in it: under Mossy Cairn a fight's first dig is silent (2026-12-23), and under Rings of Felt a Work makes a little less. */
const deafTo = (es: EncSim, t: NoiseTuningAll, digs: number): Pick<Deaf, "digs" | "less"> => ({
  digs: holds(es.run, "mossy") ? Math.max(0, t.mossDigs - digs) : 0,
  less: holds(es.run, "felt") ? t.feltLess * t.unit : 0,
});

/**
 * What one Work's public events add to the fight's noise, in units: each ore dug, each ring, less each hush (S43); and
 * the rings' share. Under Rings of Felt one with a Muffle laid in it rings nothing.
 */
export function workNoise(es: EncSim, t: NoiseTuningAll, heard: readonly MechEvent[]): { readonly units: number; readonly rings: number } {
  const course = heard.filter((ev) => ev.by === COURSE);
  return made(t, course, { ...deafTo(es, t, fightOf(es)?.digs ?? 0), rings: holds(es.run, "felt") && course.some((ev) => ev.ev === "fired" && muffles(es, ev)) });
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
    if (holds(es.run, "mossy")) n.digs = (n.digs ?? 0) + heard.filter((ev) => ev.by === COURSE && ev.ev === "dug" && ev.n > 0).length;
    if (made.rings !== 0) n.rung = (n.rung ?? 0) + made.rings;
  }
  return Math.max(0, marks - n.marks);
}

/**
 * The mark that wakes who sleeps by the seam: its act's (`NoiseTuning.wakesAt`; the last act named holds past it), one later
 * under Felt Boots, and never one the fight has passed: marks heard with none of the fight's own standing wake nobody. Under
 * Echo Stone it is the next one, in every act and however many came: each mark lifts every card a tier, and wakes one more.
 */
function wakingMark(es: EncSim, n: NoiseFight): number {
  if (holds(es.run, "echostone")) return n.marks + 1;
  const { wakesAt } = noiseTuning(es.game);
  return Math.max(n.marks + 1, wakesAt[Math.min(es.run.act, wakesAt.length) - 1]! + (holds(es.run, "feltboots") ? 1 : 0));
}

/**
 * A Work passed `passed` marks: it wakes who sleeps by the seam, at the level they reached (heavier, not a crowd), once they
 * come to the mark that does (`wakingMark`), and stirs him before it; Loud Hammer's Guard and Cracked Bell's Cracks come for
 * each mark (noise@mark). Said.
 */
function marked(es: EncSim, n: NoiseFight, t: NoiseTuningAll, passed: number, at: { readonly clearing?: true; readonly held?: boolean } = {}): void {
  const wakes = wakingMark(es, n);
  n.marks += passed;
  // The A3 r1 fixer (2026-12-12; fights.every-fight-ends, LN30): while no foe of the fight's own stands (`ownFoesLeft`),
  // a mark wakes nothing. Before it, a deck whose spikes ring at
  // every Work and whose Cracks felled each arrival a Work or two after it came never emptied the room: the King fell
  // and his folk came on for ever (the measuring player's dev seed 1000045, Hard), and the census's T2 stalled 100 turns
  // with the King's Folk. The marks still count, and the act's count still hears every noise.
  // As the room would be cleared under fork won-fight's "comes" (`clearedSay`), the mark wakes as that arm says.
  const quiet = at.clearing !== true && es.enc.outcome === null && !ownFoesLeft(es, n);
  const empty = emptied(es, n);
  if (n.marks >= wakes && !quiet && !empty) {
    // Under Echo Stone one wakes for this mark beside him she woke with a bone in the same Work.
    if (n.owed !== null) comesIn(es, n);
    n.owed = arrivalLevel(es.game, es.run, levelOf(n));
    n.woke = { turn: es.enc.turn, level: n.owed };
  }
  // T5 r8 F8 (player-first-timer-b, player-model-c: a dig of six passed two marks, said only "The dark heard you.",
  // and the player looked for two arrivals): a Work past more than one mark says that one thing wakes, heavier.
  emitMech(es, NOISE, "marked", levelOf(n), () => (quiet ? quietWords(passed) : empty ? emptyWords(passed) : n.marks < wakes ? stirWords(passed, es.enc.outcome === null && at.clearing !== true ? wakes - n.marks : 0) : markedWords(passed, at.held)));
  if (es.enc.outcome !== null) return;
  if (holds(es.run, "loudhammer")) {
    acts(es, keepsakeId("loudhammer"), "turnEnd");
    addBlock(es, { unit: "player" }, t.loudGuard * passed);
  }
  if (holds(es.run, "crackedbell")) {
    acts(es, keepsakeId("crackedbell"), "turnEnd");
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

/**
 * The noise heard, priced at its share of what it wakes at the mark that wakes (`wakingMark`; the A3 r1 fixer, 2026-12-12;
 * fights.every-fight-ends). Priced only at the mark, a ring cost nothing until it passed one and then a whole arrival, so
 * with the noise one short of a mark the searching player laid no edge a Temper would ring for: at the Great Tor it laid
 * Undermine on its one free block for 60 Works, a bluesilver Pick in hand (the census's T2, dev seed 1003181). The
 * share is nothing where no mark wakes anything: the fight's own foes are down, or who slept here is up.
 */
export function towardWaking(es: EncSim, n: NoiseFight): number {
  // Who wakes then is on her side.
  if (n.bone !== undefined || !ownFoesLeft(es, n) || emptied(es, n)) return 0;
  const wakes = wakingMark(es, n);
  return (n.heard / (wakes * markUnits(noiseTuning(es.game)))) * arrivalCost(es.game, es.run, n.sends, arrivalLevel(es.game, es.run, n.level0 + wakes));
}

/**
 * Whether a foe of the fight's own stands: one no noise woke, the fight's first foes and a wave of its own once it came.
 * A wave still to come does not count: a wave holds back while its kind stands up to its number (core rule 55), and
 * the caves send its kind, so a lake eel's wave waited on the eels the noise woke, and they came while it waited (Out of
 * the Lake ran 100 turns, the census's T2 on Regular dev seed 1003356).
 */
function ownFoesLeft(es: EncSim, n: NoiseFight): boolean {
  const woke = wokeHere(n);
  return es.enc.enemies.some((e) => !woke.has(e.uid));
}

/** Who came in here for her noise. One she dropped into this fight (See You Downstairs) stands as the room's own foes do: who sleeps here sleeps on beside him (2026-12-24, as asked). */
const wokeHere = (n: NoiseFight): ReadonlySet<number> => new Set((n.came ?? []).flatMap((c) => (c.below === true ? [] : [c.uid])));

/** Whether something the run holds keeps who sleeps by the seam from coming at all (the horn, in two of The King's fights). */
function heldBack(es: EncSim): boolean {
  const data = caseNoise(caseDef(es.game.content, es.enc.caseId));
  return !("fault" in data) && data.unless !== undefined && es.run.flags.includes(data.unless as FlagId);
}

/**
 * Whether nobody sleeps by the seam any more: who did is up, or one from an earlier fight is here in his place (waits.ts).
 * One a fight (2026-12-22, dig in a fight), so the mark that wakes him is the one to weigh, and what is left in the seam
 * after it is free of him. The noise once sent one more for each mark however many stood: nine Stone Hounds in line by turn 11 before a
 * player behind a wall (Hard, dev seed 1004266), then three at once.
 *
 * Echo Stone (2026-12-22): one more sleeps there for each that wakes, while a foe of the fight's own stands. The stone had no
 * price: a mark lifts every card a tier for the fight, and past the first it woke nobody.
 */
const emptied = (es: EncSim, n: NoiseFight): boolean =>
  heldBack(es) || (holds(es.run, "echostone") ? wokeHere(n).size > 0 && !ownFoesLeft(es, n) : wokeHere(n).size + n.told.length + (n.owed === null ? 0 : 1) > 0);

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
  const woke = wokeHere(n);
  const standing = es.enc.enemies.filter((e) => woke.has(e.uid));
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
 * of 500 stood in front of them unhurt for 60 turns (A Mender at the Wall and Miner, Hound and Mender, the measurer's seeds 1004308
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
  const own = es.enc.enemies.filter((e) => !e.origin.includes("/") || n.came?.some((c) => c.uid === e.uid && c.below === true) === true);
  return own.length > 0 ? own : es.enc.enemies;
}

/** The Rise every foe gains as a turn starts after `still` Works in a row that brought none nearer to falling (`drawsIn`). */
export const drawnRise = (t: NoiseTuningAll, still: number): number => (still < t.drawsInAfter ? 0 : 2 ** Math.min(30, still - t.drawsInAfter));

/** Whether the dark has drawn in on the fight (`drawsIn`): this turn started with Rise for every foe. */
export function drawnIn(es: EncSim): boolean {
  const n = fightOf(es);
  return n !== null && drawnRise(noiseTuning(es.game), n.still ?? 0) > 0;
}

/** The Rise the dark has given a foe that stood there since it drew in, its steps so far together: 1, then 3, then 7. 0 where it has not. */
export function darkRise(es: EncSim): number {
  const n = fightOf(es);
  return n === null ? 0 : Math.max(0, 2 * drawnRise(noiseTuning(es.game), n.still ?? 0) - 1);
}

/**
 * Rope and Bell (noise@arrivalFelled): the ore of the place's metal a won fight pays for the foes the noise woke, each
 * felled (a fight is won only when none stands). The noise writes no ore (it is the course's run state, L62): the
 * course's close pays it with its own (the integrator joins it at the course's `close` point).
 */
export function noiseOre(es: EncSim): number {
  const n = fightOf(es);
  if (n === null || !holds(es.run, "ropebell")) return 0;
  const standing = new Set(es.enc.enemies.map((e) => e.uid as number));
  return noiseTuning(es.game).ropeOre * (n.came ?? []).filter((c) => !standing.has(c.uid) && c.dropped !== true).length;
}

// ---- content data ------------------------------------------------------------------------------------------------

/** The kind a case's place sends (`mech.noise` on the case), or why it cannot be read. */
export function caseNoise(def: CaseDef): NoiseCaseData | { readonly fault: string } {
  const raw = def.mech?.[NOISE];
  if (raw === undefined) return { fault: "has no `mech.noise`: the kind its place sends when the noise wakes something" };
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return { fault: "has a `mech.noise` that is not a record" };
  const extra = Object.keys(raw).filter((k) => k !== "sends" && k !== "unless");
  if (extra.length > 0) return { fault: `has \`mech.noise\` fields the noise does not read: ${extra.join(", ")}` };
  const { sends, unless } = raw as { readonly sends?: Json; readonly unless?: Json };
  if (typeof sends !== "string" || sends === "") return { fault: "has a `mech.noise.sends` that is not a kind's id" };
  if (unless !== undefined && typeof unless !== "string") return { fault: "has a `mech.noise.unless` that is not a flag" };
  return { sends, ...(unless === undefined ? {} : { unless }) };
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

function tuningFaults(t: NoiseTuningAll): MechFault[] {
  const out: MechFault[] = [];
  const path = "tuning.mech.noise";
  for (const k of ["unit", "mark", "actStep", "drawsInAfter", "moreAHit"] as const)
    if (!Number.isInteger(t[k]) || t[k] < 1) out.push({ code: "tuning", path: `${path}.${k}`, message: `${k} is ${t[k]}: a whole number of 1 or more` });
  if (!Array.isArray(t.wakesAt) || t.wakesAt.length === 0 || t.wakesAt.some((k) => !Number.isInteger(k) || k < 1 || k > 5))
    out.push({ code: "tuning", path: `${path}.wakesAt`, message: `wakesAt is ${JSON.stringify(t.wakesAt)}: for each act the mark that wakes, a whole number of 1 to 5` });
  for (const k of ["ore", "ring", "hpPerLevel", "hitPerLevel", "cell", "cellHarder", "loudGuard", "bellCracks", "ropeOre", "tollGold", "stickLower", "feltLess", "clothHalves", "mossDigs", "sackLevels", "bargainLevels"] as const)
    if (!Number.isInteger(t[k]) || t[k] < 0) out.push({ code: "tuning", path: `${path}.${k}`, message: `${k} is ${t[k]}: a whole number of 0 or more` });
  if (!["cancels", "comes", "waits"].includes(t.wonFight))
    out.push({ code: "tuning", path: `${path}.wonFight`, message: `wonFight is ${String(t.wonFight)}: "cancels" (what was told never comes), "comes" (it comes in as the room would be cleared) or "waits" (it waits with the act's boss)` });
  if (!Number.isInteger(t.waitTurn) || t.waitTurn < 2) out.push({ code: "tuning", path: `${path}.waitTurn`, message: `waitTurn is ${t.waitTurn}: a whole number of 2 or more, so he never comes in before a player has read him` });
  if (!Number.isInteger(t.waitPart) || t.waitPart < 2) out.push({ code: "tuning", path: `${path}.waitPart`, message: `waitPart is ${t.waitPart}: a whole number of 2 or more, the parts of the boss's health with one left` });
  return out;
}

// ---- an arrival's weight and turn ----------------------------------------------------------------------------------

/**
 * What an arrival of `kind` at noise `level` weighs (2.10: heavier, not a crowd): its health, the difficulty's
 * (`enemyMaxHp`, or `hardHp` where Hard's growth would make a long fight feed on itself) and `hpPerLevel` basis points of that for each level above the first, which it comes in at (core's
 * `Arrival.hp`); and its Rise, `hitPerLevel` for each level above the first and one for each `moreAHit` of what she dug on for.
 */
export function weightOf(game: Game, run: RunState, kind: string, level: number, more = 0): { readonly hp: number; readonly rise: number } {
  const t = noiseTuning(game);
  const above = Math.max(0, level - 1);
  const own = (run.difficulty === "hard" ? t.hardHp?.[kind] : undefined) ?? enemyMaxHp(game, run, enemyDef(game.content, enemyId(kind)));
  return { hp: heavier(t, own, level) + more, rise: t.hitPerLevel * above + Math.floor(more / t.moreAHit) };
}

/** The health of a foe of `hp` that comes at noise `level`; under the first, as much less (Listening Stick). */
export const heavier = (t: Pick<NoiseTuningAll, "hpPerLevel">, hp: number, level: number): number => Math.round((hp * (10_000 + t.hpPerLevel * (level - 1))) / 10_000);

/** The turn at whose start one on his way comes in at the latest: `due`, and one turn more once Brace the Door held him back (`Told.held`). */
const comesAt = (x: Told): number => x.due + (x.held === undefined ? 0 : 1);

/** The fight's boss, while he stands. */
const bossIn = (es: EncSim): EnemyState | undefined => es.enc.enemies.find((e) => enemyDef(es.game.content, e.enemy).role === "boss");

/** Whether a foe has lost what calls in the one who waits with him: the one place that says so. */
export const isLow = (es: EncSim, foe: EnemyState): boolean => foe.hp <= lowAt(noiseTuning(es.game), foe.maxHp);

/** Whether he who waits with the boss comes in now for what the boss has lost: not in the turn Brace the Door holds him. */
function called(es: EncSim, x: Told): boolean {
  const boss = x.waited === "boss" && x.held !== es.enc.turn ? bossIn(es) : undefined;
  return boss !== undefined && isLow(es, boss);
}

/**
 * After each hit of her Work (course/foes `landed`), and what a card makes a foe lose: he who waits with the boss steps
 * in front of him as soon as the boss has lost half his health, and takes the rest of the Work (2026-12-23, as asked). A
 * blow that fells the boss has ended the fight, and he never comes. In the foes' turn nobody steps in: the turn that
 * starts after it asks the same (`turnStart`).
 */
export function comesForward(es: EncSim): void {
  const n = fightOf(es);
  if (n === null || es.enc.outcome !== null || es.enc.phase !== "player") return;
  for (const x of n.told.filter((x) => called(es, x))) {
    n.told = n.told.filter((y) => y !== x);
    if (n.bone !== undefined) {
      n.forward = { turn: es.enc.turn, uid: bringIn(es, n, x) };
      continue;
    }
    const boss = bossIn(es)!, says = () => `The ${arrivalView(es.game, es.run, x).name} steps in front of ${inSentence(enemyDef(es.game.content, boss.enemy).name)}: he has lost ${lostWords(noiseTuning(es.game))}.`;
    n.forward = { turn: es.enc.turn, uid: bringIn(es, n, x, () => emitMech(es, NOISE, "forward", x.level, says)) };
  }
}

// ---- Throw It a Bone (2026-12-24) ----------------------------------------------------------------------------------------

/**
 * She throws a bone: who sleeps by the seam wakes and comes in as the Work ends, as the noise wakes him (`owed`), and is as
 * heavy as the mark that would have; where he is up already, or waits here, nobody else wakes. From now on whom the noise
 * brings to this fight stands behind the others and hits the front one of them in Wren's place (course/index.ts
 * `beforeBlock`), `times` as hard; a second bone adds to that. Nothing where nobody sleeps here or is up.
 */
export function throwsBone(es: EncSim, times: number): void {
  const n = fightOf(es);
  if (n === null || es.enc.outcome !== null) return;
  const up = [...wokeHere(n)].some((uid) => enemyByUid(es, uid as EnemyUid) !== null);
  if (!up && n.told.length === 0 && n.owed === null) {
    if (emptied(es, n)) return;
    n.owed = arrivalLevel(es.game, es.run, n.level0 + wakingMark(es, n));
    n.woke = { turn: es.enc.turn, level: n.owed };
  }
  n.bone = (n.bone ?? 0) + times;
  emit(es, "bone", n.bone);
  staysBehind(es);
  goesAfterThem(es, n);
}

/** Whoever is on her side goes once none of the others is left. */
function goesAfterThem(es: EncSim, n: NoiseFight): void {
  if (n.bone !== undefined && !ownFoesLeft(es, n)) defeatEnemies(es, es.enc.enemies.map((e) => e.uid), "fled");
}

/** How many times as hard this foe hits the others in Wren's place: 0 for one who hits her. */
export function turnedTimes(es: EncSim, uid: number): number {
  const n = fightOf(es);
  return n?.bone !== undefined && wokeHere(n).has(uid) ? n.bone : 0;
}

/** Whoever is on her side stands behind the others, one who comes in after him too: her hits on the front foe are for them. */
export function staysBehind(es: EncSim): void {
  for (const { uid } of [...es.enc.enemies]) {
    const line = es.enc.enemies, at = line.findIndex((e) => e.uid === uid);
    if (turnedTimes(es, uid) > 0 && line.slice(at + 1).some((e) => turnedTimes(es, e.uid) === 0)) moveEnemy(es, uid, line.length - 1);
  }
}

// ---- See You Downstairs (2026-12-24) ------------------------------------------------------------------------------------

/** Whether this is a boss's room: nothing of it goes on, and there is nothing below it. */
export const inBossRoom = (es: EncSim): boolean => caseDef(es.game.content, es.enc.caseId).tier === "boss";

/**
 * She drops these foes down a hole: they leave this fight, felled by nobody, and stand in her next one from its first turn,
 * each as himself, with his full health over `parts`. A room left empty is won, with its pay. `said` tells of each as he goes,
 * with the health he will have. From a boss's room nobody drops, whichever way the card activates.
 */
export function dropsDown(es: EncSim, foes: readonly number[], parts: number, said: (foe: number, left: number) => void): void {
  const n = fightOf(es);
  if (n === null || es.enc.outcome !== null || inBossRoom(es)) return;
  const uids: EnemyUid[] = [];
  for (const { uid, enemy, maxHp: max } of es.enc.enemies.filter((e) => foes.includes(e.uid))) {
    const came = n.came?.find((c) => c.uid === uid), left = Math.ceil(max / parts);
    n.down = [...(n.down ?? []), { kind: enemy, level: came?.level ?? 1, rise: came?.rise ?? 0, max, left }];
    if (came !== undefined) n.came = n.came!.map((c) => (c === came ? { ...c, dropped: true } : c));
    said(uid, left);
    uids.push(uid);
  }
  defeatEnemies(es, uids, "fled");
  goesAfterThem(es, n);
}

/** Brace the Door (2026-12-22), as it fires: one who waits here comes a turn later, once ever. One already in is not put back. */
export function holdsDoor(es: EncSim): void {
  const n = fightOf(es);
  if (n !== null) n.told = n.told.map((x) => (x.held === undefined ? { ...x, held: es.enc.turn } : x));
}

/**
 * One arrival comes in now, in front of the rest (behind them once she has thrown him a bone), so a row that would fell them meets him first (core `addEnemy` at its
 * weight's health, its Rise by `changeStacks`), is recorded with its uid and level (what Rope and Bell and Toll Jar pay
 * for), and is said.
 */
function bringIn(es: EncSim, n: NoiseFight, who: Wait, said: () => void = () => emit(es, "arrived", who.level)): EnemyUid {
  const { hp, rise } = weightOf(es.game, es.run, who.kind, who.level, who.more);
  return stands(es, n, { kind: who.kind, level: who.level, rise, max: hp, left: hp }, said);
}

function stands(es: EncSim, n: NoiseFight, { kind, level, rise, max, left }: Down, said: () => void, from: Pick<Came, "below"> = {}): EnemyUid {
  const k = enemyId(kind);
  const uid = addEnemy(es, k, { origin: arrivalOrigin(es, k), cast: null, ownStep: null, from: null, hp: max, left, ...(n.bone === undefined ? { at: 0 } : {}) });
  if (rise > 0) changeStacks(es, { unit: "enemy", uid }, RISE, rise);
  n.arrived += 1;
  n.came = [...(n.came ?? []), { uid, level, ...(rise > 0 ? { rise } : {}), ...from }];
  said();
  return uid;
}

/**
 * Who the noise woke comes in. In the player's turn, so he is just in (core rule 54): he shows his move at once, sits out
 * the foes' turn that follows and strikes in the one after.
 */
function comesIn(es: EncSim, n: NoiseFight): void {
  if (n.owed === null) return;
  bringIn(es, n, { kind: n.sends, level: n.owed });
  n.owed = null;
}

/** What a fight won adds to the act's count beside what it heard (LN28; synthesis 12.1): its cell, louder for a harder fight. */
export function cellOf(game: Game, caseId: CaseId): number {
  const t = noiseTuning(game);
  return caseDef(game.content, caseId).tier === "elite" ? t.cellHarder : t.cell;
}

// ---- what a player sees --------------------------------------------------------------------------------------------

/** An arrival as the screen shows it: the kind, its name, its level, its weight, and what a blow of his is (`blowOf`), his Rise in it. */
export type ArrivalView = { readonly kind: string; readonly name: string; readonly level: number; readonly hp: number; readonly rise: number; readonly hit: number };

/**
 * `observe`'s view (6.2): the noise toward the next mark (the waves between the seam and who sleeps beside it), who the mark
 * would wake, who this turn's Work woke, and who is on his way in.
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
  /** The level the noise of the act's earlier fights opened this one at, which makes who sleeps here heavier; 0 for none. */
  readonly carried: number;
  /** The times the dark has heard her this fight, and the one of them that wakes who sleeps here: each before it stirs him. */
  readonly marks: number;
  readonly wakesAt: number;
  /** Who sleeps by the seam, as heavy as the mark that wakes him would; null once he is up. */
  readonly next: ArrivalView | null;
  /** What the noise of the act's earlier fights gives him of that (`carried`): his health and what it adds to each hit; null for nothing, or once he is up. */
  readonly grown: { readonly hp: number; readonly rise: number } | null;
  /** Who this turn's Work woke, from the Work to the next turn's start. */
  readonly woke: ArrivalView | null;
  /** Woken and not in: Brace the Door holds him until the next turn starts, or the fight is won and he goes on ahead. */
  readonly owed: ArrivalView | null;
  /**
   * Each on his way in, with the turns until he is. `waited`: he waited here, and in the boss's room steps in front of him,
   * as soon as that boss (`low.foe`) is down to `low.hp` if that is sooner.
   */
  readonly told: readonly (ArrivalView & { readonly turns: number; readonly waited?: WaitRoom; readonly low?: { readonly foe: number; readonly hp: number } })[];
  /** She has thrown them a bone: how many times as hard who the noise brings hits the front foe in her place, and those of them who stand. Absent: not in this fight. */
  readonly bone?: { readonly times: number; readonly foes: readonly number[] };
  /** Those standing whom her noise woke, who gain Rise once only they stand (`bolderAlone`). Absent: nobody, or she has thrown them a bone and they leave then. */
  readonly woken?: readonly number[];
  /** Whom she has dropped down a hole in this fight, as each stands in her next one. Absent: nobody. */
  readonly down?: readonly ArrivalView[];
  /** He who waited with the boss and stepped in during this turn's Work. */
  readonly forward: number | null;
  /** The boss that who is not in yet goes on to wait with, once the fight is won first; null where he then never comes. */
  readonly ahead: string | null;
  /** What each who then goes on makes of him who waits with that boss by then, those told first and he who is owed last; null for the first of all, who waits there himself. */
  readonly joins: readonly (Heavier | null)[];
  /** The dark drawing in on a fight that stands still, from `DRAWS_SHOWN` turns before its first Rise; null else. */
  readonly draws: DrawsView | null;
  /** What of the next Work's noise a keepsake keeps from the dark (made.ts), so many digs and so much in units; absent for nothing. */
  readonly deaf?: Pick<Deaf, "digs" | "less">;
};

/**
 * The dark drawing in (`drawsIn`), as a turn shows it: the turns until every foe gains Rise, how much, the Works in a row
 * that brought none nearer to falling, the foes that count, each with the health it has to lose to stop it, and whether
 * they are the fight's own beside others that came in.
 */
export type DrawsView = { readonly turns: number; readonly rise: number; readonly still: number; readonly foes: readonly { readonly uid: number; readonly name: string; readonly more: number }[]; readonly own: boolean };

/** How many turns before its first Rise the dark's drawing in shows. */
const DRAWS_SHOWN = 3;

function drawsView(es: EncSim, n: NoiseFight): DrawsView | null {
  const t = noiseTuning(es.game);
  const still = n.still ?? 0;
  const turns = Math.max(1, t.drawsInAfter - still);
  if (still === 0 || turns > DRAWS_SHOWN || es.enc.outcome !== null) return null;
  const foes = mustFall(es, n).map((e) => ({ uid: e.uid as number, name: foeListed(es.game, es.enc, e.uid)!, more: Math.min(e.hp, toLose(n, e)) }));
  return { turns, rise: drawnRise(t, still + turns), still, foes, own: foes.length < es.enc.enemies.length };
}

/** The dark drawing in, said: in the text game's lines, and on the page by each foe that counts. */
export const drawsWords = (d: DrawsView): string =>
  `${d.own ? "None of the fight's own foes" : "No foe"} has fallen or lost a quarter of its health in ${d.still} turns. ${d.turns <= 1 ? "Next turn" : `In ${d.turns} turns`} the dark draws in: every foe gains Rise ${d.rise}, then twice as much each turn, until one has.`;
/** What stops it: so much health off one of them. */
export const stopsWords = (off: readonly { readonly more: number; readonly who: string }[]): string => `Take ${off.map((x) => `${x.more} more health off ${x.who}`).join(" or ")}${off.length > 1 ? "," : ""} and it stops.`;

/** What a foe her noise woke does once the fight's own are down (`bolderAlone`). */
export const ALONE = { title: "Gains Rise once it stands alone", line: "Your noise woke it. The first turn it gains 1, then 2, then 3." } as const;

/** Those standing whom her noise woke, who gain Rise once only they stand; none while she has thrown them a bone, for they leave then. */
export function wokenHere(es: EncSim): readonly number[] {
  const n = fightOf(es);
  if (n === null || n.bone !== undefined) return [];
  const woke = wokeHere(n);
  return es.enc.enemies.flatMap((e) => (woke.has(e.uid) ? [e.uid as number] : []));
}

/** The boss he waits with and the health of his that brings him in, while the boss stands. */
function lowView(es: EncSim, x: Told): { readonly low?: { readonly foe: number; readonly hp: number } } {
  const boss = x.waited === "boss" ? bossIn(es) : undefined;
  return boss === undefined ? {} : { low: { foe: boss.uid, hp: lowAt(noiseTuning(es.game), boss.maxHp) } };
}

export function arrivalView(game: Game, run: RunState, who: Wait): ArrivalView {
  const w = weightOf(game, run, who.kind, who.level, who.more);
  return { kind: who.kind, name: enemyDef(game.content, enemyId(who.kind)).name, level: who.level, hp: w.hp, rise: w.rise, hit: blowOf(game, run, who.kind, w.rise) };
}

/** One she dropped down a hole, as he stands in her next fight. */
const downView = (game: Game, run: RunState, { kind, level, rise, left }: Down): ArrivalView => ({ kind, name: enemyDef(game.content, enemyId(kind)).name, level, hp: left, rise, hit: blowOf(game, run, kind, rise) });

export const oneOf = (name: string): string => `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`;

/**
 * An arrival as a person says it: "a Starving Wolf (26 health, each hit 2 harder)". No "noise level", "mark" or "tell":
 * the screen never shows what they are (T5 r4 looker-rules R7, looker-screen S29, looker-first-timer F3).
 */
const weightText = (a: ArrivalView): string => `${oneOf(a.name)} (${a.hp} health${a.rise > 0 ? `, each hit ${a.rise} harder` : ""})`;

// ---- its worth at the search's leaf, and its words ---------------------------------------------------------------------

/**
 * The leaf's prices, in one point of Wren's health (sim eval.ts `EVAL_WEIGHTS`: `enemyHp`, `enemyAlive`, and an enemy's
 * Grit, the leaf's hit bonus). Stated here, not imported, so the pack never loads the sim: change them
 * with the leaf's.
 */
const LEAF_PRICES = { enemyHp: 0.6, enemyAlive: 4, hitBonus: 1.5 } as const;

/**
 * What one who comes in strikes with first, in health: the move his kind opens with, each hit with his Rise (2026-12-22).
 * The leaf ends with one foes' turn, and he sits that one out (`comesIn`), so it saw a blow of every foe but his, and the
 * searching player dug a seam that woke him without ever reading what he does. What stands is not taken off: the course
 * prices its Guard against the hits of all who are up, his with them (value.ts `Board.threat`).
 */
function firstBlow(game: Game, run: RunState, kind: string, rise: number): number {
  const { actions, opener, then } = enemyDef(game.content, enemyId(kind)).pattern;
  const opens = opener[0] ?? (then.kind === "cycle" ? then.order[0] : undefined);
  const move = actions.find((a) => a.id === opens);
  return move === undefined ? 0 : moveHit(move, run.difficulty, rise);
}

/** A blow of his, as the sign over his head will say it: the first of his moves that hits. A wolf's next move is drawn each turn, so which comes first cannot be said (2026-12-23: read by that, he struck for 0). */
function blowOf(game: Game, run: RunState, kind: string, rise: number): number {
  const move = enemyDef(game.content, enemyId(kind)).pattern.actions.find((a) => moveHit(a, run.difficulty) > 0);
  return move === undefined ? 0 : moveHit(move, run.difficulty, rise);
}

/**
 * What an arrival told or owed costs at the leaf: what the leaf charges for the same enemy once it stands, at its
 * weight (as the leaf prices a wave still to come, sim eval.ts `wavesToCome`), and the first blow it has still to strike,
 * so its coming in moves nothing but where it is counted. Sized from the leaf's own prices, never fitted to a win rate
 * (docs/yard/harness/X4-contract.md).
 */
export function arrivalCost(game: Game, run: RunState, kind: string, level: number, more = 0): number {
  return standsCost(game, run, kind, weightOf(game, run, kind, level, more));
}

const standsCost = (game: Game, run: RunState, kind: string, { hp, rise }: { readonly hp: number; readonly rise: number }): number =>
  LEAF_PRICES.enemyHp * hp + LEAF_PRICES.enemyAlive + LEAF_PRICES.hitBonus * rise + firstBlow(game, run, kind, rise);

/** What those she dropped down a hole cost at the leaf: what each does once he stands, in this fight or the next. */
const downCost = (es: EncSim, n: NoiseFight): number => (n.down ?? []).reduce((sum, d) => sum + standsCost(es.game, es.run, d.kind, { hp: d.left, rise: d.rise }), 0);

/** The first blow of who this turn's Work woke, or brought in from beside the boss, while he stands: he sits out the foes' turn the leaf ends with. */
function blowToCome(es: EncSim, n: NoiseFight): number {
  const turn = es.enc.turn, uids = new Set([n.woke?.turn === turn ? n.came?.at(-1)?.uid : undefined, n.forward?.turn === turn ? n.forward.uid : undefined]);
  return es.enc.enemies.reduce((sum, e) => sum + (uids.has(e.uid) ? firstBlow(es.game, es.run, e.enemy, (e.statuses as Readonly<Record<string, number>>)[RISE] ?? 0) : 0), 0);
}

/** What those on her side are worth at the leaf: what it charges for each who stands given back, since he goes by himself; and one blow of each, on his way too, at the others. */
function boneValue(es: EncSim, n: NoiseFight, times: number): number {
  const blow = (kind: string, rise: number): number => LEAF_PRICES.enemyHp * times * firstBlow(es.game, es.run, kind, rise);
  const riseOf = (e: EnemyState): number => (e.statuses as Readonly<Record<string, number>>)[RISE] ?? 0;
  const stand = es.enc.enemies.filter((e) => turnedTimes(es, e.uid) > 0).reduce((v, e) => v + LEAF_PRICES.enemyHp * e.hp + LEAF_PRICES.enemyAlive + LEAF_PRICES.hitBonus * riseOf(e) + blow(e.enemy, riseOf(e)), 0);
  return unmet(n).reduce((v, x) => v + blow(x.kind, weightOf(es.game, es.run, x.kind, x.level, x.more).rise), stand);
}

/** A mark's words: the Work that passed one, or several, which still wake one thing; `held`, a braced door keeps it out until next turn. */
export const markedWords = (passed: number, held = false): string =>
  `The dark heard you${passed > 1 ? ` ${passed === 2 ? "twice" : `${passed} times`} over. One thing wakes for it, and heavier` : ""}.${held ? " The door holds it for a turn." : ""}`;

/** A mark once the fight's own foes are down: heard, and nothing more comes to this fight (the A3 r1 fixer). */
export const quietWords = (passed: number): string => `The dark heard you${passed > 1 ? ` ${passed === 2 ? "twice" : `${passed} times`} over` : ""}, but nothing more comes to this fight.`;

/** A mark once nobody sleeps by the seam (`emptied`). */
export const emptyWords = (passed: number): string => `The dark heard you${passed > 1 ? ` ${passed === 2 ? "twice" : `${passed} times`} over` : ""}, but nothing is left here to wake.`;

/** What the act's earlier fights made of who sleeps by the seam. */
export const grownWords = (g: { readonly hp: number; readonly rise: number }): string =>
  `The noise of your earlier fights in this act gives it ${g.hp} more health${g.rise > 0 ? ` and ${g.rise} more on each hit` : ""}.`;

/** A mark before the one that wakes who sleeps by the seam; `left`, how many more it takes, 0 where the fight is over. */
export const stirWords = (passed: number, left: number): string =>
  `The dark heard you${passed > 1 ? ` ${passed === 2 ? "twice" : `${passed} times`} over` : ""}, and what sleeps in the rock turns over.${left === 0 ? "" : ` ${left === 1 ? "Once" : left === 2 ? "Twice" : `${left} times`} more, and it wakes.`}`;

const TELLS: Readonly<Record<NoiseEvent, (n: number) => string>> = {
  marked: () => "The dark heard you.",
  arrived: (n) => (n > 1 ? "Out of the dark, heavier for all the noise." : "Out of the dark."),
  bone: (n) => `What the noise brings here hits the front foe instead of you${n === 1 ? "" : `, ${n === 2 ? "twice" : `${n} times`} as hard,`} until the rest are down.`,
  forward: () => "What waited here steps in front of the boss.",
  below: (n) => `What you dropped down the hole stands here, with ${n} health.`,
  neverCame: (n) => (n === 1 ? "What stirred in the dark never came." : `${n} things that stirred in the dark never came.`),
  waits: () => "What stirred in the dark goes on ahead. It joins the boss of this act.",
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
  if (passed > 0) marked(es, n, t, passed, { clearing: true });
  for (const x of n.told) bringIn(es, n, x);
  if (n.owed !== null) bringIn(es, n, { kind: n.sends, level: n.owed });
  n.told = [];
  n.owed = null;
}

/** The fight of the boss of the act the run is in: where what a won fight leaves behind it waits. */
export const bossOf = (game: Game, run: Pick<RunState, "act" | "deal">): CaseDef | undefined => {
  const act = game.content.acts.find((a) => a.act === run.act);
  return act === undefined ? undefined : game.content.cases[dealtAct(act, run).boss.fallback];
};

const inSentence = (name: string): string => name.replace(/^The /, "the ");

/** That boss as a sentence says him before his fight: by no name, since she has not met him yet (2026-12-23). */
export const THE_BOSS = "the boss of this act";

/** The foe he is, whose head the pages show. */
export const bossFoe = (game: Game, run: Pick<RunState, "act" | "deal">): string => bossOf(game, run)?.enemies.find((e) => game.content.enemies[e.enemy]?.role === "boss")?.enemy ?? "";

/** What the noise had told or owed, and not brought in. */
const unmet = (n: NoiseState): readonly Wait[] => [...n.told.map(({ kind, level, more }) => ({ kind, level, ...(more === undefined ? {} : { more }) })), ...(n.owed === null ? [] : [{ kind: n.sends, level: n.owed }])];

/**
 * Who goes on to wait with the act's boss if this fight is won as it stands: what the noise had told or owed. None from
 * the boss's own fight, past which the act has no room, nor under the arms where a won fight cancels it.
 */
const goesOn = (es: EncSim, n: NoiseFight): readonly Wait[] => (leadsOn(es, n) ? unmet(n) : []);

/** Whether what a won fight leaves behind it has a boss to wait with. One she has thrown a bone goes nowhere. */
const leadsOn = (es: EncSim, n: NoiseFight): boolean => n.bone === undefined && noiseTuning(es.game).wonFight === "waits" && !inBossRoom(es);

/** What he who waits costs at the leaf (`arrivalCost`). */
const waitsCost = (game: Game, run: RunState, w: Wait | null): number => (w === null ? 0 : arrivalCost(game, run, w.kind, w.level, w.more));

/** What a fight won as it stands costs at the act's boss, past who waits there already. */
function goneOnCost(es: EncSim, n: NoiseFight): number {
  const waits = waitsIn(es.run);
  return waitsCost(es.game, es.run, joined(waits, goesOn(es, n))) - waitsCost(es.game, es.run, waits);
}

/** Who would wait in a room once one more goes there, and who waits now (`was`; null: nobody). */
export type OneMore = { readonly who: ArrivalView; readonly was: ArrivalView | null };

/** He who waits, before one more joined him and after. */
export type Heavier = { readonly who: ArrivalView; readonly was: ArrivalView };

/** That in words, his health, and his hits where they grow too: "The Lake Eel waiting with the boss of this act comes with 213 health, not 196, and each hit 6 harder, not 4". */
export const heavierWords = ({ who, was }: Heavier, where: string): string =>
  `The ${was.name} waiting ${where} comes with ${who.hp} health, not ${was.hp}${who.rise === was.rise ? "" : `, and each hit ${who.rise} harder${was.rise === 0 ? "" : `, not ${was.rise}`}`}`;

/** What `w` going to wait in a room would change there: `grows`, the levels he who waits there already gains for it. */
export const oneMore = (game: Game, run: RunState, w: Wait, grows: number, room: WaitRoom = "boss"): OneMore => {
  const then = joined(waitsIn(run, room), [w], grows)!;
  return { who: arrivalView(game, run, then), was: waitsView(game, run, room) };
};

/** That in words: "A Starving Wolf (16 health) joins the boss of this act", or how the one who waits grows: his health, and his hits where they do. */
export const oneMoreWords = (game: Game, run: RunState, m: OneMore, room: WaitRoom = "boss"): string => {
  const boss = room === "boss";
  return m.was === null ? `${cap(weightText(m.who))} ${boss ? `joins ${THE_BOSS}` : "goes to wait in the next fight"}` : heavierWords({ who: m.who, was: m.was }, boss ? `with ${THE_BOSS}` : "in the next fight");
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

/** How loud the last fight won was, in whole noises: for the course's dig on, which writes and reads nothing of the noise's itself (promise 11). None in a run saved before it was kept. */
export function fightHeard(game: Game, run: RunState): number {
  const r = (run.mech?.[NOISE] ?? null) as NoiseRun | null;
  return r !== null && r.act === run.act ? Math.floor((r.fight ?? 0) / noiseTuning(game).unit) : 0;
}

/** Whether she stands at the stop of the act's boss: his fight goes on, or is won. */
const atHisStop = ({ map }: Pick<RunState, "map">): boolean => map?.stops.some((s) => s.id === map.at && s.kind === LAST_STOP) === true;

/**
 * Who waits with the act's boss, or in the next fight's room, as every screen shows them. Regression (a reader, 2026-12-28): once the boss
 * was beaten, and who had waited there with him, a plate with both of them and that one's health stood beside the choice after it.
 */
export const waitsView = (game: Game, run: RunState, room: WaitRoom = "boss"): ArrivalView | null => {
  const w = room === "boss" && atHisStop(run) ? null : waitsIn(run, room);
  return w === null ? null : arrivalView(game, run, w);
};

/** Everyone who stands in her next fight beside whoever lives there: who was woken between fights, and whom she dropped down a hole. */
export const nextView = (game: Game, run: RunState): readonly ArrivalView[] => {
  const woken = waitsView(game, run, "next");
  return [...(woken === null ? [] : [woken]), ...downNext(game, run)];
};

/** Those of them she dropped down a hole, who stand with the boss too where his is the next fight. */
export const downNext = (game: Game, run: RunState): readonly ArrivalView[] => downIn(run).map((d) => downView(game, run, d));

/** What the last fight won made of him who waits with the act's boss (`NoiseRun.grew`): whom it sent, by kind, and who waited before, or null for nobody. Null where it sent none. */
export function grewView(game: Game, run: RunState): { readonly by: string; readonly was: ArrivalView | null } | null {
  const r = (run.mech?.[NOISE] ?? null) as NoiseRun | null;
  if (r?.grew === undefined || r.act !== run.act) return null;
  return { by: r.grew.by, was: r.grew.was === null ? null : arrivalView(game, run, r.grew.was) };
}

// ---- the module ------------------------------------------------------------------------------------------------------

const T = NOISE_TUNING;
const noiseCount = (units: number): string => noiseNumber(units / T.unit);

/** A count of noise in units, as a rule says it: "one noise", "1.5 noise". */
function noiseSaid(units: number): string {
  const n = noiseNumber(units / NOISE_TUNING.unit);
  return n === "1" ? "one noise" : `${n} noise`;
}

const NTH = ["", "first", "second", "third", "fourth", "fifth", "sixth"];
const listed = (are: readonly string[]): string => (are.length === 1 ? are[0]! : `${are.slice(0, -1).join(", ")} and ${are.at(-1)}`);
/** At what noise of a fight who sleeps there wakes, act by act: "at 3 noise in Act 1, 9 in Act 2 and 12 in Act 3". */
export const wakingWords = ({ wakesAt, mark }: Pick<NoiseTuningAll, "wakesAt" | "mark">): string => `at ${listed(wakesAt.map((k, a) => `${k * mark}${a === 0 ? " noise" : ""} in Act ${a + 1}`))}`;

const RULES: readonly MechRule[] = [
  // A1 r1 verifier finding 16: the noise of an ore and of a ring read off the tuning (`ore`, `ring` over `unit`).
  { id: "noise.heard", text: `Each ore dug makes ${noiseSaid(NOISE_TUNING.ore)}, unless a Muffle to its left quiets the dig. A spike rings ${noiseSaid(NOISE_TUNING.ring)} each time it activates, and a card that says it makes noise does as it activates too. A Temper rings only in a Work it lifts a tool. Struck Lode's ring is the ore it shakes loose: that is no dig, so a Muffle does not quiet it.` },
  // A3 r1 S43 (Hush): summed with the rest of its Work's noise as the Work ends, so its place in the row does not matter.
  { id: "noise.hush", text: "A card that lowers the noise lowers it as its Work ends, after the noise the Work made is added, so it cancels that noise wherever it lies in the row. It never takes back a time the dark heard you: the count does not fall below where it started after the last one." },
  { id: "noise.mark", text: `Each time the fight's noise reaches a multiple of ${T.mark}, the dark has heard you: a mark.` },
  {
    id: "noise.bill",
    text: `One thing sleeps in the rock beside each fight's seam. It wakes ${wakingWords(T)}. Each mark before that one stirs it, and it sleeps on. As the Work that wakes it ends, it steps in front of the other foes, or hangs over the last block if it is of a kind that hangs. It does not act on the turn it comes in.`,
  },
  // The A3 r1 fixer (2026-12-12; fights.every-fight-ends): while only the noise's arrivals stand, nothing more wakes.
  // The A3 r2 fixer (LN291): and they grow bolder each turn they stand alone (`bolderAlone`).
  { id: "noise.one-a-work", text: "Once it is up, or one you woke before stands here in its place, a mark wakes nothing. At the start of each turn that only foes the noise woke stand, each gains Rise, one more each turn: 1, then 2, then 3." },
  // 2026-12-22 (the players' reading: a fight that stood still for ever): `drawsIn`.
  {
    id: "noise.draws-in",
    text: `There is no safe place to wait. When ${T.drawsInAfter} Works pass and no foe has fallen in that time, or lost a quarter of its full health, the dark draws in. Each turn then starts with Rise for every foe standing: 1, then 2, then 4, twice as much each turn, until one does. A foe the noise woke, or another foe called in, counts only once none of the fight's own stands.`,
  },
  { id: "noise.level", text: `It wakes at ${listed(T.wakesAt.map((k, a) => `size ${k} in Act ${a + 1}`))}, and one size bigger for each further mark its Work passes. The act's count can add more. Each size above the first gives it ${T.hpPerLevel / 100}% more health and ${T.hitPerLevel} more on each hit. On Hard, what the noise wakes in the second and third acts has less health than a foe of its kind who belongs to the fight.` },
  // 2026-12-22 (Brace the Door): `Told.held`.
  { id: "noise.held-back", text: "Brace the Door holds what its own Work wakes until the next turn starts, and what waits with the boss for one turn, if it activates before he has stepped in. Nothing is held back twice." },
  {
    id: "noise.won",
    text:
      T.wonFight === "comes"
        ? "What the winning Work wakes comes in as the room would be cleared. The room is cleared when it falls."
        : T.wonFight === "waits"
          ? "What the winning Work wakes goes on ahead and waits with the act's boss. In the boss's own fight it never comes: that fight ends as he falls."
          : "What the winning Work wakes never comes.",
  },
  // 2026-12-22 (dig on; noise/waits.ts).
  {
    id: "noise.waits",
    text: `Only one waits with an act's boss, the first to go ahead. Each after him that a fight's noise woke makes him one size bigger instead. The boss's fight shows him from its first turn, and he steps in front of the boss ${stepsInWords(T)}. What is left of that Work lands on him, and he does not act that turn. If one hit takes all the health the boss has left, the fight is won and he never comes. One that woke at an Event you dug stands in your next fight from its first turn. If that is the boss's own fight, he waits there, or makes the one who does bigger by as many sizes as he has. Nobody waits past the act.`,
  },
  {
    id: "noise.act-count",
    text: `Everything heard goes on to the act's count: each ore dug, each ring, and each swing at an Event you dig at. Each fight won adds ${noiseCount(T.cell)} more noise to it, and a harder fight ${noiseCount(T.cellHarder)}. In each later fight of the act what wakes comes one size bigger for every ${T.actStep} noise of it. The count starts again at each new act.`,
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
    for (const def of Object.values(game.content.cases)) {
      const path = `cases.${def.id}.mech.noise`;
      const data = caseNoise(def);
      if ("fault" in data) {
        out.push({ code: "case", path, message: `the case ${data.fault}` });
        continue;
      }
      if (game.content.enemies[data.sends as EnemyId] === undefined) out.push({ code: "kind", path, message: `the case sends ${data.sends}, which is no enemy of the content` });
    }
    return out;
  },
  // Who is on his way and not in (HG, LN38; T5 r10 looker-first-timer F2: the screen said "The last of them are in: beat the
  // 1 standing" beside "A Lake Eel ... is coming"), so it says the room must be cleared before one more comes in. The same
  // count as a won fight's `neverCame`.
  coming: (_es, s) => {
    const n = st(s);
    // Nobody has to beat him.
    if (n.bone !== undefined) return 0;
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
    const waited = toldIn(t, es.run, inBossRoom(es) ? "boss" : "next", run), below = downIn(es.run, run);
    const s: NoiseFight = { sends: data.sends, level0, heard: 0, marks: 0, owed: null, told: waited, arrived: 0, ...(below.length === 0 ? {} : { below }) };
    return s;
  },
  run: {
    // Who waits ahead, between fights: the text game's line beside the ore.
    carried: (game, _r, fight, run) => {
      if (fight !== undefined || run === undefined) return null;
      const [next, boss] = [nextView(game, run), waitsView(game, run)];
      const lines = [...(next.length === 0 ? [] : [`waiting in the next fight from its first turn: ${next.map(weightText).join(", ")}`]), ...(boss === null ? [] : [`waiting with ${THE_BOSS}: ${weightText(boss)}`])];
      return lines.length === 0 ? null : lines.join(", ");
    },
    init: (_game, run) => ({ act: run.act, count: 0 }) satisfies NoiseRun,
    // A won fight's noise goes on to the act's count, and its cell beside it (LN28: a harder fight's is louder); a new act
    // starts it again. (A lost fight ends the run: no close.) A3 r1: under Sacking Cloth (noise@actCount) the rings' noise
    // stays in the fight; Toll Jar (noise@arrivalFelled) pays for each arrival felled, all of them in a won fight.
    close: (es, s, r) => {
      const prev = r as unknown as NoiseRun;
      const n = s === null ? null : st(s);
      const heard = n === null ? 0 : holds(es.run, "cloth") ? Math.round((Math.max(0, n.heard - (n.rung ?? 0)) * noiseTuning(es.game).clothHalves) / 2) : n.heard;
      if (n !== null && holds(es.run, "toll")) {
        const gold = noiseTuning(es.game).tollGold * (n.came ?? []).reduce((sum, c) => sum + (c.dropped === true ? 0 : Math.max(1, c.level)), 0);
        if (gold > 0) gainGold(es, gold);
      }
      const [was, sent] = [waitsIn(es.run, "boss", r), n === null ? [] : goesOn(es, n)];
      const waits = joined(was, sent);
      // One no turn of this fight has met yet goes on again.
      const down = [...(n?.below ?? []), ...(n?.down ?? [])];
      return { act: es.run.act, count: (prev.act === es.run.act ? prev.count : 0) + heard + cellOf(es.game, es.enc.caseId), fight: heard, ...(waits === null ? {} : { waits }), ...(down.length === 0 ? {} : { down }), ...(sent[0] === undefined ? {} : { grew: { by: sent[0].kind, was } }) } satisfies NoiseRun;
    },
  },
  cleared: { most: 1, say: clearedSay },
  // Once the last of the others is down, whoever is on her side goes too, before the room is read as cleared: what is still to come comes without him.
  foeFell: (es, s) => {
    const n = st(s);
    if (n.bone !== undefined && !ownFoesLeft(es, n)) for (const { uid } of [...es.enc.enemies]) defeatEnemy(es, uid, "fled");
  },
  hooks: {
    // After the risk module's guard, before the course's start (the engine's order, ask 8): what is due comes in.
    turnStart: (es, s) => {
      const n = st(s);
      const waiting: Told[] = [];
      for (const x of n.told) {
        if (comesAt(x) <= es.enc.turn || called(es, x)) bringIn(es, n, x);
        else waiting.push(x);
      }
      n.told = waiting;
      // The front one in front again.
      for (const d of [...(n.below ?? [])].reverse()) stands(es, n, d, () => emit(es, "below", d.left), { below: true });
      delete n.below;
      // Held at the door in the last Work; or owed in a fight saved while a mark still owed a tell.
      comesIn(es, n);
      bolderAlone(es, n);
      drawsIn(es, n);
    },
    // After the course's Work (ask 8), on a turn end that won the fight too: everything heard counts.
    turnEnd: (es, s, end) => {
      const n = st(s);
      const t = noiseTuning(es.game);
      // Brace the Door (2026-12-22): who this Work wakes comes in as the next turn starts (one who waits here: `holdsDoor`).
      const held = end.heard.some((ev) => ev.by === COURSE && ev.ev === "barred");
      // One Work wakes one arrival, at the level its marks reached (heavier, not a crowd).
      const passed = hear(es, n, t, end.heard, "heard");
      if (passed > 0) marked(es, n, t, passed, { held });
      if (es.enc.outcome === null && !held) comesIn(es, n);
      if (es.enc.outcome === "victory") {
        const left = unmet(n).length;
        const on = goesOn(es, n);
        // Who he is and what he is by now, as the page after the fight shows it (2026-12-22, a first player: it said only
        // that "2 things" went on ahead, and the wolf he had left at 56 health had 60 at the next win).
        if (on.length > 0) emitMech(es, NOISE, "waits", on.length, () => `${oneMoreWords(es.game, es.run, { who: arrivalView(es.game, es.run, joined(waitsIn(es.run), on)!), was: waitsView(es.game, es.run) })}.`);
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
    const at = (l: number): ArrivalView => arrivalView(es.game, es.run, { kind: n.sends, level: l });
    const next = emptied(es, n) ? null : at(arrivalLevel(es.game, es.run, n.level0 + wakingMark(es, n)));
    const fresh = next === null || fromAct <= 0 ? null : at(arrivalLevel(es.game, es.run, n.level0 - fromAct + wakingMark(es, n)));
    const deaf = deafTo(es, t, n.digs ?? 0);
    const woken = wokenHere(es);
    const view: NoiseView = {
      rings: Math.floor((n.heard % markUnits(t)) / t.unit),
      heard: (n.heard % markUnits(t)) / t.unit,
      of: t.mark,
      level,
      carried: Math.max(0, fromAct),
      // Under Echo Stone the waves start again with each who wakes.
      marks: holds(es.run, "echostone") ? 0 : n.marks,
      wakesAt: wakingMark(es, n) - (holds(es.run, "echostone") ? n.marks : 0),
      next,
      grown: next === null || fresh === null || next.hp <= fresh.hp ? null : { hp: next.hp - fresh.hp, rise: next.rise - fresh.rise },
      woke: n.woke === undefined || n.woke.turn !== es.enc.turn ? null : at(n.woke.level),
      owed: n.owed === null ? null : at(n.owed),
      told: n.told.map((x) => ({ ...arrivalView(es.game, es.run, x), turns: Math.max(1, comesAt(x) - es.enc.turn), ...(x.waited === undefined ? {} : { waited: x.waited }), ...lowView(es, x) })),
      forward: n.forward?.turn === es.enc.turn ? n.forward.uid : null,
      ...(n.bone === undefined ? {} : { bone: { times: n.bone, foes: es.enc.enemies.flatMap((e) => (turnedTimes(es, e.uid) > 0 ? [e.uid as number] : [])) } }),
      ...(woken.length === 0 ? {} : { woken }),
      ...(n.down === undefined ? {} : { down: n.down.map((d) => downView(es.game, es.run, d)) }),
      ahead: leadsOn(es, n) ? THE_BOSS : null,
      joins: goesOn(es, n).map((x, k, on) => {
        const was = joined(waitsIn(es.run), on.slice(0, k));
        return was === null ? null : { who: arrivalView(es.game, es.run, joined(was, [x])!), was: arrivalView(es.game, es.run, was) };
      }),
      draws: drawsView(es, n),
      ...(deaf.digs === 0 && deaf.less === 0 ? {} : { deaf }),
    };
    return view;
  },
  narrate: (view) => {
    const v = view as unknown as NoiseView;
    // A count and what reaching it does, in words the screen has shown (T5 r4 looker-screen S29: "o.." had no legend, and
    // "mark" and "noise level" were never explained). After a mark the count starts again.
    const lines = [`Noise: ${noiseNumber(v.heard)} of ${v.of}. ${v.next === null ? "Nothing is left here to wake." : `At ${v.of} the dark hears you, and ${v.wakesAt - v.marks === 1 ? `${weightText(v.next)} wakes` : `what sleeps here stirs. The ${NTH[v.wakesAt - v.marks]} such time ${weightText(v.next)} wakes`}.`}`];
    // The act's noise carried into this fight, said where it shows.
    if (v.grown !== null && v.grown !== undefined) lines.push(grownWords(v.grown));
    if (v.owed !== null) lines.push(`${cap(weightText(v.owed))} is awake behind the door, and comes in as the next turn starts.`);
    if (v.bone !== undefined) lines.push(TELLS.bone(v.bone.times));
    for (const a of v.told) {
      const when = a.turns <= 1 ? "next turn" : `in ${a.turns} turns`;
      lines.push(v.bone !== undefined ? `${cap(weightText(a))} has waited here, and comes in ${when}.` : `${cap(weightText(a))} has waited here for you, and ${a.waited === "boss" ? "steps in front of the boss" : "comes in"} ${when}${a.low === undefined ? "" : `, or as soon as the boss is down to ${a.low.hp} health`}.`);
    }
    if (v.down !== undefined) lines.push(`Down the hole, to stand in your next fight: ${v.down.map(weightText).join(", ")}.`);
    if (v.draws !== null && v.draws !== undefined) lines.push(`${drawsWords(v.draws)} ${stopsWords(v.draws.foes.map((f) => ({ more: f.more, who: f.name })))}`);
    return lines;
  },
  // Minus each arrival on his way; once the fight is won, those that go on to the act's boss, who meet her there
  // The A3 r1
  // fixer (2026-12-12; fights.every-fight-ends): minus too the noise heard, at its share of what it wakes at the mark that
  // wakes (`towardWaking`).
  // 2026-12-22: and the first blow of who this turn's Work woke (`blowToCome`).
  // A3 r2 fixer (LN291): a won fight holds none of the noise's worth but what goes on to the act's boss.
  // 2026-12-24: and whom she dropped down a hole, who meets her in the next fight.
  wonValue: (es, s) => 0 - goneOnCost(es, st(s)) - downCost(es, st(s)),
  value: (es, s) => {
    const n = st(s);
    if (es.enc.outcome === "victory") return 0 - goneOnCost(es, n) - downCost(es, n);
    if (n.bone !== undefined) return boneValue(es, n, n.bone) - downCost(es, n);
    let v = 0 - towardWaking(es, n) - blowToCome(es, n) - downCost(es, n);
    for (const x of n.told) v -= arrivalCost(es.game, es.run, x.kind, x.level, x.more);
    if (n.owed !== null) v -= arrivalCost(es.game, es.run, n.sends, n.owed);
    return v;
  },
  tell: (ev: MechEvent, _words: Words) => (ev.by === NOISE && ev.ev in TELLS ? TELLS[ev.ev as NoiseEvent](ev.n) : null),
};

export type { NoiseRun, NoiseState };
