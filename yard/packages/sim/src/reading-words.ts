// A reading in words: the page a game's builders read, at most ten plain lines under a title (reading.ts makes the
// facts). Every line says how many runs it rests on and how sure it is, in names a player sees. What is not sure enough
// says so or is left out, and no line says again what another has said.

import type { Broken, Came, Cards, Count, Decks, End, Facts, Held, Measure, PlayerFacts, Who } from "./reading.ts";
import { HANGS, fisher, holm, room, sureOf } from "./reading.ts";

/** The most lines a page has. */
export const MOST_LINES = 10;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-12-22" as "22 December 2026". */
export function dayOf(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m! - 1]} ${y}`;
}

const short = (commit: string): string => commit.slice(0, 9);
const list = (xs: readonly string[], last = "and"): string => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${last} ${xs.at(-1)!}`);
const capital = (s: string): string => s.slice(0, 1).toUpperCase() + s.slice(1);
const runs = (n: number): string => (n === 1 ? "1 run" : `${n} runs`);
const share = (c: Count): string => `${c.won} of ${c.runs}`;
const PLAYER: Readonly<Record<Who, string>> = { strongest: "the strongest test player", habits: "the player with a person's habits" };

/** "so 38 to 58 in 100": the room the count leaves. */
function between(c: Count): string {
  const [lo, hi] = room(c).map((x) => Math.round(100 * x)) as [number, number];
  return lo === 0 ? `so ${hi} in 100 at most` : hi === 100 ? `so ${lo} in 100 at least` : `so ${lo} to ${hi} in 100`;
}

const TIER: Readonly<Record<string, string>> = { boss: "boss", elite: "hard fight" };
const fightAt = (e: Pick<End, "act" | "name" | "tier">): string => (e.name === "" ? `Act ${e.act} between fights` : `${e.name} (Act ${e.act}${TIER[e.tier] === undefined ? "" : `'s ${TIER[e.tier]}`})`);

/** Where the lost runs ended: by act, then the fight that ended the most, where one stands out. */
function endsOf(p: PlayerFacts, before: PlayerFacts | undefined): string {
  const lost = p.runs - p.won;
  if (lost === 0) return "";
  const acts = p.acts.filter((a) => a.lost > 0);
  const byAct = acts.length === 1 ? `${lost === 1 ? "The lost one ended" : `All ${lost} lost ones ended`} in Act ${acts[0]!.act}` : `The lost ones ended in ${list(acts.map((a) => `Act ${a.act} (${a.lost})`))}`;
  const [top, second] = p.ends;
  const few = top!.lost < 3 || (second !== undefined && second.lost > 0.8 * top!.lost);
  if (few && lost < 3) return `${byAct}, at ${list(p.ends.map(fightAt))}.`;
  if (few && top!.lost < 3) return `${byAct}, and no fight ended more than ${top!.lost}.`;
  if (few) return `${byAct}, and no one fight ended many more than the rest: ${top!.lost} at ${fightAt(top!)} is the most.`;
  const same = before?.ends[0]?.case === top!.case && before.ends[0].act === top!.act;
  return `${byAct}. ${same ? `${top!.name} again` : fightAt(top!)} ended the most, ${top!.lost}, mostly met with about ${top!.hpIn} of ${top!.maxHp} health.`;
}

function playerLine(p: PlayerFacts, before: PlayerFacts | undefined): string {
  const lost = p.runs - p.won;
  const count = lost === 0 ? `all ${runs(p.runs)}` : p.won === 0 ? `none of ${runs(p.runs)}` : `${share(p)} runs`;
  const wins = `${capital(PLAYER[p.who])} won ${count}, ${between(p)}`;
  if (before === undefined) return `${wins}. ${endsOf(p, before)}`.trim();
  const s = sureOf(fisher(p, before));
  const against = s === "close" ? "too close to call whether the habits cost it wins" : `${p.won * before.runs < before.won * p.runs ? "fewer" : "more"} than without them (${s})`;
  return `${wins}; ${against}. ${endsOf(p, before)}`.trim();
}

function brokenLine(b: Broken): string {
  const where = b.fight !== null ? ` in ${b.fight}${b.act === null ? "" : ` (Act ${b.act})`}` : b.act === null ? "" : ` in Act ${b.act}`;
  const seed = b.seed === null ? "" : ` Seed ${b.seed} shows it.`;
  if (b.how === "refused") return `BROKEN: ${PLAYER[b.who]} cannot play this build at all: ${b.why}.`;
  if (b.how === "endless") return `BROKEN: ${runs(b.runs)} never ended${where}.${seed}`;
  if (b.how === "hung") return `PERHAPS BROKEN: ${runs(b.runs)} ${b.runs === 1 ? "was" : "were"} still going after ${b.why}, over ${HANGS} times what most take: a fight with no end, or a very slow one.${seed}`;
  return `BROKEN: ${runs(b.runs)} stopped with an error${where}: ${b.why}.${seed}`;
}

/** One side of a comparison: its wins, or how far it got where hardly any run is won. */
const cameTo = (by: Measure, c: Came): string => (by === "far" ? `${c.fights} fights won a run in ${runs(c.runs)}` : `${share(c)}`);

const sum = (cs: readonly Came[]): Came => {
  const n = cs.reduce((s, c) => s + c.runs, 0);
  return { won: cs.reduce((s, c) => s + c.won, 0), runs: n, fights: Math.round((10 * cs.reduce((s, c) => s + c.fights * c.runs, 0)) / Math.max(1, n)) / 10 };
};

const played = (who: Who): string => (who === "strongest" ? "" : ", played with a person's habits");

/** The fewest runs of each kind of deck, of each side of a card, and of won runs whose decks are looked at, that are worth a word. */
const ENOUGH = { deck: 12, card: 4, winners: 5 } as const;
const enoughDecks = (d: Decks | null): d is Decks => d !== null && d.tried.length > 1 && d.tried.every((t) => t.runs >= ENOUGH.deck);
const enoughCards = (c: Cards | null): Cards | null => {
  const tried = (c?.tried ?? []).filter((x) => Math.min(x.always.runs, x.never.runs) >= ENOUGH.card);
  return c === null || tried.length === 0 ? null : { ...c, tried };
};

function deckLines(d: Decks): string[] {
  const missing = d.unmarked.length === 0 ? "" : ` No card's data says it is ${list(d.unmarked, "or")}, so ${d.unmarked.length === 1 ? "that deck was" : "those decks were"} not tried.`;
  const each = d.tried.map((t) => `${t.name} ${cameTo(d.by, t)}`).join(", ");
  const all = sum(d.tried);
  if (d.by === "none") return [`Every kind of deck wins${played(d.who)}: ${each}. Which cards it goes for hardly matters.${missing}`];
  const [first, last] = [d.tried[0]!, d.tried.at(-1)!];
  const [best, worst] = [sureOf(d.best), sureOf(d.worst)];
  const none = all.won === 0 ? " None of them won a run." : "";
  if (best === "close" && worst === "close") return [`No kind of deck stands out${played(d.who)}: ${each} (too close to call).${none}${missing}`];
  const rest = (name: string): string => cameTo(d.by, sum(d.tried.filter((t) => t.name !== name)));
  const out: string[] = [];
  if (best !== "close") out.push(`The ${first.name} deck ${d.by === "far" ? "gets furthest" : "wins most"}${played(d.who)}: runs that took every ${first.name} card came to ${cameTo(d.by, first)}, the other kinds to ${rest(first.name)} (${best}).${none}`);
  if (worst !== "close") out.push(`The ${last.name} deck ${last.won === 0 && d.by === "won" ? "never wins" : d.by === "far" ? "gets least far" : "wins least"}: ${cameTo(d.by, last)}${best === "close" ? `, the other kinds ${rest(last.name)}` : ""} (${worst}).${best === "close" ? none : ""}`);
  return out.map((l, i) => (i === out.length - 1 ? `${l}${missing}` : l));
}

function heldLine(h: Held): string {
  const sure = h.cards.filter((c) => sureOf(c.p) !== "close").slice(0, 2);
  if (h.losses === 0) return `The ${h.wins} winning decks had these from Act 1 most often: ${list([...h.cards].sort((a, b) => b.wins - a.wins).slice(0, 3).map((c) => `${c.name} (${c.wins})`))}. No run got past Act 1 and lost, so nothing says they are why.`;
  if (sure.length > 0) return `What decks took in Act 1 tells the winners apart: ${sure.map((c) => `${c.name} was in ${c.wins} of ${h.wins} that won and ${c.losses} of ${h.losses} that got as far and lost (${sureOf(c.p)})`).join("; ")}.`;
  const most = [...h.cards].sort((a, b) => b.wins - a.wins).slice(0, 3);
  return `Winning decks took ${list(most.map((c) => `${c.name} (${c.wins} of ${h.wins})`))} in Act 1, and decks that got as far and lost took them about as often (too close to call).`;
}

function cardLines(c: Cards): string[] {
  if (c.by === "none") return [];
  const told = (x: Cards["tried"][number]): string => `runs that met it came to ${cameTo(c.by, x.always)} when they always took it and ${cameTo(c.by, x.never)} when they never did`;
  const better = c.tried.filter((x) => sureOf(x.p) !== "close" && ahead(c.by, x) > 0);
  const worse = c.tried.filter((x) => sureOf(x.p) !== "close" && ahead(c.by, x) < 0).reverse();
  const more = (xs: typeof better): string => (xs.length < 2 ? "" : ` Next: ${list(xs.slice(1, 3).map((x) => `${x.name} (${x.always.won} of ${x.always.runs} against ${x.never.won} of ${x.never.runs}, ${sureOf(x.p)})`))}.`);
  const out: string[] = [];
  if (better[0] !== undefined) out.push(`Nobody should pass ${better[0].name}: ${told(better[0])} (${sureOf(better[0].p)}).${more(better)}`);
  if (worse[0] !== undefined) out.push(`Nobody should take ${worse[0].name}: ${told(worse[0])} (${sureOf(worse[0].p)}).${more(worse)}`);
  if (out.length > 0) return out;
  const near = [...c.tried].sort((a, b) => a.p - b.p)[0]!;
  return [`No card is one to always take or always leave: of ${c.pool} cards, the ${c.tried.length} that looked best and worst were tried again, and ${near.name} came nearest (${cameTo(c.by, near.always)} taken, ${cameTo(c.by, near.never)} left; too close to call).`];
}

const ahead = (by: Measure, x: { readonly always: Came; readonly never: Came }): number => (by === "far" ? x.always.fights - x.never.fights : x.always.won * x.never.runs - x.never.won * x.always.runs);

/** What moved since the last build read: each player's wins, and the one fight whose share of the runs moved most. */
export function changes(now: Facts, last: Facts): string {
  const both = now.players.flatMap((p) => {
    const was = last.players.find((q) => q.who === p.who);
    return was === undefined ? [] : [{ p, was }];
  });
  type Moved = { readonly text: string; readonly p: number };
  const wins = both.map(({ p, was }): Moved => ({ text: `${PLAYER[p.who]} wins ${p.won * was.runs > was.won * p.runs ? "more" : "less"}, ${share(p)} against ${share(was)}`, p: fisher(p, was) }));
  const fights = both.flatMap(({ p, was }) =>
    [...new Map([...p.ends, ...was.ends].map((e) => [`${e.act} ${e.case}`, e])).values()].map((e): Moved => {
      const at = (q: PlayerFacts): Count => ({ won: q.ends.find((x) => x.act === e.act && x.case === e.case)?.lost ?? 0, runs: q.runs });
      const [a, b] = [at(p), at(was)];
      return { text: `${fightAt(e)} ends ${a.won * b.runs > b.won * a.runs ? "more" : "fewer"} runs of ${PLAYER[p.who]}, ${share(a)} against ${share(b)}`, p: fisher(a, b) };
    }),
  );
  const sure = (ms: readonly Moved[], most: number): string[] => {
    const ps = holm(ms.map((m) => m.p));
    return ms
      .map((m, i) => ({ ...m, p: ps[i]! }))
      .filter((m) => sureOf(m.p) !== "close")
      .sort((a, b) => a.p - b.p)
      .slice(0, most)
      .map((m) => `${m.text} (${sureOf(m.p)})`);
  };
  const deck = (d: Decks | null): string | null => (d !== null && d.tried.length > 1 && sureOf(d.best) !== "close" ? d.tried[0]!.name : null);
  const [is, wasDeck] = [deck(now.decks), deck(last.decks)];
  const said = [...sure(wins, 2), ...sure(fights, 1), ...(is !== null && wasDeck !== null && is !== wasDeck ? [`the best deck was ${wasDeck}`] : [])];
  const mended = last.broken.length > 0 && now.broken.length === 0 ? ["the runs that broke no longer do"] : [];
  const other = now.kit === last.kit && (now.pilot?.quick ?? false) === (last.pilot?.quick ?? false) ? "" : " The test players have changed since too, so some of it may be them.";
  const since = `Since the last build read (${short(last.commit)}, of ${dayOf(last.built)}): `;
  if (both.length === 0) return `${since}no player played both, so nothing can be compared.`;
  if (said.length + mended.length === 0) return `${since}nothing moved enough to call. ${both.map(({ p, was }) => `${capital(PLAYER[p.who])} won ${share(p)} runs, and ${share(was)} then`).join("; ")}.`;
  return `${since}${[...said, ...mended].join("; ")}.${said.length === 0 ? "" : other}`;
}

/** What the players left out to be quick, and what that did on the runs played both ways. */
const quickly = (p: Facts["pilot"]): string => (p?.quick ? ` To fit more runs in, both players skip playing ahead between fights, which takes ${Math.round(p.times)} times as long: on ${runs(p.runs)} played both ways, skipping it lost ${p.strongestAlone} and won ${p.quickAlone}.` : "");

/** How the page was read, and what its two words mean. */
function howLine(f: Facts, last: Facts | null): string {
  const habits = f.players.some((p) => p.who === "habits") ? " The player with habits is the strongest one made to choose as people do: it improves cards rather than rest, and takes the hard fight and every gift." : "";
  const given = f.givenUp === 0 ? "" : `; ${f.givenUp} more ${f.givenUp === 1 ? "was" : "were"} given up as too slow`;
  return `How: ${runs(f.runs)} on Hard in ${f.minutes} ${f.minutes === 1 ? "minute" : "minutes"}${given}.${quickly(f.pilot)}${habits} "Sure" is something luck does less than once in 1000, "likely" less than once in 20.${last === null ? " This is the first reading of this game." : ""}`;
}

export function lines(f: Facts, last: Facts | null): string[] {
  const broken = f.broken.slice(0, 2).map(brokenLine);
  if (f.runs === 0) return [...broken, "No run of this build came to an end, so there is nothing else to say about it."];
  const strongest = f.players.find((p) => p.who === "strongest");
  const cards = enoughCards(f.cards);
  const decks = enoughDecks(f.decks) ? deckLines(f.decks) : f.held === null || f.held.wins < ENOUGH.winners || f.held.cards.length === 0 ? [] : [heldLine(f.held)];
  const few = decks.length === 0 && cards === null ? ["There was no time for enough runs to compare kinds of deck, or single cards."] : [];
  return [
    ...broken,
    ...f.players.map((p) => playerLine(p, p.who === "strongest" ? undefined : strongest)),
    ...(f.without.length === 0 ? [] : [`${capital(list(f.without.map((w) => PLAYER[w])))} cannot play this game yet, which is no fault of the build.`]),
    ...decks,
    ...(cards === null ? [] : cardLines(cards)),
    ...few,
    ...(last === null ? [] : [changes(f, last)]),
    howLine(f, last),
  ].slice(0, MOST_LINES);
}

export function page(f: Facts, last: Facts | null): string {
  return `# ${f.title}: the build of ${dayOf(f.built)} (${short(f.commit)}), read on ${dayOf(f.read)}\n\n${lines(f, last)
    .map((l) => `- ${l}\n`)
    .join("")}`;
}
