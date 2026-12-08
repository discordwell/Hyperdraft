// The site's runs read back as numbers (`pnpm yard runs`; docs/yard/site/DESIGN.md 5). A run is digested on the build
// that wrote it (here, or in a scratch copy of its commit by that build's own `yard runs --digests`), so a digest is
// plain JSON and carries its own names. The tables are made from digests alone, one corpus per game and tuning, never
// pooled, by the corpus's rules (sim runlog-report corpusOf): a win rate counts only runs that ended, won or lost.
// Every number carries its count, and a rate or a time from fewer than `least` runs is not printed.

import type { Game } from "../../packages/core/src/index.ts";
import { legalAction } from "../../packages/core/src/index.ts";
import type { Bot, ReadRun } from "../../packages/sim/src/index.ts";
import { publicModel, runAccount, tuningOfLog } from "../../packages/sim/src/index.ts";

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
  readonly act: number;
  readonly day: number;
  readonly hp: number;
  readonly maxHp: number;
  /** Where it ended: the case's name, or the screen in brackets off a case. */
  readonly endedIn: string;
  readonly cases: readonly { readonly name: string; readonly act: number; readonly how: string; readonly hpLost: number; readonly dealt: number | null; readonly turn: number | null }[];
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
      expertAt.set(o.n, a !== null && a.action.t === "takeCard" ? [a.action.card] : []);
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

/** A game id and the Game for a run's header, or null when this tree has no game of that content. */
export type GameOf = (contentName: string) => Promise<{ readonly id: string; readonly game: Game } | null>;

// ---------------------------------------------------------------------------
// The tables

/** A count and what it is out of, with the runs behind it: shown as "41% (17 of 41)" or "fewer than 10 runs". */
export type Rate = { readonly n: number; readonly of: number; readonly runs: number };

export type Quartiles = { readonly n: number; readonly runs: number; readonly q1: number | null; readonly median: number | null; readonly q3: number | null };

export type Tally = { runs: number; won: number; lost: number; abandoned: number; unfinished: number };

export type Corpus = {
  readonly game: string;
  readonly tuning: string | null;
  readonly runs: number;
  readonly by: { readonly who: Readonly<Record<string, Tally>>; readonly build: Readonly<Record<string, Tally>>; readonly difficulty: Readonly<Record<string, Tally>>; readonly act: Readonly<Record<string, Tally>> };
  readonly ends: readonly { readonly act: number; readonly where: string; readonly lost: number; readonly abandoned: number; readonly hp: Quartiles; readonly day: Quartiles }[];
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

/** One corpus per game and tuning, in the order first read. */
export function corporaOf(ds: readonly SiteDigest[]): Corpus[] {
  const by = new Map<string, SiteDigest[]>();
  for (const d of ds) by.set(`${d.game}\u0000${d.tuning ?? ""}`, [...(by.get(`${d.game}\u0000${d.tuning ?? ""}`) ?? []), d]);
  return [...by.values()].map(corpusOf);
}

function corpusOf(ds: readonly SiteDigest[]): Corpus {
  const who: Record<string, Tally> = {};
  const builds: Record<string, Tally> = {};
  const difficulty: Record<string, Tally> = {};
  const acts: Record<string, Tally> = {};
  const ends = new Map<string, { act: number; where: string; lost: number; abandoned: number; hp: number[]; day: number[] }>();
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
    for (const [m, k] of [[who, d.who], [builds, d.commit ?? "(no commit)"], [difficulty, d.difficulty], [acts, `act ${d.act}`]] as const) {
      const t = (m[k] ??= tally());
      t.runs++;
      t[d.result]++;
    }
    if (d.result === "lost" || d.result === "abandoned") {
      const k = `${d.act}|${d.endedIn}`;
      const e = ends.get(k) ?? { act: d.act, where: d.endedIn, lost: 0, abandoned: 0, hp: [], day: [] };
      e[d.result]++;
      e.hp.push(d.hp);
      e.day.push(d.day);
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
  return {
    game: first.game,
    tuning: first.tuning,
    runs: ds.length,
    by: { who, build: builds, difficulty, act: acts },
    ends: [...ends.values()].sort((a, b) => a.act - b.act || b.lost + b.abandoned - (a.lost + a.abandoned)).map((e) => ({ act: e.act, where: e.where, lost: e.lost, abandoned: e.abandoned, hp: quartiles(e.hp, e.hp.length), day: quartiles(e.day, e.day.length) })),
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

/** What `yard runs` read: the corpora, and every run it did not count, with why. */
export type RunsRead = {
  readonly corpora: readonly Corpus[];
  readonly read: number;
  /** Runs counted once although held twice (the same start and actions under another id, or a start of it). */
  readonly same: readonly string[];
  readonly notReplayed: readonly { readonly file: string; readonly reason: string }[];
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
export function sections(c: Corpus, least: number): { readonly title: string; readonly head: readonly string[]; readonly rows: readonly (readonly (string | number)[])[] }[] {
  const tallies = (m: Readonly<Record<string, Tally>>) => Object.entries(m).map(([k, t]) => [k, t.runs, t.won, t.lost, t.abandoned, t.unfinished, winText(t, least)]);
  const tallyHead = ["runs", "won", "lost", "abandoned", "in play", "win rate (of runs that ended)"];
  return [
    { title: "Runs by who played", head: ["who", ...tallyHead], rows: tallies(c.by.who) },
    { title: "Runs by build", head: ["build", ...tallyHead], rows: tallies(c.by.build) },
    { title: "Runs by difficulty", head: ["difficulty", ...tallyHead], rows: tallies(c.by.difficulty) },
    { title: "Runs by the act they reached", head: ["act", ...tallyHead], rows: tallies(c.by.act) },
    { title: "Where runs end (lost or abandoned)", head: ["act", "where", "lost", "abandoned", "HP at the end", "day"], rows: c.ends.map((e) => [e.act, e.where, e.lost, e.abandoned, quartText(e.hp, least, 0), quartText(e.day, least, 0)]) },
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

export function runsText(r: RunsRead): string {
  const out: string[] = [];
  out.push(`Runs read: ${r.read}, each replayed on the build that wrote it (here, when this tree's content is the same); ${r.notReplayed.length} not replayed; ${r.same.length} held twice and counted once. A rate or a time from fewer than ${r.least} runs is not printed.`);
  for (const x of r.notReplayed) out.push(`Not replayed: ${x.file}: ${x.reason}`);
  if (r.same.length > 0) out.push(`Counted once: ${r.same.join(", ")}`);
  for (const c of r.corpora) {
    out.push("", `# ${c.game}${c.tuning === null ? "" : ` · tuning ${c.tuning}`} · ${c.runs} run${c.runs === 1 ? "" : "s"}`, "");
    for (const s of sections(c, r.least)) out.push(`## ${s.title}`, "", table(s.head, s.rows));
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
  if (r.notReplayed.length > 0) body.push(`<details><summary>Not replayed (${r.notReplayed.length})</summary><ul>${r.notReplayed.map((x) => `<li>${esc(x.file)}: ${esc(x.reason)}</li>`).join("")}</ul></details>`);
  for (const c of r.corpora) {
    body.push(`<h2>${esc(c.game)}${c.tuning === null ? "" : ` · tuning ${esc(c.tuning)}`} · ${c.runs} runs</h2>`);
    const ends = c.ends.map((e) => ({ label: `act ${e.act}: ${e.where}`, value: e.lost + e.abandoned, text: `${e.lost} lost, ${e.abandoned} abandoned` }));
    body.push(bars("Where runs end", ends, Math.max(0, ...ends.map((e) => e.value))));
    const picks = c.cards.filter((x) => x.pick.runs >= r.least && x.pick.of > 0).slice(0, 20).map((x) => ({ label: x.name, value: x.pick.n / x.pick.of, text: rateText(x.pick, r.least) }));
    body.push(picks.length === 0 ? `<h3>Pick rates</h3><p>No card was offered in ${r.least} runs or more.</p>` : bars("Pick rates", picks, 1));
    for (const s of sections(c, r.least))
      body.push(`<h3>${esc(s.title)}</h3>`, s.rows.length === 0 ? "<p>(none)</p>" : `<table><thead><tr>${s.head.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${s.rows.map((row) => `<tr>${row.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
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
