// The site's runs read back as numbers (`pnpm yard runs`; docs/yard/site/DESIGN.md 5). A run is digested on the build
// that wrote it (here, or in a scratch copy of its commit by that build's own `yard runs --digests`), so a digest is
// plain JSON and carries its own names. The tables are made from digests alone, one corpus per game, tuning and
// difficulty, never pooled (a Hard card's win rate is never Regular's), by the corpus's rules (sim runlog-report
// corpusOf): a win rate counts only runs that ended, won or lost. Every number carries its count, and a rate or a time
// from fewer than `least` runs is not printed.
//
// A designer tunes a game by its fights, so each corpus has a table per fight (site check, 2026-12-08): how often each
// encounter is met, won and died in, the health it costs, its turns and the cards played in it, from the marks the
// game's own events give (@yard/protocol RunMark): the chassis's for the first game, the engine's for a game the shell
// draws (`shellDigest`). A digest from a build whose reader predates the table gives its fights from its cases, with no
// turns or cards.

import type { Game } from "../../packages/core/src/index.ts";
import { facesTaken, legalAction, observe } from "../../packages/core/src/index.ts";
import type { RunMark } from "../../packages/protocol/src/index.ts";
import { coreMarks, coreOpening } from "../../packages/protocol/src/index.ts";
import type { Bot, ReadRun } from "../../packages/sim/src/index.ts";
import { publicModel, runAccount, tuningOfLog } from "../../packages/sim/src/index.ts";
import type { GameShape } from "../../packages/shell/src/engine.ts";
import type { ShellRun } from "../../packages/shell/node/replay.ts";

/** One fight as a run met it. */
export type FightLine = {
  /** The encounter's id; a digest from a reader that predates the fight table names it by its name. */
  readonly id: string;
  readonly name: string;
  /** The act it was met in, for a game with acts; null otherwise. */
  readonly act: number | null;
  /** "away": the foe got away and the run went on. "left": the run stopped in it (abandoned, or still in play). */
  readonly result: "won" | "lost" | "away" | "left";
  /** The hero's health as it began less as it ended; null for a fight left. */
  readonly hpLost: number | null;
  /** The turn it ended on; null for a fight left, or when the reader that read it did not count turns. */
  readonly turns: number | null;
  /** How many times each card (by id) was played in it; null when the reader that read it did not count plays. */
  readonly played: Readonly<Record<string, number>> | null;
};

/** One run, digested on the build that wrote it. */
export type SiteDigest = {
  readonly runId: string;
  /** The file it was read from, as shown (relative, never an account's home). */
  readonly file: string;
  /** The content's name (the header's `game`). */
  readonly game: string;
  readonly commit: string | null;
  readonly contentHash: string;
  readonly tuning: string | null;
  readonly difficulty: string;
  readonly who: "human" | "bot" | "model";
  readonly result: "won" | "lost" | "abandoned" | "unfinished";
  /** How far it went and how it stood at its end, for a game on the chassis; null for a game the shell draws. */
  readonly act: number | null;
  readonly day: number | null;
  readonly hp: number | null;
  readonly maxHp: number | null;
  /** Where it ended: the fight's name, or the screen in brackets off a fight; null when the game does not say. */
  readonly endedIn: string | null;
  readonly cases: readonly { readonly name: string; readonly act: number; readonly how: string; readonly hpLost: number; readonly dealt: number | null; readonly turn: number | null }[];
  /**
   * Each fight it met, in order; null when its game marks no fights (a shell game's engine without `marks`). Absent in
   * a digest from a reader that predates the fight table: `fightsOf` reads its cases.
   */
  readonly fights?: readonly FightLine[] | null;
  /** Each card offer: the card ids offered and taken, and the reference player's pick on the same state (null: not compared). */
  readonly picks: readonly { readonly offered: readonly string[]; readonly taken: readonly string[]; readonly expert: readonly string[] | null }[];
  readonly relics: readonly { readonly offered: readonly string[]; readonly taken: readonly string[] }[];
  /** Card and relic names by id, from the build that wrote the run. */
  readonly names: Readonly<Record<string, string>>;
  /** The run's time and the player's own (less the animations), in ms; null when the client did not measure them. */
  readonly runMs: number | null;
  readonly ownMs: number | null;
  /** The player's own time for each fight turn (to its END TURN), by act. */
  readonly turns: readonly { readonly act: number; readonly ms: number }[];
  /** The player's own time for each decision, by kind. */
  readonly decisions: Readonly<Record<string, readonly number[]>>;
  readonly device: { readonly input: string; readonly width: number; readonly height: number; readonly dpr: number } | null;
};

/** The digest of a run replayed on this build; `reference` is the player whose picks are compared (null: none). */
export function siteDigest(run: ReadRun, reference: Bot | null): SiteDigest {
  const g = run.game;
  const h = run.log.header;
  const s = run.summary;
  const acc = runAccount(run);
  const cards = g.content.cards as Readonly<Record<string, { readonly name: string } | undefined>>;
  const relicDefs = g.content.relics as Readonly<Record<string, { readonly name: string } | undefined>>;
  const cases = g.content.cases as Readonly<Record<string, { readonly name: string } | undefined>>;
  // The reference player's pick at each card offer, from the observation the player chose from. Only the offers are
  // asked: a search player on every action of a long run took minutes (measured: over 10 on a 1,094-action run).
  const expertAt = new Map<number, string[]>();
  if (reference !== null) {
    reference.reset();
    const steps = new Map(run.steps.map((st) => [st.n, st]));
    for (const o of acc.offers) {
      const st = o.kind === "card" ? steps.get(o.n) : undefined;
      if (st === undefined) continue;
      const d = reference.decide(st.obs, publicModel(g, st.before));
      const a = legalAction(g, st.before, d.key);
      expertAt.set(o.n, a !== null && a.action.t === "takeCard" ? facesTaken(st.obs, a.action.card).map((c) => c.card) : []);
    }
  }
  const picks = acc.offers.filter((o) => o.kind === "card").map((o) => ({ offered: o.offered, taken: o.taken, expert: reference === null ? null : (expertAt.get(o.n) ?? []) }));
  const relics = acc.offers.filter((o) => o.kind === "relic").map((o) => ({ offered: o.offered, taken: o.taken }));
  const names: Record<string, string> = {};
  for (const id of [...picks.flatMap((p) => p.offered), ...relics.flatMap((r) => r.offered)]) names[id] = cards[id]?.name ?? relicDefs[id]?.name ?? id;
  const measured = h.client !== undefined;
  const turns: { act: number; ms: number }[] = [];
  let turn = 0;
  for (const st of run.steps) {
    if (st.before.screen.screen !== "encounter") {
      turn = 0;
      continue;
    }
    turn += Math.max(0, (st.entry.ms ?? 0) - (st.entry.wait ?? 0));
    if (st.action.t === "endTurn") {
      if (measured) turns.push({ act: st.before.run.act, ms: turn });
      turn = 0;
    }
  }
  const sum = (f: (ms: number, wait: number) => number) => run.steps.reduce((t, st) => t + f(st.entry.ms ?? 0, st.entry.wait ?? 0), 0);
  const fights = fightsFromMarks(run.steps.map((st) => ({ act: st.before.run.act, marks: coreMarks(g, st.events, st.obs) })), names, { act: run.start.run.act, mark: coreOpening(observe(g, run.start)) });
  return {
    runId: h.runId,
    file: run.file,
    game: h.game,
    commit: h.build.commit,
    contentHash: h.build.contentHash,
    tuning: tuningOfLog(run.log),
    difficulty: h.setup.difficulty,
    who: h.who.kind,
    result: s.result,
    act: s.act,
    day: s.day,
    hp: s.hp,
    maxHp: s.maxHp,
    endedIn: s.ended.case === null ? `(${s.ended.screen})` : (cases[s.ended.case]?.name ?? s.ended.case),
    cases: s.cases.map((c) => ({ name: c.name, act: c.act, how: c.how, hpLost: c.hpLost, dealt: c.biggest?.dealt ?? null, turn: c.biggest?.turn ?? null })),
    fights,
    picks,
    relics,
    names,
    runMs: measured ? sum((ms) => ms) : null,
    ownMs: measured ? sum((ms, wait) => Math.max(0, ms - wait)) : null,
    turns,
    decisions: measured ? Object.fromEntries(acc.ms) : {},
    device: h.client === undefined ? null : { input: h.client.input, width: h.client.width, height: h.client.height, dpr: h.client.dpr },
  };
}

/**
 * The fights of a run from its steps' marks, in order: a fight opens at its `fight` mark and closes at its `fought`;
 * one still open at the end was left. Each card played is named in `names`. `opening` is the fight the run began in
 * (no step opens that one), or absent when it began elsewhere.
 */
export function fightsFromMarks(
  steps: readonly { readonly act: number | null; readonly marks: readonly RunMark[] | null }[],
  names: Record<string, string>,
  opening?: { readonly act: number | null; readonly mark: Extract<RunMark, { readonly t: "fight" }> | null },
): FightLine[] {
  const out: FightLine[] = [];
  let open: { readonly id: string; readonly name: string; readonly act: number | null; readonly hp: number; readonly played: Record<string, number> } | null = null;
  if (opening !== undefined && opening.mark !== null) open = { id: opening.mark.id, name: opening.mark.name, act: opening.act, hp: opening.mark.hp, played: {} };
  for (const st of steps)
    for (const m of st.marks ?? []) {
      if (m.t === "fight") {
        if (open !== null) out.push({ id: open.id, name: open.name, act: open.act, result: "left", hpLost: null, turns: null, played: open.played });
        open = { id: m.id, name: m.name, act: st.act, hp: m.hp, played: {} };
      } else if (m.t === "play" && open !== null) {
        open.played[m.card] = (open.played[m.card] ?? 0) + 1;
        names[m.card] = m.name;
      } else if (m.t === "fought" && open !== null) {
        out.push({ id: open.id, name: open.name, act: open.act, result: m.result, hpLost: open.hp - m.hp, turns: m.turns, played: open.played });
        open = null;
      }
    }
  if (open !== null) out.push({ id: open.id, name: open.name, act: open.act, result: "left", hpLost: null, turns: null, played: open.played });
  return out;
}

/** A digest's fights: its own, or for one from a reader that predates the fight table, its cases (no turns or plays). */
export function fightsOf(d: SiteDigest): readonly FightLine[] | null {
  if (d.fights !== undefined) return d.fights;
  return d.cases.map((c) => ({ id: c.name, name: c.name, act: c.act, result: c.how === "lost" ? "lost" : c.how === "open" ? "left" : "won", hpLost: c.how === "open" ? null : c.hpLost, turns: null, played: null }));
}

/**
 * The digest of a run of a game the shell draws, replayed through its own engine (packages/shell/node/replay.ts). Its
 * fights come from the engine's marks (`marked`: the engine has them; without, the run has no fights to count); what
 * is the chassis's alone (acts, days, card offers, relics) is not there.
 */
export function shellDigest(run: ShellRun<GameShape>, file: string, marked: boolean): SiteDigest {
  const h = run.log.header;
  const names: Record<string, string> = {};
  const fights = marked ? fightsFromMarks(run.steps.map((st) => ({ act: null, marks: st.marks })), names, { act: null, mark: run.opening ?? null }) : null;
  const measured = h.client !== undefined;
  const sum = (f: (ms: number, wait: number) => number) => run.steps.reduce((t, st) => t + f(st.entry.ms ?? 0, st.entry.wait ?? 0), 0);
  const decisions: Record<string, number[]> = {};
  if (measured)
    for (const st of run.steps)
      if (st.entry.ms !== undefined) {
        // A shell game's decisions by the kind its key names (the part before the first ":").
        const kind = st.entry.key.split(":")[0]!;
        (decisions[kind] ??= []).push(Math.max(0, st.entry.ms - (st.entry.wait ?? 0)));
      }
  const last = fights?.at(-1);
  const endedIn = fights === null ? null : (last?.result === "lost" || last?.result === "left") && run.result !== "won" ? last.name : "(between fights)";
  return {
    runId: h.runId,
    file,
    game: h.game,
    commit: h.build.commit,
    contentHash: h.build.contentHash,
    tuning: h.setup.tuning ?? null,
    difficulty: h.setup.difficulty,
    who: h.who.kind,
    result: run.result,
    act: null,
    day: null,
    hp: null,
    maxHp: null,
    endedIn,
    cases: [],
    fights,
    picks: [],
    relics: [],
    names,
    runMs: measured ? sum((ms) => ms) : null,
    ownMs: measured ? sum((ms, wait) => Math.max(0, ms - wait)) : null,
    turns: [],
    decisions,
    device: h.client === undefined ? null : { input: h.client.input, width: h.client.width, height: h.client.height, dpr: h.client.dpr },
  };
}

/** A game id and the Game for a run's header, or null when this tree has no game of that content. */
export type GameOf = (contentName: string) => Promise<{ readonly id: string; readonly game: Game } | null>;

// ---------------------------------------------------------------------------
// The tables

/** A count and what it is out of, with the runs behind it: shown as "41% (17 of 41)" or "fewer than 10 runs". */
export type Rate = { readonly n: number; readonly of: number; readonly runs: number };

export type Quartiles = { readonly n: number; readonly runs: number; readonly q1: number | null; readonly median: number | null; readonly q3: number | null };

export type Tally = { runs: number; won: number; lost: number; abandoned: number; unfinished: number };

/** One fight over a corpus's runs: how often it was met and how it went. */
export type FightRow = {
  readonly id: string;
  readonly name: string;
  /** The act it was first met in, for a game with acts. */
  readonly act: number | null;
  readonly met: number;
  readonly won: number;
  /** Deaths there: the fights lost. */
  readonly lost: number;
  /** The foe got away. */
  readonly away: number;
  /** Runs that stopped in it, abandoned or still in play. */
  readonly left: number;
  /** The runs that met it. */
  readonly runs: number;
  readonly hpLost: Quartiles;
  readonly turns: Quartiles;
  /** The cards played in it most, with how many times; from `playedRuns` runs (none when no reader counted plays). */
  readonly played: readonly { readonly card: string; readonly name: string; readonly n: number }[];
  readonly playedRuns: number;
};

export type Corpus = {
  readonly game: string;
  readonly tuning: string | null;
  /** Every table is split by difficulty: one corpus a difficulty. */
  readonly difficulty: string;
  readonly runs: number;
  readonly by: { readonly who: Readonly<Record<string, Tally>>; readonly build: Readonly<Record<string, Tally>>; readonly act: Readonly<Record<string, Tally>> };
  readonly ends: readonly { readonly act: number | null; readonly where: string; readonly lost: number; readonly abandoned: number; readonly hp: Quartiles; readonly day: Quartiles }[];
  /** Each fight met, by the act it is first met in and then by how often; empty when no run's game marks its fights. */
  readonly fights: readonly FightRow[];
  /** The runs whose game marks its fights (the rest count in no fight row). */
  readonly fightRuns: number;
  readonly cards: readonly { readonly card: string; readonly name: string; readonly offered: number; readonly taken: number; readonly pick: Rate; readonly wonTaken: Rate; readonly wonNot: Rate; readonly expert: Rate }[];
  readonly relics: readonly { readonly relic: string; readonly name: string; readonly offered: number; readonly taken: number; readonly pick: Rate }[];
  readonly biggest: readonly { readonly dealt: number; readonly case: string; readonly act: number; readonly turn: number | null; readonly run: string }[];
  readonly time: readonly { readonly what: string; readonly q: Quartiles }[];
  readonly devices: readonly { readonly what: string; readonly value: string; readonly runs: number }[];
};

const tally = (): Tally => ({ runs: 0, won: 0, lost: 0, abandoned: 0, unfinished: 0 });

function quartiles(xs: readonly number[], runs: number): Quartiles {
  const s = [...xs].sort((a, b) => a - b);
  const at = (p: number): number | null => (s.length === 0 ? null : s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]!);
  return { n: s.length, runs, q1: at(0.25), median: at(0.5), q3: at(0.75) };
}

const widthBand = (w: number): string => (w < 1024 ? "under 1024" : w < 1280 ? "1024 to 1279" : w < 1600 ? "1280 to 1599" : "1600 and over");

/** One corpus per game, tuning and difficulty, in the order first read. */
export function corporaOf(ds: readonly SiteDigest[]): Corpus[] {
  const by = new Map<string, SiteDigest[]>();
  for (const d of ds) {
    const k = `${d.game}\u0000${d.tuning ?? ""}\u0000${d.difficulty}`;
    by.set(k, [...(by.get(k) ?? []), d]);
  }
  return [...by.values()].map(corpusOf);
}

/** The fight rows of a corpus's digests. A fight named only by its name (an older reader's) takes the id a newer one gives that name. */
function fightRows(ds: readonly SiteDigest[], names: Readonly<Record<string, string>>): { readonly rows: FightRow[]; readonly runs: number } {
  const idOf = new Map<string, string>();
  for (const d of ds) if (d.fights !== undefined) for (const f of d.fights ?? []) idOf.set(f.name, f.id);
  type Acc = { id: string; name: string; act: number | null; met: number; won: number; lost: number; away: number; left: number; runs: Set<string>; hp: number[]; turns: number[]; played: Map<string, number>; playedRuns: Set<string> };
  const rows = new Map<string, Acc>();
  let runs = 0;
  for (const d of ds) {
    const fights = fightsOf(d);
    if (fights === null) continue;
    runs++;
    for (const f of fights) {
      const id = f.id === f.name ? (idOf.get(f.name) ?? f.id) : f.id;
      const r = rows.get(id) ?? { id, name: f.name, act: f.act, met: 0, won: 0, lost: 0, away: 0, left: 0, runs: new Set<string>(), hp: [], turns: [], played: new Map<string, number>(), playedRuns: new Set<string>() };
      r.met++;
      r[f.result]++;
      r.runs.add(d.runId);
      if (r.act === null || (f.act !== null && f.act < r.act)) r.act = f.act;
      if (f.hpLost !== null) r.hp.push(f.hpLost);
      if (f.turns !== null) r.turns.push(f.turns);
      if (f.played !== null) {
        r.playedRuns.add(d.runId);
        for (const [card, n] of Object.entries(f.played)) r.played.set(card, (r.played.get(card) ?? 0) + n);
      }
      rows.set(id, r);
    }
  }
  const out = [...rows.values()]
    .map((r) => ({
      id: r.id,
      name: r.name,
      act: r.act,
      met: r.met,
      won: r.won,
      lost: r.lost,
      away: r.away,
      left: r.left,
      runs: r.runs.size,
      hpLost: quartiles(r.hp, r.runs.size),
      turns: quartiles(r.turns, r.runs.size),
      played: [...r.played].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([card, n]) => ({ card, name: names[card] ?? card, n })),
      playedRuns: r.playedRuns.size,
    }))
    .sort((a, b) => (a.act ?? 0) - (b.act ?? 0) || b.met - a.met || a.name.localeCompare(b.name));
  return { rows: out, runs };
}

function corpusOf(ds: readonly SiteDigest[]): Corpus {
  const who: Record<string, Tally> = {};
  const builds: Record<string, Tally> = {};
  const acts: Record<string, Tally> = {};
  const ends = new Map<string, { act: number | null; where: string; lost: number; abandoned: number; hp: number[]; day: number[] }>();
  const cards = new Map<string, { offered: number; taken: number; offeredRuns: Set<string>; takenRuns: Set<string>; endedTaken: number; wonTaken: number; endedNot: number; wonNot: number; expertOffers: number; expertTook: number; expertRuns: Set<string> }>();
  const relics = new Map<string, { offered: number; taken: number; runs: Set<string> }>();
  const names: Record<string, string> = {};
  const biggest: Corpus["biggest"][number][] = [];
  const times = new Map<string, { xs: number[]; runs: Set<string> }>();
  const devices = new Map<string, { what: string; value: string; runs: number }>();
  const time = (what: string, x: number, run: string) => {
    const t = times.get(what) ?? { xs: [], runs: new Set<string>() };
    t.xs.push(x);
    t.runs.add(run);
    times.set(what, t);
  };
  for (const d of ds) {
    Object.assign(names, d.names);
    for (const [m, k] of [[who, d.who], [builds, d.commit ?? "(no commit)"], ...(d.act === null ? [] : [[acts, `act ${d.act}`] as const])] as const) {
      const t = (m[k] ??= tally());
      t.runs++;
      t[d.result]++;
    }
    if ((d.result === "lost" || d.result === "abandoned") && d.endedIn !== null) {
      const k = `${d.act ?? ""}|${d.endedIn}`;
      const e = ends.get(k) ?? { act: d.act, where: d.endedIn, lost: 0, abandoned: 0, hp: [], day: [] };
      e[d.result]++;
      if (d.hp !== null) e.hp.push(d.hp);
      if (d.day !== null) e.day.push(d.day);
      ends.set(k, e);
    }
    const ended = d.result === "won" || d.result === "lost";
    const won = d.result === "won" ? 1 : 0;
    const offeredHere = new Set<string>();
    const takenHere = new Set<string>();
    for (const p of d.picks) {
      for (const c of p.offered) {
        const x = cards.get(c) ?? { offered: 0, taken: 0, offeredRuns: new Set(), takenRuns: new Set(), endedTaken: 0, wonTaken: 0, endedNot: 0, wonNot: 0, expertOffers: 0, expertTook: 0, expertRuns: new Set() };
        x.offered++;
        x.offeredRuns.add(d.runId);
        if (p.expert !== null) {
          x.expertOffers++;
          x.expertRuns.add(d.runId);
          if (p.expert.includes(c)) x.expertTook++;
        }
        cards.set(c, x);
        offeredHere.add(c);
      }
      for (const c of p.taken) {
        cards.get(c)!.taken++;
        cards.get(c)!.takenRuns.add(d.runId);
        takenHere.add(c);
      }
    }
    for (const c of ended ? offeredHere : []) {
      const x = cards.get(c)!;
      if (takenHere.has(c)) {
        x.endedTaken++;
        x.wonTaken += won;
      } else {
        x.endedNot++;
        x.wonNot += won;
      }
    }
    for (const r of d.relics) {
      for (const id of r.offered) {
        const x = relics.get(id) ?? { offered: 0, taken: 0, runs: new Set() };
        x.offered++;
        x.runs.add(d.runId);
        relics.set(id, x);
      }
      for (const id of r.taken) if (relics.has(id)) relics.get(id)!.taken++;
    }
    for (const c of d.cases) if (c.dealt !== null) biggest.push({ dealt: c.dealt, case: c.name, act: c.act, turn: c.turn, run: d.runId });
    if (d.runMs !== null) time("a run, in minutes", d.runMs / 60_000, d.runId);
    if (d.ownMs !== null) time("a run, the player's own time, in minutes", d.ownMs / 60_000, d.runId);
    for (const t of d.turns) time(`a fight turn in act ${t.act}, in seconds`, t.ms / 1000, d.runId);
    for (const [k, xs] of Object.entries(d.decisions)) for (const x of xs) time(`a ${k} decision, in seconds`, x / 1000, d.runId);
    if (d.device !== null)
      for (const [what, value] of [["input", d.device.input], ["window width", widthBand(d.device.width)], ["pixel ratio", String(d.device.dpr)]] as const) {
        const k = `${what}|${value}`;
        const x = devices.get(k) ?? { what, value, runs: 0 };
        x.runs++;
        devices.set(k, x);
      }
  }
  const first = ds[0]!;
  const fights = fightRows(ds, names);
  return {
    game: first.game,
    tuning: first.tuning,
    difficulty: first.difficulty,
    runs: ds.length,
    by: { who, build: builds, act: acts },
    ends: [...ends.values()].sort((a, b) => (a.act ?? 0) - (b.act ?? 0) || b.lost + b.abandoned - (a.lost + a.abandoned)).map((e) => ({ act: e.act, where: e.where, lost: e.lost, abandoned: e.abandoned, hp: quartiles(e.hp, e.hp.length), day: quartiles(e.day, e.day.length) })),
    fights: fights.rows,
    fightRuns: fights.runs,
    cards: [...cards]
      .map(([card, x]) => ({
        card,
        name: names[card] ?? card,
        offered: x.offered,
        taken: x.taken,
        pick: { n: x.taken, of: x.offered, runs: x.offeredRuns.size },
        wonTaken: { n: x.wonTaken, of: x.endedTaken, runs: x.endedTaken },
        wonNot: { n: x.wonNot, of: x.endedNot, runs: x.endedNot },
        expert: { n: x.expertTook, of: x.expertOffers, runs: x.expertRuns.size },
      }))
      .sort((a, b) => b.offered - a.offered || a.name.localeCompare(b.name)),
    relics: [...relics].map(([relic, x]) => ({ relic, name: names[relic] ?? relic, offered: x.offered, taken: x.taken, pick: { n: x.taken, of: x.offered, runs: x.runs.size } })).sort((a, b) => b.offered - a.offered || a.name.localeCompare(b.name)),
    biggest: biggest.sort((a, b) => b.dealt - a.dealt).slice(0, 20),
    time: [...times].map(([what, t]) => ({ what, q: quartiles(t.xs, t.runs.size) })),
    devices: [...devices.values()].sort((a, b) => a.what.localeCompare(b.what) || b.runs - a.runs),
  };
}

// ---------------------------------------------------------------------------
// The report

/** A run not counted: its file, the game its header names (null with no header read), and why. */
export type NotCounted = { readonly file: string; readonly game: string | null; readonly reason: string };

/** What `yard runs` read: the corpora, and every run it did not count, with why. */
export type RunsRead = {
  readonly corpora: readonly Corpus[];
  readonly read: number;
  /** Runs counted once although held twice (the same start and actions under another id, or a start of it), among the runs that replayed. */
  readonly same: readonly string[];
  readonly notReplayed: readonly NotCounted[];
  /**
   * Runs whose log has a hole or a cut line (a chunk lost, a write cut short): never counted as whole runs, so counted
   * apart. No client writes a run with a hole (RECORD RUNS off ends a run's record, it does not pause it).
   */
  readonly short: readonly NotCounted[];
  /** The builds the fetched builds.jsonl names, the only ones runs are handed to; null when none was found. */
  readonly builds: readonly string[] | null;
  readonly least: number;
};

export function rateText(r: Rate, least: number): string {
  if (r.runs === 0) return "–";
  if (r.runs < least) return `fewer than ${least} runs`;
  return `${r.of === 0 ? "–" : `${Math.round((100 * r.n) / r.of)}%`} (${r.n} of ${r.of})`;
}

function quartText(q: Quartiles, least: number, digits = 1): string {
  if (q.runs === 0 || q.median === null) return "–";
  if (q.runs < least) return `fewer than ${least} runs`;
  const f = (x: number | null) => (x === null ? "–" : x.toFixed(digits));
  return `${f(q.median)} (${f(q.q1)} to ${f(q.q3)}; ${q.n} from ${q.runs} runs)`;
}

const winText = (t: Tally, least: number): string => rateText({ n: t.won, of: t.won + t.lost, runs: t.won + t.lost }, least);

function table(head: readonly string[], rows: readonly (readonly (string | number)[])[]): string {
  if (rows.length === 0) return "(none)\n";
  return [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n") + "\n";
}

/** Each table as rows of text: the text report and the page draw the same rows. */
export function sections(c: Corpus, least: number): { readonly title: string; readonly head: readonly string[]; readonly rows: readonly (readonly (string | number)[])[]; readonly note?: string }[] {
  const tallies = (m: Readonly<Record<string, Tally>>) => Object.entries(m).map(([k, t]) => [k, t.runs, t.won, t.lost, t.abandoned, t.unfinished, winText(t, least)]);
  const tallyHead = ["runs", "won", "lost", "abandoned", "in play", "win rate (of runs that ended)"];
  const playedText = (f: FightRow): string => (f.playedRuns === 0 ? "not counted" : f.played.length === 0 ? "none" : f.played.map((p) => `${p.name} ${p.n}`).join(", "));
  // Only a game whose foes can get away has the column.
  const away = c.fights.some((f) => f.away > 0);
  return [
    { title: "Runs by who played", head: ["who", ...tallyHead], rows: tallies(c.by.who) },
    { title: "Runs by build", head: ["build", ...tallyHead], rows: tallies(c.by.build) },
    { title: "Runs by the act they reached", head: ["act", ...tallyHead], rows: tallies(c.by.act) },
    { title: "Where runs end (lost or abandoned)", head: ["act", "where", "lost", "abandoned", "HP at the end", "day"], rows: c.ends.map((e) => [e.act ?? "–", e.where, e.lost, e.abandoned, quartText(e.hp, least, 0), quartText(e.day, least, 0)]) },
    {
      title: "Fights",
      head: ["fight", "id", "act", "met", "won", "deaths there", ...(away ? ["got away"] : []), "left in it", "health lost", "turns", "cards played most"],
      rows: c.fights.map((f) => [f.name, f.id, f.act ?? "–", f.met, f.won, f.lost, ...(away ? [f.away] : []), f.left, quartText(f.hpLost, least, 0), quartText(f.turns, least, 0), playedText(f)]),
      ...(c.fightRuns === 0 ? { note: "This game's engine marks no fights (the shell's Engine.marks), so its runs are counted with no table per fight." } : c.fightRuns < c.runs ? { note: `From ${c.fightRuns} of the ${c.runs} runs: the rest are of a build whose engine marks no fights.` } : {}),
    },
    {
      title: "Cards offered and taken",
      head: ["card", "offered", "taken", "pick rate", "won when taken", "won when passed", "the expert's pick rate on the same offers"],
      rows: c.cards.map((x) => [x.name, x.offered, x.taken, rateText(x.pick, least), rateText(x.wonTaken, least), rateText(x.wonNot, least), x.expert.of === 0 ? "not compared" : rateText(x.expert, least)]),
    },
    { title: "Relics offered and taken", head: ["relic", "offered", "taken", "pick rate"], rows: c.relics.map((x) => [x.name, x.offered, x.taken, rateText(x.pick, least)]) },
    { title: "The biggest turns", head: ["damage", "case", "act", "turn", "run"], rows: c.biggest.map((b) => [b.dealt, b.case, b.act, b.turn ?? "–", b.run]) },
    { title: "Time (median, quartiles)", head: ["what", "time"], rows: c.time.map((t) => [t.what, quartText(t.q, least)]) },
    { title: "Devices", head: ["what", "value", "runs"], rows: c.devices.map((d) => [d.what, d.value, d.runs]) },
  ];
}

/** The runs not counted grouped by game and reason, with how many: no game's runs are dropped without a word. */
export function notCountedText(xs: readonly NotCounted[]): string[] {
  const by = new Map<string, { game: string | null; reason: string; n: number }>();
  for (const x of xs) {
    const k = `${x.game ?? ""}\u0000${x.reason}`;
    const g = by.get(k) ?? { game: x.game, reason: x.reason, n: 0 };
    g.n++;
    by.set(k, g);
  }
  return [...by.values()].map((g) => `${g.n} run${g.n === 1 ? "" : "s"} of ${g.game ?? "(no header)"}: ${g.reason}`);
}

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

export function runsText(r: RunsRead): string {
  const out: string[] = [];
  out.push(`Runs read: ${r.read}, each replayed on the build that wrote it (here, when this tree's content is the same); ${r.notReplayed.length} not replayed; ${r.short.length} with a hole, counted apart; ${r.same.length} held twice and counted once. A rate or a time from fewer than ${r.least} runs is not printed.`);
  out.push(r.builds === null ? "No builds.jsonl was found beside the runs: no run was handed to another build." : `Builds the site served (builds.jsonl), the only ones a run is handed to: ${r.builds.join(", ") || "none"}.`);
  const games = new Map<string, Corpus[]>();
  for (const c of r.corpora) games.set(c.game, [...(games.get(c.game) ?? []), c]);
  for (const [g, cs] of games) out.push(`${g}: ${plural(cs.reduce((a, c) => a + c.runs, 0), "run")} (${cs.map((c) => `${c.runs} ${c.difficulty}${c.tuning === null ? "" : ` · ${c.tuning}`}`).join(", ")})`);
  for (const line of notCountedText(r.notReplayed)) out.push(`Not replayed: ${line}`);
  for (const line of notCountedText(r.short)) out.push(`With a hole, counted apart: ${line}`);
  if (r.same.length > 0) out.push(`Counted once: ${r.same.join(", ")}`);
  for (const c of r.corpora) {
    out.push("", `# ${c.game}${c.tuning === null ? "" : ` · tuning ${c.tuning}`} · ${c.difficulty} · ${plural(c.runs, "run")}`, "");
    for (const s of sections(c, r.least)) out.push(`## ${s.title}`, "", ...(s.note === undefined ? [] : [s.note, ""]), table(s.head, s.rows));
  }
  return out.join("\n");
}

const esc = (t: string | number): string => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A horizontal bar chart in inline SVG, each bar its label and value. */
function bars(title: string, items: readonly { readonly label: string; readonly value: number; readonly text: string }[], max: number): string {
  if (items.length === 0) return `<h3>${esc(title)}</h3><p>Nothing to draw yet.</p>`;
  const h = 22;
  const rows = items
    .map((x, i) => {
      const w = max <= 0 ? 0 : Math.round((x.value / max) * 360);
      return `<text x="0" y="${i * h + 15}">${esc(x.label)}</text><rect x="240" y="${i * h + 4}" width="${w}" height="${h - 8}"/><text x="${248 + w}" y="${i * h + 15}">${esc(x.text)}</text>`;
    })
    .join("");
  return `<h3>${esc(title)}</h3><svg role="img" aria-label="${esc(title)}" viewBox="0 0 760 ${items.length * h}" width="100%">${rows}</svg>`;
}

/** One static page: the charts and the tables, no outside script or font. */
export function runsHtml(r: RunsRead): string {
  const body: string[] = [`<p>${esc(runsText(r).split("\n")[0]!)}</p>`];
  if (r.notReplayed.length > 0) body.push(`<details><summary>Not replayed (${r.notReplayed.length})</summary><ul>${notCountedText(r.notReplayed).map((x) => `<li>${esc(x)}</li>`).join("")}</ul><ul>${r.notReplayed.map((x) => `<li>${esc(x.file)}: ${esc(x.reason)}</li>`).join("")}</ul></details>`);
  if (r.short.length > 0) body.push(`<details><summary>With a hole, counted apart (${r.short.length})</summary><ul>${r.short.map((x) => `<li>${esc(x.file)}: ${esc(x.reason)}</li>`).join("")}</ul></details>`);
  for (const c of r.corpora) {
    body.push(`<h2>${esc(c.game)}${c.tuning === null ? "" : ` · tuning ${esc(c.tuning)}`} · ${esc(c.difficulty)} · ${c.runs} runs</h2>`);
    const ends = c.ends.map((e) => ({ label: `act ${e.act}: ${e.where}`, value: e.lost + e.abandoned, text: `${e.lost} lost, ${e.abandoned} abandoned` }));
    body.push(bars("Where runs end", ends, Math.max(0, ...ends.map((e) => e.value))));
    const picks = c.cards.filter((x) => x.pick.runs >= r.least && x.pick.of > 0).slice(0, 20).map((x) => ({ label: x.name, value: x.pick.n / x.pick.of, text: rateText(x.pick, r.least) }));
    body.push(picks.length === 0 ? `<h3>Pick rates</h3><p>No card was offered in ${r.least} runs or more.</p>` : bars("Pick rates", picks, 1));
    for (const s of sections(c, r.least))
      body.push(`<h3>${esc(s.title)}</h3>`, ...(s.note === undefined ? [] : [`<p>${esc(s.note)}</p>`]), s.rows.length === 0 ? "<p>(none)</p>" : `<table><thead><tr>${s.head.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${s.rows.map((row) => `<tr>${row.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
  }
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Runs read back</title>
<style>
:root { color-scheme: dark; }
body { margin: 0 auto; max-width: 1100px; padding: 24px 16px; background: #111; color: #eee; font: 15px/1.45 system-ui, sans-serif; }
h1, h2 { color: #f07b1f; } h3 { margin-top: 28px; }
table { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums; } th, td { border-bottom: 1px solid #333; padding: 4px 8px; text-align: left; }
svg text { fill: #eee; font-size: 12px; } svg rect { fill: #f07b1f; }
</style></head><body><h1>Runs read back</h1>
${body.join("\n")}
</body></html>
`;
}
