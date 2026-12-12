// `noise`, delve's risk module (docs/yard/delve/mechanic/synthesis.md 2.10, 6.2, 6.3), behind the mechanic contract
// (docs/yard/harness/X4-contract.md). As a turn ends it hears the course's `dug` and `rang`, counts the fight's marks,
// and owes one tell for a Work that passed one. At the next turn's start the tell shows; at the start of the turn after
// the tell, or the one after that, the told arrival comes in through the chassis's arrival, at the fight's noise level.
// What a fight heard goes on to the act's count, and each later fight of the act opens at the level that count reached.
//
// It writes its own state, arrivals and an arrival's Rise, and none of the course's state (L62): it reads two of the
// course's public events and nothing else of it (6.3). At the search's leaf a told arrival is priced as the leaf prices
// the same enemy standing (`value`), and its events have words of their own (`tell`).

import type { CaseDef, CaseId, EncSim, EncounterKey, EnemyId, Game, Json, Mechanic, MechEvent, MechFault, MechRule, RngKey, RunState, Words } from "../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, caseDef, changeStacks, emitMech, enemyDef, enemyId, enemyMaxHp, rollIndex, statusTableOf } from "../../../../packages/core/src/index.ts";
import type { NoiseCaseData, NoiseEvent, NoiseRun, NoiseState, NoiseTuning, Told } from "../types.ts";
import { COURSE, NOISE } from "../types.ts";
import { NOISE_TUNING, noiseNumber, noiseTuning } from "./tuning.ts";

/** The pack's status an arrival gains for each level above the first (a `hitBonus`: each of its hits deals that much more). */
export const RISE = "rise";

const st = (s: Json): NoiseState => s as unknown as NoiseState;
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const levelOf = (n: NoiseState): number => n.level0 + n.marks;
const markUnits = (t: NoiseTuning): number => t.mark * t.unit;

/** What one of the course's public events adds to the fight's noise, in units: an ore dug, a spike's ring. The rest is not heard. */
function unitsOf(t: NoiseTuning, ev: MechEvent): number {
  if (ev.by !== COURSE) return 0;
  if (ev.ev === "dug") return ev.n * t.ore;
  if (ev.ev === "rang") return ev.n * t.ring;
  return 0;
}

const emit = (es: EncSim, ev: NoiseEvent, n: number): void => emitMech(es, NOISE, ev, n);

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

function tuningFaults(t: NoiseTuning): MechFault[] {
  const out: MechFault[] = [];
  const path = "tuning.mech.noise";
  for (const k of ["unit", "mark", "actStep"] as const)
    if (!Number.isInteger(t[k]) || t[k] < 1) out.push({ code: "tuning", path: `${path}.${k}`, message: `${k} is ${t[k]}: a whole number of 1 or more` });
  for (const k of ["ore", "ring", "hpPerLevel", "hitPerLevel", "cell", "cellHarder"] as const)
    if (!Number.isInteger(t[k]) || t[k] < 0) out.push({ code: "tuning", path: `${path}.${k}`, message: `${k} is ${t[k]}: a whole number of 0 or more` });
  if (t.wonFight !== "cancels" && t.wonFight !== "comes")
    out.push({ code: "tuning", path: `${path}.wonFight`, message: `wonFight is ${String(t.wonFight)}: "cancels" (what was told never comes) or "comes" (it comes in as the room would be cleared)` });
  const [least, most] = t.delay;
  if (t.delay.length !== 2 || !Number.isInteger(least) || !Number.isInteger(most) || least! < 1 || most! < least!)
    out.push({ code: "tuning", path: `${path}.delay`, message: `delay is [${t.delay.join(", ")}]: the least and the most turns from a tell to its arrival, the least 1 or more, so the tell always shows first (2.10)` });
  return out;
}

// ---- an arrival's weight and turn ----------------------------------------------------------------------------------

/**
 * What an arrival of `kind` at noise `level` weighs (2.10: heavier, not a crowd): its health, the difficulty's
 * (`enemyMaxHp`) and `hpPerLevel` basis points of that for each level above the first, which it comes in at (core's
 * `Arrival.hp`); and its Rise, `hitPerLevel` for each level above the first.
 */
export function weightOf(game: Game, run: RunState, kind: string, level: number): { readonly hp: number; readonly rise: number } {
  const t = noiseTuning(game);
  const above = Math.max(0, level - 1);
  const base = enemyMaxHp(game, run, enemyDef(game.content, enemyId(kind)));
  return { hp: Math.round((base * (10_000 + t.hpPerLevel * above)) / 10_000), rise: t.hitPerLevel * above };
}

/**
 * The roll that says when a tell's arrival comes in: one a tell, named by the fight and the turn the tell showed (at
 * most one tell shows a turn). It is drawn from the run's seed only as the arrival may come in, so the state holds no
 * hidden turn: a public sample (core engine/public-sample.ts) changes the seed and draws its own, and the screen shows
 * what the rule says, "a turn or two after the tell". Core's `rngKeys` has no builder for a module's roll, so the noise
 * names its stream in their pattern.
 */
export const tellKey = (enc: EncounterKey, toldAt: number): RngKey => `noise/${enc}/${toldAt}` as RngKey;

/** The turn at whose start a told arrival comes in: its first turn (`due`), or up to `delay[1] - delay[0]` turns later, as `sim.ts` draws `1 + rng.int(2)`. */
export function comesAt(es: EncSim, t: NoiseTuning, x: Told): number {
  const least = t.delay[0]!;
  return x.due + rollIndex(es.run, tellKey(es.enc.key, x.due - least), t.delay[1]! - least + 1);
}

/** One arrival comes in now (core `addEnemy` at its weight's health, its Rise by `changeStacks`), and is said. */
function bringIn(es: EncSim, n: NoiseState, kind: string, level: number): void {
  const w = weightOf(es.game, es.run, kind, level);
  const k = enemyId(kind);
  const uid = addEnemy(es, k, { origin: arrivalOrigin(es, k), cast: null, ownStep: null, from: null, hp: w.hp });
  if (w.rise > 0) changeStacks(es, { unit: "enemy", uid }, RISE, w.rise);
  n.arrived += 1;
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
  /** The level the fight opened at from the act's count: the noise of the act's earlier fights, carried in. */
  readonly carried: number;
  readonly owed: ArrivalView | null;
  /** Each arrival told, with the fewest and the most turns from now it may come in (the roll is never shown). */
  readonly told: readonly (ArrivalView & { readonly soonest: number; readonly latest: number })[];
  readonly next: ArrivalView;
};

function arrivalView(game: Game, run: RunState, kind: string, level: number): ArrivalView {
  const w = weightOf(game, run, kind, level);
  return { kind, name: enemyDef(game.content, enemyId(kind)).name, level, hp: w.hp, rise: w.rise };
}

/**
 * One of a kind as a person names it: "a Starving Wolf", "an Eel", and "one of the King's Folk", a name that already
 * names many (T4 round 3: the Old Country sends the King's folk, and "a King's Folk" is not said).
 */
export const oneOf = (name: string): string => (/\bFolk$/.test(name) ? `one of the ${name}` : `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`);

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

const TELLS: Readonly<Record<NoiseEvent, (n: number) => string>> = {
  marked: () => "The dark heard you.",
  told: () => "Something stirs out in the dark, and it is coming.",
  arrived: (n) => (n > 1 ? "Something comes in out of the dark, heavier for all the noise." : "Something comes in out of the dark."),
  neverCame: (n) => (n === 1 ? "What stirred in the dark never came." : `${n} things that stirred in the dark never came.`),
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
  let units = 0;
  for (const ev of heard) units += unitsOf(t, ev);
  const marks = Math.floor((n.heard + units) / markUnits(t));
  if (marks > n.marks) {
    const passed = marks - n.marks;
    n.marks = marks;
    n.owed = Math.max(n.owed ?? 0, levelOf(n));
    emitMech(es, NOISE, "marked", levelOf(n), () => markedWords(passed));
  }
  for (const x of n.told) bringIn(es, n, x.kind, x.level);
  if (n.owed !== null) bringIn(es, n, n.sends, n.owed);
  n.told = [];
  n.owed = null;
}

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
  { id: "noise.heard", text: `Each ore dug makes ${noiseSaid(NOISE_TUNING.ore)}, unless a Muffle to its left quiets it. A spike rings ${noiseSaid(NOISE_TUNING.ring)} each time it fires, so twice when a Swing Through before it fires it twice, but a Raise the Fold beside a larger one rings nothing; Struck Lode's ring is the ore it shakes loose, heard as ore is.` },
  { id: "noise.mark", text: `Each time the fight's noise reaches a multiple of ${T.mark}, the dark has heard: a mark. The fight's noise level is the level it opened at and its marks.` },
  {
    id: "noise.bill",
    text: "A Work that passes a mark owes a tell. It shows at the start of the next turn: \"Something stirs out in the dark, and it is coming.\" One thing of the place comes in at the start of the turn after the tell, or the one after that. It shows its intent at once, unless the place's dark hides it (on the meadow it comes in behind the front, unread unless a light stands), and first acts in the foes' turn after the turn it came in.",
  },
  { id: "noise.one-a-work", text: "One Work wakes one arrival, however many marks it passed." },
  { id: "noise.level", text: `An arrival comes at the fight's noise level when its tell was owed. Each level above the first gives it ${T.hpPerLevel / 100}% more health and ${T.hitPerLevel} more on each hit.` },
  {
    id: "noise.won",
    text:
      T.wonFight === "comes"
        ? "When the room would be cleared, everything the noise told and had not brought in comes in at once, with what the winning Work woke. The room is cleared when they fall."
        : "When the room is cleared, what the noise told and had not brought in never comes. The room being empty does not bring it in early.",
  },
  {
    id: "noise.act-count",
    text: `Everything heard goes on to the act's count: each ore dug and each ring. Each fight won adds ${noiseCount(T.cell)} more noise to it, and a harder fight ${noiseCount(T.cellHarder)}. Each later fight of the act opens a noise level higher for every ${T.actStep} noise of it, with a tell on its first turn. The count starts again at each new act.`,
  },
];

export const noise: Mechanic = {
  id: NOISE,
  role: "risk",
  secondWay: false,
  // Its own state, the arrivals it brings in (core addEnemy), and an arrival's Rise (core changeStacks). Nothing of the course's.
  writes: [NOISE, "arrivals", "statuses"],
  tuning: NOISE_TUNING,
  rules: RULES,
  check: (game) => {
    const out: MechFault[] = [...tuningFaults(noiseTuning(game))];
    const rise = statusTableOf(game).find((d) => d.id === RISE);
    if (rise === undefined || rise.behaviour !== "hitBonus")
      out.push({ code: "rise", path: "statuses", message: `the pack states no \`${RISE}\` status that adds to hits: an arrival above the first level takes it` });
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
    const level0 = Math.floor(count / (t.actStep * t.unit));
    // A fight the act's count opens a level up shows a tell on its first turn (2.10).
    const s: NoiseState = { sends: data.sends, level0, heard: 0, marks: 0, owed: level0 >= 1 ? level0 : null, told: [], arrived: 0 };
    return s;
  },
  run: {
    init: (_game, run) => ({ act: run.act, count: 0 }) satisfies NoiseRun,
    // A won fight's noise goes on to the act's count, and its cell beside it (LN28: a harder fight's is louder); a new act
    // starts it again. (A lost fight ends the run: no close.)
    close: (es, s, r) => {
      const prev = r as unknown as NoiseRun;
      const added = (s === null ? 0 : st(s).heard) + cellOf(es.game, es.enc.caseId);
      return { act: es.run.act, count: (prev.act === es.run.act ? prev.count : 0) + added } satisfies NoiseRun;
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
        bringIn(es, n, x.kind, x.level);
      }
      n.told = waiting;
      if (n.owed !== null) {
        n.told.push({ kind: n.sends, level: n.owed, due: turn + t.delay[0]! });
        emit(es, "told", n.owed);
        n.owed = null;
      }
    },
    // After the course's Work (ask 8), on a turn end that won the fight too: everything heard counts.
    turnEnd: (es, s, end) => {
      const n = st(s);
      const t = noiseTuning(es.game);
      for (const ev of end.heard) n.heard += unitsOf(t, ev);
      const marks = Math.floor(n.heard / markUnits(t));
      if (marks > n.marks) {
        const passed = marks - n.marks;
        n.marks = marks;
        // One Work wakes one arrival, at the level its marks reached (heavier, not a crowd).
        n.owed = Math.max(n.owed ?? 0, levelOf(n));
        // T5 r8 F8 (player-first-timer-b, player-model-c: a dig of six passed two marks, said only "The dark heard you.",
        // and the player looked for two arrivals): a Work past more than one mark says that one thing wakes, heavier.
        emitMech(es, NOISE, "marked", levelOf(n), () => markedWords(passed));
      }
      if (es.enc.outcome === "victory") {
        const left = n.told.length + (n.owed === null ? 0 : 1);
        if (left > 0) emit(es, "neverCame", left);
      }
    },
  },
  observe: (es, s) => {
    const n = st(s);
    const t = noiseTuning(es.game);
    const level = levelOf(n);
    const spread = t.delay[1]! - t.delay[0]!;
    const view: NoiseView = {
      rings: Math.floor((n.heard % markUnits(t)) / t.unit),
      heard: (n.heard % markUnits(t)) / t.unit,
      of: t.mark,
      level,
      carried: n.level0,
      owed: n.owed === null ? null : arrivalView(es.game, es.run, n.sends, n.owed),
      told: n.told.map((x) => ({ ...arrivalView(es.game, es.run, x.kind, x.level), soonest: Math.max(1, x.due - es.enc.turn), latest: Math.max(1, x.due + spread - es.enc.turn) })),
      next: arrivalView(es.game, es.run, n.sends, level + 1),
    };
    return view;
  },
  narrate: (view) => {
    const v = view as unknown as NoiseView;
    // A count and what reaching it does, in words the screen has shown (T5 r4 looker-screen S29: "o.." had no legend, and
    // "mark" and "noise level" were never explained). After a mark the count starts again.
    const lines = [`Noise: ${noiseNumber(v.heard)} of ${v.of}. At ${v.of} the dark hears you, and ${weightText(v.next)} wakes.`];
    // The act's noise carried into this fight, said where it shows (T5 r4 looker-first-timer F3: something stirred on a
    // boss fight's first turn before any dig, and no line said why).
    if (v.carried > 0) lines.push("The noise of your earlier fights in this act still carries here.");
    if (v.owed !== null) lines.push(`Next turn ${weightText(v.owed)} starts toward you.`);
    for (const a of v.told) lines.push(`${cap(weightText(a))} is coming. ${whenText(a.soonest, a.latest)}`);
    return lines;
  },
  // Minus each arrival told or owed; nothing once the fight is won, since what was told never comes (2.10).
  value: (es, s) => {
    if (es.enc.outcome === "victory") return 0;
    const n = st(s);
    let v = 0;
    for (const x of n.told) v -= arrivalCost(es.game, es.run, x.kind, x.level);
    if (n.owed !== null) v -= arrivalCost(es.game, es.run, n.sends, n.owed);
    return v;
  },
  tell: (ev: MechEvent, _words: Words) => (ev.by === NOISE && ev.ev in TELLS ? TELLS[ev.ev as NoiseEvent](ev.n) : null),
};

export type { NoiseRun, NoiseState };
