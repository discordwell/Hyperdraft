// A run log against a named bot (BRIEF 5.13): at each decision the player made, what the bot would have chosen from
// the same observation; the agreement by kind of decision; and the disagreements a rollout measures, the player's
// choice and the bot's each played on by the bot from the same state (the same seed-keyed rolls follow both, so the
// pair differs only by the choice). A fight's choice is measured by the HP the fight ends on; a choice between fights
// by how the run ends. Each pair is played over several futures, the run's own and others with its seed changed, and
// the cost is their mean: one playout of the rest of a run is one draw of the cards to come, not a measure (ux look,
// 2026-12-06, defect 5). The disagreements where the player's choice came out ahead are what the bots do not know.
//
// A person's line beside the players' (BUILD.md Q5, `yard owner-runs`): a bot's own line on the person's start, the
// decks card by card, the claims a run makes against the strategy file, and C0's reading over many runs.

import type { Action, Game, GameState } from "@yard/core";
import { legalAction, observe, seed, step } from "@yard/core";
import { nameActions, runLogFromActions } from "@yard/protocol";
import type { Bot } from "./bots.ts";
import { publicModel } from "./model.ts";
import type { CardUse, DeckWork, DecisionKind, Reach, ReadRun, RunAccount } from "./runlog-read.ts";
import { decisionKind, flatEvents, further, readRun } from "./runlog-read.ts";

export type CompareRow = {
  readonly run: string;
  readonly n: number;
  readonly kind: DecisionKind;
  readonly act: number;
  readonly day: number;
  readonly case: string | null;
  readonly turn: number | null;
  readonly player: string;
  readonly bot: string;
  /** The two choices as the text game names them. */
  readonly playerName: string;
  readonly botName: string;
  readonly agree: boolean;
  /**
   * Measured disagreements only: what the player's choice cost against the bot's, in the rollout's units (a fight: HP
   * at the fight's end; between fights: points, 10 a case won and 100 the run won, plus HP/10), the mean over
   * `futures` paired playouts. Positive: the bot's choice came out ahead; negative: the player's did.
   */
  readonly cost?: number;
  /** How many futures the cost is the mean of, and the lowest and highest cost among them. */
  readonly futures?: number;
  readonly range?: readonly [number, number];
  /** The pair's playouts in the run's own future. */
  readonly rollout?: { readonly player: RolloutOutcome; readonly bot: RolloutOutcome };
};

/** How a rollout ended: a fight's HP (and whether it was lost), or the run's result, cases won and HP. */
export type RolloutOutcome =
  | { readonly fight: true; readonly hp: number; readonly lost: boolean; readonly turns: number }
  | { readonly fight: false; readonly result: string; readonly casesWon: number; readonly act: number; readonly hp: number };

export type CompareOptions = {
  /** A fresh bot of the named preset. */
  readonly makeBot: () => Bot;
  /** Disagreements measured per run: in fights, and between them (a rollout of the rest of the run each side). */
  readonly fightRollouts: number;
  readonly runRollouts: number;
  /** Actions a rollout may take before it stops where it is. */
  readonly cap?: number;
  /**
   * Futures each measured pair is played over (default 1): the run's own, then the state with its seed changed, the
   * same for both sides, so each pair still differs only by the choice while the cards to come differ between pairs.
   */
  readonly futures?: number;
};

const FIGHT: ReadonlySet<DecisionKind> = new Set(["play", "act", "spend", "scry", "hand"]);

/** The bot plays on from `state` after `first`, until the fight ends (fight) or the run does. */
function rollout(game: Game, state: GameState, first: Action, makeBot: () => Bot, fight: boolean, cap: number): RolloutOutcome {
  const enc0 = state.screen.screen === "encounter" ? state.screen.enc.key : null;
  let hp = state.run.hp;
  let turns = state.screen.screen === "encounter" ? state.screen.enc.turn : 0;
  let casesWon = 0;
  let s = state;
  const bot = makeBot();
  bot.reset();
  let action: Action | null = first;
  for (let i = 0; i < cap && action !== null; i++) {
    const r = step(game, s, action, { events: true });
    if (!r.ok) break;
    for (const e of flatEvents(r.events)) {
      if (e.e === "hp" && e.unit.unit === "player") hp = e.after;
      if (e.e === "turnStarted") turns = e.turn;
      if (e.e === "encounterEnded") {
        if (e.result === "victory") casesWon++;
        if (fight) return { fight: true, hp: e.result === "loss" ? 0 : hp, lost: e.result === "loss", turns: e.turn };
      }
    }
    s = r.state;
    if (s.screen.screen === "over") break;
    if (fight && (s.screen.screen !== "encounter" || s.screen.enc.key !== enc0)) break;
    const d = bot.decide(observe(game, s), publicModel(game, s));
    action = legalAction(game, s, d.key)?.action ?? null;
  }
  if (fight) return { fight: true, hp: s.run.hp, lost: s.screen.screen === "over" && s.screen.result === "lost", turns };
  return { fight: false, result: s.screen.screen === "over" ? s.screen.result : "unfinished", casesWon, act: s.run.act, hp: s.run.hp };
}

/** A key as the text game names it in `s`, or the key. */
function nameOf(game: Game, s: GameState, key: string): string {
  const l = legalAction(game, s, key);
  return l === null ? key : (nameActions(game, s, [l])[0]?.name ?? key);
}

function score(o: RolloutOutcome): number {
  return o.fight ? o.hp : (o.result === "won" ? 100 : 0) + 10 * o.casesWon + o.hp / 10;
}

/** The state with every roll still to come drawn again (rule 129 keys each roll to the run's seed): future `k`, 0 the run's own. */
function future(s: GameState, k: number): GameState {
  return k === 0 ? s : { ...s, run: { ...s.run, seed: seed((s.run.seed ^ Math.imul(k, 0x9e3779b1)) >>> 0) } };
}

const tenth = (x: number) => Math.round(x * 10) / 10;

/** Evenly spread picks of `n` of `xs`, in order. */
function spread<T>(xs: readonly T[], n: number): T[] {
  if (xs.length <= n) return [...xs];
  if (n <= 0) return [];
  return Array.from({ length: n }, (_, i) => xs[Math.floor((i * xs.length) / n)]!);
}

/** The bot's choice at every decision of the run, and the measured disagreements. */
export function compareRun(run: ReadRun, o: CompareOptions): CompareRow[] {
  const bot = o.makeBot();
  bot.reset();
  const cap = o.cap ?? 4000;
  const rows: CompareRow[] = run.steps.map((st) => {
    const s = st.before;
    const kind = decisionKind(s, st.action);
    const d = bot.decide(st.obs, publicModel(run.game, s));
    const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
    return {
      run: run.log.header.runId,
      n: st.n,
      kind,
      act: s.run.act,
      day: s.run.day,
      case: enc?.caseId ?? null,
      turn: enc?.turn ?? null,
      player: st.entry.key,
      bot: d.key,
      playerName: nameOf(run.game, s, st.entry.key),
      botName: nameOf(run.game, s, d.key),
      agree: d.key === st.entry.key,
    };
  });
  const differ = rows.filter((r) => !r.agree);
  const measured = new Set([...spread(differ.filter((r) => FIGHT.has(r.kind)), o.fightRollouts), ...spread(differ.filter((r) => !FIGHT.has(r.kind)), o.runRollouts)].map((r) => r.n));
  return rows.map((r) => {
    if (!measured.has(r.n)) return r;
    const st = run.steps[r.n - 1]!;
    const botAction = legalAction(run.game, st.before, r.bot)?.action;
    if (botAction === undefined) return r;
    const fight = FIGHT.has(r.kind);
    const pairs = Array.from({ length: Math.max(1, o.futures ?? 1) }, (_, k) => {
      const s = future(st.before, k);
      return { player: rollout(run.game, s, st.action, o.makeBot, fight, cap), bot: rollout(run.game, s, botAction, o.makeBot, fight, cap) };
    });
    const costs = pairs.map((p) => score(p.bot) - score(p.player));
    const cost = tenth(costs.reduce((a, b) => a + b, 0) / costs.length);
    return { ...r, cost, futures: costs.length, range: [tenth(Math.min(...costs)), tenth(Math.max(...costs))] as const, rollout: pairs[0]! };
  });
}

/** Agreement by kind: decisions, agreed, and the rate. */
export function agreementOf(rows: readonly CompareRow[]): Map<DecisionKind, { n: number; agree: number }> {
  const m = new Map<DecisionKind, { n: number; agree: number }>();
  for (const r of rows) {
    const x = m.get(r.kind) ?? { n: 0, agree: 0 };
    x.n++;
    if (r.agree) x.agree++;
    m.set(r.kind, x);
  }
  return m;
}

// ---------------------------------------------------------------------------
// A person's line against the players' (BUILD.md Q5; DESIGN 4.6)

/**
 * A bot's own line on a run's start: the same game, seed and setup (cold open, deck, relics, tuning), played by the bot
 * to its end and recorded as a run log, so it reads as the person's does. `cap` actions at most; a run the bot has not
 * ended by then is written as abandoned.
 */
export function botLineOn(run: ReadRun, bot: { readonly name: string; readonly make: () => Bot }, cap = 20_000): ReadRun {
  const game = run.game;
  const b = bot.make();
  b.reset();
  let state = run.start;
  const keys: { key: string }[] = [];
  for (let i = 0; i < cap && state.screen.screen !== "over"; i++) {
    const d = b.decide(observe(game, state), publicModel(game, state));
    const legal = legalAction(game, state, d.key);
    if (legal === null) throw new Error(`${bot.name} chose ${d.key}, which is not legal`);
    const r = step(game, state, legal.action);
    if (!r.ok) throw new Error(`${bot.name}'s ${d.key} was rejected (${r.rejected.reason})`);
    keys.push({ key: d.key });
    state = r.state;
  }
  const h = run.log.header;
  const name = bot.name.replace(/[^A-Za-z0-9-]/g, "-");
  const built = runLogFromActions(
    game,
    { runId: `${h.runId}-${name}`.slice(0, 64), playerId: `bot-${name}-0000`.slice(0, 64), who: { kind: "bot", name: bot.name }, commit: h.build.commit, startedAt: null, setup: h.setup, ...(h.variant === undefined ? {} : { variant: h.variant }) },
    "live",
    keys,
    { abandoned: state.screen.screen !== "over" },
  );
  if (!built.ok) throw new Error(`${bot.name}'s line does not replay at action ${built.at}: ${built.reason}`);
  const r = readRun(game, { file: `${run.file}#${bot.name}`, log: built.log, converted: false }, h.build.commit);
  if (!r.ok) throw new Error(`${bot.name}'s line does not replay: ${r.refusal.reason}`);
  return r.run;
}

/** One card where two decks differ: its copies in each, and how many of them are upgraded. */
export type DeckDiffRow = { readonly card: string; readonly mine: number; readonly theirs: number; readonly mineUp: number; readonly theirsUp: number };

/** Two decks (card ids, "+" after an upgraded one, as a run's summary lists them) card by card, where they differ. */
export function deckAgainst(mine: readonly string[], theirs: readonly string[]): DeckDiffRow[] {
  const count = (deck: readonly string[]) => {
    const m = new Map<string, { n: number; up: number }>();
    for (const c of deck) {
      const id = c.replace(/\+$/, "");
      const x = m.get(id) ?? { n: 0, up: 0 };
      x.n++;
      if (c.endsWith("+")) x.up++;
      m.set(id, x);
    }
    return m;
  };
  const a = count(mine);
  const b = count(theirs);
  return [...new Set([...a.keys(), ...b.keys()])]
    .map((card) => ({ card, mine: a.get(card)?.n ?? 0, theirs: b.get(card)?.n ?? 0, mineUp: a.get(card)?.up ?? 0, theirsUp: b.get(card)?.up ?? 0 }))
    .filter((r) => r.mine !== r.theirs || r.mineUp !== r.theirsUp)
    .sort((x, y) => Math.abs(y.mine - y.theirs) - Math.abs(x.mine - x.theirs) || x.card.localeCompare(y.card));
}

/** Days off a run took, by kind (`offDuty:<what>`), in the order first taken. */
export function daysOffOf(acc: RunAccount): Map<string, number> {
  const m = new Map<string, number>();
  for (const d of acc.daysOff) m.set(d.what, (m.get(d.what) ?? 0) + 1);
  return m;
}

/**
 * A deck read in the lab against the search's best (DESIGN 4.6, row 1): the paired difference in HP left over the
 * same held-out fights, with its 95% interval. The harness measures it (`@yard/discover` plays the fights) and the
 * report prints it. `beats`: the interval is above zero.
 */
export type LabReading = {
  /** The lab report whose best build was read, and the act its fights come from. */
  readonly against: string;
  readonly act: number;
  readonly fights: number;
  readonly pilot: string;
  readonly mean: number;
  readonly lo: number;
  readonly hi: number;
  readonly beats: boolean;
};

/** One of the lab's three uses of a card (discover's modes): its play, its text on being spent, its marks. */
export type LabUse = "play" | "spent text" | "marks";

/**
 * What `games/<id>/players/strategy.json` holds (DESIGN 4.3) that a person's run is read against: the uses of cards it values
 * and the upgrades it values. Any other field of the file is not read here. A file with no `uses` holds no use.
 */
export type StrategyHeld = { readonly uses: readonly { readonly card: string; readonly use: LabUse }[]; readonly upgrades: readonly string[] };

export const NOTHING_HELD: StrategyHeld = { uses: [], upgrades: [] };

/** strategy.json as parsed JSON, read for what it holds; a malformed entry is named in `faults` and skipped. */
export function parseStrategy(v: unknown): { readonly held: StrategyHeld; readonly faults: readonly string[] } {
  const faults: string[] = [];
  if (typeof v !== "object" || v === null) return { held: NOTHING_HELD, faults: ["it is not a JSON object"] };
  const o = v as { readonly uses?: unknown; readonly upgrades?: unknown };
  const uses: { card: string; use: LabUse }[] = [];
  for (const [i, u] of (Array.isArray(o.uses) ? o.uses : []).entries()) {
    const x = u as { readonly card?: unknown; readonly use?: unknown };
    if (typeof x?.card === "string" && (x.use === "play" || x.use === "spent text" || x.use === "marks")) uses.push({ card: x.card, use: x.use });
    else faults.push(`uses[${i}] is not { card, use: "play" | "spent text" | "marks" }`);
  }
  const upgrades: string[] = [];
  for (const [i, u] of (Array.isArray(o.upgrades) ? o.upgrades : []).entries()) {
    const card = typeof u === "string" ? u : (u as { readonly card?: unknown })?.card;
    if (typeof card === "string") upgrades.push(card);
    else faults.push(`upgrades[${i}] names no card`);
  }
  return { held: { uses, upgrades }, faults };
}

/** A person's choice the strategy file does not hold (DESIGN 4.6, row 4): a claim, sent to the lab. */
export type Claim = { readonly run: string; readonly card: string; readonly what: LabUse | "upgrade"; readonly evidence: string };

/** The lab's name for what a run mostly did with a card: its play, or a spend for its text (when it has one) or its marks. */
export function labUseOf(u: CardUse): LabUse | null {
  if (u.use === null) return null;
  return u.use === "play" ? "play" : u.spentText ? "spent text" : "marks";
}

/**
 * The claims a run makes: each card the person took in (drafted) used in a way `held` lacks, and each card they
 * upgraded whose upgrade `held` does not value. A card they were dealt makes a claim only by its upgrade: playing it is
 * no choice of theirs.
 */
export function claimsOf(run: string, work: DeckWork, uses: readonly CardUse[], held: StrategyHeld): Claim[] {
  const chosen = new Set(work.drafted.map((m) => m.card));
  const holds = new Set(held.uses.map((u) => `${u.card}|${u.use}`));
  const out: Claim[] = [];
  for (const u of uses) {
    const use = labUseOf(u);
    if (use === null || !chosen.has(u.card) || holds.has(`${u.card}|${use}`)) continue;
    out.push({ run, card: u.card, what: use, evidence: `played ${u.played}, spent ${u.spent} of ${u.drawn} draws` });
  }
  const upgraded = new Map<string, number>();
  for (const m of work.upgraded) upgraded.set(m.card, (upgraded.get(m.card) ?? 0) + 1);
  for (const [card, n] of upgraded) if (!held.upgrades.includes(card)) out.push({ run, card, what: "upgrade", evidence: `upgraded ${n}` });
  return out;
}

/** One person's run and each player's line on its start, as C0 reads them. */
export type C0Pair = { readonly run: string; readonly human: Reach; readonly players: Readonly<Record<string, Reach>> };

/** For one act's boss: how many runs reached it and how many got through it. */
export type BossReach = { readonly reached: number; readonly beaten: number };

/**
 * C0 (DESIGN 4.4): each player's rate of reaching each act's boss beside the people's, on the same starts, and the
 * runs where the person got further. Under `least` runs it is "n = k, not a measurement" and moves no flag. From
 * `least` on, the gap (the largest share of runs by which the people reach a boss more often than the reference) is a
 * measurement, and a gap above the one the last certificate recorded marks the tuning since it untrusted.
 */
export type C0Reading = {
  readonly n: number;
  readonly measured: boolean;
  /** "n = k, not a measurement" under `least`; "n = k" from it on. */
  readonly line: string;
  readonly acts: readonly number[];
  readonly bosses: Readonly<Record<string, readonly BossReach[]>>;
  readonly ahead: readonly { readonly run: string; readonly player: string; readonly human: Reach; readonly bot: Reach }[];
  /** The people's boss-reaching share less the reference's, the largest over the acts' bosses; null with no run. */
  readonly gap: number | null;
  /** Flags the reading moves; none under `least`. */
  readonly moves: readonly string[];
  readonly why: string;
};

export const HUMANS = "humans";

export function c0Reading(pairs: readonly C0Pair[], o: { readonly least: number; readonly reference: string; readonly gapAtCert: number | null }): C0Reading {
  const n = pairs.length;
  const measured = n >= o.least;
  const names = [HUMANS, ...new Set(pairs.flatMap((p) => Object.keys(p.players)))];
  const acts = [...new Set(pairs.flatMap((p) => [p.human, ...Object.values(p.players)].flatMap((r) => r.bosses.map((b) => b.act))))].sort((a, b) => a - b);
  const tally = (reaches: readonly Reach[]): BossReach[] =>
    acts.map((act) => ({ reached: reaches.filter((r) => r.bosses.some((b) => b.act === act)).length, beaten: reaches.filter((r) => r.bosses.some((b) => b.act === act && b.beaten)).length }));
  const bosses = Object.fromEntries(names.map((name) => [name, tally(pairs.flatMap((p) => (name === HUMANS ? [p.human] : p.players[name] === undefined ? [] : [p.players[name]!])))]));
  const ahead = pairs.flatMap((p) => Object.entries(p.players).filter(([, bot]) => further(p.human, bot)).map(([player, bot]) => ({ run: p.run, player, human: p.human, bot })));
  const ref = bosses[o.reference];
  const gap = n === 0 || ref === undefined ? null : Math.max(0, ...acts.map((_, i) => (bosses[HUMANS]![i]!.reached - ref[i]!.reached) / n));
  const grew = measured && gap !== null && o.gapAtCert !== null && gap > o.gapAtCert;
  const moves = grew ? ["the tuning since the last certificate: untrusted"] : [];
  const line = measured ? `n = ${n}` : `n = ${n}, not a measurement`;
  const why = !measured
    ? `${line}; no flag moved (C0 moves a flag from ${o.least} human runs on)`
    : o.gapAtCert === null
      ? `${line}; no certificate on disk records a gap, so no flag moved`
      : grew
        ? `${line}; the gap grew from ${pct(o.gapAtCert)} to ${pct(gap!)}: the tuning since the last certificate is untrusted`
        : `${line}; the gap is ${pct(gap ?? 0)}, not above the certificate's ${pct(o.gapAtCert)}: no flag moved`;
  return { n, measured, line, acts, bosses, ahead, gap, moves, why };
}

const pct = (x: number) => `${Math.round(100 * x)} points`;
