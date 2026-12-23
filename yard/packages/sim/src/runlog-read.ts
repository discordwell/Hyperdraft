// Reading run logs (BRIEF 5.13, the owner: "what are their options, what do they do, and what's the status?"): each
// log replayed through this build (or refused, naming the build that replays it), then read three ways: the decision
// table (every decision with its options, the choice and the state), the run's own account (the deck as it grew, what
// was offered and taken, each card's life, each fight, the days off, the time), and the corpus over many runs
// (runlog-report.ts). The bot comparison is runlog-compare.ts. Game-agnostic but for the content's names.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import type { Action, CardDef, CardFaceView, EventBlock, Game, GameEvent, GameState, LegalAction, LogEntry, Observation } from "@yard/core";
import * as core from "@yard/core";
import { cardsForSale, cardsTaken, facesTaken, observe, tradeWorth } from "@yard/core";
import type { CaseLine, RecorderState, Refusal, RunLog, RunLogAction, RunSummary, TallyState } from "@yard/protocol";
import { RunLogError, buildOf, readRunLog, replayRunLog, runLogFromSave, startTally, tallyStep, tallySummary } from "@yard/protocol";
import { gameForLog } from "./runlog.ts";

// ---------------------------------------------------------------------------
// Inputs

/**
 * A log to read: from a run log file, or from a client save (`converted`: rebuilt from its journal, with no times,
 * undos or looks). `problems`: what kept the file from being read whole (a torn line, a lost chunk), the log read as
 * far as it goes.
 */
export type LoadedLog = { readonly file: string; readonly log: RunLog; readonly converted: boolean; readonly problems?: readonly string[] };
/** A file not read, and why. `shape`: what a save says of its build, read from the file, when it is a save. */
export type Skipped = { readonly file: string; readonly reason: string; readonly shape?: Shape };

/**
 * What a log or save says of its build before any replay: the state schema it was written at and the named tuning it
 * was played on (null: the game's own). Both are read from the file, so a save of an older or newer schema, or a run
 * on a tuning this build lacks, is named and not guessed (BUILD.md Q5: the retune adds the tuning and moves the
 * schema).
 */
export type Shape = { readonly schema: number | null; readonly tuning: string | null };

/** Files under the paths: each file given, and each .jsonl and .json in a folder given (not deeper). */
function filesOf(paths: readonly string[]): string[] {
  const out: string[] = [];
  for (const p of paths) {
    if (!existsSync(p)) {
      out.push(p);
      continue;
    }
    if (statSync(p).isDirectory()) {
      for (const f of readdirSync(p).sort()) if (f.endsWith(".jsonl") || f.endsWith(".json")) out.push(join(p, f));
    } else out.push(p);
  }
  return out;
}

/** The commit a converted save names: `--commit`, else a hex commit in a file beside it (`<name>.commit`, BUILT-FROM.txt). */
function commitBeside(file: string, given: string | null): string | null {
  if (given !== null) return given;
  const base = file.slice(0, -extname(file).length);
  for (const f of [`${base}.commit`, `${base}.commit.txt`, join(dirname(file), "BUILT-FROM.txt")]) {
    if (!existsSync(f)) continue;
    const m = /\b([0-9a-f]{7,40})\b/.exec(readFileSync(f, "utf8"));
    if (m !== null) return m[1]!;
  }
  return null;
}

/**
 * Reads every log under `paths`. A .jsonl is a run log, read as far as it goes (protocol readRunLog: the server appends
 * lines in the order they arrive, so the header may come anywhere; a torn line or a lost chunk is named, not fatal);
 * one with no header is refused with the reason. A .json holding a client save (`state` and `journal`, as the browser's
 * `yard.noir.save` slot or a sent run-*.json) is read from its record, or converted from its journal (protocol
 * runLogFromSave) through `game`. Anything else is skipped with the reason.
 */
export function loadLogs(game: Game, paths: readonly string[], opts: { readonly commit: string | null }): { readonly logs: LoadedLog[]; readonly skipped: Skipped[] } {
  const logs: LoadedLog[] = [];
  const skipped: Skipped[] = [];
  for (const file of filesOf(paths)) {
    let text: string;
    try {
      text = readFileSync(file, "utf8");
    } catch (e) {
      skipped.push({ file, reason: `cannot read it (${e instanceof Error ? e.message : String(e)})` });
      continue;
    }
    if (file.endsWith(".jsonl")) {
      try {
        const r = readRunLog(text);
        logs.push({ file, log: r.log, converted: false, ...(r.problems.length > 0 ? { problems: r.problems } : {}) });
      } catch (e) {
        // "not ..." is a file that holds no run log at all; any other reason is a run log refused.
        const reason = e instanceof RunLogError ? e.message : String(e);
        skipped.push({ file, reason: reason === "no header line" ? "not a run log (no line of one)" : reason });
      }
      continue;
    }
    let v: unknown;
    try {
      v = JSON.parse(text);
    } catch {
      skipped.push({ file, reason: "not JSON" });
      continue;
    }
    const env = v as { state?: GameState; journal?: { key: string }[]; rec?: RecorderState };
    if (typeof v !== "object" || v === null || env.state === undefined || !Array.isArray(env.journal)) {
      skipped.push({ file, reason: "not a save (no state and journal)" });
      continue;
    }
    const commit = commitBeside(file, opts.commit);
    const id = basename(file, extname(file)).replace(/[^A-Za-z0-9-]/g, "-").padEnd(8, "0").slice(0, 64);
    const r = runLogFromSave(game, { state: env.state, journal: env.journal, ...(env.rec === undefined ? {} : { rec: env.rec }) }, { runId: `save-${id}`.slice(0, 64), playerId: "p-save-0000", commit });
    if (!r.ok) {
      const at = r.at === null ? "" : ` at action ${r.at}`;
      skipped.push({ file, reason: `a save this build cannot replay${at}: ${r.reason}. ${commit === null ? "Its build is not named beside it." : `Replay it with commit ${commit}.`}`, shape: shapeOfSave(v) });
      continue;
    }
    logs.push({ file, log: r.log, converted: r.from === "journal" });
  }
  return { logs, skipped };
}

// ---------------------------------------------------------------------------
// Replay

/** One replayed step, with the observation the player chose from. */
export type ReadStep = {
  readonly n: number;
  readonly entry: RunLogAction;
  readonly before: GameState;
  readonly obs: Observation;
  readonly action: Action;
  readonly events: readonly EventBlock[];
  readonly after: GameState;
};

export type ReadRun = {
  readonly file: string;
  readonly log: RunLog;
  readonly converted: boolean;
  /** What kept the file from being read whole (LoadedLog.problems); empty when it was. */
  readonly problems: readonly string[];
  readonly game: Game;
  readonly start: GameState;
  readonly final: GameState;
  readonly steps: readonly ReadStep[];
  /** The footer's summary as the replay gives it, and the cases. */
  readonly summary: RunSummary;
};

/**
 * The retune's `withNamedTuning` (core tunings.ts, on yard-core2), read from core at run time: absent on a build that has
 * no named tunings, where a tuned run is refused by its content hash, as any run of other content is.
 */
const withNamedTuning = (core as unknown as { readonly withNamedTuning?: (game: Game, name: string) => Game }).withNamedTuning;

/** The game a log plays: its variant applied, then the named tuning it was played on, where this build has tunings. */
export function gameOfLog(base: Game, log: RunLog): Game {
  const game = gameForLog(base, log.header.variant);
  const tuning = tuningOfLog(log);
  return tuning === null || withNamedTuning === undefined ? game : withNamedTuning(game, tuning);
}

/** Replays a log (its variant and tuning applied) into its steps, or the refusal. */
export function readRun(base: Game, l: LoadedLog, commit: string | null): { readonly ok: true; readonly run: ReadRun } | { readonly ok: false; readonly refusal: Refusal } {
  let game: Game;
  try {
    game = gameOfLog(base, l.log);
  } catch (e) {
    const reason = `it was played on the tuning ${JSON.stringify(tuningOfLog(l.log))}, which this build cannot make (${e instanceof Error ? e.message : String(e)})`;
    return { ok: false, refusal: { reason, at: null, wants: l.log.header.build, have: buildOf(base, commit) } };
  }
  const steps: ReadStep[] = [];
  let tally: TallyState | null = null;
  const r = replayRunLog(game, l.log, {
    commit,
    onStart: (s) => void (tally = startTally(game, s)),
    onStep: (s) => {
      steps.push({ n: s.entry.n, entry: s.entry, before: s.before, obs: observe(game, s.before), action: s.action, events: s.events, after: s.after });
      tally = tallyStep(game, tally!, s.action, s.events, s.after);
    },
  });
  if (!r.ok) return { ok: false, refusal: r.refusal };
  const summary = tallySummary(tally!, r.state, l.log.footer === null ? "unfinished" : "abandoned");
  return { ok: true, run: { file: l.file, log: l.log, converted: l.converted, problems: l.problems ?? [], game, start: r.start, final: r.state, steps, summary } };
}

// ---------------------------------------------------------------------------
// Events

export function flatEvents(entries: readonly LogEntry[]): GameEvent[] {
  const out: GameEvent[] = [];
  const walk = (xs: readonly LogEntry[]) => {
    for (const x of xs) {
      if ("block" in x) walk(x.children);
      else out.push(x);
    }
  };
  walk(entries);
  return out;
}

const cardIdOf = (s: GameState, uid: number): string => s.run.deck[uid as keyof typeof s.run.deck]?.card ?? "?";

function cardDef(game: Game, id: string): CardDef | undefined {
  return (game.content.cards as Readonly<Record<string, CardDef | undefined>>)[id];
}

// ---------------------------------------------------------------------------
// The decision table

/**
 * The kinds of decision. The maintainer's list was "a reward pick, a play, a spend, a discard, a target, a scry, a
 * lead, a day off, a purchase"; read against the game: a target is part of a play (the play's option names it), a lead
 * and a day off are one decision (the board's day: follow a lead, take a day off or walk the beat), a discard is a
 * card's hand choice (Exhaust or put on top), and a purchase is the Fence's (buy, remove, leave). An act is a module's
 * own move in the turn (core mechanic.ts Acts).
 */
export type DecisionKind = "play" | "act" | "spend" | "scry" | "hand" | "pick" | "relic" | "day" | "fence" | "study";

export function decisionKind(s: GameState, a: Action): DecisionKind {
  const sc = s.screen;
  switch (sc.screen) {
    case "encounter":
      if (sc.enc.pending !== null) return sc.enc.pending.choice.choice === "scryPlace" ? "scry" : "hand";
      return a.t === "play" ? "play" : a.t === "mech" ? "act" : "spend";
    case "board":
      return "day";
    case "reward":
      return a.t === "takeCard" || a.t === "skipCard" ? "pick" : "relic";
    case "fence":
      return "fence";
    case "study":
      return "study";
    case "over":
      return "day";
  }
}

/** An option: its key and what a reader compares it by. */
export type Option = { readonly key: string } & Readonly<Record<string, unknown>>;

function cardFeatures(game: Game, id: string): Record<string, unknown> {
  const d = cardDef(game, id);
  if (d === undefined) return { card: id };
  if (d.type === "junk") return { card: id, type: "junk" };
  return { card: id, type: d.type, cost: d.base.cost, rarity: d.rarity, archetype: d.archetype, symbols: d.symbols };
}

/** The options of a decision, each with its features, from the observation the player saw. */
export function optionsOf(game: Game, s: GameState, obs: Observation): Option[] {
  const v = obs.screen;
  const legal = obs.legal;
  const card = (uid: number) => cardIdOf(s, uid);
  switch (v.view) {
    case "encounter": {
      if (v.pending?.choice === "scryPlace") return [...v.pending.window, ...v.pending.revealed].map((c) => ({ key: `card:${c.uid}`, uid: c.uid, card: c.card, shown: v.pending?.choice === "scryPlace" && v.pending.window.some((w) => w.uid === c.uid) ? "window" : "revealed" }));
      return legal.map((l): Option => {
        const a = l.action;
        if (a.t === "play") {
          const h = v.hand.find((x) => x.uid === a.card);
          const e = a.target === null ? undefined : v.enemies.find((x) => x.uid === a.target);
          return { key: l.key, play: card(a.card), cost: h?.cost ?? null, type: h?.type ?? null, ...(e === undefined ? {} : { target: e.enemy, targetHp: e.hp }), ...(a.how === undefined ? {} : { how: obs.playNames?.[l.key] ?? a.how }) };
        }
        if (a.t === "endTurn") {
          // The first game's spend, as its cards; another game's payload as it is.
          const sp = core.parseSpendPayload(a.payload);
          return sp === null ? { key: l.key, payload: a.payload } : { key: l.key, spend: sp.spend.map(card), optionalFirst: sp.optionalFirst };
        }
        if (a.t === "chooseCard") return { key: l.key, choose: card(a.card) };
        if (a.t === "mech") return { key: l.key, act: obs.playNames?.[l.key] ?? a.payload };
        return { key: l.key };
      });
    }
    case "reward":
      if (v.choice.choice === "card")
        return [...v.choice.options.map((c) => ({ key: `takeCard:${c.card}`, ...cardFeatures(game, c.card), upgraded: c.upgraded, ...(c.partner === undefined ? {} : { partner: c.partner.card }) })), ...legal.filter((l) => l.action.t === "skipCard").map((l) => ({ key: l.key, skip: true }))];
      if (v.choice.choice === "thing") return legal.map((l) => ({ key: l.key }));
      return v.choice.options.map((r) => ({ key: `takeRelic:${r.relic}`, relic: r.relic, name: r.name }));
    case "board":
      return legal.map((l): Option => {
        const a = l.action;
        if (a.t === "follow") {
          const lead = v.leads.find((x) => x.lead === a.lead);
          return { key: l.key, lead: a.lead, title: lead?.title ?? a.lead, route: a.route, pays: lead?.pays ?? [], lastDay: lead?.lastDay ?? null, soured: lead?.soured ?? false };
        }
        if (a.t === "offDuty") return { key: l.key, dayOff: a.what };
        return { key: l.key, walk: true };
      });
    case "fence":
      return legal.map((l): Option => {
        const a = l.action;
        if (a.t === "buyCard") return { key: l.key, buy: a.card, price: cardsForSale(v).find((c) => c.slot.card.card === a.card)?.slot.price ?? null, ...cardFeatures(game, a.card) };
        if (a.t === "buyRelic") return { key: l.key, buyRelic: a.relic, price: v.relics.find((r) => r.relic === a.relic)?.price ?? null };
        if (a.t === "tradeCard") return { key: l.key, trade: a.card, give: card(a.give), price: tradeWorth(game, card(a.give) ?? "")?.gold ?? null, ...cardFeatures(game, a.card) };
        if (a.t === "removeCard") return { key: l.key, remove: card(a.card), price: v.removalPrice };
        return { key: l.key, leave: true };
      });
    case "study":
      return legal.map((l): Option => (l.action.t === "upgrade" ? { key: l.key, upgrade: card(l.action.card) } : { key: l.key, finish: true }));
    case "over":
      return [];
  }
}

/** The state a decision was made in, in brief: the run's numbers and, in a fight, the hand, the enemies, what comes. */
export function stateSummary(s: GameState, obs: Observation): Record<string, unknown> {
  const r = obs.run;
  const base = { act: r.act, day: r.day, hp: r.hp, maxHp: r.maxHp, gold: r.gold, deck: r.deck.length, relics: r.relics.map((x) => x.relic), screen: obs.screen.view };
  const v = obs.screen;
  if (v.view !== "encounter") return base;
  return {
    ...base,
    case: v.case.id,
    turn: v.turn,
    energy: v.energy,
    block: v.block,
    drunk: v.drunk,
    hand: v.hand.map((h) => h.card),
    window: v.window.map((c) => c.card),
    unseen: v.unseenCount,
    enemies: v.enemies.map((e) => ({ enemy: e.enemy, hp: e.hp, block: e.block, intent: e.intent?.text ?? null })),
    incoming: v.incoming.afterBlock,
    beats: v.beats.map((b) => b.state),
    spendLimit: v.spendLimit,
  };
}

export type DecisionRow = {
  readonly run: string;
  readonly who: string;
  readonly n: number;
  readonly kind: DecisionKind;
  readonly act: number;
  readonly day: number;
  readonly case: string | null;
  readonly turn: number | null;
  readonly options: readonly Option[];
  /** The key taken. */
  readonly choice: string;
  /** For a scry: the window as arranged and the cards left out (discarded). */
  readonly scry?: { readonly window: readonly string[]; readonly discarded: readonly string[] };
  readonly state: Record<string, unknown>;
  readonly ms?: number;
  readonly wait?: number;
  readonly undo?: readonly string[];
  readonly look?: readonly string[];
};

export function whoName(log: RunLog): string {
  const w = log.header.who;
  return w.kind === "human" ? "human" : `${w.kind}:${w.name}`;
}

/** One row per decision of a run. */
export function decisionRows(run: ReadRun): DecisionRow[] {
  const who = whoName(run.log);
  return run.steps.map((st): DecisionRow => {
    const s = st.before;
    const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
    const kind = decisionKind(s, st.action);
    const a = st.action;
    const scry =
      a.t === "scryPlace" && st.obs.screen.view === "encounter" && st.obs.screen.pending?.choice === "scryPlace"
        ? (() => {
            const p = st.obs.screen.pending;
            const shown = [...p.window, ...p.revealed];
            return { window: a.window.map((u) => cardIdOf(s, u)), discarded: shown.filter((c) => !a.window.includes(c.uid)).map((c) => c.card as string) };
          })()
        : undefined;
    return {
      run: run.log.header.runId,
      who,
      n: st.n,
      kind,
      act: s.run.act,
      day: s.run.day,
      case: enc?.caseId ?? null,
      turn: enc?.turn ?? null,
      options: optionsOf(run.game, s, st.obs),
      choice: st.entry.key,
      ...(scry === undefined ? {} : { scry }),
      state: stateSummary(s, st.obs),
      ...(st.entry.ms === undefined ? {} : { ms: st.entry.ms }),
      ...(st.entry.wait === undefined ? {} : { wait: st.entry.wait }),
      ...(st.entry.undo === undefined ? {} : { undo: st.entry.undo }),
      ...(st.entry.look === undefined ? {} : { look: st.entry.look }),
    };
  });
}

// ---------------------------------------------------------------------------
// A run's account

export type CardLife = { drawn: number; played: number; spent: number; discarded: number; dealt: number; block: number };
export type DeckChange = { readonly n: number; readonly act: number; readonly day: number; readonly change: string; readonly via: string };
export type Offer = { readonly n: number; readonly act: number; readonly day: number; readonly kind: "card" | "relic" | "fence"; readonly offered: readonly string[]; readonly taken: readonly string[] };
export type DayOff = { readonly n: number; readonly act: number; readonly day: number; readonly what: string; readonly did: readonly string[] };

export type RunAccount = {
  readonly deck: readonly DeckChange[];
  readonly offers: readonly Offer[];
  readonly cards: ReadonlyMap<string, CardLife>;
  readonly fights: readonly CaseLine[];
  readonly daysOff: readonly DayOff[];
  /** The player's own milliseconds per decision kind, where measured: each action's time less its wait for the replay before it. */
  readonly ms: ReadonlyMap<DecisionKind, readonly number[]>;
  readonly undos: number;
  readonly looks: ReadonlyMap<string, number>;
};

function life(m: Map<string, CardLife>, id: string): CardLife {
  let c = m.get(id);
  if (c === undefined) m.set(id, (c = { drawn: 0, played: 0, spent: 0, discarded: 0, dealt: 0, block: 0 }));
  return c;
}

/** The run's account, read off its steps' events. */
export function runAccount(run: ReadRun): RunAccount {
  const deck: DeckChange[] = [];
  const offers: Offer[] = [];
  const cards = new Map<string, CardLife>();
  const daysOff: DayOff[] = [];
  const ms = new Map<DecisionKind, number[]>();
  const looks = new Map<string, number>();
  let undos = 0;
  /** Cards that last one encounter (a Bruise, a card a fight makes): not the deck's growth. */
  const passing = new Set<number>();
  let off: { n: number; act: number; day: number; what: string; did: string[] } | null = null;
  let fenceOffer: { n: number; act: number; day: number; offered: string[]; taken: string[] } | null = null;
  for (const st of run.steps) {
    const s = st.before;
    const a = st.action;
    const kind = decisionKind(s, a);
    if (st.entry.ms !== undefined) {
      const xs = ms.get(kind) ?? [];
      xs.push(Math.max(0, st.entry.ms - (st.entry.wait ?? 0)));
      ms.set(kind, xs);
    }
    undos += st.entry.undo?.length ?? 0;
    for (const l of st.entry.look ?? []) {
      const k = l.split(":")[0]!;
      looks.set(k, (looks.get(k) ?? 0) + 1);
    }
    const id = (uid: number) => {
      const before = cardIdOf(s, uid);
      return before === "?" ? cardIdOf(st.after, uid) : before;
    };
    const where = { n: st.n, act: s.run.act, day: s.run.day };
    // What was offered and taken.
    const v = st.obs.screen;
    if (v.view === "reward") {
      if (v.choice.choice === "card") offers.push({ ...where, kind: "card", offered: v.choice.options.flatMap((c) => cardsTaken<CardFaceView>(c).map((x) => x.card)), taken: a.t === "takeCard" ? facesTaken(st.obs, a.card).map((c) => c.card) : [] });
      else if (v.choice.choice !== "thing") offers.push({ ...where, kind: "relic", offered: v.choice.options.map((r) => r.relic), taken: a.t === "takeRelic" ? [a.relic] : [] });
    }
    if (v.view === "fence") {
      if (fenceOffer === null) fenceOffer = { ...where, offered: [...cardsForSale(v).map((c) => c.slot.card.card as string), ...v.relics.map((r) => r.relic as string)], taken: [] };
      if (a.t === "buyCard") fenceOffer.taken.push(a.card);
      if (a.t === "buyRelic") fenceOffer.taken.push(a.relic);
      if (a.t === "removeCard") fenceOffer.taken.push(`-${id(a.card)}`);
      if (a.t === "tradeCard") fenceOffer.taken.push(`-${id(a.give)}`, a.card);
      if (a.t === "leaveFence") {
        offers.push({ ...fenceOffer, kind: "fence" });
        fenceOffer = null;
      }
    }
    // Days off: the off-duty action, then what was done in it until the board again.
    if (a.t === "offDuty") {
      off = { ...where, what: a.what, did: [] };
      daysOff.push(off as DayOff);
    } else if (off !== null && (s.screen.screen === "study" || s.screen.screen === "fence")) {
      if (a.t === "upgrade") off.did.push(`${id(a.card)}+`);
      if (a.t === "buyCard") off.did.push(a.card);
      if (a.t === "buyRelic") off.did.push(a.relic);
      if (a.t === "removeCard") off.did.push(`-${id(a.card)}`);
      if (a.t === "tradeCard") off.did.push(`-${id(a.give)}`, a.card);
    } else if (s.screen.screen === "board") off = null;
    // A card's life: plays, and in the play's block what it dealt and the Block it gave.
    if (a.t === "play") life(cards, id(a.card)).played++;
    const via = a.t === "takeCard" ? "reward" : a.t === "buyCard" || a.t === "tradeCard" || a.t === "removeCard" ? "fence" : a.t === "upgrade" ? "study" : s.screen.screen === "encounter" ? "fight" : "event";
    for (const b of st.events) {
      const evs = flatEvents([b]);
      if (a.t === "play" && b.block === "play") {
        const c = life(cards, id(a.card));
        for (const e of evs) {
          if (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0) c.dealt -= e.delta;
          if (e.e === "block" && e.unit.unit === "player" && e.delta > 0) c.block += e.delta;
        }
      }
      for (const e of evs) {
        switch (e.e) {
          case "cardMoved":
            if (e.to === "hand" && (e.from === "unseen" || e.from === "window")) life(cards, id(e.card)).drawn++;
            else if (e.to === "discard" && (e.from === "hand" || e.from === "revealed" || e.from === "window")) life(cards, id(e.card)).discarded++;
            break;
          case "spent":
            for (const u of e.cards) life(cards, id(u)).spent++;
            break;
          case "cardGained":
            if (e.lifetime === "encounter") passing.add(e.card);
            else deck.push({ ...where, change: `+${e.def}${e.tier > 0 ? "+" : ""}`, via });
            break;
          case "cardRemoved":
            if (!passing.has(e.card) && s.run.deck[e.card]?.lifetime !== "encounter") deck.push({ ...where, change: `-${id(e.card)}`, via });
            break;
          case "hp":
            if (a.t === "offDuty" && off !== null && e.unit.unit === "player" && e.delta > 0) off.did.push(`+${e.delta} HP`);
            break;
          case "cardUpgraded":
            deck.push({ ...where, change: `${id(e.card)}+`, via });
            break;
          default:
            break;
        }
      }
    }
  }
  return { deck, offers, cards, fights: run.summary.cases, daysOff, ms, undos, looks };
}

/** The archetype most of the run's own cards (not the starter's, not Junk) belong to: the run's build. */
export function runBuildOf(game: Game, summary: RunSummary): string {
  const count = new Map<string, number>();
  for (const c of summary.deck) {
    const d = cardDef(game, c.replace(/\+$/, ""));
    if (d === undefined || d.type === "junk" || d.archetype === "starter") continue;
    count.set(d.archetype, (count.get(d.archetype) ?? 0) + 1);
  }
  const top = [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  return top === undefined ? "starter" : top[0];
}

export function median(xs: readonly number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** A legal action's card id, for a reader that names options by card. */
export function legalCard(s: GameState, l: LegalAction): string | null {
  const a = l.action;
  if (a.t === "play" || a.t === "chooseCard" || a.t === "removeCard" || a.t === "upgrade") return cardIdOf(s, a.card);
  if (a.t === "takeCard" || a.t === "buyCard" || a.t === "tradeCard") return a.card;
  return null;
}

// ---------------------------------------------------------------------------
// A person's run (BUILD.md Q5; BRIEF 5.13, the owner: "I finally beat a run. Can you see what I did?")

/** Whether a person played the run (the header's `who`), not a bot or a model. */
export const isHuman = (log: RunLog): boolean => log.header.who.kind === "human";

/**
 * The named tuning a run was played on, or null for the game's own. The retune adds `tuning` to the setup; a log from
 * before it has none, so the field is read from the header as it is, not from this build's type of it.
 */
export function tuningOfLog(log: RunLog): string | null {
  const t = (log.header.setup as { readonly tuning?: unknown }).tuning;
  return typeof t === "string" && t !== "" ? t : null;
}

export const shapeOfLog = (log: RunLog): Shape => ({ schema: log.header.build.schema, tuning: tuningOfLog(log) });

/** A client save's shape: its schema (the envelope's, else its state's) and the tuning its run state names. */
function shapeOfSave(v: unknown): Shape {
  const env = v as { readonly schema?: unknown; readonly state?: { readonly schema?: unknown; readonly run?: { readonly tuning?: unknown } } };
  const schema = typeof env.schema === "number" ? env.schema : typeof env.state?.schema === "number" ? env.state.schema : null;
  const tuning = env.state?.run?.tuning;
  return { schema, tuning: typeof tuning === "string" && tuning !== "" ? tuning : null };
}

/** One card drafted, upgraded or removed, where and how ("reward", "fence", "study", "fight", "event"). */
export type DeckMove = { readonly card: string; readonly act: number; readonly day: number; readonly via: string; readonly upgraded?: boolean };

/** What a run did to its deck: the cards it took in (a reward, a purchase, a card a case or event gave), upgraded and removed. */
export type DeckWork = { readonly drafted: readonly DeckMove[]; readonly upgraded: readonly DeckMove[]; readonly removed: readonly DeckMove[] };

/** The run's deck changes (runAccount's `+card`, `-card` and `card+`) as what it drafted, upgraded and removed. */
export function deckWork(acc: RunAccount): DeckWork {
  const drafted: DeckMove[] = [];
  const upgraded: DeckMove[] = [];
  const removed: DeckMove[] = [];
  for (const d of acc.deck) {
    const at = { act: d.act, day: d.day, via: d.via };
    if (d.change.startsWith("+")) {
      const up = d.change.endsWith("+") && d.change.length > 2;
      drafted.push({ card: up ? d.change.slice(1, -1) : d.change.slice(1), ...at, upgraded: up });
    } else if (d.change.startsWith("-")) removed.push({ card: d.change.slice(1), ...at });
    else if (d.change.endsWith("+")) upgraded.push({ card: d.change.slice(0, -1), ...at });
  }
  return { drafted, upgraded, removed };
}

/**
 * How a run used one card: its life (drawn, played, spent, discarded, damage dealt and Block given by its plays), the
 * copies in the final deck, and what it was mostly used for. `spend` is a card spent more often than played; a spent
 * card is spent for its symbols, and also for its text on being spent when it has one (`spentText`).
 */
export type CardUse = CardLife & { readonly card: string; readonly inDeck: number; readonly use: "play" | "spend" | null; readonly spentText: boolean };

/** Every card the run drew or holds, the most used first (plays and spends together). */
export function cardUses(run: ReadRun, acc: RunAccount): CardUse[] {
  const inDeck = new Map<string, number>();
  for (const c of run.summary.deck) inDeck.set(c.replace(/\+$/, ""), (inDeck.get(c.replace(/\+$/, "")) ?? 0) + 1);
  const ids = new Set([...acc.cards.keys(), ...inDeck.keys()]);
  ids.delete("?");
  const none: CardLife = { drawn: 0, played: 0, spent: 0, discarded: 0, dealt: 0, block: 0 };
  return [...ids]
    .map((card): CardUse => {
      const l = acc.cards.get(card) ?? none;
      const d = cardDef(run.game, card);
      const spentText = d !== undefined && d.type !== "junk" && ((d.base.spent?.length ?? 0) > 0 || (d.upgraded.spent?.length ?? 0) > 0);
      const use = l.played === 0 && l.spent === 0 ? null : l.spent > l.played ? "spend" : "play";
      return { card, ...l, inDeck: inDeck.get(card) ?? 0, use, spentText };
    })
    .sort((a, b) => b.played + b.spent - (a.played + a.spent) || b.inDeck - a.inDeck || a.card.localeCompare(b.card));
}

/**
 * How far a run got (DESIGN 4.4, C0: "its rate of reaching each boss"): its result, the act and day it ended on, and
 * each boss case it met, by act, and whether it got through it.
 */
export type Reach = {
  readonly result: RunSummary["result"];
  readonly act: number;
  readonly day: number;
  readonly bosses: readonly { readonly act: number; readonly case: string; readonly beaten: boolean }[];
};

export function reachOf(s: RunSummary): Reach {
  const bosses = s.cases.filter((c) => c.tier === "boss").map((c) => ({ act: c.act, case: c.case, beaten: c.how === "cracked" || c.how === "passed" }));
  return { result: s.result, act: s.act, day: s.day, bosses };
}

/** Whether `a` got further than `b`: a won run beats any other; then the later act; then the later day. */
export function further(a: Reach, b: Reach): boolean {
  if ((a.result === "won") !== (b.result === "won")) return a.result === "won";
  if (a.act !== b.act) return a.act > b.act;
  return a.day > b.day;
}
