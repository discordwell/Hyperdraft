// What a person reads of run logs (BRIEF 5.13): one run's account, and the corpus over many runs. Numbers first, few
// words; card, case and relic names from the content.

import type { Game } from "@yard/core";
import { legalAction, observe } from "@yard/core";
import { nameActions, narrate } from "@yard/protocol";
import type { CompareRow } from "./runlog-compare.ts";
import { agreementOf } from "./runlog-compare.ts";
import type { DecisionKind, ReadRun, RunAccount } from "./runlog-read.ts";
import { runBuildOf, median, whoName } from "./runlog-read.ts";

const KINDS: readonly DecisionKind[] = ["play", "spend", "scry", "hand", "pick", "relic", "day", "fence", "study"];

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
    `Run ${h.runId} · ${h.setup.difficulty} · seed ${h.setup.seed} · ${run.steps.length} actions${totalMs > 0 ? ` · ${duration(totalMs)}` : ""} · build ${h.build.commit ?? "?"} (content ${h.build.contentHash})${run.converted ? " · from a save (no times, undos or looks)" : ""}`,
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
    for (const l of narrate(st.events, st.obs, observe(g, st.after), { turns: "number" })) out.push(`- ${l}`);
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
 * Over many runs. Win rates count only runs that ended, won or lost: an abandoned run or one still in play says
 * nothing of whether a pick wins (ux look, 2026-12-06, defect 7: they counted as losses). `runsTaken`, `runsNot` and a
 * build's `ended` are such runs.
 */
export type Corpus = {
  readonly runs: number;
  readonly byWho: Record<string, { runs: number; won: number; lost: number; abandoned: number; unfinished: number }>;
  readonly ends: { readonly act: number; readonly where: string; readonly lost: number; readonly abandoned: number }[];
  readonly picks: { readonly card: string; readonly offered: number; readonly taken: number; readonly wonTaken: number; readonly runsTaken: number; readonly wonNot: number; readonly runsNot: number }[];
  readonly relics: { readonly relic: string; readonly offered: number; readonly taken: number }[];
  readonly builds: { readonly build: string; readonly runs: number; readonly ended: number; readonly won: number }[];
  readonly time: { readonly kind: DecisionKind; readonly who: string; readonly n: number; readonly medianMs: number | null }[];
  readonly agreement: { readonly kind: DecisionKind; readonly n: number; readonly agree: number }[];
};

/** Over many runs: who won, where runs end, pick rates and their win rates, builds, the time per decision, the agreement. */
export function corpusOf(game: Game, ds: readonly RunDigest[]): Corpus {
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

export function corpusReport(game: Game, c: Corpus, bot: string | null): string {
  const out: string[] = [];
  out.push(`# ${c.runs} run${c.runs === 1 ? "" : "s"}`);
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
