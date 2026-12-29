// `pnpm yard pools`: how large the pool is, how long a run, and how often a run shows a given card; beside it Slay the Spire (docs/yard/balance/pools.md).
//
//   --game X[,Y] or all   the games; with several, two tables with a line for each
//   [--seconds 40]        how long each is walked; [--runs N] so many runs at most
//   [--from 1]            the first seed: a count is played twice, from other seeds, before it is believed
//   [--fought]            the fights are played and the player chooses his way (many times slower): do the quick runs show the same?
//   [--difficulty regular] [--threads N] [--json FILE]
//
// The seconds are for the runs of one game; loading it comes on top.

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { manifestOf } from "@yard/sim";
import type { Read, Reading, Seen, Stock } from "../src/pools.ts";
import { CARD, RARITIES, poolFor, read } from "../src/pools.ts";
import { Threads, usual } from "../src/index.ts";
import { SPIRE_DECK, spire } from "../src/spire.ts";
import type { How } from "../src/walks.ts";
import { walkOf } from "../src/walks.ts";

export const about = "--game <id>|all [--seconds 40] [--from 1] [--fought]: how large the pool is, how long a run, and in how many of ten runs a given card is shown, beside Slay the Spire";

/** The games on the shelf, in the order of their pages. */
export const GAMES = ["four-dollars", "only-skating", "delve", "beast", "last-train", "mothlight", "pelagic", "viviston", "moult", "broadside", "put-it-down", "santa", "make-them-work"] as const;

const n1 = (x: number): string => x.toFixed(1);
const pc = (x: number | null): string => (x === null ? "-" : `${Math.round(100 * x)}%`);
/** So many of ten runs. */
const ten = (x: number): string => (10 * x).toFixed(1);

async function walked(threads: Threads, game: string, how: How, from: number, most: number, seconds: number): Promise<readonly Seen[]> {
  const until = performance.now() + 1000 * seconds, runs: Seen[] = [];
  let next = from;
  // One run a piece until a thread knows how long one takes, then pieces of about a second.
  await Promise.all(Array.from({ length: threads.size }, async () => {
    let size = 1;
    while (performance.now() < until && next < from + most) {
      const seeds = Array.from({ length: Math.min(size, from + most - next) }, (_, i) => next + i), t = performance.now();
      next += seeds.length;
      const [done] = await threads.many("seen", [{ game, seeds, how }]);
      runs.push(...done!);
      size = Math.max(1, Math.min(200, Math.floor((1000 * size) / Math.max(1, performance.now() - t))));
    }
  }));
  return runs.sort((a, b) => a.seed - b.seed);
}

const cardsIn = (r: Read): readonly Reading[] => RARITIES.map((x) => r.groups.find((g) => g.what === CARD && g.group === x)).filter((g) => g !== undefined);

/** What a run shows of the middle kind of deck. */
const middle = (r: Read, f: (k: Read["kinds"][number]) => number): number => [...r.kinds.map(f)].sort((a, b) => a - b)[Math.floor(r.kinds.length / 2)] ?? 0;
const kinds = (r: Read): string => `of the middle one a run shows ${n1(middle(r, (k) => k.shown))} cards, ${n1(middle(r, (k) => k.act1))} in Act 1, and one offer in ${n1(1 / Math.max(0.001, middle(r, (k) => k.offers)))} shows one`;
const what = (g: Reading): string => (g.what === CARD ? g.group : `${g.what}s${g.group === "" ? "" : ` ${g.group}`}`);

function page(stock: Stock, r: Read, spireRead: Read): string {
  const { length: l } = r, s = spireRead.length, name = (id: string): string => stock.names[id] ?? id;
  const offers = (of: Read["length"]): string => of.offers.map((o) => `${o.from} ${n1(o.n)} of ${n1(o.faces)}`).join(", ");
  const theirs = r.groups.map((g) => spireRead.groups.find((x) => x.what === g.what && x.group === g.group));
  /** One row: what is asked, then the answer for each group of the pool, with Slay the Spire's in brackets. */
  const row = (asked: string, f: (g: Reading) => string, plain?: true): string =>
    `${asked.padEnd(52)}${r.groups.map((g, i) => `${f(g)}${plain === true || theirs[i] === undefined ? "" : ` [${f(theirs[i])}]`}`.padEnd(17)).join("")}`.trimEnd();
  const line = (head: string, says: string): string => `${head.padEnd(14)}${says}`;
  return [
    line("A RUN", `${l.acts} acts of ${l.stops.map((x) => Math.round(x)).join(", ")} stops: ${n1(l.met.fight)} fights, ${n1(l.met.hard)} hard, ${n1(l.met.boss)} bosses, ${n1(l.met.event)} events   [3 acts of 17: ${n1(s.met.fight)}, ${n1(s.met.hard)}, ${n1(s.met.boss)}, ${n1(s.met.event)}]`),
    line("CARDS SHOWN", `${n1(l.all.shown)} on ${n1(l.all.n)} offers: ${offers(l)}   [${n1(s.all.shown)} on ${n1(s.all.n)}: ${offers(s)}]`),
    line("", `in Act 1 ${n1(l.act1.shown)} on ${n1(l.act1.n)} offers   [${n1(s.act1.shown)} on ${n1(s.act1.n)}]`),
    line("THE DECK", `begins with ${n1(l.deck.first)}; our player takes ${n1(l.all.took)} and is given ${n1(l.all.given)}, ${n1(l.act1.took + l.act1.given)} of them in Act 1, and ends with ${n1(l.deck.last)}   [begins with ${SPIRE_DECK.first}, takes ${n1(s.all.took)}, ends with ${SPIRE_DECK.last}]`),
    "", row("", what, true),
    row("the pool", (g) => String(g.pool)),
    row("shown or given a run", (g) => n1(g.shown)),
    row("OF TEN RUNS, SO MANY SHOW A GIVEN ONE", (g) => ten(g.chance)),
    row("  by the end of Act 1", (g) => ten(g.act1)),
    row("  the luck of these runs leaves open", (g) => `±${(10 * g.give).toFixed(2)}`, true),
    row("  the one shown least, and most", (g) => `${ten(g.least[1])} to ${ten(g.most[1])}`, true),
    row("times in a run that shows it", (g) => g.times.toFixed(1)),
    row("taken in Act 1: is shown once more later", (g) => pc(g.again)),
    row("one named beforehand is shown after Act 1", (g) => pc(g.partner)),
    row("one of three named beforehand is", (g) => pc(g.ofThree)),
    row("of what either of two runs shows, both show", (g) => pc(g.alike)),
    row("a pool that would show one as often as the Spire's", (g) => ((t) => (t === undefined ? "-" : String(poolFor(g.shown, t.chance))))(theirs[r.groups.indexOf(g)]), true),
    "",
    ...(r.kinds.length === 0 ? [] : [line("KINDS OF DECK", `${kinds(r)}: ${[...r.kinds].sort((a, b) => b.shown - a.shown).map((k) => `${k.name} ${k.cards} cards, ${n1(k.shown)}`).join("; ")}   [${kinds(spireRead)}: ${spireRead.kinds.map((k) => `${k.name} ${k.cards}, ${n1(k.shown)}`).join("; ")}]`)]),
    line("FOES", [...new Set(r.foes.map((f) => f.act))].map((act) => `Act ${act}: ${r.foes.filter((f) => f.act === act).map((f) => `${n1(f.a)} ${f.what} of ${f.pool} (a given one in ${ten(f.chance)})`).join(", ")}`).join("\n              ")),
    ...r.events.map((e) => line("EVENTS", `${n1(e.a)} a run of the ${e.pool} met in all these runs, a given one in ${ten(e.chance)}   [${n1(s.met.event)} of 51, ${ten(spireRead.events[0]!.chance)}]${r.events.length > 1 ? ` (${e.at})` : ""}`)),
    ...r.groups.map((g) => (g.never.length > 0 ? line("NEVER SHOWN", `${what(g)}: ${g.never.map(name).join(", ")}`) : line("", `${what(g)}: least ${name(g.least[0])}, most ${name(g.most[0])}`))),
  ].join("\n");
}

/** The two tables of docs/yard/balance/pools.md, a line for each game. */
export function tables(all: readonly (readonly [title: string, r: Read])[]): string {
  const slash = (of: readonly Reading[], f: (g: Reading) => string): string => of.map(f).join(" / ");
  const table = (head: readonly string[], row: (title: string, r: Read) => readonly string[]): string =>
    [head, head.map(() => "---"), ...all.map(([title, r]) => [title, ...row(title, r)])].map((x) => `| ${x.join(" | ")} |`).join("\n");
  return [
    table(["Game", "Cards: common / uncommon / rare", "Acts (stops), fights + hard + bosses", "Cards shown a run (offers)", "of them in Act 1", "Of ten runs, so many show a given common / uncommon / rare", "by the end of Act 1", "Cards that join, in Act 1", "Deck at the end"], (_, r) => {
      const c = cardsIn(r), { length: l } = r;
      return [`${c.reduce((a, g) => a + g.pool, 0)}: ${slash(c, (g) => String(g.pool))}`, `${l.acts} (${l.stops.map((x) => Math.round(x)).join(", ")}), ${[l.met.fight, l.met.hard, l.met.boss].map((x) => Math.round(x)).join(" + ")}`,
        `${Math.round(l.all.shown)} (${Math.round(l.all.n)})`, `${Math.round(l.act1.shown)} (${Math.round(l.act1.n)})`, `**${slash(c, (g) => ten(g.chance))}**`, slash(c, (g) => ten(g.act1)), `${Math.round(l.all.took + l.all.given)}, ${Math.round(l.act1.took + l.act1.given)}`, String(Math.round(l.deck.last))];
    }),
    table(["Game", "Taken in Act 1: shown once more later", "One card named beforehand: shown after Act 1", "One of three named", "Cards of one kind of deck shown a run, in Act 1", "Artifacts: a given one in so many of ten", "Plain fights an act: a given one", "Events a run: a given one"], (_, r) => {
      const c = cardsIn(r), plain = r.foes.filter((f) => f.what === "fight"), mean = (f: (x: (typeof plain)[number]) => number): number => plain.reduce((a, x) => a + f(x), 0) / Math.max(1, plain.length), [event] = r.events;
      return [slash(c, (g) => pc(g.again)), slash(c, (g) => pc(g.partner)), slash(c, (g) => pc(g.ofThree)), r.kinds.length === 0 ? "-" : `${Math.round(middle(r, (k) => k.shown))}, ${Math.round(middle(r, (k) => k.act1))}`,
        r.groups.filter((g) => g.what !== CARD).map((g) => `${g.pool} ${what(g)}: ${ten(g.chance)}`).join("; ") || "-", `${n1(mean((f) => f.a))} of ${Math.round(mean((f) => f.pool))}: ${ten(mean((f) => f.chance))}`, event === undefined ? "-" : `${n1(event.a)} of ${event.pool}: ${ten(event.chance)}`];
    }),
  ].join("\n\n");
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { game: { type: "string" }, seconds: { type: "string", default: "40" }, runs: { type: "string", default: "4000" }, from: { type: "string", default: "1" }, fought: { type: "boolean", default: false }, difficulty: { type: "string", default: "hard" }, threads: { type: "string" }, json: { type: "string" } } });
  if (v.game === undefined || !["hard", "regular"].includes(v.difficulty)) {
    console.error(`usage: pnpm yard pools ${about}`);
    return 2;
  }
  const games = v.game === "all" ? [...GAMES] : v.game.split(","), how: How = { difficulty: v.difficulty as How["difficulty"], fought: v.fought };
  const theirs = read(spire(1500)), told: Record<string, { readonly title: string; readonly read: Read }> = {};
  for (const game of games) {
    const { title } = manifestOf(game), t = performance.now();
    const threads = new Threads(v.threads === undefined ? usual() : Number(v.threads));
    try {
      const { stock, goes = how.fought ? "every fight played, the way chosen by the player" : "any way over the map as likely as another" } = await walkOf(game, how), runs = await walked(threads, game, how, Number(v.from), Number(v.runs), Number(v.seconds)), r = read({ stock, runs });
      told[game] = { title, read: r };
      if (r.runs === 0) console.log(`${title}: no run came to its last fight: ${[...new Set(runs.map((x) => x.end))].slice(0, 3).join("; ")}`);
      else if (games.length > 1) console.error(`${title}: ${r.runs} runs`);
      else console.log(`${title}, ${how.difficulty}: ${r.runs} whole runs in ${Math.round((performance.now() - t) / 1000)} s${r.cut > 0 ? ` (${r.cut} more broke off: ${[...new Set(runs.filter((x) => !x.whole).map((x) => x.end))].slice(0, 3).join("; ")})` : ""}, ${goes}. In brackets: Slay the Spire. ±: what the luck of these runs leaves open.\n\n${page(stock, r, theirs)}`);
    } finally {
      await threads.end();
    }
  }
  if (games.length > 1) console.log(tables([["Slay the Spire", theirs], ...Object.values(told).filter((x) => x.read.runs > 0).map((x) => [x.title, x.read] as const)]));
  if (v.json !== undefined) writeFileSync(v.json, JSON.stringify(told));
  return 0;
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
