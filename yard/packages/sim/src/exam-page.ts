// The exam in words: a short page, and the numbers behind it. Pure: bin/exam.ts reads the rows and writes the files.

import type { Job, Plan, Sat } from "./exam-plan.ts";
import { KIND, TOLD, armOf } from "./exam-plan.ts";
import type { Apart, CardMet, Found, Wins, Why, WonDeck } from "./exam.ts";
import { ENOUGH, PLAYED, apart, deckOf, foundOf, likeFrom, likeness, passedOver, sumOf, tells, whyOf, winsOf, wonFrom } from "./exam.ts";
import { FIND } from "./find-cards.ts";
import type { KitRow } from "./kit-row.ts";
import { groupBy } from "./reading.ts";

/** A kind of deck, what it won on the seeds the kinds were tried on, and whether it is the one a player was held to. */
export type KindTried = { readonly name: string; readonly won: number; readonly runs: number; readonly best: boolean };

export type Exam = {
  readonly sat: readonly Sat[];
  /** Runs of fewer actions than count as played, and how many had none at all. */
  readonly short: readonly Sat[];
  readonly none: number;
  /** Runs that could not be replayed, or that no test player can begin as they began; and those of them known to be won. */
  readonly unread: { readonly runs: number; readonly won: number };
  readonly titles: Readonly<Record<string, string>>;
  /** Cards by id, as the screen names them. */
  readonly names: Readonly<Record<string, string>>;
  readonly players: readonly string[];
  readonly plan: Plan;
  /** By job, "<rows>|<starts>". */
  readonly rows: ReadonlyMap<string, readonly KitRow[]>;
  /** By build ("<game>.<build>.<difficulty>"), the game's kinds of deck. */
  readonly tried: Readonly<Record<string, readonly KindTried[]>>;
  /** By a job's rows, why its build cannot play it. */
  readonly cannot: Readonly<Record<string, string>>;
  /** By a job's rows, how many of its runs were given up as too long or failed. */
  readonly lost: Readonly<Record<string, number>>;
  readonly done: { readonly played: number; readonly of: number };
};

const pc = (x: number): string => `${Math.round(100 * x)}%`;
const rate = (r: { readonly rate: number; readonly low: number; readonly high: number }): string => `${pc(r.rate)}, ${Math.round(100 * r.low)} to ${pc(r.high)}`;
const points = (x: number): string => `${x < 0 ? "-" : "+"}${Math.abs(Math.round(100 * x))}`;
const plural = (n: number, what: string): string => `${n} ${what}${n === 1 ? "" : "s"}`;
const cap = (s: string): string => s.slice(0, 1).toUpperCase() + s.slice(1);

const rollOf = (r: KitRow): string => `${r.start ?? ""}|${r.salt}`;
const sizeOf = (rows: readonly KitRow[]): number => rows.reduce((s, r) => s + r.deck.length, 0) / rows.length;

function besideOf(builds: readonly Build[], first: string, arm: string, by: (builds: readonly Build[], its: readonly KitRow[], plain: readonly KitRow[]) => string): Beside | null {
  const had = builds.filter((b) => b.every(arm).length > 0 && b.every(first).length > 0);
  const [a, b] = [had.flatMap((x) => x.every(arm)), had.flatMap((x) => x.every(first))];
  const [inA, inB] = [new Set(a.map(rollOf)), new Set(b.map(rollOf))];
  const [its, plain] = [a.filter((r) => inB.has(rollOf(r))), b.filter((r) => inA.has(rollOf(r)))];
  if (its.length === 0 || first === arm) return null;
  const [fi, fp] = [foundOf([], its), foundOf([], plain)];
  return { its: fi, plain: fp, apart: apart(fi, fp, "won"), by: by(had, its, plain) };
}

/** What a player found on the builds a person won on, beside a player that draws its cards and one set on the decks. */
type Search = { readonly player: string; readonly found: Found; /** How much oftener it holds such a deck than drawn cards do. */ readonly over: Apart };

/**
 * One game at one difficulty, of builds with as many acts and the same first player: "strongest" is whoever a build
 * measured itself by, and what one of them wins says nothing of another.
 */
type Part = {
  readonly name: string;
  /** A card as the screen names it. */
  readonly called: (id: string) => string;
  readonly runs: readonly Sat[];
  readonly short: number;
  /** `first`: what the first player won from the starts this one has played, on the same builds. */
  readonly wins: readonly { readonly player: string; readonly wins: Wins; readonly first: { readonly won: number; readonly runs: number } }[];
  readonly searches: readonly Search[];
  readonly random: Found;
  readonly set: Found;
  readonly why: Why | null;
  /** The player told what cards are worth, and the one held to a kind of deck, beside the first player from the same starts and rolls. */
  readonly told: Beside | null;
  readonly kind: Beside | null;
  readonly builds: readonly Build[];
};

/** A player beside the first one, from the same starts and rolls. `by`: what it went by, in a few words. */
type Beside = { readonly its: Found; readonly plain: Found; readonly apart: Apart; readonly by: string };

type Build = {
  readonly name: string;
  readonly runs: readonly Sat[];
  readonly decks: readonly WonDeck[];
  /** The rows of an arm on the starts that every arm has; on the person's alone; and with the fresh seeds too. */
  readonly arm: (arm: string) => readonly KitRow[];
  readonly own: (arm: string) => readonly KitRow[];
  readonly every: (arm: string) => readonly KitRow[];
};

const nameOf = (s: Sat): string => `${s.game}.${s.commit.slice(0, 8)}.${s.difficulty}`;
const listed = (xs: readonly string[]): string => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);

function partsOf(x: Exam): Part[] {
  const rowsOn = (build: string, arm: string, is: (j: Job, r: KitRow) => boolean): KitRow[] =>
    // Two jobs may be on the same starts, one for the first time round and one for all: each row once.
    [...new Map(x.plan.jobs.filter((j) => j.rows === `${build}.${arm}`).flatMap((j) => (x.rows.get(`${j.rows}|${j.starts}`) ?? []).filter((r) => is(j, r)).map((r) => [`${r.start ?? ""}|${r.seed}|${r.salt}|${r.player}`, r] as const))).values()];
  const first = armOf(x.players[0]!);
  const same = (s: Sat): string => `${s.game}|${s.difficulty}|${s.acts}`;
  /** By build, the flags its first player came to. */
  const plays = new Map([...new Set(x.sat.map(nameOf))].flatMap((b) => rowsOn(b, first, () => true).slice(0, 1).map((r) => [b, r.plays] as const)));
  // A build that has not been played yet waits with the ones that have.
  const known = new Map([...x.sat].reverse().flatMap((s) => (plays.has(nameOf(s)) ? [[same(s), plays.get(nameOf(s))!] as const] : [])));
  const key = (s: Sat): string => `${same(s)}|${plays.get(nameOf(s)) ?? known.get(same(s)) ?? ""}`;
  const groups = [...groupBy(x.sat, key)].sort(([, a], [, b]) => b.length - a.length);
  /** Where a run that was hardly played belongs: with the runs of its build, else with the most played of its game. */
  const partOf = (s: Sat): string | undefined => (groups.find(([, its]) => its.some((r) => nameOf(r) === nameOf(s))) ?? groups.find(([, its]) => same(its[0]!) === same(s)))?.[0];
  const shorts = groupBy(x.short, partOf);
  return groups.map(([k, runs]): Part => {
    const { game, difficulty, acts } = runs[0]!;
    const others = groups.some(([, [o]]) => o!.game === game && o!.difficulty === difficulty && o!.acts !== acts);
    const apartOf = groups.filter(([, [o]]) => same(o!) === same(runs[0]!)).length > 1;
    const builds = [...groupBy(runs, nameOf)]
      .sort(([, a], [, b]) => b.length - a.length)
      .map(([name, its]): Build => {
        const theirs = new Set(its.map((r) => r.start));
        return {
          name,
          runs: its,
          decks: its.flatMap((r) => (r.won ? (deckOf(r) ?? []) : [])),
          arm: (arm) => rowsOn(name, arm, (j) => !j.starts.endsWith(".fresh")),
          own: (arm) => rowsOn(name, arm, (_, r) => theirs.has(r.start ?? "")),
          every: (arm) => rowsOn(name, arm, () => true),
        };
      });
    const found = (arm: string): Found => sumOf(builds.filter((b) => b.decks.length > 0).map((b) => foundOf(b.decks, b.arm(arm))));
    const [random, set] = [found("random"), found("set")];
    const searches = x.players.map((player): Search => {
      const f = found(armOf(player));
      return { player, found: f, over: apart(f, random, "like") };
    });
    const own = (player: string): readonly KitRow[] => builds.flatMap((b) => b.own(armOf(player)));
    const wins = x.players.map((player) => {
      const [rows, starts] = [own(player), new Set(own(player).map((r) => r.start))];
      const its = own(x.players[0]!).filter((r) => starts.has(r.start));
      return { player, wins: winsOf(runs, rows), first: { won: its.filter((r) => r.result === "won").length, runs: its.length } };
    });
    // As the player chooses, on the very starts and rolls the set runs have had.
    const pairs = builds.flatMap((b) => {
      const its = new Set(b.arm("set").map(rollOf));
      return b.arm(first).filter((r) => its.has(rollOf(r)));
    });
    const both = new Set(pairs.map(rollOf));
    const why = whyOf(foundOf([], pairs), foundOf([], builds.flatMap((b) => b.arm("set")).filter((r) => both.has(rollOf(r)))), { won: runs.filter((r) => r.won).length, runs: runs.length });
    const told = besideOf(builds, first, TOLD, (_, its, plain) => `decks of ${Math.round(sizeOf(its))} cards against ${Math.round(sizeOf(plain))}`);
    const kind = besideOf(builds, first, KIND, (had) => had.flatMap((b) => {
      const all = x.tried[b.name] ?? [];
      return all.filter((k) => k.best).map((k) => `${k.name}, the best of ${all.length} kinds with ${k.won} of ${k.runs} on other seeds`);
    }).join("; "));
    const title = x.titles[game] ?? game;
    const id = title.toLowerCase().replace(/[^a-z]+/g, "").includes(game.replace(/[^a-z]+/g, "")) ? "" : ` (${game})`;
    return { called: (card) => x.names[card] ?? card, name: `${title}${id}, ${cap(difficulty)}${others ? `, ${acts === 1 ? "one act" : `${acts} acts`}` : ""}${apartOf ? `, on ${listed(builds.map((b) => b.runs[0]!.commit.slice(0, 8)))}` : ""}`, runs, short: shorts.get(k)?.length ?? 0, wins, searches, random, set, why, told, kind, builds };
  });
}

const called = (player: string): string => (player === "strongest" ? "the strongest player" : player === TOLD ? "told" : player === KIND ? "held to its best kind of deck" : `"${player}"`);
const sure = (p: number): string => (p > 0.995 ? "over 99%" : p < 0.005 ? "under 1%" : pc(p));

const VERDICT = { passed: "PASSED", failed: "FAILED", open: "not settled", "too few": "too few runs of a person to say", "not played": "not played yet" } as const;

function winsLine(p: Part): string {
  const all = p.runs.filter((r) => r.won).length;
  const its = p.wins.filter(({ wins: w }) => w.verdict !== "not played").map(({ player, wins: w, first }, i) => {
    const on = w.unplayed === 0 ? "" : ` from ${w.player.starts} of the starts, of which the person won ${w.person.won}`;
    const than = w.verdict === "too few" ? "" : `, ${points(w.more.rate)} points (${points(w.more.low)} to ${points(w.more.high)}), ${sure(w.sure)} sure${i === 0 ? " it wins at least as often" : `: ${VERDICT[w.verdict]}`}`;
    const beside = i === 0 ? "" : `, where ${called(p.wins[0]!.player)} won ${first.won} of ${first.runs}`;
    return `${called(player)} ${w.player.won} of ${w.player.runs} (${rate(w.player)})${beside}${on}${than}`;
  });
  const left = p.runs.filter((r) => r.left).length;
  return `**${p.name}: ${VERDICT[p.wins[0]!.wins.verdict]}.** The person won ${all} of ${p.runs.length}${left === 0 ? "" : ` (${left} of them left before the end)`}; ${its.join("; ")}.`;
}

/** Runs enough to say of a player that it never does a thing, or no oftener than chance does. */
const LOOKED = 20;

const FINDS = {
  few: "too few runs yet",
  scarce: "its offers seldom allowed one",
  none: "it NEVER holds one",
  never: "it NEVER wins with one",
  seldom: "too few to say how it does with one",
  bare: "no drawn cards to set it beside yet",
  finds: "it finds it",
  chance: "not clearly oftener than drawn cards hold one",
  thin: "drawn cards did otherwise on too few starts to say",
} as const;

/**
 * Whether a player wins with decks like the person's, and holds them oftener than chance would. Never holding one and
 * losing with it are two faults, and the second takes as many runs that held one as the first takes runs.
 */
function finds({ found: f, over }: Search, random: Found): keyof typeof FINDS {
  if (f.runs < LOOKED) return "few";
  if (f.like === 0) return f.could < LOOKED ? "scarce" : "none";
  if (f.likeWon === 0) return f.like >= LOOKED && likeFrom(f) >= ENOUGH ? "never" : "seldom";
  if (random.runs < LOOKED) return "bare";
  return over.says === "more" ? "finds" : over.says === "few" ? "thin" : "chance";
}

const TELLS = { yes: "", no: ": so here the measure says NOTHING", few: ", which differ on too few starts to say that the measure tells the two apart" } as const;

function deckLine(p: Part): string {
  // A player held to a kind of deck does not choose one.
  const ran = p.searches.filter((s) => s.found.runs > 0 && s.player !== KIND);
  if (ran.length === 0) return "Their deck: not looked for yet.";
  const its = ran.map((s) => `${called(s.player)} held one like it in ${s.found.like} of ${s.found.runs} runs${s.found.like === 0 ? "" : ` and won ${s.found.likeWon} of those`} (${FINDS[finds(s, p.random)]})`);
  const t = tells(p.set, p.random);
  const looked = p.random.runs >= LOOKED && p.set.runs >= LOOKED;
  const proof = t === null ? "" : ` Cards drawn at random made one in ${p.random.like} of ${p.random.runs}, the person's cards pressed on it in ${p.set.like} of ${p.set.runs}${looked ? TELLS[t] : ""}${p.why === null || p.why.set.runs < LOOKED ? "" : ` (it won ${p.why.set.won} of ${p.why.set.runs} with those, choosing for itself ${p.why.plain.won} of ${p.why.plain.runs})`}.`;
  const met = p.builds.flatMap((b) => passedOver(b.decks, b.arm(armOf(p.wins[0]!.player)))).filter((c) => c.offered >= 10 && c.took / c.offered < 0.1);
  const over = met.length === 0 ? "" : ` It passes over ${met.slice(0, 3).map((c) => `${p.called(c.id)} (took ${c.took} of ${c.offered})`).join(", ")}.`;
  return `Their deck: ${its.join("; ")}.${proof}${over}`;
}

const FAULT = { choosing: "its CHOOSING is at fault, since it can play the deck and does not find it", playing: "its PLAYING is at fault, since it loses with that deck too", unclear: "too close to say whether its choosing or its playing is at fault", few: "they differ on too few starts to say whether its choosing or its playing is at fault" } as const;

/** What the first player won with the person's cards pressed on it, and what choosing for itself from the same starts. */
function whyWords(w: Why): string {
  const of = (f: Found): string => `${f.won} of ${f.runs} (from ${wonFrom(f)} of ${plural(f.starts.size, "start")})`;
  return `with the person's cards pressed on it it won ${of(w.set)}, choosing for itself ${of(w.plain)}: ${FAULT[w.fault]}`;
}

/** Said where the first player does not win as often as the person, and one of the two is at fault. */
function whyLine(p: Part): string | null {
  if (p.why === null || p.why.fault === "unclear" || p.why.fault === "few" || p.why.set.runs < LOOKED || p.wins[0]!.wins.verdict === "passed") return null;
  return `Why: ${whyWords(p.why)}.`;
}

/** The first player's answers to both questions, game by game, before any number. */
function inShort(parts: readonly Part[]): string {
  const list = (ps: readonly Part[]): string => ps.map((p) => p.name).join("; ");
  const say = (all: readonly (readonly [string, readonly Part[]])[]): string => all.filter(([, ps]) => ps.length > 0).map(([what, ps]) => `${what}: ${list(ps)}`).join(". ");
  const wins = (v: Wins["verdict"]): Part[] => parts.filter((p) => p.wins[0]!.wins.verdict === v);
  const looked = parts.filter((p) => p.builds.some((b) => b.decks.length > 0));
  const deck = (...is: (keyof typeof FINDS)[]): Part[] => looked.filter((p) => is.includes(finds(p.searches[0]!, p.random)));
  return `**In short, for ${called(parts[0]!.wins[0]!.player)}.** Does it win as often? ${say([["PASSED", wins("passed")], ["FAILED", wins("failed")], ["Not settled", wins("open")], ["Too few runs of a person to say", wins("too few")]])}. Does it win with a deck like theirs? ${say([["Yes", deck("finds")], ["It NEVER holds one", deck("none")], ["It holds one and NEVER wins with it", deck("never")], ["Not clearly oftener than chance", deck("chance")], ["Too little to say", deck("few", "scarce", "seldom", "bare", "thin")]])}.`;
}

const besideWords = ({ its, plain, apart: a }: Beside): string => `${its.won} of ${its.runs} against ${plain.won} of ${plain.runs} from the same ${plural(a.starts, "start")}, ${a.differ} of which went otherwise${a.says === "few" ? "" : `: ${points(a.more)} points, ${points(a.low)} to ${points(a.high)}`}`;

/** Game by game, whether something laid on the first player helps it. */
function besideLine(what: string, parts: readonly Part[], of: (p: Part) => Beside | null): string | null {
  const its = parts.flatMap((p) => {
    const b = of(p);
    return b === null || b.its.runs < LOOKED ? [] : [{ name: p.name, ...b }];
  });
  if (its.length === 0) return null;
  const say = (how: string, says: Apart["says"]): string[] => {
    const ts = its.filter((t) => t.apart.says === says).sort((a, b) => Math.abs(b.apart.more) - Math.abs(a.apart.more));
    return ts.length === 0 ? [] : [`${how} ${ts.map((t) => `${t.name} (${besideWords(t)}; ${t.by})`).join("; ")}.`];
  };
  return `**${what}** ${[...say("HELPS in", "more"), ...say("HURTS in", "less"), ...say("makes no clear difference in", "alike"), ...say("cannot be judged, since too few starts went otherwise with it, in", "few")].join(" It ")}`;
}

/** The page has room for this many lines. */
const LINES = 25;

export function page(x: Exam): { readonly short: string; readonly more: string } {
  const parts = partsOf(x);
  const played = (p: Part): number => Math.max(...p.wins.map((w) => w.wins.player.runs), 0);
  const [has, not] = [parts.filter((p) => played(p) > 0), parts.filter((p) => played(p) === 0)];
  const together = x.players.slice(0, 1).map((player) => ({ player, w: winsOf(x.sat, parts.flatMap((p) => p.builds.flatMap((b) => b.own(armOf(player))))) })).filter(({ w }) => w.verdict !== "not played");
  const lines = [
    `# The exam of the strongest test player, ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`,
    "",
    `It asks two things wherever a person has played: does the player win at least as often from the same starts on the same build, and does it win with a deck like the ones the person won with. The player is the one each of those builds had: a build made since may hold a better one, and builds that had different ones are judged apart. ${x.players.includes(TOLD) ? `Told: the strongest player, told what each card is worth on that build by a table made from up to ${FIND.runs} quick runs. ` : ""}${x.done.played} of the ${x.done.of} runs it wants are played.`,
    "",
    ...(has.length === 0 ? [] : [`- ${inShort(has)}`]),
    ...[besideLine("Being told what cards are worth", has, (p) => p.told), besideLine("Being held to the game's best kind of deck", has, (p) => p.kind)].flatMap((line) => (line === null ? [] : [`- ${line}`])),
    ...together.map(({ player, w }) => `- **All games together, ${called(player)}:** ${w.player.won} of ${w.player.runs} (each start counted once ${rate(w.player)}) against the person's ${w.person.won} of ${w.person.runs} (${rate(w.person)}): ${points(w.more.rate)} points (${points(w.more.low)} to ${points(w.more.high)})${w.unplayed === 0 ? "" : `; still to play: ${w.unplayed} of the person's ${x.sat.length} starts`}.${parts.length === 1 ? "" : " This adds up games and players that differ much: what holds of one is below."}`),
  ];
  const looked = (p: Part): boolean => p.builds.some((b) => b.decks.length > 0);
  // Too few runs of a person, and nothing played there but the players themselves: one line for all such games.
  const small = has.filter((p) => p.wins[0]!.wins.verdict === "too few" && p.set.runs === 0 && p.random.runs === 0 && p.told === null && p.kind === null);
  for (const p of has.filter((p) => !small.includes(p))) {
    lines.push(`- ${winsLine(p)}`);
    // Where hardly a run is there yet, the first line has said so.
    if (looked(p) && p.searches.some((s) => finds(s, p.random) !== "few")) lines.push(`  - ${deckLine(p)}`);
    const why = whyLine(p);
    if (why !== null) lines.push(`  - ${why}`);
  }
  if (small.length > 0) lines.push(`- Too few runs of a person to say: ${small.map((p) => `${p.name} (the person ${p.runs.filter((r) => r.won).length} of ${p.runs.length}, ${called(p.wins[0]!.player)} ${p.wins[0]!.wins.player.won} of ${p.wins[0]!.wins.player.runs})`).join("; ")}.`);
  if (not.length > 0) lines.push(`- Not played yet: ${not.map((p) => `${p.name} (${p.runs.filter((r) => r.won).length} of ${p.runs.length})`).join("; ")}.`);
  lines.push("", `Left out: ${x.short.length + x.none} runs of under ${PLAYED} actions${x.unread.runs === 0 ? "" : `, ${x.unread.runs} that no player can be set to${x.unread.won === 0 ? "" : ` (the person won ${x.unread.won === x.unread.runs ? (x.unread.runs === 1 ? "it" : "them all") : `${x.unread.won} of them`})`}`}. A run the person left counts as not won. Percentages are 95% intervals. "Like it": it took a third or more of the deck by what its cards did late in the person's run, and stands nearer to all its offers allowed than to blind picking.`);
  const lost = Object.values(x.lost).reduce((s, n) => s + n, 0);
  // A fight that neither side ends is cut off at the sim's last turn: the player stood still in it.
  const cut = has.flatMap((p) => {
    const rows = p.builds.flatMap((b) => [...new Set([...x.players.map(armOf), "random", "set"])].flatMap((arm) => b.every(arm)));
    const n = rows.filter((r) => r.result === "capped").length;
    return n === 0 ? [] : [`${p.name} ${n} of ${rows.length}`];
  });
  const off = [...(cut.length === 0 ? [] : [`Cut off in a fight that would not end, and counted as not won: ${cut.join("; ")}.`]), ...(lost === 0 ? [] : [`${plural(lost, "run")} went on too long or failed and are in no count; more.md says whose.`])];
  if (off.length > 0) lines.push(off.join(" "));
  if (lines.filter((l) => l !== "").length > LINES) lines.push("", "(longer than it should be: name fewer games)");
  return { short: `${lines.join("\n")}\n`, more: moreOf(x, parts) };
}

function moreOf(x: Exam, parts: readonly Part[]): string {
  const name = (id: string): string => x.names[id] ?? id;
  const out: string[] = ["# The exam, the numbers behind the page", ""];
  for (const player of x.players) {
    const w = winsOf(x.sat, parts.flatMap((p) => p.builds.flatMap((b) => b.own(armOf(player)))));
    if (w.verdict !== "not played") out.push(`All games together, ${called(player)}: ${w.player.won} of ${w.player.runs} from ${w.player.starts} starts (each counted once ${rate(w.player)}); the person won ${w.person.won} of those ${w.person.runs} (${rate(w.person)}).`, "");
  }
  for (const p of parts) {
    out.push(`## ${p.name}`, "", `${p.runs.length} runs of a person, ${p.short} left out as hardly played.`, "", "| build | person | player | won | rate |", "|---|---|---|---|---|");
    for (const b of p.builds)
      for (const player of x.players) {
        const w = winsOf(b.runs, b.own(armOf(player)));
        if (w.verdict !== "not played") out.push(`| ${b.name} | ${w.person.won} of ${w.person.runs}${w.person.left === 0 ? "" : `, ${w.person.left} left`} | ${player} | ${w.player.won} of ${w.player.runs} | ${rate(w.player)} |`);
      }
    for (const b of p.builds.filter((b) => b.decks.length > 0)) {
      out.push("", `### ${b.name}: the decks the person won with`, "");
      b.decks.forEach((d, i) => out.push(`${i + 1}. ${[...d.cards].map(([id, c]) => `${name(id)}${c.copies > 1 ? ` x${c.copies}` : ""} ${pc(c.weight)}`).join(", ")}`));
      const kinds = x.tried[b.name] ?? [];
      if (kinds.some((k) => k.runs > 0)) out.push("", `The game's kinds of deck, each tried on seeds of its own: ${kinds.map((k) => `${k.name} ${k.won} of ${k.runs}${k.best ? " (the one it was held to)" : ""}`).join(", ")}.`);
      const arms = [...x.players.map(armOf), "random", "set", "drawn"];
      out.push("", "| cards by | runs | won | given up | like it | won with one | could have been | took of the nearest deck | blind | most |", "|---|---|---|---|---|---|---|---|---|---|");
      for (const arm of arms) {
        const rows = b.arm(arm);
        if (rows.length === 0) {
          if (`${b.name}.${arm}` in x.cannot) out.push(`| ${arm} | cannot be played on this build: ${x.cannot[`${b.name}.${arm}`]!} |`);
          continue;
        }
        const f = foundOf(b.decks, rows);
        const best = rows.map((r) => b.decks.map((d) => likeness(d, r.cards)).sort((a, c) => c.held - a.held)[0]!);
        const mean = (of: (l: (typeof best)[number]) => number): string => pc(best.reduce((s, l) => s + of(l), 0) / best.length);
        out.push(`| ${arm} | ${f.runs} | ${f.won} | ${x.lost[`${b.name}.${arm}`] ?? 0} | ${f.like} | ${f.likeWon} | ${f.could} | ${mean((l) => l.held)} | ${mean((l) => l.blind)} | ${mean((l) => l.most)} |`);
      }
      const met = (rows: readonly KitRow[]): ReadonlyMap<string, CardMet> => new Map(passedOver(b.decks, rows).map((c) => [c.id, c]));
      const [plain, random] = [met(b.arm(armOf(x.players[0]!))), met([...b.arm("random"), ...b.arm("drawn")])];
      if (plain.size > 0) out.push("", "The cards that did a tenth or more of a deck's late play, the most passed over first: how often each was taken when it was offered.", "", "| card | did at most | the player took | at random |", "|---|---|---|---|", ...[...plain.values()].map((c) => `| ${name(c.id)} | ${pc(c.weight)} | ${c.took} of ${c.offered} | ${random.has(c.id) ? `${random.get(c.id)!.took} of ${random.get(c.id)!.offered}` : ""} |`));
    }
    const luck = ({ p }: Apart): string => `The chance that luck alone sets the two so far apart: ${p < 0.01 ? "under 1%" : pc(p)}.`;
    if (p.why !== null) out.push("", `${cap(whyWords(p.why))}. ${luck(p.why.apart)}`);
    for (const [player, b] of [[TOLD, p.told], [KIND, p.kind]] as const) if (b !== null) out.push("", `${cap(called(player))}, beside ${called(x.players[0]!)}: ${besideWords(b)}; ${b.by}. ${luck(b.apart)}`);
    out.push("");
  }
  return `${out.join("\n")}\n`;
}
