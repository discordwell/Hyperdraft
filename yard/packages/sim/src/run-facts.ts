// A person's run log read on the build that wrote it: how it went as a row holds it (kit-record.ts), and what only a
// person's run has: how long each choice took, what was looked at, a card held and never played, where the run was left.
//
// It runs inside a scratch copy of that build (harness/cmd/read-runs.ts), so like a kit file (kit.ts) it leans on little:
// `@yard/core`, `@yard/protocol`, the kit's own files beside it, and the build's shell where the game is drawn by it.
//
//   node run-facts.ts LOG GAME       prints one line of JSON: the facts, or why there are none (GAME: `PlayedGame` as JSON)

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Action, EventBlock, Game, GameEvent, GameState, Observation } from "@yard/core";
import * as core from "@yard/core";
import type { RunLog, RunLogAction } from "@yard/protocol";
import { nameActions, readRunLog, refusalText, replayRunLog, stateHash } from "@yard/protocol";
import type { RunPart } from "./kit-record.ts";
import { RunRecord } from "./kit-record.ts";
import type { Rules, TurnsRead } from "./run-turns.ts";
import { AWAY_MS, TurnReader, ownMs as own } from "./run-turns.ts";

/** Where a choice was made: a fight and its turn, or what was on the screen between fights. */
export type Where = { readonly act: number; readonly day: number; readonly fight: string | null; readonly turn: number | null; readonly screen: string };

/** A choice that took long: the player's own time, what was open and what was done. */
export type Pause = { readonly ms: number; readonly n: number; readonly at: Where; readonly did: string; readonly open: readonly string[] };

/** A card that was in hand and looked at, and never played: in how many hands (a turn it was held), and how many looks. */
export type Unplayed = { readonly card: string; readonly name: string; readonly hands: number; readonly looks: number };

export type RunFacts = {
  readonly run: string;
  /** The game by its manifest's id, and its name on its page. */
  readonly game: string;
  readonly title: string;
  readonly commit: string | null;
  readonly seed: number;
  readonly difficulty: string;
  /** The named tuning it was played on; null for the game's own. */
  readonly tuning: string | null;
  readonly startedAt: string | null;
  /** "unfinished": the log has no end. */
  readonly result: "won" | "lost" | "abandoned" | "unfinished";
  readonly actions: number;
  /** Whether the pack, given the log's seed, difficulty and profile, begins in the state this run began in: where a test player begins. */
  readonly packStart: boolean;
  /** The act's opening fight that with the seed and the difficulty alone begins the pack's run in that same state; null where none does. */
  readonly opening: string | null;
  /** The player's own time, a pause over two minutes counted as two; null for a log with no times. */
  readonly playedMs: number | null;
  readonly undos: number;
  /** The deck it began with, by card id. */
  readonly starter: readonly string[];
  /** How many acts a run of this build has. */
  readonly acts: number;
  /** What the run was, as the test players' rows say it. */
  readonly row: RunPart;
  /** For each fight of `row.fights`, the player's own time in it. */
  readonly fightMs: readonly number[];
  /** For each fight of `row.fights`, how many times each card was played, by its id. */
  readonly plays: readonly Readonly<Record<string, number>>[];
  readonly relics: readonly { readonly act: number; readonly offered: readonly string[]; readonly took: string | null }[];
  readonly unplayed: readonly Unplayed[];
  /** Every card that was in hand, and whether it was played: what another run's page says of a card this one played. */
  readonly held: Readonly<Record<string, boolean>>;
  /** Where a run that did not end was left, and the choice still open there; null for a run that ended. */
  readonly left: { readonly at: Where; readonly open: string | null; readonly after: string | null; readonly answers: number } | null;
  readonly pauses: readonly Pause[];
  /** Its fights, turn by turn; absent for a run read before 2026-12-24. */
  readonly turns?: TurnsRead;
  /** Cards and relics by id, as the screen names them. */
  readonly names: Readonly<Record<string, string>>;
  /** What kept the log from being whole. */
  readonly problems: readonly string[];
};

/** What is read of a game whose rules are its own, not the chassis's: how it ended, and its turns. */
export type OwnFacts = Pick<RunFacts, "run" | "game" | "title" | "commit" | "seed" | "difficulty" | "tuning" | "startedAt" | "result" | "actions" | "playedMs" | "undos" | "problems"> & { readonly turns: TurnsRead };

export type Facts = { readonly ok: true; readonly facts: RunFacts } | { readonly ok: true; readonly own: OwnFacts } | { readonly ok: false; readonly why: string };

const PAUSES = 5;

/** One step as either reader hands it on, in the pack's own terms. */
type Step = {
  readonly entry: RunLogAction;
  readonly before: GameState;
  readonly after: GameState;
  readonly events: readonly EventBlock[];
  /** The action in the screen's words, and what else the engine listed then; asked for only where they are used. */
  readonly name: () => string;
  readonly open: () => readonly string[];
};

const flatten = (blocks: readonly (GameEvent | EventBlock)[]): GameEvent[] => blocks.flatMap((x) => ("children" in x ? flatten(x.children) : [x as GameEvent]));

function whereOf(game: Game, s: GameState): Where {
  const { run, screen } = s;
  const at = { act: run.act, day: run.day };
  if (screen.screen === "encounter") return { ...at, fight: game.content.cases[screen.enc.caseId]?.name ?? screen.enc.caseId, turn: screen.enc.turn, screen: "fight" };
  return { ...at, fight: null, turn: null, screen: screen.screen === "reward" ? (screen.queue[0]?.choice ?? "reward") : screen.screen };
}

/** Reads the steps of a run in order: what a row says of it, and what only a person's run has. */
class Reading {
  private readonly record: RunRecord;
  private readonly cards: Readonly<Record<string, { readonly name: string; readonly type: string } | undefined>>;
  private readonly held = new Map<string, { hands: number; looks: number; played: boolean }>();
  private hand = "";
  private readonly fightMs: number[] = [];
  private readonly plays: Record<string, number>[] = [];
  private readonly relics: RunFacts["relics"][number][] = [];
  private pauses: Pause[] = [];
  private played: number | null = null;
  private undos = 0;
  private last: Step | null = null;
  private state: GameState;
  private readonly game: Game;

  constructor(game: Game, start: GameState) {
    this.game = game;
    this.state = start;
    this.record = new RunRecord(game, start);
    this.cards = game.content.cards as unknown as typeof this.cards;
    if (start.screen.screen === "encounter") this.fightBegins();
  }

  step(s: Step): void {
    const { before, after, entry } = s;
    const fighting = before.screen.screen === "encounter";
    const key = entry.key;
    // The engine takes a key and reads the action from it; a key of the game's own page has none of the pack's.
    const action = core.legalAction(this.game, before, key)?.action ?? ({ t: "none" } as unknown as Action);
    // A look at a state is made on a copy: in some builds looking at a fight's state changes it (packages/core clone.ts).
    const obs = fighting ? ({ screen: { view: "encounter" } } as unknown as Observation) : core.observe(this.game, structuredClone(before));
    this.record.step(before, obs, action, after, s.events);

    const ms = own(entry);
    this.undos += entry.undo?.length ?? 0;
    if (ms !== null) {
      this.played = (this.played ?? 0) + Math.min(ms, AWAY_MS);
      if (fighting && this.fightMs.length > 0) this.fightMs[this.fightMs.length - 1]! += Math.min(ms, AWAY_MS);
      if (this.pauses.length < PAUSES || ms > this.pauses.at(-1)!.ms)
        this.pauses = [...this.pauses, { ms, n: entry.n, at: whereOf(this.game, before), did: s.name(), open: fighting ? [] : s.open() }].sort((a, b) => b.ms - a.ms).slice(0, PAUSES);
    }
    if (fighting) this.inHand(s, action);
    else this.relic(obs, action);
    for (const e of flatten(s.events)) if (e.e === "encounterStarted") this.fightBegins();
    this.last = s;
    this.state = after;
  }

  private fightBegins(): void {
    this.fightMs.push(0);
    this.plays.push({});
  }

  private inHand({ before, entry, events }: Step, action: Action): void {
    if (before.screen.screen !== "encounter") return;
    const { enc } = before.screen;
    const uids = enc.piles.hand.map((h) => Number(h.uid));
    const cardOf = (uid: number): string | undefined => before.run.deck[uid as unknown as keyof typeof before.run.deck]?.card;
    const at = (card: string) => {
      let h = this.held.get(card);
      if (h === undefined) this.held.set(card, (h = { hands: 0, looks: 0, played: false }));
      return h;
    };
    const ids = [...new Set(uids.flatMap((u) => cardOf(u) ?? []))];
    // A hand is a turn's: a card held through a turn of twenty actions was held once.
    const hand = `${enc.key}/${enc.turn}`;
    if (hand !== this.hand) this.seen.clear();
    this.hand = hand;
    for (const id of ids)
      if (!this.seen.has(id)) {
        this.seen.add(id);
        at(id).hands++;
      }
    for (const look of entry.look ?? []) {
      const id = lookedAt(look, ids, (c) => this.cards[c]?.name ?? c, cardOf);
      if (id !== null) at(id).looks++;
    }
    // Played: the engine moved it from the hand to be resolved, a turn's end named it, or the page's own act did ("lay").
    const named = [...entry.key.matchAll(/\d+/g)].map((m) => Number(m[0]));
    const used = [
      ...flatten(events).flatMap((e) => (e.e === "cardMoved" && e.from === "hand" && e.to === "resolving" ? [Number(e.card)] : [])),
      ...(action.t === "endTurn" ? named : NOT_A_PLAY.has(action.t) ? [] : named.slice(0, 1)).filter((u) => uids.includes(u)),
    ];
    const plays = this.plays.at(-1);
    for (const uid of new Set(used)) {
      const id = cardOf(uid);
      if (id === undefined) continue;
      at(id).played = true;
      if (plays !== undefined) plays[id] = (plays[id] ?? 0) + 1;
    }
  }
  private readonly seen = new Set<string>();

  private relic(obs: Observation, action: Action): void {
    const offered = obs.legal.flatMap((l) => (l.action.t === "takeRelic" ? [l.action.relic as string] : []));
    if (offered.length > 0 && (action.t === "takeRelic" || action.t === "leaveRelic")) this.relics.push({ act: obs.run.act, offered, took: action.t === "takeRelic" ? action.relic : null });
    if (action.t === "buyRelic") this.relics.push({ act: obs.run.act, offered: obs.legal.flatMap((l) => (l.action.t === "buyRelic" ? [l.action.relic as string] : [])), took: action.relic });
  }

  done(result: RunFacts["result"], answers: number): Pick<RunFacts, "row" | "fightMs" | "plays" | "relics" | "unplayed" | "held" | "left" | "pauses" | "playedMs" | "undos" | "result"> {
    const s = this.state;
    const row = this.record.finish(s);
    const left = result !== "abandoned" && result !== "unfinished" ? null : { at: whereOf(this.game, s), open: openIn(s), after: this.last === null ? null : this.last.name(), answers };
    const unplayed = [...this.held]
      .filter(([id, h]) => !h.played && h.looks > 0 && this.cards[id]?.type !== "junk")
      .map(([id, h]) => ({ card: id, name: this.cards[id]?.name ?? id, hands: h.hands, looks: h.looks }))
      .sort((a, b) => b.looks - a.looks || b.hands - a.hands);
    return { result, row, fightMs: this.fightMs, plays: this.plays, relics: this.relics, unplayed, held: Object.fromEntries([...this.held].map(([id, h]) => [id, h.played])), left, pauses: this.pauses, playedMs: this.played, undos: this.undos };
  }
}

/** Acts on a card in hand that do not play it. */
const NOT_A_PLAY: ReadonlySet<string> = new Set(["chooseCard", "scryPlace", "doneChoosing"]);

/** The card in hand a look was at: by its number in the deck ("peek:c12"), or by its name in the tooltip's words, whose digits the log writes as "#". */
function lookedAt(look: string, ids: readonly string[], nameOf: (id: string) => string, cardOf: (uid: number) => string | undefined): string | null {
  const uid = /^peek:c(\d+)$/.exec(look);
  if (uid !== null) {
    const id = cardOf(Number(uid[1]));
    return id !== undefined && ids.includes(id) ? id : null;
  }
  if (!look.startsWith("tip:")) return null;
  const said = look.slice("tip:".length).replace(/\d+/g, "#");
  const hits = ids.filter((id) => {
    const name = nameOf(id).replace(/\d+/g, "#");
    const at = said.indexOf(name);
    return at >= 0 && !/[\p{L}#]/u.test(said[at - 1] ?? " ") && !/[\p{L}#]/u.test(said[at + name.length] ?? " ");
  });
  return hits.sort((a, b) => nameOf(b).length - nameOf(a).length)[0] ?? null;
}

/** The choice a state waits on, by the engine's name for it; null when the player is only to go on. */
function openIn(s: GameState): string | null {
  const { screen } = s;
  if (screen.screen === "encounter") return screen.enc.pending?.choice.choice ?? null;
  if (screen.screen === "reward") return screen.queue[0]?.choice ?? "reward";
  return screen.screen === "board" || screen.screen === "over" ? null : screen.screen;
}

/** The game a log is of: its manifest's id and title, and where this build keeps its content (from the repository's root). */
export type PlayedGame = { readonly id: string; readonly title: string; readonly pack: { readonly module: string; readonly export: string } };

/** Reads a log on this build. `yard`: this build's yard folder. */
export async function factsOf(yard: string, text: string, { id, title, pack }: PlayedGame): Promise<Facts> {
  const { log, problems } = readRunLog(text);
  const h = log.header;
  const game = ((await import(pathToFileURL(join(yard, "..", pack.module)).href)) as Readonly<Record<string, Game>>)[pack.export];
  if (game === undefined) return { ok: false, why: `the build's ${pack.module} has no ${pack.export}` };
  const shell = await shellOf(yard, h.game);
  const read = shell === null ? chassis(game, log) : byShell(game, shell, log);
  if ("why" in read) return { ok: false, why: read.why };
  if ("own" in read) {
    const { seed, difficulty, tuning } = h.setup;
    return { ok: true, own: { run: h.runId, game: id, title, commit: h.build.commit, seed, difficulty, tuning: tuning ?? null, startedAt: h.startedAt, actions: log.actions.length, ...read.own, problems } };
  }
  const cards = game.content.cards as Readonly<Record<string, { readonly name: string } | undefined>>;
  const relics = game.content.relics as Readonly<Record<string, { readonly name: string } | undefined>>;
  const { row, relics: found } = read.facts;
  const ids = [...row.cards.flatMap((c) => c.offered), ...row.deck.map((c) => c.replace(/\++$/, "")), ...row.relics, ...found.flatMap((r) => r.offered)];
  return {
    ok: true,
    facts: {
      run: h.runId,
      game: id,
      title,
      commit: h.build.commit,
      seed: h.setup.seed,
      difficulty: h.setup.difficulty,
      tuning: h.setup.tuning ?? null,
      startedAt: h.startedAt,
      actions: log.actions.length,
      packStart: beginsAs(game, h.setup, read.start),
      opening: openingOf(game, h.setup, read.start),
      starter: Object.values(read.start.run.deck).map((c) => c.card as string),
      acts: game.content.acts.length,
      ...read.facts,
      names: Object.fromEntries(ids.map((id) => [id, cards[id]?.name ?? relics[id]?.name ?? id])),
      problems,
    },
  };
}

type Read =
  | { readonly start: GameState; readonly facts: ReturnType<Reading["done"]> & { readonly turns: TurnsRead } }
  | { readonly own: Pick<OwnFacts, "result" | "playedMs" | "undos" | "turns"> }
  | { readonly why: string };

const inFight = (game: Game, s: GameState): { readonly act: number | null; readonly fight: string | null } => {
  const { act, fight } = whereOf(game, s);
  return { act, fight };
};

/** Whether the pack begins a run of this setup in `start`; false too on a build that begins one another way. */
function beginsAs(base: Game, { seed, difficulty, coldOpen, profile }: RunLog["header"]["setup"], start: GameState): boolean {
  try {
    const setup = { seed: core.seed(seed), difficulty, ...(coldOpen === "" ? {} : { coldOpen }), ...(profile === undefined || profile === null ? {} : { profile }) } as Parameters<typeof core.newRun>[1];
    return stateHash(core.newRun(base, setup)) === stateHash(start);
  } catch {
    return false;
  }
}

function openingOf(game: Game, { seed, difficulty }: RunLog["header"]["setup"], start: GameState): string | null {
  const { coldOpen } = start.run;
  return beginsAs(game, { seed, difficulty, coldOpen } as RunLog["header"]["setup"], start) ? coldOpen : null;
}

/** A run of a game on the chassis's own page (the first game). */
function chassis(base: Game, log: RunLog): Read {
  const wide = (core as Readonly<Record<string, unknown>>)["gameForRun"] as ((g: Game, r: unknown) => Game) | undefined;
  const game = wide === undefined ? base : wide(base, log.header.setup);
  let start: GameState | null = null;
  let reading: Reading | null = null;
  const say = (s: GameState, keys: readonly string[]): string[] => nameActions(game, s, keys.flatMap((k) => core.legalAction(game, s, k) ?? [])).map((n) => n.name);
  const turns = new TurnReader<GameState>({
    legal: (s) => core.legalActions(game, s).map((l) => l.key),
    step: (s, key) => {
      const l = core.legalAction(game, s, key);
      const to = l === null || l === undefined ? null : core.step(game, s, l.action);
      return to?.ok === true ? to.state : null;
    },
    where: (s) => inFight(game, s),
    say: (s, key) => say(s, [key])[0] ?? key,
  });
  const r = replayRunLog(base, log, {
    onStart: (s: GameState) => {
      start = structuredClone(s);
      reading = new Reading(game, s);
    },
    onStep: (st: { readonly entry: RunLogAction; readonly before: GameState; readonly after: GameState; readonly events: readonly EventBlock[] }) => {
      turns.step(st);
      reading!.step({ ...st, name: () => say(st.before, [st.entry.key])[0] ?? st.entry.key, open: () => say(st.before, core.legalActions(game, st.before).map((l) => l.key)) });
    },
  });
  if (!r.ok) return { why: refusalText(r.refusal) };
  const over = r.state.screen.screen === "over" ? r.state.screen.result : "unfinished";
  return { start: start!, facts: { ...reading!.done(log.footer === null ? over : log.footer.summary.result, core.legalActions(game, r.state).length), turns: turns.done() } };
}

type Shell = { readonly id: string; readonly engine: import("../../shell/src/engine.ts").Engine<import("../../shell/src/engine.ts").GameShape>; readonly replay: typeof import("../../shell/node/replay.ts") };

/** The shell's client of the game the log names, on this build; null where the shell does not draw it. */
async function shellOf(yard: string, id: string): Promise<Shell | null> {
  if (!["packages/shell/node/load.ts", `games/${id}/game.json`].every((f) => existsSync(join(yard, f)))) return null;
  const from = <T>(rel: string): Promise<T> => import(pathToFileURL(join(yard, rel)).href) as Promise<T>;
  const { loadShellClient, shellGameIds } = await from<typeof import("../../shell/node/load.ts")>("packages/shell/node/load.ts");
  if (!shellGameIds().includes(id)) return null;
  const { readManifest } = await from<typeof import("../../core/node/manifest.ts")>("packages/core/node/manifest.ts");
  const { engine } = await loadShellClient(readManifest(id));
  return { id, engine, replay: await from("packages/shell/node/replay.ts") };
}

/** A run of a game the shell draws, replayed by the game's own engine; what is read is the pack's state inside it, and its turns alone where there is no pack. */
function byShell(base: Game, { id, engine: e, replay }: Shell, log: RunLog): Read {
  const inner = (s: unknown): GameState => (e.pack === undefined ? s : e.pack.state(s as never)) as GameState;
  const wide = (core as Readonly<Record<string, unknown>>)["gameForRun"] as ((g: Game, r: unknown) => Game) | undefined;
  let reading: Reading | null = null;
  // Names and lists are taken from copies: the replay goes on from the states themselves.
  const words = (s: unknown) => {
    const obs = e.observe(structuredClone(s) as never);
    return { obs, say: (key: string): string => { try { return e.name(obs, key as never); } catch { return key; } } };
  };
  const onChassis = (s: unknown): boolean => (inner(s) as Partial<GameState>).screen !== undefined && (inner(s) as Partial<GameState>).run !== undefined;
  const rules: Rules<unknown> = {
    legal: (s) => e.legal(e.observe(structuredClone(s) as never)).map((l) => l.key),
    step: (s, key) => {
      try {
        const to = e.step(structuredClone(s) as never, key as never);
        return to.ok ? to.state : null;
      } catch {
        return null;
      }
    },
    where: (s) => (onChassis(s) ? inFight(base, inner(s)) : ownFight(s)),
    say: (s, key) => words(s).say(key),
  };
  const turns = new TurnReader(rules);
  const r = replay.replayShellRun({ id, engine: e }, log, null, (st) => {
    turns.step(st);
    if (!onChassis(st.before)) return;
    const before = inner(st.before);
    reading ??= new Reading(wide === undefined ? base : wide(base, before.run), before);
    reading.step({
      entry: st.entry,
      before,
      after: inner(st.after),
      events: st.log as unknown as readonly EventBlock[],
      name: () => words(st.before).say(st.entry.key),
      open: () => {
        const { obs, say } = words(st.before);
        return e.legal(obs).map((l) => say(l.key));
      },
    });
  });
  if (!r.ok) return { why: refusalText(r.refusal) };
  const { final, start, result } = r.run;
  if (!onChassis(start)) {
    const times = log.actions.flatMap((a) => own(a) ?? []);
    return { own: { result, playedMs: times.length === 0 ? null : times.reduce((n, ms) => n + Math.min(ms, AWAY_MS), 0), undos: log.actions.reduce((n, a) => n + (a.undo?.length ?? 0), 0), turns: turns.done() } };
  }
  return { start: inner(start), facts: { ...(reading ?? new Reading(base, inner(start))).done(result, e.legal(e.observe(structuredClone(final) as never)).length), turns: turns.done() } };
}

/** Where a fight of a game with rules of its own stands: the act, where its state counts them. */
const ownFight = (s: unknown): { readonly act: number | null; readonly fight: string | null } => {
  const act = (s as { readonly act?: unknown }).act;
  return { act: typeof act === "number" ? act : null, fight: null };
};

if (process.argv[1] !== undefined && resolve(process.argv[1]) === import.meta.filename) {
  const [log, played] = process.argv.slice(2);
  let out: Facts;
  try {
    out = await factsOf(resolve(import.meta.dirname, "../../.."), readFileSync(log!, "utf8"), JSON.parse(played!) as PlayedGame);
  } catch (x) {
    out = { ok: false, why: x instanceof Error ? `${x.message}\n${x.stack ?? ""}` : String(x) };
  }
  process.stdout.write(`${JSON.stringify(out)}\n`);
}
