// The fork matrix (bible part 1 section 9, forks 1, 2, 3, 4, 6, 7 and 8):
// each fork's arms as tuning or content overrides, the configurations they
// run under (two policies, and the five archetype-forced decks where the
// measurement is per archetype), the statistics, and one table per fork with
// its thresholds. bin/forks.ts plays the matrix; fork-meter.ts measures it.

import type { CaseDef, Content, Sym } from "@yard/core";
import { SYMBOLS, largestSymbolStep } from "@yard/core";
import type { EncRow, ForkRow, StepType } from "./fork-meter.ts";
import { STEP_TYPES } from "./fork-meter.ts";
import type { Override, Overrides } from "./overrides.ts";
import type { BotSpec } from "./task.ts";

// ---------------------------------------------------------------------------
// Arms, policies, decks

export type Deck = "natural" | Sym;
export const ARCHETYPE_DECKS: readonly Deck[] = SYMBOLS;
export const ALL_DECKS: readonly Deck[] = ["natural", ...SYMBOLS];

export type Arm = {
  readonly id: string;
  readonly label: string;
  readonly tuning?: readonly Override[];
  /** Content overrides computed from the game's own content, so a walk covers every card or case it names. */
  readonly content?: (c: Content) => Override[];
  readonly prefer?: readonly string[];
  readonly omit?: readonly string[];
};

export type ForkPolicy = { readonly id: string; readonly label: string; readonly spec: Partial<BotSpec> };

/** T2, and the middle setting of the skill dial (epsilon 0, 1, 3, 10, 30; yard/notes/balance-bots.notes.md). */
export const POLICIES: readonly ForkPolicy[] = [
  { id: "t2", label: "T2", spec: {} },
  { id: "eps10", label: "T2 fallible 10", spec: { fallible: { epsilon: 10, salt: 17 } } },
];

const t = (path: string, value: unknown): Override => ({ path: path.split("."), value });

/** Every path under `root` whose object matches, as [path, object]. */
function walk(root: unknown, at: string[], match: (o: Record<string, unknown>) => boolean, out: [string[], Record<string, unknown>][] = []): [string[], Record<string, unknown>][] {
  if (root === null || typeof root !== "object") return out;
  if (Array.isArray(root)) {
    root.forEach((x, i) => walk(x, [...at, String(i)], match, out));
    return out;
  }
  const o = root as Record<string, unknown>;
  if (match(o)) out.push([at, o]);
  for (const [k, v] of Object.entries(o)) walk(v, [...at, k], match, out);
  return out;
}

/** Fork 6: every increase to the spend limit, from a card or a relic, one smaller. */
function spendsOneWeaker(c: Content): Override[] {
  const grows = (o: Record<string, unknown>) => (o["op"] === "spendLimit" || o["mod"] === "spendLimitAlways") && typeof o["delta"] === "number" && o["delta"] > 0;
  return [...walk(c.cards, ["cards"], grows), ...walk(c.relics, ["relics"], grows)].map(([path, o]) => ({ path: [...path, "delta"], value: (o["delta"] as number) - 1 }));
}

const eliteOrBoss = (role: string) => role === "elite" || role === "boss";

/** Fork 7: elites and bosses at 80% HP, rounded. */
function eliteBossHp(c: Content): Override[] {
  return Object.values(c.enemies).flatMap((e) => (eliteOrBoss(e.role) ? [{ path: ["enemies", e.id, "hp"], value: Math.round(e.hp * 0.8) }] : []));
}

/** Fork 7: the largest symbol step of every elite and boss case 1 smaller (rule 136's step, the other way). */
function eliteBossCaseSmaller(c: Content): Override[] {
  return Object.values(c.cases).flatMap((k: CaseDef) => {
    if (k.tier === "normal") return [];
    const i = largestSymbolStep(k.steps);
    if (i < 0) return [];
    const j = k.steps[i]!.goals.findIndex((g) => g.goal === "symbols");
    const goal = k.steps[i]!.goals[j]!;
    if (goal.goal !== "symbols" || goal.count <= 1) return [];
    return [{ path: ["cases", k.id, "steps", String(i), "goals", String(j), "count"], value: goal.count - 1 }];
  });
}

export const ARMS = {
  default: { id: "default", label: "default (as written)" },
  draw6: { id: "draw6", label: "2 spends on 6 draws", tuning: [t("draw", 6)] },
  spend3: { id: "spend3", label: "3 spends on 5 draws", tuning: [t("spendLimit", 3)] },
  fileRest: { id: "fileRest", label: "A's file-the-rest (spend limit 10)", tuning: [t("spendLimit", 10)] },
  hunch3: { id: "hunch3", label: "Hunch at 3", tuning: [t("hunch.threshold", 3)] },
  margin: { id: "margin", label: "C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch)", tuning: [t("hunch.threshold", 6), t("margin", { kinds: 3, scry: 1, draw: 1 })] },
  blurSpendable: { id: "blurSpendable", label: "a Blurred card can be spent", tuning: [t("blurSpendable", true)] },
  chances1000x5000: { id: "chances1000x5000", label: "10% Blur and 50% Reeling a point", tuning: [t("blurPerPoint", 1000), t("reelPerPoint", 5000)] },
  floorOff: { id: "floorOff", label: "no Floor", tuning: [t("floor", null)] },
  substitution: { id: "substitution", label: "A's 3-for-1 (no Floor)", tuning: [t("floor", null), t("substitution", 3)] },
  floorEnergy: { id: "floorEnergy", label: "C's pay 2 energy (Floor at 1 spent card for 2 energy)", tuning: [t("floor", { minSpent: 1, wilds: 1, energy: 2 })] },
  printedWilds: { id: "printedWilds", label: "printed wilds (Duck shows a wild; no Floor)", tuning: [t("floor", null)], content: () => [{ path: ["cards", "duck", "symbols"], value: ["wild"] }] },
  spendsWeaker: { id: "spendsWeaker", label: "extra spends 1 weaker", content: spendsOneWeaker },
  heatLater: { id: "heatLater", label: "Heat 1 turn later", tuning: [t("heatTurnOffset", 1)] },
  ebHp: { id: "ebHp", label: "elite and boss HP x0.8", content: eliteBossHp },
  ebCase: { id: "ebCase", label: "elite and boss largest symbol step -1", content: eliteBossCaseSmaller },
  pairsOff: { id: "pairsOff", label: "pairs off", tuning: [t("pairs", false)] },
} as const satisfies Record<string, Arm>;

/** Fork 3's Omit/Prefer arms on Bourbon, beside each of the bill's arms. */
function bourbon(base: Arm, how: "prefer" | "omit"): Arm {
  return { ...base, id: `${base.id}+${how}Bourbon`, label: `${base.label}, ${how} Bourbon`, [how]: ["bourbon"] };
}

export type ForkDef = {
  readonly n: number;
  readonly title: string;
  /** Arms and the decks each plays; the first arm is the default. */
  readonly arms: readonly { readonly arm: Arm; readonly decks: readonly Deck[] }[];
};

const natural: readonly Deck[] = ["natural"];

export const FORKS: readonly ForkDef[] = [
  { n: 1, title: "Spend limit", arms: [ARMS.default, ARMS.draw6, ARMS.spend3, ARMS.fileRest].map((arm) => ({ arm, decks: natural })) },
  { n: 2, title: "Variety trigger", arms: [ARMS.default, ARMS.hunch3, ARMS.margin].map((arm) => ({ arm, decks: ALL_DECKS })) },
  {
    n: 3,
    title: "Drunk's bill",
    arms: [
      ...[ARMS.default, ARMS.blurSpendable, ARMS.chances1000x5000].map((arm) => ({ arm, decks: ALL_DECKS })),
      ...[ARMS.default, ARMS.blurSpendable, ARMS.chances1000x5000].flatMap((a) => [bourbon(a, "prefer"), bourbon(a, "omit")]).map((arm) => ({ arm, decks: natural })),
    ],
  },
  { n: 4, title: "Floor", arms: [ARMS.default, ARMS.floorOff, ARMS.substitution, ARMS.floorEnergy, ARMS.printedWilds].map((arm) => ({ arm, decks: ALL_DECKS })) },
  { n: 6, title: "Extra spends, Heat", arms: [ARMS.default, ARMS.spendsWeaker, ARMS.heatLater].map((arm) => ({ arm, decks: natural })) },
  { n: 7, title: "Elite and boss length", arms: [ARMS.default, ARMS.ebHp, ARMS.ebCase].map((arm) => ({ arm, decks: natural })) },
  { n: 8, title: "Pairs", arms: [ARMS.default, ARMS.pairsOff].map((arm) => ({ arm, decks: ["natural", "key"] as const })) },
];

export type ForkConfig = { readonly key: string; readonly arm: Arm; readonly policy: ForkPolicy; readonly deck: Deck };

export function configKey(arm: Arm, policy: ForkPolicy, deck: Deck): string {
  return `${arm.id}|${policy.id}|${deck}`;
}

/** Every configuration the chosen forks need, each once. */
export function configsOf(forks: readonly ForkDef[], only: ReadonlySet<string> | null = null): ForkConfig[] {
  const out = new Map<string, ForkConfig>();
  for (const f of forks) {
    for (const { arm, decks } of f.arms) {
      if (only !== null && arm.id !== "default" && !only.has(arm.id)) continue;
      for (const policy of POLICIES) for (const deck of decks) out.set(configKey(arm, policy, deck), { key: configKey(arm, policy, deck), arm, policy, deck });
    }
  }
  return [...out.values()];
}

export function specOf(c: ForkConfig): BotSpec {
  return {
    bot: "t2",
    ...c.policy.spec,
    ...(c.deck === "natural" ? {} : { archetype: c.deck }),
    ...(c.arm.prefer === undefined ? {} : { prefer: c.arm.prefer }),
    ...(c.arm.omit === undefined ? {} : { omit: c.arm.omit }),
  };
}

export function overridesOf(arm: Arm, content: Content): Overrides {
  return { tuning: arm.tuning ?? [], content: arm.content?.(content) ?? [] };
}

// ---------------------------------------------------------------------------
// Statistics. Runs are the clusters: a rate is a ratio of sums over runs, its
// interval the delta method's, and a difference pairs runs by seed.

export type Est = { readonly value: number; readonly lo: number; readonly hi: number };

type Read = (r: ForkRow) => number;

const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
function sd(xs: readonly number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
}

export const counter = (key: string): Read => (r) => r.c[key] ?? 0;
export const ONE: Read = () => 1;
export const WON: Read = (r) => (r.result === "won" ? 1 : 0);

/** Σnum / Σden over the runs, with its 95% interval; NaN when Σden is 0. */
export function rate(rows: readonly ForkRow[], num: Read, den: Read): Est {
  const x = rows.map(num);
  const y = rows.map(den);
  const sy = y.reduce((a, b) => a + b, 0);
  if (sy === 0) return { value: NaN, lo: NaN, hi: NaN };
  const r = x.reduce((a, b) => a + b, 0) / sy;
  const ybar = sy / rows.length;
  const half = (1.96 * sd(x.map((xi, i) => (xi - r * y[i]!) / ybar))) / Math.sqrt(rows.length);
  return { value: r, lo: r - half, hi: r + half };
}

/** Rate B minus rate A on paired runs (same seeds in the same order), with its 95% interval. */
export function rateDiff(a: readonly ForkRow[], b: readonly ForkRow[], numA: Read, denA: Read, numB: Read = numA, denB: Read = denA): Est {
  if (a.length !== b.length) throw new Error("rateDiff: runs differ in number");
  a.forEach((r, i) => {
    if (r.seed !== b[i]!.seed) throw new Error(`rateDiff: pair ${i} has seeds ${r.seed} and ${b[i]!.seed}`);
  });
  const xa = a.map(numA), ya = a.map(denA), xb = b.map(numB), yb = b.map(denB);
  const sa = ya.reduce((p, q) => p + q, 0);
  const sb = yb.reduce((p, q) => p + q, 0);
  if (sa === 0 || sb === 0) return { value: NaN, lo: NaN, hi: NaN };
  const ra = xa.reduce((p, q) => p + q, 0) / sa;
  const rb = xb.reduce((p, q) => p + q, 0) / sb;
  const ma = sa / a.length;
  const mb = sb / b.length;
  const z = a.map((_, i) => (xb[i]! - rb * yb[i]!) / mb - (xa[i]! - ra * ya[i]!) / ma);
  const half = (1.96 * sd(z)) / Math.sqrt(a.length);
  return { value: rb - ra, lo: rb - ra - half, hi: rb - ra + half };
}

/** HP as the boss case starts, B minus A, over the pairs that both reached it. */
export function bossHpDiff(a: readonly ForkRow[], b: readonly ForkRow[]): Est & { readonly n: number } {
  const d: number[] = [];
  a.forEach((r, i) => {
    const s = b[i]!;
    if (r.bossHp !== null && s.bossHp !== null) d.push(s.bossHp - r.bossHp);
  });
  const m = mean(d);
  const half = (1.96 * sd(d)) / Math.sqrt(Math.max(1, d.length));
  return { value: m, lo: m - half, hi: m + half, n: d.length };
}

/** Wilson's 95% interval for k of n. */
export function wilson(k: number, n: number): Est {
  if (n === 0) return { value: NaN, lo: NaN, hi: NaN };
  const p = k / n;
  const z = 1.96;
  const den = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / den;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den;
  return { value: p, lo: centre - half, hi: centre + half };
}

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function median(xs: readonly number[]): number {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((p, q) => p - q);
  const m = s.length >> 1;
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

function quantile(xs: readonly number[], q: number): number {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((p, r) => p - r);
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(q * s.length)))]!;
}

const BOOT = 1000;

/** Median turns of the encounters `pick` keeps, with a 95% bootstrap interval resampling runs; and B minus A when `b` is given (paired runs). */
export function medianTurns(a: readonly ForkRow[], pick: (e: EncRow) => boolean, b?: readonly ForkRow[]): { readonly a: Est; readonly q1: number; readonly q3: number; readonly n: number; readonly diff: Est | null } {
  const of = (rows: readonly ForkRow[], idx: readonly number[]) => idx.flatMap((i) => rows[i]!.enc.filter(pick).map((e) => e.turns));
  const all = a.map((_, i) => i);
  const xs = of(a, all);
  const r = rng(12345);
  const meds: number[] = [];
  const diffs: number[] = [];
  for (let k = 0; k < BOOT; k++) {
    const idx = all.map(() => Math.floor(r() * all.length));
    const ma = median(of(a, idx));
    meds.push(ma);
    if (b !== undefined) diffs.push(median(of(b, idx)) - ma);
  }
  const ci = (v: number, bs: number[]): Est => ({ value: v, lo: quantile(bs.filter(Number.isFinite), 0.025), hi: quantile(bs.filter(Number.isFinite), 0.975) });
  return {
    a: ci(median(xs), meds),
    q1: quantile(xs, 0.25),
    q3: quantile(xs, 0.75),
    n: xs.length,
    diff: b === undefined ? null : ci(median(of(b, all)) - median(xs), diffs),
  };
}

// ---------------------------------------------------------------------------
// Tables

export type Results = (c: ForkConfig) => readonly ForkRow[] | undefined;

export type Criterion = { readonly label: string; readonly pass: boolean | null; readonly detail: string };

export type ForkTable = {
  readonly n: number;
  readonly title: string;
  readonly markdown: string;
  /** Each arm's thresholds, per policy. */
  readonly criteria: Readonly<Record<string, Readonly<Record<string, readonly Criterion[]>>>>;
  /** Each arm's win difference from the default, per policy. */
  readonly winDiff: Readonly<Record<string, Readonly<Record<string, Est>>>>;
};

const pc = (x: number, d = 1) => (Number.isFinite(x) ? (100 * x).toFixed(d).replace(/^-(0\.?0*)$/, "$1") : "-");
const pcCi = (e: Est, d = 1) => (Number.isFinite(e.value) ? `${pc(e.value, d)}% [${pc(e.lo, d)}, ${pc(e.hi, d)}]` : "-");
const ptCi = (e: Est, d = 1) => (Number.isFinite(e.value) ? `${e.value >= 0 ? "+" : ""}${pc(e.value, d)} [${pc(e.lo, d)}, ${pc(e.hi, d)}]` : "-");
const numCi = (e: Est, d = 2) => (Number.isFinite(e.value) ? `${e.value.toFixed(d)} [${e.lo.toFixed(d)}, ${e.hi.toFixed(d)}]` : "-");
const sgnCi = (e: Est, d = 2) => (Number.isFinite(e.value) ? `${e.value >= 0 ? "+" : ""}${e.value.toFixed(d)} [${e.lo.toFixed(d)}, ${e.hi.toFixed(d)}]` : "-");
const deckName = (d: Deck) => (d === "natural" ? "natural" : `${d} deck`);

function table(head: readonly string[], rows: readonly (readonly string[])[]): string {
  return [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
}

type Ctx = { readonly fork: ForkDef; readonly res: Results };

function rowsOf(ctx: Ctx, arm: Arm, policy: ForkPolicy, deck: Deck): readonly ForkRow[] | null {
  return ctx.res({ key: configKey(arm, policy, deck), arm, policy, deck }) ?? null;
}

function within(e: Est, lo: number, hi: number): boolean {
  return e.value >= lo && e.value <= hi;
}

function winLine(ctx: Ctx, arm: Arm, policy: ForkPolicy, deck: Deck): { win: Est; diff: Est | null; boss: (Est & { n: number }) | null } {
  const rows = rowsOf(ctx, arm, policy, deck)!;
  const base = rowsOf(ctx, ctx.fork.arms[0]!.arm, policy, deck);
  const win = rate(rows, WON, ONE);
  if (arm.id === ctx.fork.arms[0]!.arm.id || base === null) return { win, diff: null, boss: null };
  return { win, diff: rateDiff(base, rows, WON, ONE), boss: bossHpDiff(base, rows) };
}

/** The fork's arms that have results, with each arm's decks. */
function armsWith(ctx: Ctx): { arm: Arm; decks: readonly Deck[] }[] {
  return ctx.fork.arms.filter(({ arm, decks }) => POLICIES.every((p) => decks.every((d) => rowsOf(ctx, arm, p, d) !== null)));
}

function forkTable(ctx: Ctx, body: string[], criteria: ForkTable["criteria"], winDiffs: ForkTable["winDiff"]): ForkTable {
  return { n: ctx.fork.n, title: ctx.fork.title, markdown: [`## Fork ${ctx.fork.n}: ${ctx.fork.title}`, "", ...body].join("\n"), criteria, winDiff: winDiffs };
}

function outcomeTable(ctx: Ctx, arms: readonly { arm: Arm; decks: readonly Deck[] }[], deck: Deck, winDiffs: Record<string, Record<string, Est>>): string {
  const rows: string[][] = [];
  for (const { arm } of arms) {
    for (const p of POLICIES) {
      const w = winLine(ctx, arm, p, deck);
      if (w.diff !== null) (winDiffs[arm.id] ??= {})[p.id] = w.diff;
      rows.push([arm.label, p.label, pcCi({ value: w.win.value, lo: Math.max(0, w.win.lo), hi: Math.min(1, w.win.hi) }), w.diff === null ? "" : ptCi(w.diff), w.boss === null ? "" : `${sgnCi(w.boss, 1)} (${w.boss.n})`]);
    }
  }
  return table(["Arm", "Policy", "Act 1 won", "Won, minus default (points)", "HP as the boss starts, minus default (pairs)"], rows);
}

function fork1(ctx: Ctx): ForkTable {
  const arms = armsWith(ctx);
  const criteria: Record<string, Record<string, Criterion[]>> = {};
  const winDiffs: Record<string, Record<string, Est>> = {};
  const rows: string[][] = [];
  const base = ctx.fork.arms[0]!.arm;
  for (const { arm } of arms) {
    for (const p of POLICIES) {
      const r = rowsOf(ctx, arm, p, "natural")!;
      const b = rowsOf(ctx, base, p, "natural")!;
      const close = rate(r, counter("close"), counter("searchTurns"));
      const one = rate(r, counter("oneCard"), counter("startTurns"));
      const oneOpen = rate(r, counter("oneCardOpen"), counter("startTurnsOpen"));
      const sf = rate(r, counter("agreeSpendFirst"), counter("agreeN"));
      const pf = rate(r, counter("agreePlayFirst"), counter("agreeN"));
      const so = rate(r, counter("agreeSpendOnly"), counter("agreeN"));
      const isBase = arm.id === base.id;
      rows.push([
        arm.label, p.label, pcCi(close), isBase ? "" : ptCi(rateDiff(b, r, counter("close"), counter("searchTurns"))),
        `${pc(sf.value)}% / ${pc(pf.value)}%`, pcCi(so), pcCi(one), isBase ? "" : ptCi(rateDiff(b, r, counter("oneCard"), counter("startTurns"))), pcCi(oneOpen),
      ]);
      const agree = Math.max(sf.value, pf.value);
      (criteria[arm.id] ??= {})[p.id] = [
        { label: "close turns 20-50%", pass: within(close, 0.2, 0.5), detail: pcCi(close) },
        { label: "agreement under 80%", pass: agree < 0.8, detail: `${pc(agree)}%` },
        { label: "one-card turns under 15%", pass: one.value < 0.15, detail: pcCi(one) },
      ];
    }
  }
  return forkTable(ctx, [
    "Close turns are T2's turn-start searches whose second-best distinct plan is within 1 HP-equivalent of the best (metrics.ts TURN_BANDS). Agreement compares T2's turn with two readings of \"play the costliest effects, spend the best symbols\" on the turn's starting hand: spend-first (the spend set that places the most, ties keeping the costlier cards, then the rest played by cost within the turn's energy) and play-first (cards costing 1 or more played by cost within energy, then the best spend of the rest). A turn agrees when T2 plays the same starting cards and its spend places as much as the heuristic's. \"Spend only\" asks just whether T2's spend places as much as the best spend of the starting hand. One-card turns play one card or none; the last column leaves out the turns that won or lost the encounter (a spend that closes the case needs no play).",
    "",
    table(["Arm", "Policy", "Close turns", "minus default (points)", "Agreement spend-first / play-first", "Spend only", "One-card turns", "minus default (points)", "One-card turns that did not end the encounter"], rows),
    "",
    outcomeTable(ctx, arms, "natural", winDiffs),
  ], criteria, winDiffs);
}

function fork2(ctx: Ctx): ForkTable {
  const arms = armsWith(ctx);
  const criteria: Record<string, Record<string, Criterion[]>> = {};
  const winDiffs: Record<string, Record<string, Est>> = {};
  const fires = (arm: Arm) => counter(arm.id === ARMS.margin.id ? "marginTurns" : "hunchTurns");
  const fireRows: string[][] = [];
  const wildRows: string[][] = [];
  for (const { arm } of arms) {
    for (const p of POLICIES) {
      const per = ALL_DECKS.map((d) => {
        const r = rowsOf(ctx, arm, p, d)!;
        return { d, fire: rate(r, fires(arm), counter("turns")), wild: rate(r, counter("wildPlaced"), counter("placed")), hunch: rate(r, counter("hunchPlaced"), counter("placed")) };
      });
      const nat = rowsOf(ctx, arm, p, "natural")!;
      const baseNat = rowsOf(ctx, ctx.fork.arms[0]!.arm, p, "natural")!;
      const isBase = arm.id === ctx.fork.arms[0]!.arm.id;
      fireRows.push([arm.label, p.label, ...per.map((x) => pcCi(x.fire)), isBase ? "" : ptCi(rateDiff(baseNat, nat, counter("hunchTurns"), counter("turns"), fires(arm), counter("turns")))]);
      wildRows.push([arm.label, p.label, ...per.map((x) => `${pcCi(x.wild)}; Hunch ${pc(x.hunch.value)}%`), isBase ? "" : ptCi(rateDiff(baseNat, nat, counter("wildPlaced"), counter("placed")))]);
      const overall = per[0]!.wild;
      const arch = per.slice(1);
      const maxWild = Math.max(...arch.map((x) => x.wild.value));
      const minFire = Math.min(...arch.map((x) => x.fire.value));
      (criteria[arm.id] ??= {})[p.id] = [
        { label: "wilds 10-25% of progress overall", pass: within(overall, 0.1, 0.25), detail: pcCi(overall) },
        { label: "no archetype's wilds above 40%", pass: maxWild <= 0.4, detail: `highest ${pc(maxWild)}%` },
        { label: "fires on 5%+ of turns for every archetype", pass: minFire >= 0.05, detail: `lowest ${pc(minFire)}%` },
      ];
    }
  }
  const heads = ["Arm", "Policy", ...ALL_DECKS.map(deckName)];
  return forkTable(ctx, [
    "Fires: turns with a Hunch (with a margin reward under C's margin) per turn. Wilds: the share of case progress (symbols and wilds placed, the optional step included) that wilds made: wilds a Fill placed during the turn, plus, at the end of the turn, the printed wilds spent, Hunch and Floor wilds, up to what was placed then (an upper bound, tight unless the case could not take every symbol). \"Hunch\" is the Hunch wilds' share by the same bound.",
    "",
    "**Fire rate per turn**",
    "",
    table([...heads, "natural, minus default (points)"], fireRows),
    "",
    "**Share of case progress from wilds**",
    "",
    table([...heads, "natural, minus default (points)"], wildRows),
    "",
    outcomeTable(ctx, arms, "natural", winDiffs),
  ], criteria, winDiffs);
}

function fork3(ctx: Ctx): ForkTable {
  const all = armsWith(ctx);
  const arms = all.filter(({ arm }) => arm.prefer === undefined && arm.omit === undefined);
  const criteria: Record<string, Record<string, Criterion[]>> = {};
  const winDiffs: Record<string, Record<string, Est>> = {};
  const drinkRows: string[][] = [];
  const billRows: string[][] = [];
  const pastRows: string[][] = [];
  const typed = (k: string, s: StepType) => counter(`${k}.${s}`);
  for (const { arm } of arms) {
    for (const p of POLICIES) {
      const isBase = arm.id === ctx.fork.arms[0]!.arm.id;
      for (const d of ALL_DECKS) {
        const r = rowsOf(ctx, arm, p, d)!;
        const b = rowsOf(ctx, ctx.fork.arms[0]!.arm, p, d)!;
        const drinks = STEP_TYPES.map((s) => rate(r, typed("drinks", s), typed("turns", s)));
        const split = rateDiff(r, r, typed("drinks", "symbols"), typed("turns", "symbols"), typed("drinks", "defeat"), typed("turns", "defeat"));
        drinkRows.push([arm.label, p.label, deckName(d), ...drinks.map((e) => numCi(e)), sgnCi(split), isBase ? "" : sgnCi(rateDiff(b, r, counter("drinks"), counter("turns")))]);
        billRows.push([
          arm.label, p.label, deckName(d), pcCi(rate(r, counter("billTurns"), counter("turns"))), numCi(rate(r, counter("blurred"), counter("turns")), 3),
          pcCi(rate(r, counter("reelingTurns"), counter("turns"))), numCi(rate(r, counter("misses"), counter("turns")), 3), numCi(rate(r, counter("missLost"), counter("reelingTurns")), 1),
        ]);
        pastRows.push([arm.label, p.label, deckName(d), pcCi(rate(r, counter("drankPast"), counter("drinkInHand"))), pcCi(rate(r, counter("wonDrankPast"), counter("drankPast"))), pcCi(rate(r, counter("wonDrankPast"), counter("ended.victory")))]);
      }
      const boot = rowsOf(ctx, arm, p, "boot")!;
      const nat = rowsOf(ctx, arm, p, "natural")!;
      const fightPast = rate(boot, counter("wonDrankPast"), counter("drankPast"));
      const past = rate(nat, counter("drankPast"), counter("drinkInHand"));
      const lost = rate(boot, counter("missLost"), counter("reelingTurns"));
      (criteria[arm.id] ??= {})[p.id] = [
        { label: "the boot deck drinks past 2 mostly on a turn that wins the encounter", pass: fightPast.value > 0.5, detail: pcCi(fightPast) },
        { label: "turns with a Drink card in hand that drink past 2, 2-40% (natural deck)", pass: within(past, 0.02, 0.4), detail: pcCi(past) },
        { label: "the boot deck loses 6+ enemy HP a Reeling turn (under 6 flags Reeling as small, for the maintainer)", pass: Number.isFinite(lost.value) ? lost.value >= 6 : null, detail: numCi(lost, 1) },
      ];
    }
  }
  const bourbonRows: string[][] = [];
  for (const { arm } of arms) {
    for (const p of POLICIES) {
      const base = rowsOf(ctx, arm, p, "natural")!;
      const cells: string[] = [];
      let preferGain: Est | null = null;
      for (const how of ["prefer", "omit"] as const) {
        const other = all.find((x) => x.arm.id === `${arm.id}+${how}Bourbon`);
        const r = other === undefined ? null : rowsOf(ctx, other.arm, p, "natural");
        if (r === null) {
          cells.push("-", "-");
          continue;
        }
        const w = rateDiff(base, r, WON, ONE);
        if (how === "prefer") preferGain = w;
        const b = bossHpDiff(base, r);
        cells.push(ptCi(w), `${sgnCi(b, 1)} (${b.n})`);
      }
      bourbonRows.push([arm.label, p.label, ...cells]);
      if (preferGain !== null) (criteria[arm.id] ??= {})[p.id] = [...(criteria[arm.id]?.[p.id] ?? []), { label: "Prefer Bourbon gains under +5 points (not an auto-pick)", pass: preferGain.value < 0.05, detail: ptCi(preferGain) }];
    }
  }
  return forkTable(ctx, [
    "Turns are split by the current step as the turn starts: Defeat (a kill or Survive step only, where a drink costs nothing), Either (a two-way step), Symbols. Drinks: Drink cards played per turn. The last drinks column is Defeat minus Symbols on the same runs. A turn drinks past 2 when Drunk rises above the free line in one of its plays or choices. A miss's cost is the enemy HP the same play takes on a copy that is not Reeling, minus what it took (Bootlegger's Truck's hits count against it), up to any choice the play pauses for. The thresholds read every run, drinking relics held or not.",
    "",
    "**Drinks per turn**",
    "",
    table(["Arm", "Policy", "Deck", "Defeat", "Either", "Symbols", "Defeat minus Symbols", "All turns, minus default"], drinkRows),
    "",
    "**The bill**: turns that started with a bill (rule 165), Blurred cards per turn, Reeling turns, misses per turn, and enemy HP the misses cost per Reeling turn.",
    "",
    table(["Arm", "Policy", "Deck", "Turns with a bill", "Blurred per turn", "Reeling turns", "Misses per turn", "HP lost per Reeling turn"], billRows),
    "",
    "**Drinking past 2**: share of turns with a Drink card in hand that drank past 2, share of those that won the encounter, and share of won encounters won on such a turn.",
    "",
    table(["Arm", "Policy", "Deck", "Drank past 2 (turns with a Drink in hand)", "Of them, won the encounter", "Encounters won on such a turn"], pastRows),
    "",
    "**Bourbon forced in and out (natural decks)**: win and HP as the boss starts, each minus the same arm without the force.",
    "",
    table(["Arm", "Policy", "Prefer: won (points)", "Prefer: boss HP", "Omit: won (points)", "Omit: boss HP"], bourbonRows),
    "",
    outcomeTable(ctx, arms, "natural", winDiffs),
  ], criteria, winDiffs);
}

function fork4(ctx: Ctx): ForkTable {
  const arms = armsWith(ctx);
  const criteria: Record<string, Record<string, Criterion[]>> = {};
  const winDiffs: Record<string, Record<string, Est>> = {};
  const zeroRows: string[][] = [];
  const floorRows: string[][] = [];
  for (const { arm } of arms) {
    for (const p of POLICIES) {
      const base = rowsOf(ctx, ctx.fork.arms[0]!.arm, p, "natural")!;
      const per = ALL_DECKS.map((d) => {
        const r = rowsOf(ctx, arm, p, d)!;
        return { d, zero: rate(r, counter("zero"), counter("turns")), floor: rate(r, counter("floorTurns"), counter("spendTurns")), floorWild: rate(r, counter("floorPlaced"), counter("placed")) };
      });
      const nat = rowsOf(ctx, arm, p, "natural")!;
      zeroRows.push([arm.label, p.label, ...per.map((x) => pcCi(x.zero)), arm.id === ctx.fork.arms[0]!.arm.id ? "" : ptCi(rateDiff(base, nat, counter("zero"), counter("turns")))]);
      floorRows.push([arm.label, p.label, ...per.map((x) => `${pcCi(x.floor)}; ${pc(x.floorWild.value)}% of progress`)]);
      const maxZero = Math.max(...per.slice(1).map((x) => x.zero.value));
      const floorAll = per[0]!.floor;
      (criteria[arm.id] ??= {})[p.id] = [
        { label: "zero-progress turns under 25% for every archetype", pass: maxZero < 0.25, detail: `highest ${pc(maxZero)}%` },
        { label: "Floor under 15% of spends", pass: !Number.isFinite(floorAll.value) || floorAll.value < 0.15, detail: pcCi(floorAll) },
      ];
    }
  }
  const heads = ["Arm", "Policy", ...ALL_DECKS.map(deckName)];
  return forkTable(ctx, [
    "Zero-progress turns: turns in which nothing went onto the case, no step filled, no enemy was defeated and no Survive step gained (a turn that won the encounter is never one). Floor share: turns the Floor (or under A's 3-for-1, a substitution) gave wilds, per turn that spent a card; then the Floor's wilds as a share of case progress.",
    "",
    "**Zero-progress turns** (last column: natural deck minus default, points)",
    "",
    table([...heads, "natural, minus default"], zeroRows),
    "",
    "**Floor share of spending turns**",
    "",
    table(heads, floorRows),
    "",
    outcomeTable(ctx, arms, "natural", winDiffs),
  ], criteria, winDiffs);
}

/** Bible part 1 section 3.3's Act 1 turns to close, the upper end, by tier. */
const TARGET_TURNS: Readonly<Record<string, number>> = { normal: 3, elite: 6, boss: 10 };

function fork6(ctx: Ctx): ForkTable {
  const arms = armsWith(ctx);
  const criteria: Record<string, Record<string, Criterion[]>> = {};
  const winDiffs: Record<string, Record<string, Est>> = {};
  const rows: string[][] = [];
  const caseRows: string[][] = [];
  const base = ctx.fork.arms[0]!.arm;
  for (const { arm } of arms) {
    for (const p of POLICIES) {
      const r = rowsOf(ctx, arm, p, "natural")!;
      const oneTurn = (tier: string | null) => rate(r, (x) => x.enc.filter((e) => (tier === null || e.tier === tier) && e.result === "won" && e.turns === 1).length, (x) => x.enc.filter((e) => tier === null || e.tier === tier).length);
      const deaths = r.flatMap((x) => x.enc.filter((e) => e.result === "lost"));
      const heat = deaths.filter((e) => e.turns >= e.heatTurn);
      // Heat killed a player still on schedule: the death came on a Heat turn no later than section 3.3's turns to close.
      const onSchedule = heat.filter((e) => e.turns <= (TARGET_TURNS[e.tier] ?? 0));
      const all = oneTurn(null);
      const earliest = (tier: string) => Math.min(...deaths.filter((e) => e.tier === tier).map((e) => e.turns));
      const oneNum = (x: ForkRow) => x.enc.filter((e) => e.result === "won" && e.turns === 1).length;
      const encN = (x: ForkRow) => x.enc.length;
      rows.push([
        arm.label, p.label, pcCi(all), arm.id === base.id ? "" : ptCi(rateDiff(rowsOf(ctx, base, p, "natural")!, r, oneNum, encN)), pc(oneTurn("normal").value), pc(oneTurn("elite").value), pc(oneTurn("boss").value),
        String(deaths.length), `${heat.length} (${pcCi(wilson(heat.length, deaths.length), 0)})`, `${onSchedule.length} (${pcCi(wilson(onSchedule.length, deaths.length), 0)})`,
        ["elite", "boss"].map((t) => (Number.isFinite(earliest(t)) ? `${t} ${earliest(t)}` : `${t} -`)).join(", "),
        pcCi(rate(r, counter("extraSpendTurns"), counter("endTurns"))),
      ]);
      (criteria[arm.id] ??= {})[p.id] = [
        { label: "one-turn closes under 5%", pass: all.value < 0.05, detail: pcCi(all) },
        { label: "Heat deaths before the target length under 10% of deaths", pass: deaths.length === 0 ? null : onSchedule.length / deaths.length < 0.1, detail: `${onSchedule.length} of ${deaths.length}` },
      ];
      if (arm.id === base.id) {
        const byCase = new Map<string, { n: number; one: number }>();
        for (const e of r.flatMap((x) => x.enc)) {
          const c = byCase.get(e.case) ?? { n: 0, one: 0 };
          c.n++;
          if (e.result === "won" && e.turns === 1) c.one++;
          byCase.set(e.case, c);
        }
        const top = [...byCase.entries()].filter(([, c]) => c.one > 0).sort((x, y) => y[1].one - x[1].one);
        const total = top.reduce((a, [, c]) => a + c.one, 0);
        caseRows.push([p.label, top.map(([id, c]) => `${id} ${c.one}/${c.n}`).join(", "), `${pc((top.slice(0, 2).reduce((a, [, c]) => a + c.one, 0)) / Math.max(1, total), 0)}%`]);
      }
    }
  }
  return forkTable(ctx, [
    "Act 2 does not exist yet, so the one-turn measure is taken on Act 1's cases: encounters won on turn 1, per encounter played. A Heat death is a death on or after the case's Heat turn as played. The threshold's \"Heat active before the target length\" is read as a Heat death no later than section 3.3's upper turns to close (normal 3, elite 6, boss 10), the deaths Heat causes on schedule rather than in a stalled fight. The earliest death turn is per tier.",
    "",
    table(["Arm", "Policy", "Closed in 1 turn", "minus default (points)", "normal %", "elite %", "boss %", "Deaths", "On or after Heat (share)", "Heat death within the target length (share)", "Earliest death turn", "Turns ending with a spend limit above the tuning's"], rows),
    "",
    "**Which cases close in 1 turn** (default, natural deck): closes in 1 turn / played; the last column is the share of all one-turn closes the top two cases make.",
    "",
    table(["Policy", "Cases", "Top two"], caseRows),
    "",
    outcomeTable(ctx, arms, "natural", winDiffs),
  ], criteria, winDiffs);
}

function fork7(ctx: Ctx): ForkTable {
  const arms = armsWith(ctx);
  const criteria: Record<string, Record<string, Criterion[]>> = {};
  const winDiffs: Record<string, Record<string, Est>> = {};
  const rows: string[][] = [];
  const base = ctx.fork.arms[0]!.arm;
  for (const { arm } of arms) {
    for (const p of POLICIES) {
      const r = rowsOf(ctx, arm, p, "natural")!;
      const b = rowsOf(ctx, base, p, "natural")!;
      const isBase = arm.id === base.id;
      const cells: string[] = [];
      const meds: Record<string, Est> = {};
      for (const tier of ["normal", "elite", "boss"] as const) {
        const pick = (e: EncRow) => e.tier === tier;
        const own = medianTurns(r, pick);
        const diff = isBase ? null : medianTurns(b, pick, r).diff;
        meds[tier] = own.a;
        cells.push(`${numCi(own.a, 1)}; IQR ${own.q1}-${own.q3}; n ${own.n}${diff === null ? "" : `; minus default ${sgnCi(diff, 1)}`}`);
      }
      const deaths = (tier: string) => {
        const played = r.flatMap((x) => x.enc.filter((e) => e.tier === tier));
        return `${played.filter((e) => e.result === "lost").length}/${played.length}`;
      };
      rows.push([arm.label, p.label, ...cells, `${deaths("elite")}, ${deaths("boss")}`]);
      (criteria[arm.id] ??= {})[p.id] = [
        { label: "elite median 5-6 turns", pass: within(meds["elite"]!, 5, 6), detail: meds["elite"]!.value.toFixed(1) },
        { label: "boss median 8-10 turns", pass: within(meds["boss"]!, 8, 10), detail: meds["boss"]!.value.toFixed(1) },
      ];
    }
  }
  return forkTable(ctx, [
    "Median turns of every encounter played (won or lost) by tier, with a 95% bootstrap interval over runs, the interquartile range and the number of encounters; for an arm, the median minus the default's on the same seeds. Deaths: deaths/played in elite and in boss cases.",
    "",
    table(["Arm", "Policy", "Normal", "Elite", "Boss", "Deaths (elite, boss)"], rows),
    "",
    outcomeTable(ctx, arms, "natural", winDiffs),
  ], criteria, winDiffs);
}

const PI = ["played", "spent", "discarded"] as const;

function fork8(ctx: Ctx): ForkTable {
  const arms = armsWith(ctx);
  const criteria: Record<string, Record<string, Criterion[]>> = {};
  const winDiffs: Record<string, Record<string, Est>> = {};
  const rows: string[][] = [];
  const cardRows: string[][] = [];
  const decks: Deck[] = ["natural", "key"];
  const base = ctx.fork.arms[0]!.arm;
  const seen = (k: "paired" | "unpaired"): Read => (r) => (r.c[`${k}Played`] ?? 0) + (r.c[`${k}Spent`] ?? 0) + (r.c[`${k}Held`] ?? 0);
  const instances = (prefix: string): Read => (r) => PI.reduce((a, o) => a + (r.c[`${prefix}.${o}`] ?? 0), 0);
  for (const { arm } of arms) {
    for (const p of POLICIES) {
      for (const d of decks) {
        const r = rowsOf(ctx, arm, p, d)!;
        const inst = rate(r, counter("pi.played"), instances("pi"));
        const n = r.reduce((a, x) => a + instances("pi")(x), 0);
        const perTurn = rate(r, counter("pairedPlayed"), seen("paired"));
        const unpaired = rate(r, counter("unpairedPlayed"), seen("unpaired"));
        rows.push([arm.label, p.label, deckName(d), n === 0 ? "-" : `${pcCi(inst)} (${n})`, n === 0 ? "-" : `${pc(rate(r, counter("pi.spent"), instances("pi")).value)}% / ${pc(rate(r, counter("pi.discarded"), instances("pi")).value)}%`, pcCi(perTurn), pcCi(unpaired)]);
        if (arm.id !== base.id) continue;
        (criteria[arm.id] ??= {})[p.id] = [...(criteria[arm.id]?.[p.id] ?? []), { label: `"Paired:" cards played when Paired, 50%+ (${deckName(d)})`, pass: Number.isFinite(inst.value) ? inst.value >= 0.5 : null, detail: pcCi(inst) }];
        const cards = [...new Set(r.flatMap((x) => Object.keys(x.c).filter((k) => k.startsWith("pi.") && k.split(".").length === 3).map((k) => k.split(".")[1]!)))].sort();
        cardRows.push([p.label, deckName(d), cards.map((card) => {
          const tot = r.reduce((a, x) => a + instances(`pi.${card}`)(x), 0);
          const played = r.reduce((a, x) => a + (x.c[`pi.${card}.played`] ?? 0), 0);
          const spent = r.reduce((a, x) => a + (x.c[`pi.${card}.spent`] ?? 0), 0);
          return `${card} ${pc(played / Math.max(1, tot), 0)}% played, ${pc(spent / Math.max(1, tot), 0)}% spent (${tot})`;
        }).join("; ")]);
      }
    }
  }
  return forkTable(ctx, [
    "A \"Paired:\" card is one whose text prints \"Paired:\": Pick the Lock, Inside Man, Sleeve Card, Ace in the Hole, Marked Bill, Double Cross and Squeeze (the middle three are Pocket cards). The threshold's rate is per instance: each time such a card becomes Paired it counts once, when it leaves the hand, as played, spent or discarded; a Pocket card kept Paired into the next turn is still the same instance, and one in hand when the encounter ends is left out. The per-turn reading counts the card once at every end of turn it sits Paired in hand (so a kept Pocket card counts again), and the last column is the same per-turn rate while not Paired.",
    "",
    table(["Arm", "Policy", "Deck", "Played when Paired, per instance (instances)", "Spent / discarded when Paired", "Played when Paired, per turn", "Played when not Paired, per turn"], rows),
    "",
    "**Per card** (default arm): each card's Paired instances by how they ended.",
    "",
    table(["Policy", "Deck", "Cards"], cardRows),
    "",
    "**Pairs off against on**",
    "",
    outcomeTable(ctx, arms, "natural", winDiffs),
    "",
    outcomeTable(ctx, arms, "key", {}).replace("| Arm |", "| Arm (key deck) |"),
  ], criteria, winDiffs);
}

const BUILDERS: Readonly<Record<number, (ctx: Ctx) => ForkTable>> = { 1: fork1, 2: fork2, 3: fork3, 4: fork4, 6: fork6, 7: fork7, 8: fork8 };

export function forkTableOf(fork: ForkDef, res: Results): ForkTable {
  return BUILDERS[fork.n]!({ fork, res });
}

/** The criteria table for a fork: each arm and policy, pass or fail per threshold. */
export function criteriaTable(ft: ForkTable, fork: ForkDef): string {
  const rows: string[][] = [];
  for (const { arm } of fork.arms) {
    const per = ft.criteria[arm.id];
    if (per === undefined) continue;
    for (const p of POLICIES) {
      const cs = per[p.id];
      if (cs === undefined) continue;
      rows.push([arm.label, p.label, ...cs.map((c) => `${c.pass === null ? "n/a" : c.pass ? "pass" : "FAIL"}: ${c.label} (${c.detail})`)]);
    }
  }
  const width = Math.max(0, ...rows.map((r) => r.length - 2));
  return table(["Arm", "Policy", ...Array.from({ length: width }, (_, i) => `Threshold ${i + 1}`)], rows.map((r) => [...r, ...Array.from({ length: width + 2 - r.length }, () => "")]));
}

/**
 * The arms that look better than the default on these results: more of the
 * fork's thresholds met under some policy, or a win rate higher with its
 * whole interval above 0.
 */
export function betterArms(ft: ForkTable, fork: ForkDef): string[] {
  const base = fork.arms[0]!.arm.id;
  const passes = (arm: string, p: string) => (ft.criteria[arm]?.[p] ?? []).filter((c) => c.pass === true).length;
  return fork.arms
    .filter((a) => a.arm.prefer === undefined && a.arm.omit === undefined)
    .map((a) => a.arm.id)
    .filter((id) => id !== base)
    .filter((id) => POLICIES.some((p) => passes(id, p.id) > passes(base, p.id) || (ft.winDiff[id]?.[p.id]?.lo ?? 0) > 0));
}
