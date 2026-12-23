// What a person reads of run logs (BRIEF 5.13): one run's account, and the corpus over many runs. Numbers first, few
// words; card, case and relic names from the content.

import type { Game } from "@yard/core";
import { legalAction, observe, tuningOf } from "@yard/core";
import { nameActions, narrate } from "@yard/protocol";
import type { C0Reading, Claim, CompareRow, DeckDiffRow, LabReading } from "./runlog-compare.ts";
import { agreementOf, daysOffOf, deckAgainst } from "./runlog-compare.ts";
import type { CardUse, DeckMove, DeckWork, DecisionKind, Reach, ReadRun, RunAccount, Shape } from "./runlog-read.ts";
import { median, reachOf, runAccount, runBuildOf, tuningOfLog, whoName } from "./runlog-read.ts";

const KINDS: readonly DecisionKind[] = ["play", "act", "spend", "scry", "hand", "pick", "relic", "day", "fence", "study"];

function cardName(game: Game, id: string): string {
  const up = id.endsWith("+");
  const bare = up ? id.slice(0, -1) : id;
  const d = (game.content.cards as Readonly<Record<string, { readonly name: string } | undefined>>)[bare];
  return `${d?.name ?? bare}${up ? "+" : ""}`;
}

function relicName(game: Game, id: string): string {
  return (game.content.relics as Readonly<Record<string, { readonly name: string } | undefined>>)[id]?.name ?? id;
}

/** A card or relic id as a name. */
function itemName(game: Game, id: string): string {
  if (/^\+\d+ HP$/.test(id)) return id;
  if (id.startsWith("-")) return `−${cardName(game, id.slice(1))}`;
  if (id.startsWith("+")) return `+${cardName(game, id.slice(1))}`;
  const relic = (game.content.relics as Readonly<Record<string, unknown>>)[id];
  return relic !== undefined ? relicName(game, id) : cardName(game, id);
}

function caseName(game: Game, id: string | null): string {
  if (id === null) return "";
  return (game.content.cases as Readonly<Record<string, { readonly name: string } | undefined>>)[id]?.name ?? id;
}

const pct = (a: number, b: number): string => (b === 0 ? "–" : `${Math.round((100 * a) / b)}%`);
const secs = (ms: number | null): string => (ms === null ? "–" : (ms / 1000).toFixed(1));

function duration(ms: number): string {
  const m = Math.round(ms / 60000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}

function table(head: readonly string[], rows: readonly (readonly (string | number)[])[]): string {
  if (rows.length === 0) return "(none)\n";
  return [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n") + "\n";
}

const at = (x: { readonly act: number; readonly day: number }) => `${x.act}.${x.day}`;

/** " · tuning extra-loose": the tuning a run played, its game's own when the log names none; nothing for a game without tunings. */
const tuningPart = (g: Game): string => {
  const t = tuningOf(g);
  return t === null ? "" : ` · tuning ${t}`;
};

/** One run's report: what happened, the deck as it grew, the offers, each card's life, the fights, the days off, the time, and the bot's view. */
export function runReport(run: ReadRun, acc: RunAccount, compare: { readonly bot: string; readonly rows: readonly CompareRow[] } | null): string {
  const g = run.game;
  const h = run.log.header;
  const s = run.summary;
  const out: string[] = [];
  const totalMs = run.steps.reduce((a, st) => a + (st.entry.ms ?? 0), 0);
  const end = s.ended;
  const endWhere = end.case === null ? `${end.screen}` : `${caseName(g, end.case)}, turn ${end.turn ?? "?"}${end.by === null ? "" : `, by ${end.by}`}`;
  out.push(`# ${s.result.toUpperCase()} · act ${s.act} day ${s.day} · ${whoName(run.log)}`);
  out.push("");
  out.push(
    `Run ${h.runId} · ${h.setup.difficulty}${tuningPart(g)} · seed ${h.setup.seed} · ${run.steps.length} actions${totalMs > 0 ? ` · ${duration(totalMs)}` : ""} · build ${h.build.commit ?? "?"} (content ${h.build.contentHash})${run.converted ? " · from a save (no times, undos or looks)" : ""}`,
  );
  out.push("");
  if (h.client !== undefined) {
    out.push(`Played at ${h.client.speed} speed · ${h.client.input} · ${h.client.width}x${h.client.height} at ${h.client.dpr}x`);
    out.push("");
  }
  for (const p of run.problems) out.push(`Read short: ${p}.`);
  if (run.problems.length > 0) out.push("");
  out.push(`Ended: ${endWhere} · HP ${s.hp}/${s.maxHp} · $${s.gold} · build: ${runBuildOf(g, s)}`);
  out.push("");
  out.push(`Relics: ${s.relics.map((r) => relicName(g, r)).join(", ") || "none"}`);
  out.push("");
  out.push(`Deck (${s.deck.length}): ${s.deck.map((c) => cardName(g, c)).join(", ")}`);
  out.push("");

  out.push("## Fights");
  out.push("");
  out.push(
    table(
      ["act.day", "case", "tier", "how", "turns", "HP lost", "biggest turn"],
      acc.fights.map((c) => [at(c), c.name, c.tier, c.how, c.turns, c.hpLost, c.biggest === null ? "–" : `${c.biggest.dealt} (turn ${c.biggest.turn})`]),
    ),
  );

  out.push("## The deck as it grew");
  out.push("");
  out.push(table(["act.day", "change", "via"], acc.deck.map((d) => [at(d), itemName(g, d.change), d.via])));

  out.push("## Offered and taken");
  out.push("");
  out.push(table(["act.day", "what", "offered", "taken"], acc.offers.map((o) => [at(o), o.kind, o.offered.map((x) => itemName(g, x)).join(", "), o.taken.length === 0 ? "skip" : o.taken.map((x) => itemName(g, x)).join(", ")])));

  out.push("## Each card");
  out.push("");
  const inDeck = new Map<string, number>();
  for (const c of s.deck) inDeck.set(c.replace(/\+$/, ""), (inDeck.get(c.replace(/\+$/, "")) ?? 0) + 1);
  const cards = [...acc.cards].sort((a, b) => b[1].played + b[1].spent - (a[1].played + a[1].spent) || a[0].localeCompare(b[0]));
  out.push(table(["card", "in deck", "drawn", "played", "spent", "discarded", "dealt", "block"], cards.map(([id, l]) => [cardName(g, id), inDeck.get(id) ?? 0, l.drawn, l.played, l.spent, l.discarded, l.dealt, l.block])));

  out.push("## Days off");
  out.push("");
  out.push(table(["act.day", "day off", "did"], acc.daysOff.map((d) => [at(d), d.what, d.did.map((x) => itemName(g, x)).join(", ") || "–"])));

  out.push("## Time and looks");
  out.push("");
  if (h.client === undefined && totalMs > 0) out.push("Times run from one action to the next, the animation included: this log is from before the wait for each replay was kept.\n");
  out.push(table(["decision", "count", "median s", "total"], KINDS.filter((k) => (acc.ms.get(k)?.length ?? 0) > 0).map((k) => [k, acc.ms.get(k)!.length, secs(median(acc.ms.get(k)!)), duration(acc.ms.get(k)!.reduce((a, b) => a + b, 0))])));
  out.push(`Undos: ${acc.undos}. Looked at: ${[...acc.looks].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ") || "nothing recorded"}.`);
  out.push("");

  if (compare !== null) out.push(compareSection(run, compare.bot, compare.rows));
  return out.join("\n");
}

/**
 * What happened, action by action (the owner, 2026-12-06, BRIEF 5.13: "what happens on each turn"; the ux look found
 * the replay rebuilt it but no report printed it): each action named as the text game names it, then the game's own
 * log of what it did (protocol narrate: what the player may see, the turns numbered), grouped by day and case, with
 * HP where it changed.
 */
export function turnsReport(run: ReadRun): string {
  const g = run.game;
  const out: string[] = [`# Turn by turn · ${run.log.header.runId}`, ""];
  let where = "";
  for (const st of run.steps) {
    const enc = st.before.screen.screen === "encounter" ? st.before.screen.enc : null;
    const here = `${st.before.run.act}.${st.before.run.day}${enc === null ? "" : ` · ${caseName(g, enc.caseId)}`}`;
    if (here !== where) {
      out.push(`## ${here}`, "");
      where = here;
    }
    const legal = legalAction(g, st.before, st.entry.key);
    const name = legal === null ? st.entry.key : (nameActions(g, st.before, [legal])[0]?.name ?? st.entry.key);
    const hp = st.after.run.hp === st.before.run.hp ? "" : ` · HP ${st.before.run.hp} → ${st.after.run.hp}`;
    out.push(`**${st.n}. ${name}**${hp}`, "");
    for (const l of narrate(st.events, st.obs, observe(g, st.after), { turns: "number", content: g.content })) out.push(`- ${l}`);
    out.push("");
  }
  return out.join("\n");
}

function compareSection(run: ReadRun, bot: string, rows: readonly CompareRow[]): string {
  const g = run.game;
  const out: string[] = [];
  out.push(`## Against ${bot}`);
  out.push("");
  const ag = agreementOf(rows);
  const all = rows.length;
  const agreed = rows.filter((r) => r.agree).length;
  out.push(`Agrees on ${agreed} of ${all} decisions (${pct(agreed, all)}).`);
  out.push("");
  out.push(table(["decision", "count", "agree", "rate"], KINDS.filter((k) => ag.has(k)).map((k) => [k, ag.get(k)!.n, ag.get(k)!.agree, pct(ag.get(k)!.agree, ag.get(k)!.n)])));
  const measured = rows.filter((r) => r.cost !== undefined);
  const spreadOf = (r: CompareRow) => (r.range === undefined || r.futures === undefined ? "" : r.futures === 1 ? "1" : `${r.futures}: ${r.range[0]} to ${r.range[1]}`);
  const line = (r: CompareRow) => [`${r.n}`, `${r.act}.${r.day}`, r.case === null ? r.kind : `${caseName(g, r.case)} t${r.turn}`, r.playerName, r.botName, r.cost!, spreadOf(r), outcome(r)];
  const head = ["#", "act.day", "where", "player", bot, "cost", "futures: low to high", "own future (player / bot)"];
  const most = Math.max(0, ...measured.map((r) => r.futures ?? 1));
  out.push(`Measured ${measured.length} disagreements by rollout. Cost: what the player's choice lost against the bot's (a fight: HP at its end; between fights: 10 a case won, 100 the run won, HP/10), the mean over ${most === 1 ? "one future, the run's own" : `${most} futures, the run's own and ${most - 1} with the cards to come drawn again`}, the same for both sides.`);
  if (most === 1) out.push("One future is one draw of the cards to come: rank by it, do not quote it.");
  out.push("");
  out.push("### Where the bot's choice came out ahead");
  out.push("");
  out.push(table(head, measured.filter((r) => r.cost! > 0).sort((a, b) => b.cost! - a.cost!).slice(0, 15).map(line)));
  out.push("### Where the player's came out ahead: what the bots do not know");
  out.push("");
  out.push(table(head, measured.filter((r) => r.cost! < 0).sort((a, b) => a.cost! - b.cost!).slice(0, 15).map(line)));
  return out.join("\n");
}

function outcome(r: CompareRow): string {
  const ro = r.rollout;
  if (ro === undefined) return "";
  const one = (o: NonNullable<CompareRow["rollout"]>["player"]) => (o.fight ? (o.lost ? "lost" : `HP ${o.hp}, ${o.turns} turns`) : `${o.result}, ${o.casesWon} cases, act ${o.act}, HP ${o.hp}`);
  return `${one(ro.player)} / ${one(ro.bot)}`;
}

// ---------------------------------------------------------------------------
// The corpus

export type RunDigest = {
  readonly runId: string;
  /** The tuning the run played (its game's own when the log names none); null for a game without tunings. */
  readonly tuning: string | null;
  readonly who: string;
  readonly kind: "human" | "bot" | "model";
  readonly result: string;
  readonly act: number;
  readonly day: number;
  readonly endedIn: string | null;
  readonly screen: string;
  readonly build: string;
  readonly offers: RunAccount["offers"];
  readonly ms: ReadonlyMap<DecisionKind, readonly number[]>;
  readonly agreement: ReadonlyMap<DecisionKind, { n: number; agree: number }> | null;
};

export function digestOf(run: ReadRun, acc: RunAccount, compare: readonly CompareRow[] | null): RunDigest {
  return {
    runId: run.log.header.runId,
    tuning: tuningOf(run.game),
    who: whoName(run.log),
    kind: run.log.header.who.kind,
    result: run.summary.result,
    act: run.summary.act,
    day: run.summary.day,
    endedIn: run.summary.ended.case,
    screen: run.summary.ended.screen,
    build: runBuildOf(run.game, run.summary),
    offers: acc.offers,
    // Only a player's own times compare (a header that names its client; before, the animation was included).
    ms: run.log.header.client === undefined ? new Map() : acc.ms,
    agreement: compare === null ? null : agreementOf(compare),
  };
}

/**
 * Over many runs of one tuning. Win rates count only runs that ended, won or lost: an abandoned run or one still in
 * play says nothing of whether a pick wins (ux look, 2026-12-06, defect 7: they counted as losses). `runsTaken`,
 * `runsNot` and a build's `ended` are such runs.
 */
export type Corpus = {
  /** The tuning every run of it played; null for a game without tunings. */
  readonly tuning: string | null;
  readonly runs: number;
  readonly byWho: Record<string, { runs: number; won: number; lost: number; abandoned: number; unfinished: number }>;
  readonly ends: { readonly act: number; readonly where: string; readonly lost: number; readonly abandoned: number }[];
  readonly picks: { readonly card: string; readonly offered: number; readonly taken: number; readonly wonTaken: number; readonly runsTaken: number; readonly wonNot: number; readonly runsNot: number }[];
  readonly relics: { readonly relic: string; readonly offered: number; readonly taken: number }[];
  readonly builds: { readonly build: string; readonly runs: number; readonly ended: number; readonly won: number }[];
  readonly time: { readonly kind: DecisionKind; readonly who: string; readonly n: number; readonly medianMs: number | null }[];
  readonly agreement: { readonly kind: DecisionKind; readonly n: number; readonly agree: number }[];
};

/**
 * Over many runs, one corpus per tuning in the order first read: the tunings' cards differ in numbers and rarity, so
 * their picks and win rates are never pooled (trunk check B, defect 4: summary.md pooled loose and extra loose).
 */
export function corpusOf(game: Game, ds: readonly RunDigest[]): Corpus[] {
  const by = new Map<string | null, RunDigest[]>();
  for (const d of ds) by.set(d.tuning, [...(by.get(d.tuning) ?? []), d]);
  return [...by].map(([tuning, xs]) => corpusOfTuning(game, tuning, xs));
}

/** Over one tuning's runs: who won, where runs end, pick rates and their win rates, builds, the time per decision, the agreement. */
function corpusOfTuning(game: Game, tuning: string | null, ds: readonly RunDigest[]): Corpus {
  const byWho: Corpus["byWho"] = {};
  const ends = new Map<string, { act: number; where: string; lost: number; abandoned: number }>();
  const picks = new Map<string, { card: string; offered: number; taken: number; wonTaken: number; runsTaken: number; wonNot: number; runsNot: number }>();
  const relics = new Map<string, { relic: string; offered: number; taken: number }>();
  const builds = new Map<string, { build: string; runs: number; ended: number; won: number }>();
  const time = new Map<string, number[]>();
  const ag = new Map<DecisionKind, { n: number; agree: number }>();
  for (const d of ds) {
    const w = (byWho[d.who] ??= { runs: 0, won: 0, lost: 0, abandoned: 0, unfinished: 0 });
    w.runs++;
    if (d.result === "won") w.won++;
    else if (d.result === "lost") w.lost++;
    else if (d.result === "unfinished") w.unfinished++;
    else w.abandoned++;
    const ended = d.result === "won" || d.result === "lost";
    if (d.result === "lost" || d.result === "abandoned") {
      const where = d.endedIn === null ? `(${d.screen}, day ${d.day})` : caseName(game, d.endedIn);
      const k = `${d.act}|${where}`;
      const e = ends.get(k) ?? { act: d.act, where, lost: 0, abandoned: 0 };
      if (d.result === "lost") e.lost++;
      else e.abandoned++;
      ends.set(k, e);
    }
    const won = d.result === "won" ? 1 : 0;
    const offeredHere = new Set<string>();
    const takenHere = new Set<string>();
    for (const o of d.offers) {
      if (o.kind === "card") {
        for (const c of o.offered) {
          const p = picks.get(c) ?? { card: c, offered: 0, taken: 0, wonTaken: 0, runsTaken: 0, wonNot: 0, runsNot: 0 };
          p.offered++;
          picks.set(c, p);
          offeredHere.add(c);
        }
        for (const c of o.taken) {
          picks.get(c)!.taken++;
          takenHere.add(c);
        }
      } else if (o.kind === "relic") {
        for (const r of o.offered) {
          const x = relics.get(r) ?? { relic: r, offered: 0, taken: 0 };
          x.offered++;
          relics.set(r, x);
        }
        for (const r of o.taken) relics.get(r)!.taken++;
      }
    }
    for (const c of ended ? offeredHere : []) {
      const p = picks.get(c)!;
      if (takenHere.has(c)) {
        p.runsTaken++;
        p.wonTaken += won;
      } else {
        p.runsNot++;
        p.wonNot += won;
      }
    }
    const b = builds.get(d.build) ?? { build: d.build, runs: 0, ended: 0, won: 0 };
    b.runs++;
    if (ended) b.ended++;
    b.won += won;
    builds.set(d.build, b);
    for (const [k, xs] of d.ms) {
      const key = `${k}|${d.kind}`;
      time.set(key, [...(time.get(key) ?? []), ...xs]);
    }
    for (const [k, x] of d.agreement ?? []) {
      const y = ag.get(k) ?? { n: 0, agree: 0 };
      y.n += x.n;
      y.agree += x.agree;
      ag.set(k, y);
    }
  }
  return {
    tuning,
    runs: ds.length,
    byWho,
    ends: [...ends.values()].sort((a, b) => a.act - b.act || b.lost + b.abandoned - (a.lost + a.abandoned)),
    picks: [...picks.values()].sort((a, b) => b.taken / b.offered - a.taken / a.offered || b.offered - a.offered),
    relics: [...relics.values()].sort((a, b) => b.taken / b.offered - a.taken / a.offered),
    builds: [...builds.values()].sort((a, b) => b.runs - a.runs),
    time: [...time].map(([k, xs]) => ({ kind: k.split("|")[0] as DecisionKind, who: k.split("|")[1]!, n: xs.length, medianMs: median(xs) })).sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind)),
    agreement: KINDS.filter((k) => ag.has(k)).map((k) => ({ kind: k, ...ag.get(k)! })),
  };
}

// ---------------------------------------------------------------------------
// People's runs (BUILD.md Q5: `pnpm yard owner-runs`; BRIEF 5.13, the owner: "I finally beat a run. Can you see what I
// did?")

/** One player's line on a person's start, and its agreement with the person's choices, when compared. */
export type PlayerLine = { readonly name: string; readonly line: ReadRun; readonly agreement: ReadonlyMap<DecisionKind, { n: number; agree: number }> | null };

/** One person's run as `yard owner-runs` reads it. */
export type HumanRunRead = {
  readonly run: ReadRun;
  readonly work: DeckWork;
  readonly uses: readonly CardUse[];
  /** The search's best deck (card ids, "+" after an upgraded one); null when no lab report is on disk. */
  readonly best: readonly string[] | null;
  readonly players: readonly PlayerLine[];
  /** The final deck in the lab against the search's best; a string says why it was not read. */
  readonly lab: LabReading | string;
  readonly claims: readonly Claim[];
  /** Where the run's deck was saved as a regression case, when it beat the search's best. */
  readonly saved: string | null;
};

export type HumanRunsRead = {
  /** Each folder looked in, and the human runs found there (read or refused). */
  readonly folders: readonly { readonly dir: string; readonly found: number }[];
  readonly runs: readonly HumanRunRead[];
  readonly refused: readonly { readonly file: string; readonly reason: string; readonly shape: Shape | null }[];
  /** Files holding a run already read from another file, counted once. */
  readonly same: readonly string[];
  readonly c0: C0Reading;
  /** Where the search's best came from (a lab report), or why there is none. */
  readonly bestFrom: string;
  /** Where the strategy file was read from, or that there is none. */
  readonly strategy: string;
};

/** The line `yard owner-runs` prints when no person's run is on disk: one line, the count first. */
export function noHumanRunsLine(folders: readonly string[]): string {
  return `Human runs: 0 (n = 0, not a measurement). None on disk in ${folders.join(", ")}.`;
}

const RESULT: Readonly<Record<string, string>> = { won: "WON", lost: "LOST", abandoned: "ABANDONED", unfinished: "IN PLAY" };

const where = (r: Reach): string => (r.result === "won" ? "won" : `${r.result === "unfinished" ? "stopped" : r.result} at act ${r.act} day ${r.day}`);

/** "Spit on Your Hands ×2 (1.3 reward, 2.5 fence)", by card in the order first moved. */
function moves(game: Game, ms: readonly DeckMove[]): string {
  if (ms.length === 0) return "none";
  const by = new Map<string, DeckMove[]>();
  for (const m of ms) by.set(m.card, [...(by.get(m.card) ?? []), m]);
  return [...by]
    .map(([card, xs]) => `${cardName(game, card)}${xs.some((x) => x.upgraded === true) ? "+" : ""}${xs.length > 1 ? ` ×${xs.length}` : ""} (${xs.map((x) => `${at(x)} ${x.via}`).join(", ")})`)
    .join("; ");
}

/** "only in this deck: A ×2, B+; only in theirs: C" from a deck comparison. */
function diffLine(game: Game, rows: readonly DeckDiffRow[], theirs: string): string {
  if (rows.length === 0) return "the same cards";
  const side = (more: (r: DeckDiffRow) => number, up: (r: DeckDiffRow) => number) =>
    rows
      .filter((r) => more(r) > 0 || up(r) > 0)
      .map((r) => `${cardName(game, r.card)}${more(r) > 1 ? ` ×${more(r)}` : ""}${up(r) > 0 ? ` (${up(r)} more upgraded)` : ""}`)
      .join(", ");
  const mine = side((r) => r.mine - r.theirs, (r) => Math.max(0, r.mineUp - r.theirsUp));
  const other = side((r) => r.theirs - r.mine, (r) => Math.max(0, r.theirsUp - r.mineUp));
  return `only in this deck: ${mine || "nothing"}; only in ${theirs}: ${other || "nothing"}`;
}

const forWhat = (u: CardUse): string => (u.use === null ? "–" : u.use === "play" ? "play" : u.spentText ? "spend: its text and marks" : "spend: its marks");

const daysLine = (m: ReadonlyMap<string, number>): string => [...m].map(([k, n]) => `${k} ${n}`).join(", ") || "none";

function humanRun(game: Game, h: HumanRunRead): string {
  const r = h.run;
  const head = r.log.header;
  const s = r.summary;
  const tuning = tuningOfLog(r.log);
  const out: string[] = [];
  out.push(`## ${head.runId} · ${RESULT[s.result] ?? s.result} · act ${s.act} day ${s.day} · ${head.setup.difficulty} · tuning: ${tuning ?? "the game's own (none named)"} · seed ${head.setup.seed}`);
  out.push("");
  out.push(`${r.file}${r.converted ? " (from a save)" : ""} · build ${head.build.commit ?? "?"} (content ${head.build.contentHash}, schema ${head.build.schema}) · ${r.steps.length} actions`);
  out.push("");
  out.push(`Deck at the end (${s.deck.length}): ${s.deck.map((c) => cardName(game, c)).join(", ")}`);
  out.push("");
  out.push(`Drafted (${h.work.drafted.length}): ${moves(game, h.work.drafted)}`);
  out.push(`Upgraded (${h.work.upgraded.length}): ${moves(game, h.work.upgraded)}`);
  out.push(`Removed (${h.work.removed.length}): ${moves(game, h.work.removed)}`);
  out.push("");
  out.push("Played most, and for what:");
  out.push("");
  out.push(table(["card", "in deck", "drawn", "played", "dealt", "block", "spent", "for"], h.uses.filter((u) => u.use !== null).slice(0, 10).map((u) => [cardName(game, u.card), u.inDeck, u.drawn, u.played, u.dealt, u.block, u.spent, forWhat(u)])));
  const mineDays = daysOffOf(runAccount(r));
  out.push(h.best === null ? "Against the search's best: no lab report on disk." : `Against the search's best: ${diffLine(game, deckAgainst(s.deck, h.best), "the best")}.`);
  for (const p of h.players) {
    const l = p.line.summary;
    const ag = p.agreement;
    const agreed = ag === null ? null : [...ag.values()].reduce((a, x) => ({ n: a.n + x.n, agree: a.agree + x.agree }), { n: 0, agree: 0 });
    out.push(
      `Against ${p.name} on the same start: it ${where(reachOf(l))}, this run ${where(reachOf(s))}. Decks: ${diffLine(game, deckAgainst(s.deck, l.deck), p.name)}. Days off: this run ${daysLine(mineDays)}; ${p.name} ${daysLine(daysOffOf(runAccount(p.line)))}.` +
        (agreed === null ? "" : ` Agrees on ${agreed.agree} of ${agreed.n} of this run's decisions (${pct(agreed.agree, agreed.n)}): ${[...ag!].map(([k, x]) => `${k} ${pct(x.agree, x.n)}`).join(", ")}.`),
    );
  }
  if (typeof h.lab === "string") out.push(`Lab: not read (${h.lab}).`);
  else {
    const l = h.lab;
    out.push(`Lab: ${l.mean >= 0 ? "+" : ""}${l.mean.toFixed(1)} HP left (${l.lo.toFixed(1)} to ${l.hi.toFixed(1)}) against the search's best, each deck with its relics, over ${l.fights} held-out fights of act ${l.act}, pilot ${l.pilot}: ${l.beats ? "beats it" : "does not beat it"}.${h.saved === null ? "" : ` Saved as a regression case: ${h.saved}.`}`);
  }
  out.push(h.claims.length === 0 ? "Claims: none." : `Claims (${h.claims.length}, sent to the lab): ${h.claims.map((c) => `${cardName(game, c.card)}, ${c.what === "upgrade" ? "its upgrade" : c.what} (${c.evidence})`).join("; ")}.`);
  out.push(`Every action, and what each did: pnpm sim:runlog ${r.file}`);
  out.push("");
  return out.join("\n");
}

/** C0's table: each act's boss reached (and got through) by the people and by each player, on the same starts. */
export function c0Report(c: C0Reading): string {
  const out: string[] = [];
  out.push("## C0: each act's boss, reached (got through), on the same starts");
  out.push("");
  out.push(c.acts.length === 0 ? "No run reached a boss.\n" : table(["who", ...c.acts.map((a) => `act ${a}`)], Object.entries(c.bosses).map(([who, xs]) => [who, ...xs.map((x) => `${x.reached} (${x.beaten}) of ${c.n}`)])));
  for (const a of c.ahead) out.push(`Further than ${a.player}: ${a.run} ${where(a.human)}; ${a.player} ${where(a.bot)}.`);
  if (c.ahead.length > 0) out.push("");
  out.push(c.why);
  return out.join("\n");
}

/** What `yard owner-runs` prints: the count first, then each run, then C0. */
export function humanRunsReport(game: Game, r: HumanRunsRead): string {
  const out: string[] = [];
  const results = Object.entries(r.runs.reduce<Record<string, number>>((m, x) => ({ ...m, [x.run.summary.result]: (m[x.run.summary.result] ?? 0) + 1 }), {}))
    .map(([k, n]) => `${n} ${k === "unfinished" ? "in play" : k}`)
    .join(", ");
  out.push(`Human runs: ${r.runs.length} read${results === "" ? "" : ` (${results})`}${r.refused.length > 0 ? `, ${r.refused.length} refused` : ""}. ${r.c0.why}.`);
  out.push(`Looked in: ${r.folders.map((f) => `${f.dir} (${f.found})`).join(", ")}.`);
  if (r.same.length > 0) out.push(`Counted once: ${r.same.join(", ")} (the same run as another file, or the start of it).`);
  for (const x of r.refused) out.push(`Refused: ${x.file}: ${x.reason}${x.shape === null ? "" : ` (schema ${x.shape.schema ?? "?"}, tuning: ${x.shape.tuning ?? "the game's own"})`}`);
  out.push(`The search's best: ${r.bestFrom}. Strategy: ${r.strategy}.`);
  const reopened = r.runs.filter((x) => typeof x.lab !== "string" && x.lab.beats);
  out.push(reopened.length === 0 ? "Discovery: unchanged; no person's deck beat the search's best." : `Discovery reopens: ${reopened.map((x) => x.run.log.header.runId).join(", ")} beat the search's best in the lab.`);
  out.push("");
  for (const h of r.runs) out.push(humanRun(game, h));
  out.push(c0Report(r.c0));
  return out.join("\n");
}

export function corpusReport(game: Game, c: Corpus, bot: string | null): string {
  const out: string[] = [];
  out.push(`# ${c.runs} run${c.runs === 1 ? "" : "s"}${c.tuning === null ? "" : ` · tuning ${c.tuning}`}`);
  out.push("");
  out.push("Win rates count only runs that ended, won or lost.\n");
  out.push(table(["who", "runs", "won", "lost", "abandoned", "in play", "win rate"], Object.entries(c.byWho).map(([w, x]) => [w, x.runs, x.won, x.lost, x.abandoned, x.unfinished, pct(x.won, x.won + x.lost)])));
  out.push("## Where runs end");
  out.push("");
  out.push(table(["act", "where", "lost", "abandoned"], c.ends.map((e) => [e.act, e.where, e.lost, e.abandoned])));
  out.push("## Card picks");
  out.push("");
  out.push(
    table(
      ["card", "offered", "taken", "rate", "won when taken", "won when passed"],
      c.picks.map((p) => [cardName(game, p.card), p.offered, p.taken, pct(p.taken, p.offered), `${pct(p.wonTaken, p.runsTaken)} of ${p.runsTaken}`, `${pct(p.wonNot, p.runsNot)} of ${p.runsNot}`]),
    ),
  );
  out.push("## Relic picks");
  out.push("");
  out.push(table(["relic", "offered", "taken", "rate"], c.relics.map((r) => [relicName(game, r.relic), r.offered, r.taken, pct(r.taken, r.offered)])));
  out.push("## Builds (the archetype most of a run's own cards belong to)");
  out.push("");
  out.push(table(["build", "runs", "ended", "won", "win rate"], c.builds.map((b) => [b.build, b.runs, b.ended, b.won, pct(b.won, b.ended)])));
  out.push("## Time per decision (median seconds of the player's own time, where measured)");
  out.push("");
  out.push(table(["decision", "who", "count", "median s"], c.time.map((t) => [t.kind, t.who, t.n, secs(t.medianMs)])));
  if (bot !== null) {
    out.push(`## Agreement with ${bot}`);
    out.push("");
    out.push(table(["decision", "count", "agree", "rate"], c.agreement.map((a) => [a.kind, a.n, a.agree, pct(a.agree, a.n)])));
  }
  return out.join("\n");
}
