// The exam in words: a short page, and the numbers behind it. Pure: bin/exam.ts reads the rows and writes the files.

import type { Job, Plan, Sat } from "./exam-plan.ts";
import { TOLD, armOf } from "./exam-plan.ts";
import type { CardMet, Found, Wins, Why, WonDeck } from "./exam.ts";
import { deckOf, foundOf, likeness, passedOver, sumOf, tells, whyOf, winsOf } from "./exam.ts";
import type { KitRow } from "./kit-row.ts";
import { fisher, groupBy } from "./reading.ts";

export type Exam = {
  readonly sat: readonly Sat[];
  readonly short: readonly Sat[];
  readonly unread: number;
  readonly titles: Readonly<Record<string, string>>;
  /** Cards by id, as the screen names them. */
  readonly names: Readonly<Record<string, string>>;
  /** By build, how many acts a run of it has. */
  readonly acts: Readonly<Record<string, number>>;
  readonly players: readonly string[];
  readonly plan: Plan;
  /** By job, "<rows>|<starts>". */
  readonly rows: ReadonlyMap<string, readonly KitRow[]>;
  /** By a job's rows, why its build cannot play it. */
  readonly cannot: Readonly<Record<string, string>>;
  readonly done: { readonly played: number; readonly of: number };
};

const pc = (x: number): string => `${Math.round(100 * x)}%`;
const rate = (r: { readonly rate: number; readonly low: number; readonly high: number }): string => `${pc(r.rate)}, ${Math.round(100 * r.low)} to ${pc(r.high)}`;
const points = (x: number): string => `${x < 0 ? "-" : "+"}${Math.abs(Math.round(100 * x))}`;
const plural = (n: number, what: string): string => `${n} ${what}${n === 1 ? "" : "s"}`;
const cap = (s: string): string => s.slice(0, 1).toUpperCase() + s.slice(1);

/** What a player found on the builds a person won on, beside a player that draws its cards and one set on the decks. */
type Search = { readonly player: string; readonly found: Found; /** The chance that luck alone sets its decks this far from the drawn ones. */ readonly p: number };

/** One game at one difficulty, of builds with as many acts. */
type Part = {
  readonly name: string;
  readonly runs: readonly Sat[];
  readonly short: number;
  readonly wins: readonly { readonly player: string; readonly wins: Wins }[];
  readonly searches: readonly Search[];
  readonly random: Found;
  readonly set: Found;
  readonly why: Why | null;
  readonly builds: readonly Build[];
};

type Build = {
  readonly name: string;
  readonly runs: readonly Sat[];
  readonly decks: readonly WonDeck[];
  readonly arm: (arm: string, on?: string) => readonly KitRow[];
};

function partsOf(x: Exam): Part[] {
  const key = (s: Sat): string => `${s.game}|${s.difficulty}|${x.acts[s.commit] ?? 0}`;
  const shorts = groupBy(x.short, key);
  const groups = [...groupBy(x.sat, key)];
  return groups.map(([k, runs]): Part => {
    const { game, difficulty, commit } = runs[0]!;
    const acts = x.acts[commit]!;
    const others = groups.some(([o]) => o !== k && o.startsWith(`${game}|${difficulty}|`));
    const builds = [...groupBy(runs, (r) => `${game}.${r.commit.slice(0, 8)}.${difficulty}`)]
      .sort(([, a], [, b]) => b.length - a.length)
      .map(([name, its]): Build => ({
        name,
        runs: its,
        decks: its.flatMap((r) => (r.won ? (deckOf(r) ?? []) : [])),
        // Two jobs may be on the same starts, one for the first time round and one for all: each row once.
        arm: (arm, on) => [...new Map(x.plan.jobs.filter((j) => j.rows === `${name}.${arm}` && (on === undefined || j.starts === `${name}.${on}`)).flatMap((j) => (x.rows.get(`${j.rows}|${j.starts}`) ?? []).map((r) => [`${r.start ?? ""}|${r.seed}|${r.salt}|${r.player}`, r] as const))).values()],
      }));
    const found = (arm: string): Found => sumOf(builds.filter((b) => b.decks.length > 0).map((b) => foundOf(b.decks, b.arm(arm))));
    const [random, set] = [found("random"), found("set")];
    const searches = x.players.map((player): Search => {
      const f = found(armOf(player));
      return { player, found: f, p: f.runs === 0 || random.runs === 0 ? 1 : fisher({ won: f.like, runs: f.runs }, { won: random.like, runs: random.runs }) };
    });
    const wins = x.players.map((player) => ({ player, wins: winsOf(runs, builds.flatMap((b) => b.arm(armOf(player), "own"))) }));
    // As the player chooses, on the very starts and rolls the set runs have had.
    const pairs = builds.flatMap((b) => {
      const its = new Set(b.arm("set").map((r) => `${r.start ?? ""}|${r.salt}`));
      return b.arm(armOf(x.players[0]!)).filter((r) => its.has(`${r.start ?? ""}|${r.salt}`));
    });
    const both = new Set(pairs.map((r) => `${r.start ?? ""}|${r.salt}`));
    const count = (rows: readonly KitRow[]): Found => ({ ...foundOf([], rows) });
    const why = whyOf(count(pairs), count(builds.flatMap((b) => b.arm("set")).filter((r) => both.has(`${r.start ?? ""}|${r.salt}`))), wins[0]!.wins.person.rate);
    return { name: `${x.titles[game] ?? game}, ${cap(difficulty)}${others ? `, ${acts === 1 ? "one act" : `${acts} acts`}` : ""}`, runs, short: shorts.get(k)?.length ?? 0, wins, searches, random, set, why, builds };
  });
}

const called = (player: string): string => (player === "strongest" ? "the strongest player" : player === TOLD ? "the strongest told what cards are worth" : `"${player}"`);

function winsLine({ player, wins: w }: Part["wins"][number]): string {
  if (w.verdict === "not played") return `${called(player)} has not played it yet`;
  const said = { passed: "PASSED", failed: "FAILED", open: "not settled", "too few": "too few runs of a person to say" }[w.verdict];
  const sure = w.verdict === "too few" ? "" : ` (${pc(w.sure)} sure it wins at least as often)`;
  return `${called(player)} won ${w.player.won} of ${w.player.runs} (${rate(w.player)}), ${points(w.more.rate)} points (${points(w.more.low)} to ${points(w.more.high)}): ${said}${sure}${w.unplayed === 0 ? "" : `; ${plural(w.unplayed, "start")} still to play`}`;
}

/** Whether a player finds the person's decks, in one word or so. */
function finds(s: Search, random: Found): string {
  if (s.found.runs === 0) return "not played";
  if (s.found.likeWon === 0) return "NEVER wins with one";
  if (random.runs > 0 && s.p < 0.05 && s.found.like / s.found.runs > random.like / random.runs) return "finds it";
  return "no oftener than chance";
}

function deckLine(p: Part): string {
  const ran = p.searches.filter((s) => s.found.runs > 0);
  if (ran.length === 0) return "The deck: not looked for yet.";
  const its = ran.map((s) => `${called(s.player)} won ${s.found.likeWon} of ${s.found.runs} with a deck like it, held one in ${s.found.like} (${finds(s, p.random)})`);
  const t = tells(p.set, p.random);
  const proof = t === null ? "whether the measure tells is not known yet" : `cards drawn at random: held one in ${p.random.like} of ${p.random.runs}, won ${p.random.likeWon}; set on the deck: held one in ${p.set.like} of ${p.set.runs}${t.yes ? "" : "; so here the measure tells NOTHING"}`;
  return `The deck: ${its.join("; ")}. ${cap(proof)}.`;
}

function whyLine(p: Part): string {
  const w = p.why;
  if (w === null) return "Why: not forced yet.";
  const nums = `${w.set.won} of ${w.set.runs} with the person's cards pressed on it, ${w.plain.won} of ${w.plain.runs} as it chooses`;
  const said = { choosing: "its CHOOSING is at fault: it can play the deck and does not find it", playing: "its PLAYING is at fault: it loses with that deck too", unclear: "not clear which" }[w.fault];
  return `Why: ${nums}: ${said}.`;
}

/** The page has room for this many lines. */
const LINES = 25;

export function page(x: Exam): { readonly short: string; readonly more: string } {
  const parts = partsOf(x);
  const played = (p: Part): number => Math.max(...p.wins.map((w) => w.wins.player.runs), 0);
  const [has, not] = [parts.filter((p) => played(p) > 0), parts.filter((p) => played(p) === 0)];
  const left = x.short.length;
  const lines = [
    `# The exam of the strongest test player, ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`,
    "",
    `It asks two things wherever a person has played: does the player win at least as often from the same starts on the same build, and does it win with a deck like the ones the person won with. ${x.done.played} of the ${x.done.of} runs it wants are played.`,
    "",
  ];
  for (const p of has) {
    const person = p.wins.find((w) => w.wins.person.runs > 0)!.wins.person;
    lines.push(`- **${p.name}.** The person won ${person.won} of ${person.runs} (${rate(person)}); ${p.wins.map(winsLine).join("; ")}.`);
    if (p.builds.some((b) => b.decks.length > 0)) lines.push(`  - ${deckLine(p)}`, ...(p.why !== null ? [`  - ${whyLine(p)}`] : []));
  }
  if (not.length > 0) lines.push(`- Not played yet: ${not.map((p) => `${p.name} (${p.runs.filter((r) => r.won).length} of ${p.runs.length})`).join("; ")}.`);
  lines.push("", `Left out: ${left} runs of under 40 actions${x.unread === 0 ? "" : `, ${x.unread} that could not be read`}. A run the person left counts as not won. Percentages are 95% intervals. "Like it": it took a third or more of the deck by what its cards did late in the person's run, and stands nearer to all its offers allowed than to blind picking.`);
  if (lines.filter((l) => l !== "").length > LINES) lines.push("", "(longer than it should be: name fewer games)");
  return { short: `${lines.join("\n")}\n`, more: moreOf(x, parts) };
}

function moreOf(x: Exam, parts: readonly Part[]): string {
  const name = (id: string): string => x.names[id] ?? id;
  const out: string[] = ["# The exam, the numbers behind the page", ""];
  for (const p of parts) {
    out.push(`## ${p.name}`, "", `${p.runs.length} runs of a person, ${p.short} left out as hardly played.`, "", "| build | person | player | won | rate |", "|---|---|---|---|---|");
    for (const b of p.builds)
      for (const player of x.players) {
        const w = winsOf(b.runs, b.arm(armOf(player), "own"));
        if (w.verdict !== "not played") out.push(`| ${b.name} | ${w.person.won} of ${w.person.runs} | ${player} | ${w.player.won} of ${w.player.runs} | ${rate(w.player)} |`);
      }
    for (const b of p.builds.filter((b) => b.decks.length > 0)) {
      out.push("", `### ${b.name}: the decks the person won with`, "");
      b.decks.forEach((d, i) => out.push(`${i + 1}. ${[...d.cards].map(([id, c]) => `${name(id)}${c.copies > 1 ? ` x${c.copies}` : ""} ${pc(c.weight)}`).join(", ")}`));
      const arms = [...x.players.map(armOf), "random", "set", "drawn"];
      out.push("", "| cards by | runs | won | like it | won with one | could have been | took of the nearest deck | blind | most |", "|---|---|---|---|---|---|---|---|---|");
      for (const arm of arms) {
        const rows = b.arm(arm);
        if (rows.length === 0) {
          if (`${b.name}.${arm}` in x.cannot) out.push(`| ${arm} | cannot be played on this build: ${x.cannot[`${b.name}.${arm}`]!} |`);
          continue;
        }
        const f = foundOf(b.decks, rows);
        const best = rows.map((r) => b.decks.map((d) => likeness(d, r.cards)).sort((a, c) => c.held - a.held)[0]!);
        const mean = (of: (l: (typeof best)[number]) => number): string => pc(best.reduce((s, l) => s + of(l), 0) / best.length);
        out.push(`| ${arm} | ${f.runs} | ${f.won} | ${f.like} | ${f.likeWon} | ${f.could} | ${mean((l) => l.held)} | ${mean((l) => l.blind)} | ${mean((l) => l.most)} |`);
      }
      const met = (rows: readonly KitRow[]): ReadonlyMap<string, CardMet> => new Map(passedOver(b.decks, rows).map((c) => [c.id, c]));
      const [plain, random] = [met(b.arm(armOf(x.players[0]!))), met([...b.arm("random"), ...b.arm("drawn")])];
      if (plain.size > 0) out.push("", "The cards that did a tenth or more of a deck's late play, the most passed over first: how often each was taken when it was offered.", "", "| card | did at most | the player took | at random |", "|---|---|---|---|", ...[...plain.values()].map((c) => `| ${name(c.id)} | ${pc(c.weight)} | ${c.took} of ${c.offered} | ${random.has(c.id) ? `${random.get(c.id)!.took} of ${random.get(c.id)!.offered}` : ""} |`));
    }
    out.push("");
  }
  return `${out.join("\n")}\n`;
}
