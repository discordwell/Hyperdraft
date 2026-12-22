// A reading in words: the page a game's builders read, at most ten plain lines under a title (reading.ts makes the
// facts). Every line says how many runs it rests on and how sure it is, in names a player sees. What is not sure enough
// says so or is left out, and no line says again what another has said.

import type { Before, Blinds, Broken, Came, Cards, Cost, Count, DeckFacts, Decks, End, Facts, Held, Measure, Pairs, Picks, PlayerFacts, Since, Stands, Who } from "./reading.ts";
import { ALIKE, costApart, fisher, holm, room, sureOf } from "./reading.ts";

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
  const beat = top!.hpWon === null ? "" : `, those that won it with about ${top!.hpWon}`;
  return `${byAct}. ${same ? `${top!.name} again` : fightAt(top!)} ended the most, ${top!.lost} of the ${top!.met} that met it: they came with about ${top!.hpIn} of ${top!.maxHp} health${beat}.`;
}

/** Runs given up are the long ones, so where they are more than one in twenty the count beside them is not a fair one. */
const unfinished = (p: PlayerFacts): string => (20 * p.unfinished <= p.runs + p.unfinished ? "" : ` (${p.unfinished} long ${p.unfinished === 1 ? "run was" : "runs were"} not finished${p.mostlyWon ? `, ${p.unfinished === 1 ? "likely a win" : "most of them likely wins"}` : ", so the true share may differ"})`);

/** The fewest runs of a player that are worth more than their number. */
const FEW = 20;

function playerLine(p: PlayerFacts, before: PlayerFacts | undefined): string {
  if (p.runs < FEW) return `${capital(PLAYER[p.who])} played only ${runs(p.runs)}, too few to say anything of it.`;
  const lost = p.runs - p.won;
  const count = lost === 0 ? `all ${runs(p.runs)}` : p.won === 0 ? `none of ${runs(p.runs)}` : `${share(p)} runs`;
  const wins = `${capital(PLAYER[p.who])} won ${count}, ${between(p)}`;
  if (before === undefined || before.runs < FEW) return `${wins}${unfinished(p)}. ${endsOf(p, before)}`.trim();
  const s = sureOf(fisher(p, before));
  const against = s === "close" ? "too close to call whether the habits cost it wins" : `${p.won * before.runs < before.won * p.runs ? "fewer" : "more"} than without them (${s})`;
  return `${wins}${unfinished(p)}; ${against}. ${endsOf(p, before)}`.trim();
}

function brokenLine(b: Broken): string {
  const where = b.fight !== null ? ` in ${b.fight}${b.act === null ? "" : ` (Act ${b.act})`}` : b.act === null ? "" : ` in Act ${b.act}`;
  const seed = b.seed === null ? "" : ` Seed ${b.seed} shows it.`;
  if (b.how === "refused") return `BROKEN: ${PLAYER[b.who]} cannot play this build at all: ${b.why}.`;
  if (b.how === "endless") return `BROKEN: ${runs(b.runs)} never ended${where}.${seed}`;
  return `BROKEN: ${runs(b.runs)} stopped with an error${where}: ${b.why}.${seed}`;
}

/** One side of a comparison: its wins, or how far it got where hardly any run is won. */
const cameTo = (by: Measure, c: Came): string => (by === "far" ? `${c.fights} fights won a run in ${runs(c.runs)}` : `${share(c)}`);

/** The fewest runs of each kind of deck, of each side of a card, and of won runs whose decks are looked at, that are worth a word. */
const ENOUGH = { deck: 12, card: 4, winners: 5 } as const;
const enoughDecks = (d: Decks | null): d is Decks => d !== null && d.tried.length > 1 && d.tried.every((t) => t.runs >= ENOUGH.deck);
const enoughCards = (c: Cards | null): Cards | null => {
  const tried = (c?.tried ?? []).filter((x) => Math.min(x.always.runs, x.never.runs) >= ENOUGH.card);
  return c === null || tried.length === 0 ? null : { ...c, tried };
};

/** Kinds of deck that must win. Asked for on 2026-12-22: each kind forced in every reading, how often it wins, and three must. */
const BAR = 3;

const NUMBER = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const number = (n: number): string => NUMBER[n] ?? String(n);

/** Each kind of deck, forced, and how many of them win. */
function deckLine(d: Decks): string {
  const each = `Each kind of deck forced, its cards always taken and the other kinds' never: ${list(d.tried.map((t) => `${t.name} ${share(t)}`))}; the player's own choice of deck ${share(d.own)}.`;
  if (d.own.won + d.tried.reduce((s, t) => s + t.won, 0) === 0) return `${each} So no kind wins yet; the bar is ${number(BAR)}.`;
  /** Where few runs are won, how far a deck got is what says it does better or worse. */
  const few = d.by === "far";
  const which = (ts: readonly DeckFacts[]): string => {
    const names = list(ts.map((t) => `${t.name} (${few ? `${t.fights}, ` : ""}${sureOf(t.p)})`));
    return few ? ` By fights won in a run, ${names}` : ` ${capital(names)}`;
  };
  const its = few ? `the ${d.own.fights} of its own choice` : "the player's own choice";
  const are = (s: Stands): DeckFacts[] => d.tried.filter((t) => t.stands === s);
  const [win, short, unclear, better] = [[...are("better"), ...are("wins")], are("short"), are("unclear"), are("better")];
  const said = `${capital(number(win.length))} of ${number(d.tried.length)} ${win.length === 1 ? "wins" : "win"} about as often as that or more; the bar is ${number(BAR)}.`;
  const than = better.length === 0 ? "" : `${which(better)} ${better.length === 1 ? "does" : "do"} better than ${its}.`;
  const falls = short.length === 0 ? "" : `${which(short)} ${short.length === 1 ? "falls" : "fall"} short${few ? ` of ${its}` : ""}.`;
  const may = unclear.length === 0 ? "" : ` ${capital(list(unclear.map((t) => t.name)))} may fall short, too few runs to tell.`;
  return `${each} ${said}${than}${falls}${may}${few ? " So few runs are won that this is a first sign and no more." : ""}`;
}

/** What the player's own picks are worth beside cards drawn at random. */
function picksLine(p: Picks): string {
  const sides = `${cameTo(p.by, p.own)} with its own picks, ${cameTo(p.by, p.drawn)} with cards drawn at random`;
  if (p.by === "none") return `The strongest test player wins whatever it takes: ${sides}.`;
  const s = sureOf(p.p);
  if (s === "close") return `Choosing its cards well earned the strongest test player nothing that shows: ${sides} (too close to call).`;
  return aheadOf(p.by, p.own, p.drawn) > 0 ? `Choosing cards matters: the strongest test player came to ${sides} (${s}).` : `The strongest test player chooses its cards worse than luck does: ${sides} (${s}).`;
}

/** At most this many fights won a run, either way, is a card that costs nothing. */
const NOTHING = 0.75;

/** What it costs a deck to add a card nobody chose. */
function blindLine(b: Blinds): string {
  const paid = b.paid ? " Passing pays something in this build, and that is counted in." : "";
  const how = `in ${runs(b.runs)} where taking a random card or passing was a roll`;
  const [helps, costs] = [1, -1].map((sign) => b.acts.filter((a) => sureOf(a.p) !== "close" && a.more * sign > 0).map((a) => `Act ${a.act} (${Math.abs(a.more)} fights won a run ${sign > 0 ? "more" : "fewer"} than passing, ${sureOf(a.p)})`)) as [string[], string[]];
  const still = b.acts.filter((a) => sureOf(a.p) === "close").map((a) => `Act ${a.act}`);
  if (helps.length + costs.length > 0) {
    const parts = [...(helps.length > 0 ? [`helps in ${list(helps)}`] : []), ...(costs.length > 0 ? [`costs in ${list(costs)}`] : []), ...(still.length > 0 ? [`does nothing that shows in ${list(still)}`] : [])];
    return `A card nobody chose ${list(parts)}, ${how}.${costs.length === 0 ? " So passing saves the deck nothing here." : ""}${paid}`;
  }
  const most = Math.max(...b.acts.flatMap((a) => [Math.abs(a.low), Math.abs(a.high)]));
  if (most > NOTHING) return `Whether a card nobody chose costs the deck anything is too close to call, ${how}.${paid}`;
  return `Adding a card nobody chose costs nothing: ${how}, it changed the fights won by ${tenths(most)} a run at most, in any act. So passing saves the deck nothing here.${paid}`;
}
const tenths = (x: number): string => (Math.ceil(x * 10) / 10).toString();

function heldLine(h: Held): string {
  const sure = h.cards.filter((c) => sureOf(c.p) !== "close").slice(0, 2);
  if (h.losses === 0) return `The ${h.wins} winning decks had these from Act 1 most often: ${list([...h.cards].sort((a, b) => b.wins - a.wins).slice(0, 3).map((c) => `${c.name} (${c.wins})`))}. No run got past Act 1 and lost, so nothing says they are why.`;
  if (sure.length > 0) return `What decks took in Act 1 tells the winners apart: ${sure.map((c) => `${c.name} was in ${c.wins} of ${h.wins} that won and ${c.losses} of ${h.losses} that got as far and lost (${sureOf(c.p)})`).join("; ")}.`;
  const most = [...h.cards].sort((a, b) => b.wins - a.wins).slice(0, 3);
  return `Winning decks took ${list(most.map((c) => `${c.name} (${c.wins} of ${h.wins})`))} in Act 1, and decks that got as far and lost took them about as often (too close to call).`;
}

function cardLines(c: Cards): string[] {
  if (c.by === "none") return [];
  const none = `No card of the ${c.pool} stands out, for good or bad: too few runs to say that none does.`;
  const told = (x: Cards["tried"][number]): string => `runs that met it came to ${cameTo(c.by, x.always)} when they always took it and ${cameTo(c.by, x.never)} when they never did`;
  const better = c.tried.filter((x) => sureOf(x.p) !== "close" && ahead(c.by, x) > 0);
  const worse = c.tried.filter((x) => sureOf(x.p) !== "close" && ahead(c.by, x) < 0).reverse();
  const more = (xs: typeof better): string => (xs.length < 2 ? "" : ` Next: ${list(xs.slice(1, 3).map((x) => `${x.name} (${x.always.won} of ${x.always.runs} against ${x.never.won} of ${x.never.runs}, ${sureOf(x.p)})`))}.`);
  const out: string[] = [];
  if (better[0] !== undefined) out.push(`Nobody should pass ${better[0].name}: ${told(better[0])} (${sureOf(better[0].p)}).${more(better)}`);
  if (worse[0] !== undefined) out.push(`Nobody should take ${worse[0].name}: ${told(worse[0])} (${sureOf(worse[0].p)}).${more(worse)}`);
  return out.length > 0 ? out : [none];
}

const aheadOf = (by: Measure, a: Came, b: Came): number => (by === "far" ? a.fights - b.fights : a.won * b.runs - b.won * a.runs);
const ahead = (by: Measure, x: { readonly always: Came; readonly never: Came }): number => aheadOf(by, x.always, x.never);

const NTH = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];

/** Health a fight costs more or less that is worth a word: a surer thing can still be too small to matter. */
const FELT = 2;

/** How many things one player's line of what changed names. */
const NAMED = 3;

/** How many acts a whole run has: a won one went through them all. Null where nobody won. */
const whole = (ps: readonly PlayerFacts[]): number | null => ps.reduce((n: number | null, p) => (p.won === 0 ? n : Math.max(n ?? 0, p.acts.length)), null);

/** The build before, as a line names it. */
const theBuildBefore = (was: Before): string => `the build before (${short(was.commit)}, of ${dayOf(was.built)})`;

/** That the build before was read with its players in another form, and what they came to on the same seeds: a reader has both pages and would set the two counts side by side. */
function otherFormLine(unlike: Since["unlike"], quick: boolean): string {
  const its = unlike.filter((u) => u.now.runs >= FEW);
  if (its.length === 0) return "";
  const then = its[0]!.quick;
  const how = then === quick ? "with an earlier version of these players" : then ? "with players that skipped playing ahead between fights, which these do" : "with players that also played ahead between fights, which these skip";
  return ` The page of that build was made ${how}, so its counts are not to be set beside these: on the same seeds ${list(its.map((u) => `${PLAYER[u.who!]} won ${share(u.then)} there and ${u.now.won} here`))}.`;
}

/**
 * What the last change did to how often runs are won and how far they get, told run by run: each run stands beside the one
 * the same player played on the same seed of the build before, which settles it with far fewer runs than two counts need.
 * Null: too few such runs.
 */
function sinceLine(since: Since, was: Before, quick: boolean): string | null {
  const unlike = otherFormLine(since.unlike, quick);
  const all = since.like[0];
  if (all === undefined || all.now.runs < FEW) return unlike === "" ? null : `Too few runs of ${theBuildBefore(was)} were played the way this one's were to say what changed.${unlike}`;
  const longer = since.acts !== null && since.acts.now !== since.acts.then ? since.acts : null;
  /** Where a run has an act more, it wins more fights and gets no further. */
  const far = (p: Pairs): number => (longer === null ? p.pFights : 1);
  const called = (p: number): boolean => sureOf(p) !== "close";
  const [won, fights] = holm([all.pWon, far(all)]) as [number, number];
  const each = since.like.filter((p) => p.who !== null && p.now.runs >= FEW);
  const alone = holm(each.flatMap((p) => [p.pWon, far(p)]));
  const own = each.map((p, i) => ({ p, sure: Math.min(alone[2 * i]!, alone[2 * i + 1]!) }));
  const moved = called(won) || called(fights) ? [] : own.filter((o) => called(o.sure));
  const verdict = called(won)
    ? `${all.onlyNow > all.onlyThen ? "Easier" : "Harder"} than ${theBuildBefore(was)}, ${sureOf(won)}`
    : called(fights)
      ? `Runs get ${all.now.fights > all.then.fights ? "further" : "less far"} than in ${theBuildBefore(was)}, ${sureOf(fights)}`
      : moved.length > 0
        ? `Since ${theBuildBefore(was)} it changed for ${list(moved.map((o) => PLAYER[o.p.who!]))} alone, ${sureOf(Math.max(...moved.map((o) => o.sure)))}`
        : `Nothing moved enough to call since ${theBuildBefore(was)}`;
  const counts = `of ${runs(all.now.runs)} played on both with the same seeds, ${all.onlyThen || "none"} were won only there and ${all.onlyNow || "none"} only here`;
  const further = longer === null ? `, and a run wins ${all.now.fights} fights where it won ${all.then.fights}` : `. A whole run is ${longer.now} acts now, and was ${longer.then}`;
  const theirs = own.map(({ p }) => `${PLAYER[p.who!]} won ${share(p.now)} where it had won ${p.then.won}${moved.length > 0 && longer === null ? ` (${p.now.fights} fights a run, and ${p.then.fights} then)` : ""}`);
  return `${verdict}${was.drawn === null ? "" : DRAWN}: ${counts}${further}.${theirs.length === 0 ? "" : ` ${capital(list(theirs))}.`}${unlike}`;
}

const DRAWN = ", with cards drawn at random in both, because the game's own list of what its cards are worth to a test player changed too, and one that wins more may only be choosing better";

/**
 * What the last change did, a line for each player it moved: its wins, the acts its runs end in, what a fight costs it,
 * and the fights that end them. The wins are told run by run where the page before kept its runs (`sinceLine`), and by the
 * two counts where it did not.
 */
export function changes(now: Facts, was: Before): string[] {
  const told = was.since ? sinceLine(was.since, was, now.pilot?.quick ?? false) : null;
  const both = (was.drawn ?? now.players).flatMap((p) => was.players.filter((q) => q.who === p.who && Math.min(p.runs, q.runs) >= FEW).map((q) => ({ p, q })));
  const mended = was.broke > 0 && now.broken.length === 0 ? " The runs that broke there no longer do." : "";
  if (both.length === 0) return told === null ? [] : [`${told}${mended}`];
  const since = `${theBuildBefore(was)}${was.drawn === null ? "" : DRAWN}`;
  const [long, longThen] = [whole(was.drawn ?? now.players), whole(was.players)];
  const grown = long !== null && longThen !== null && long !== longThen ? `a whole run is ${long} acts now, and was ${longThen}` : "";
  /** In an act only one of the builds has, nobody could die in the other. */
  const acted = grown === "" ? Infinity : Math.min(long!, longThen!);
  type Moved = { readonly who: Who; readonly kind: "wins" | "act" | "cost" | "end"; readonly act: number; readonly text: string; readonly p: number };
  const wins = (told === null ? both : []).map(({ p, q }): Moved => ({ who: p.who, kind: "wins", act: 0, text: `wins ${p.won * q.runs > q.won * p.runs ? "more" : "less"}, ${share(p)} runs against ${share(q)}`, p: fisher(p, q) }));
  const rest = both.flatMap(({ p, q }): Moved[] => {
    const lostIn = (x: PlayerFacts, act: number): Count => ({ won: x.acts.find((a) => a.act === act)?.lost ?? 0, runs: x.runs });
    /** Of the runs that met it: a fight that fewer runs come to ends fewer, and is no easier. */
    const lostAt = (x: PlayerFacts, e: End): Count | null => {
      const its = x.ends.find((y) => y.act === e.act && y.case === e.case);
      return its === undefined ? null : { won: its.lost, runs: its.met };
    };
    const more = (a: Count, b: Count): string => (a.won * b.runs > b.won * a.runs ? "more" : "less");
    const acts = [...new Set([...p.acts, ...q.acts].map((a) => a.act))].filter((act) => act <= acted).map((act): Moved => {
      const [a, b] = [lostIn(p, act), lostIn(q, act)];
      return { who: p.who, kind: "act", act, text: `dies ${more(a, b)} in Act ${act}, ${share(a)} runs against ${share(b)}`, p: fisher(a, b) };
    });
    const costs = p.costs.flatMap((c): Moved[] => {
      const then = q.costs.find((x) => x.act === c.act && x.nth === c.nth);
      const enough = (x: Cost | undefined): x is Cost => x !== undefined && x.runs >= FEW;
      return enough(c) && enough(then) && Math.abs(c.mean - then.mean) >= FELT && NTH[c.nth - 1] !== undefined ? [{ who: p.who, kind: "cost", act: c.act, text: `loses ${Math.round(c.mean)} health in the ${NTH[c.nth - 1]} fight of Act ${c.act}, against ${Math.round(then.mean)}`, p: costApart(c, then) }] : [];
    });
    const ends = [...new Map([...p.ends, ...q.ends].filter((e) => e.name !== "" && e.act <= acted).map((e) => [`${e.act} ${e.case}`, e])).values()].flatMap((e): Moved[] => {
      const [a, b] = [lostAt(p, e), lostAt(q, e)];
      return a === null || b === null ? [] : [{ who: p.who, kind: "end", act: e.act, text: `is ended ${more(a, b)} by ${fightAt(e)}, ${share(a)} runs that met it against ${share(b)}`, p: fisher(a, b) }];
    });
    return [...acts, ...costs, ...ends];
  });
  // Half of the one-in-twenty goes to the wins, which matter most, and half to everything else.
  const ps = holm(rest.map((m) => m.p));
  const moved = [...wins.map((m) => ({ ...m, p: Math.min(1, 2 * wins.length * m.p) })), ...rest.map((m, i) => ({ ...m, p: Math.min(1, 2 * ps[i]!) }))].filter((m) => sureOf(m.p) !== "close");
  const out = both.flatMap(({ p }): string[] => {
    const its = (kind: Moved["kind"], most: number): Moved[] => moved.filter((m) => m.who === p.who && m.kind === kind).sort((a, b) => a.p - b.p).slice(0, most);
    const acts = its("act", 2);
    const named = [...its("wins", 1), ...acts, ...its("cost", 1), ...its("end", 1).filter((e) => !acts.some((a) => a.act === e.act))].slice(0, NAMED);
    return named.length === 0 ? [] : [`${capital(PLAYER[p.who])} ${named.map((m) => `${m.text} (${sureOf(m.p)})`).join("; ")}`];
  });
  if (told !== null) return [`${told}${mended}`, ...out.map((l) => `${l}.`)];
  if (out.length > 0) return out.map((l, i) => `${i === 0 ? `Since ${since}: ${grown === "" ? "" : `${grown}; `}${l.slice(0, 1).toLowerCase()}${l.slice(1)}` : l}.${i === out.length - 1 ? mended : ""}`);
  return [`${grown === "" ? `Nothing moved enough to call since ${since}` : `Since ${since} ${grown}, and nothing else moved enough to call`}: ${both.map(({ p, q }) => `${PLAYER[p.who]} won ${share(p)} runs, and ${share(q)} then`).join("; ")}.${mended}`];
}

/** What the players left out to be quick, and what that did on the runs played both ways. */
const quickly = (p: Facts["pilot"]): string => (p?.quick ? ` To fit more runs in, both players skip playing ahead between fights, which takes ${Math.round(p.times)} times as long: on ${runs(p.runs)} played both ways, skipping it lost ${p.strongestAlone} and won ${p.quickAlone}.` : "");

/** How the page was read, and what its two words mean. */
function howLine(f: Facts): string {
  const habits = f.players.some((p) => p.who === "habits") ? " The player with habits is the strongest one made to choose as people do: it improves cards rather than rest, and takes the hard fight and every gift." : "";
  return `How: ${runs(f.runs)} on Hard in ${f.minutes} ${f.minutes === 1 ? "minute" : "minutes"}.${quickly(f.pilot)}${habits} "Sure" is something luck does less than once in 1000, "likely" less than once in 20.${f.before === null ? " No build before this one was played." : ""}`;
}

/** Asked of the game's lead at the foot of the page, until the build states its kinds of deck itself. */
const askLine = (guessed: boolean): string =>
  `For this game's lead: the build does not say which kinds of deck it is meant to be won with.${guessed ? " Those above are a guess, from how its cards are marked or filed." : ""} List them in \`Game.deckKinds\`, each with its name and its cards, and the next reading forces those.`;

export function lines(f: Facts): string[] {
  const broken = f.broken.slice(0, 2).map(brokenLine);
  if (f.runs === 0) return [...broken, "No run of this build came to an end, so there is nothing else to say about it."];
  const strongest = f.players.find((p) => p.who === "strongest");
  const [decks, cards] = [enoughDecks(f.decks) ? f.decks : null, enoughCards(f.cards)];
  const held = f.held === null || f.held.wins < ENOUGH.winners || f.held.cards.length === 0 ? [] : [heldLine(f.held)];
  const choice = [...(decks === null ? [] : [deckLine(decks)]), ...held, ...(cards === null ? [] : cardLines(cards))];
  const said = [
    ...(f.same === null ? [] : [`The same game as ${short(f.same.commit)}, the build of ${dayOf(f.same.built)}: ${ALIKE} runs of both on the same seeds came out alike to the last card and point of health. So what follows was read of that one and stands.`]),
    ...broken,
    ...(f.before === null ? [] : changes(f, f.before)),
    ...f.players.map((p) => playerLine(p, p.who === "strongest" ? undefined : strongest)),
    ...(f.without.length === 0 ? [] : [`${capital(list(f.without.map((w) => PLAYER[w])))} cannot play this game yet, which is no fault of the build.`]),
    ...(f.picks === null ? [] : [picksLine(f.picks)]),
    ...(f.blind === null ? [] : [blindLine(f.blind)]),
    ...(choice.length > 0 ? choice : ["There was no time for enough runs to compare kinds of deck, or single cards."]),
  ];
  const foot = [howLine(f), ...(f.stated ? [] : [askLine(decks !== null)])];
  return [...said.slice(0, MOST_LINES - foot.length), ...foot];
}

export function page(f: Facts): string {
  return `# ${f.title}: the build of ${dayOf(f.built)} (${short(f.commit)}), read on ${dayOf(f.read)}\n\n${lines(f)
    .map((l) => `- ${l}\n`)
    .join("")}`;
}
