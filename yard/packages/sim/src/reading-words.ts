// A reading in words: the page a game's builders read, at most ten plain lines under a title (reading.ts makes the
// facts). Every line says how many runs it rests on and how sure it is, in names a player sees. What is not sure enough
// says so or is left out, and no line says again what another has said.

import type { Before, Beside, Blinds, Broken, Came, Cards, Cost, Count, DeckFacts, Decks, End, Facts, Fights, Foe, Held, Kept, Measure, Pairs, Picks, PlayerFacts, Signs, Since, Stands, Toll, Took, Who } from "./reading.ts";
import { FRESH, costApart, enoughCards, enoughDecks, fisher, holm, room, sureOf } from "./reading.ts";
import { ALIKE } from "./reading-since.ts";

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

/** What a line says, for a reader who reads no further into it. */
const bold = (s: string): string => `**${s}**`;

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
  if (few) return `${byAct}. No one fight stands out: the most ended at ${fightAt(top!)}, ${top!.lost} of the ${top!.met} that met it.`;
  const same = before?.ends[0]?.case === top!.case && before.ends[0].act === top!.act;
  const [came, beat] = [`they came with about ${top!.hpIn} of ${top!.maxHp} health`, top!.hpWon === null ? "" : `, those that won it with about ${top!.hpWon}`];
  // Where both came with as much, their health is not what told them apart.
  const health = top!.hpWon !== null && (top!.hpTells === false || Math.abs(top!.hpWon - top!.hpIn) < top!.maxHp / 10) ? "" : `: ${came}${beat}`;
  return `${byAct}. ${same ? `${top!.name} again` : fightAt(top!)} ended the most, ${top!.lost} of the ${top!.met} that met it${health}.`;
}

/** Runs given up are the long ones, so where they are more than one in twenty the count beside them is not a fair one. */
const unfinished = (p: PlayerFacts): string => (20 * p.unfinished <= p.runs + p.unfinished ? "" : ` Not counted: ${p.unfinished} long ${p.unfinished === 1 ? "run that was" : "runs that were"} not finished${p.mostlyWon ? `, ${p.unfinished === 1 ? "likely a win" : "most of them likely wins"}` : ", so the true share may differ"}.`);

/** The fewest runs of a player that are worth more than their number. */
const FEW = 20;

/** With the kind of deck that did best, on seeds it was not picked on: what one who sees that kind would win, where it is more than the player wins left to itself. */
function bestLine(p: PlayerFacts, d: Decks): string | null {
  const best = d.again ?? null;
  if (best === null || Math.min(best.runs, p.runs) < FEW || best.won * p.runs <= p.won * best.runs) return null;
  return `${bold(`On Hard ${PLAYER[p.who]} won ${share(best)} runs with a deck of ${best.name}, ${between(best)}.`)} That kind did best, and these are seeds it was not picked on. Left to itself the player won ${share(p)}, ${between(p)} (${apartIs(fisher(best, p))}).${unfinished(p)} ${endsOf(p, undefined)}`;
}
const apartIs = (p: number): string => (sureOf(p) === "close" ? "too close to call them apart" : `the kind does better, ${sureOf(p)}`);

function playerLine(p: PlayerFacts, before: PlayerFacts | undefined): string {
  if (p.runs < FEW) return `${capital(PLAYER[p.who])} played only ${runs(p.runs)}, too few to say anything of it.`;
  const lost = p.runs - p.won;
  const count = lost === 0 ? `all ${runs(p.runs)}` : p.won === 0 ? `none of ${runs(p.runs)}` : `${share(p)} runs`;
  const wins = bold(`${p.who === "strongest" ? `On Hard ${PLAYER[p.who]}` : capital(PLAYER[p.who])} won ${count}, ${between(p)}.`);
  if (before === undefined || before.runs < FEW) return `${wins}${unfinished(p)} ${endsOf(p, before)}`.trim();
  const s = sureOf(fisher(p, before));
  const against = s === "close" ? "Whether the habits cost it wins is too close to call" : `That is ${p.won * before.runs < before.won * p.runs ? "fewer" : "more"} than without them (${s})`;
  return `${wins}${unfinished(p)} ${against}. ${endsOf(p, before)}`.trim();
}

function brokenLine(b: Broken): string {
  const where = b.fight !== null ? ` in ${b.fight}${b.act === null ? "" : ` (Act ${b.act})`}` : b.act === null ? "" : ` in Act ${b.act}`;
  const seed = b.seed === null ? "" : ` Seed ${b.seed} shows it.`;
  if (b.how === "refused") return `BROKEN: ${PLAYER[b.who]} cannot play this build at all: ${b.why}.`;
  if (b.how === "endless" && b.idle === true) return `CUT OFF: ${runs(b.runs)} never ended${where}, and the test player stood still there though it could have hurt a foe or worked a step: most likely its fault, not the game's.${seed}`;
  if (b.how === "endless" && b.idle === false) return `BROKEN: ${runs(b.runs)} never ended${where}, and the test player left no hit and no step undone in its last ten turns: look first whether the game lets that fight end.${seed}`;
  if (b.how === "endless") return `BROKEN: ${runs(b.runs)} never ended${where}.${seed}`;
  return `BROKEN: ${runs(b.runs)} stopped with an error${where}: ${b.why}.${seed}`;
}

/** One side of a comparison: its wins, or how far it got where hardly any run is won. */
const cameTo = (by: Measure, c: Came): string => (by === "far" ? `${c.fights} fights won a run in ${runs(c.runs)}` : `${share(c)}`);

/** Won runs whose decks are looked at, before anything is said of them. */
const WINNERS = 5;

/** Kinds of deck that must win. Asked for on 2026-12-22: each kind forced in every reading, how often it wins, and three must. */
const BAR = 3;

const NUMBER = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const number = (n: number): string => NUMBER[n] ?? String(n);

/** Each kind of deck, forced, and how many of them win. */
function deckLine(d: Decks): string {
  const again = d.again != null && d.again.runs >= FRESH ? d.again : null;
  const shown = d.tried.map((t) => (again?.name === t.name ? { ...again, on: " on seeds it was not picked on" } : { ...t, on: "" })).sort((a, b) => b.won * a.runs - a.won * b.runs);
  const each = ` ${list(shown.map((t) => `${t.name} ${share(t)}${t.on}`))}; its own choice ${share(d.own)}. Each kind was forced: its cards always taken, the other kinds' never.`;
  const bar = `the bar is ${number(BAR)}`;
  const left = Math.max(0, (d.kinds ?? 0) - d.tried.length);
  const [the, inTime] = left === 0 ? ["", ""] : ["the ", "there was time for "];
  const some = left === 0 ? "" : ` There was no time for the other ${number(left)}.`;
  if (d.own.won + d.tried.reduce((s, t) => s + t.won, 0) === 0) return `${bold(`No kind of deck ${inTime}wins yet; ${bar}:`)}${each}${some}`;
  /** Where few runs are won, how far a deck got is what says it does better or worse. */
  const few = d.by === "far";
  const which = (ts: readonly DeckFacts[]): string => {
    const names = list(ts.map((t) => `${t.name} (${few ? `${t.fights}, ` : ""}${sureOf(t.p)})`));
    return few ? ` By fights won in a run, ${names}` : ` ${capital(names)}`;
  };
  const its = few ? `the ${d.own.fights} of its own choice` : "its own choice";
  const are = (s: Stands): DeckFacts[] => d.tried.filter((t) => t.stands === s);
  const [win, short, unclear, better] = [[...are("better"), ...are("wins")], are("short"), are("unclear"), are("better")];
  const said = bold(`${capital(number(win.length))} of ${the}${number(d.tried.length)} kinds of deck ${inTime}${win.length < 2 ? "wins" : "win"} about as often as the player's own choice, or more; ${bar}:`);
  const than = better.length === 0 ? "" : `${which(better)} ${better.length === 1 ? "does" : "do"} better than ${its}.`;
  const falls = short.length === 0 ? "" : `${which(short)} ${short.length === 1 ? "falls" : "fall"} short${few ? ` of ${its}` : ""}.`;
  const may = unclear.length === 0 ? "" : ` ${capital(list(unclear.map((t) => t.name)))} may fall short, too few runs to tell.`;
  const top = d.tried[0]!;
  const luck = again === null && top.won * d.own.runs > d.own.won * top.runs ? ` The best of ${number(d.tried.length)} is partly luck, and there was no time to play it on other seeds.` : "";
  return `${said}${each}${than}${falls}${may}${luck}${some}${few ? " So few runs are won that this is a first sign and no more." : ""}`;
}

/** Runs with a kind of deck forced, all kinds together, before anything is said of them. */
const forcedRuns = (d: Decks | null): number => (d === null ? 0 : (d.all?.runs ?? d.tried.reduce((s, t) => s + t.runs, 0)));

/** What forcing a kind of deck does, whichever it is, where too few runs of each were played to tell one from another. */
function forcedLine(d: Decks): string | null {
  if (d.all === undefined || Math.min(d.all.runs, d.own.runs) < FEW) return null;
  const each = `${d.tried.length === 1 ? "They were all of one kind" : `They were of ${number(d.tried.length)} kinds, ${fromTo(d.tried.map((t) => t.runs))} runs each: too few to rank them`}.`;
  const s = sureOf(d.all.p);
  const sides = `${share(d.all)} against ${share(d.own)}`;
  if (s === "close") return `${bold("Whether a kind of deck forced wins less often than the player's own choice is too close to call:")} ${sides}. ${each}`;
  return `${bold(`Runs with a kind of deck forced win ${d.all.won * d.own.runs < d.own.won * d.all.runs ? "less" : "more"} often than the player's own choice (${s}):`)} ${sides}. ${each}`;
}

/** What the player's own picks are worth beside cards drawn at random. */
function picksLine(p: Picks): string {
  const sides = `${cameTo(p.by, p.own)} with its own picks, ${cameTo(p.by, p.drawn)} with cards drawn at random`;
  if (p.by === "none") return `${bold("The strongest test player wins whatever cards it takes:")} ${sides}.`;
  const s = sureOf(p.p);
  if (s === "close") return `${bold("Choosing cards earned the strongest test player nothing that shows:")} ${sides} (too close to call).`;
  return aheadOf(p.by, p.own, p.drawn) > 0 ? `${bold(`Choosing cards matters (${s}):`)} the strongest test player came to ${sides}.` : `${bold(`The strongest test player chooses its cards worse than luck does (${s}):`)} ${sides}.`;
}

/** At most this many fights won a run, either way, is a card that costs nothing. */
const NOTHING = 0.75;

/** What it costs a deck to add a card nobody chose. Null: too few runs to tell. */
function blindLine(b: Blinds): string | null {
  const paid = b.paid ? " Passing pays something in this build, and that is counted in." : "";
  const how = `in ${runs(b.runs)} where taking a random card or passing was a roll`;
  const [helps, costs] = [1, -1].map((sign) => b.acts.filter((a) => sureOf(a.p) !== "close" && a.more * sign > 0).map((a) => `Act ${a.act} (${Math.abs(a.more)} fights won a run ${sign > 0 ? "more" : "fewer"} than passing, ${sureOf(a.p)})`)) as [string[], string[]];
  const still = b.acts.filter((a) => sureOf(a.p) === "close").map((a) => `Act ${a.act}`);
  if (helps.length + costs.length > 0) {
    const parts = [...(helps.length > 0 ? [`helps in ${list(helps)}`] : []), ...(costs.length > 0 ? [`costs in ${list(costs)}`] : []), ...(still.length > 0 ? [`does nothing that shows in ${list(still)}`] : [])];
    return `A card nobody chose ${list(parts)}, ${how}.${costs.length === 0 ? " So passing saves the deck nothing here." : ""}${paid}`;
  }
  const most = Math.max(...b.acts.flatMap((a) => [Math.abs(a.low), Math.abs(a.high)]));
  if (most > NOTHING) return null;
  return `Adding a card nobody chose costs nothing: ${how}, it changed the fights won by ${tenths(most)} a run at most, in any act. So passing saves the deck nothing here.${paid}`;
}
const tenths = (x: number): string => (Math.ceil(x * 10) / 10).toString();

function heldLine(h: Held): string | null {
  const sure = h.cards.filter((c) => sureOf(c.p) !== "close").slice(0, 2);
  if (sure.length > 0) return `${bold("What decks took in Act 1 tells the winners apart:")} ${sure.map((c) => `${c.name} was in ${c.wins} of ${h.wins} that won and ${c.losses} of ${h.losses} that got as far and lost (${sureOf(c.p)})`).join("; ")}.`;
  return null;
}

function cardLines(c: Cards): string[] {
  if (c.by === "none") return [];
  const told = (x: Cards["tried"][number]): string => `runs that met it came to ${cameTo(c.by, x.always)} when they always took it and ${cameTo(c.by, x.never)} when they never did`;
  const better = c.tried.filter((x) => sureOf(x.p) !== "close" && ahead(c.by, x) > 0);
  const worse = c.tried.filter((x) => sureOf(x.p) !== "close" && ahead(c.by, x) < 0).reverse();
  const more = (xs: typeof better): string => (xs.length < 2 ? "" : ` Next: ${list(xs.slice(1, 3).map((x) => `${x.name} (${x.always.won} of ${x.always.runs} against ${x.never.won} of ${x.never.runs}, ${sureOf(x.p)})`))}.`);
  const out: string[] = [];
  if (better[0] !== undefined) out.push(`${bold(`Nobody should pass ${better[0].name}:`)} ${told(better[0])} (${sureOf(better[0].p)}).${more(better)}`);
  if (worse[0] !== undefined) out.push(`${bold(`Nobody should take ${worse[0].name}:`)} ${told(worse[0])} (${sureOf(worse[0].p)}).${more(worse)}`);
  return out;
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

/** The build before, as a line names it: the last one with a page, where others came between. */
const theBuildBefore = (was: Before): string => `the build ${was.between ? "last read" : "before"} (${short(was.commit)})`;

/** That the build before was read with its players in another form, and what they came to on the same seeds: a reader has both pages and would set the two counts side by side. */
function otherFormLine(unlike: Since["unlike"], quick: boolean): string {
  const its = unlike.filter((u) => u.now.runs >= FEW);
  if (its.length === 0) return "";
  const then = its[0]!.quick;
  const how = then === quick ? "with an earlier version of these players" : `with players that looked ${then ? "less far" : "further"} ahead than these`;
  return ` The page of that build was made ${how}, so its counts are not to be set beside these: on the same seeds ${list(its.map((u) => `${PLAYER[u.who!]} won ${share(u.then)} there and ${u.now.won} here`))}.`;
}

type Verdict = { readonly all: Pairs; readonly won: number; readonly fights: number; readonly own: readonly { readonly p: Pairs; readonly sure: number }[]; /** The players that moved, where the two together did not. */ readonly alone: readonly { readonly p: Pairs; readonly sure: number }[]; /** A run has more acts now, or fewer. */ readonly longer: Since["acts"] };

const called = (p: number): boolean => sureOf(p) !== "close";

/** What the runs of the two builds, seed by seed, are enough to say. Null: too few of them. */
function verdictOf(since: Since): Verdict | null {
  const all = since.like[0];
  if (all === undefined || all.now.runs < FEW) return null;
  const longer = since.acts !== null && since.acts.now !== since.acts.then ? since.acts : null;
  /** Where a run has an act more, it wins more fights and gets no further. */
  const far = (p: Pairs): number => (longer === null ? p.pFights : 1);
  const [won, fights] = holm([all.pWon, far(all)]) as [number, number];
  const each = since.like.filter((p) => p.who !== null && p.now.runs >= FEW);
  const ps = holm(each.flatMap((p) => [p.pWon, far(p)]));
  const own = each.map((p, i) => ({ p, sure: Math.min(ps[2 * i]!, ps[2 * i + 1]!) }));
  return { all, won, fights, own, alone: called(won) || called(fights) ? [] : own.filter((o) => called(o.sure)), longer };
}

/** Whether runs come off worse on this build than on the one before. */
const fell = (v: Verdict): boolean => (called(v.won) && v.all.onlyNow < v.all.onlyThen) || (called(v.fights) && v.all.now.fights < v.all.then.fights) || v.alone.some(({ p }) => p.now.fights < p.then.fights);

/**
 * What the last change did to how often runs are won and how far they get, told run by run: each run stands beside the one
 * the same player played on the same seed of the build before, which settles it with far fewer runs than two counts need.
 * Null: too few such runs, and nothing else to say of them.
 */
function sinceLine(since: Since, was: Before, quick: boolean, fought: boolean): string | null {
  const unlike = otherFormLine(since.unlike, quick);
  const v = verdictOf(since);
  if (v === null) return unlike === "" ? null : `Too few runs of ${theBuildBefore(was)} were played the way this one's were to say what changed.${unlike}`;
  const { all, won, fights, own, alone, longer } = v;
  if (all.alike === all.now.runs) return `${bold(`Nothing changed for these players since ${theBuildBefore(was)}:`)} ${runs(all.now.runs)} of both on the same seeds came out alike to the last card and point of health.${unlike}`;
  const moved = called(won) || called(fights) || alone.length > 0;
  const [up, judging] = [all.onlyNow > all.onlyThen, (was.judged ?? []).length > 0];
  // Where the players judge a move otherwise than they did, that they win more is no word on the game.
  const verdict = called(won)
    ? judging
      ? `The test players win ${up ? "more" : "less"} than on ${theBuildBefore(was)}, ${sureOf(won)}: the game changed, or their judgement did`
      : `${up ? "Easier" : "Harder"} than ${theBuildBefore(was)}, ${sureOf(won)}`
    : called(fights)
      ? `Runs get ${all.now.fights > all.then.fights ? "further" : "less far"} than in ${theBuildBefore(was)}, ${sureOf(fights)}`
      : alone.length > 0
        ? `Since ${theBuildBefore(was)} it changed for ${list(alone.map((o) => PLAYER[o.p.who!]))} alone, ${sureOf(Math.max(...alone.map((o) => o.sure)))}`
        : fought
          ? `The fights changed since ${theBuildBefore(was)}, and how often runs are won did not, as far as these runs tell`
          : `No change that shows since ${theBuildBefore(was)}`;
  const theirs = (own.length > 0 ? own.map((o) => o.p) : [all]).map((p) => `${p.who === null ? "the two players" : PLAYER[p.who]} won ${p.now.won} of ${p.now.runs} where ${p.who === null ? "they" : "it"} had won ${p.then.won}${alone.length > 0 && longer === null ? ` (${p.now.fights} fights a run, and ${p.then.fights} then)` : ""}`);
  const further = longer !== null ? ` A whole run is ${longer.now} acts now, and was ${longer.then}.` : all.now.fights === all.then.fights ? "" : ` A run wins ${all.now.fights} fights, and won ${all.then.fights}.`;
  const twins = 2 * all.alike < all.now.runs ? "" : ` ${all.alike} of the ${all.now.runs} came out alike to the last card.`;
  const judged = !moved || !judging ? "" : ` ${capital(list(was.judged!.map((j) => (j === "value" ? "the game's own value.ts" : "the test player's code"))))} changed too, so part of this may be how it plays and not the game.`;
  return `${bold(`${verdict}.`)}${was.drawn === null ? "" : DRAWN} On the same seeds ${list(theirs)}.${further}${twins}${judged}${unlike}`;
}

const DRAWN = " Both were played with cards drawn at random, because the game's own list of what its cards are worth to a test player changed too, and one that wins more may only be choosing better.";

/**
 * What the last change did, a line for each player it moved: its wins, the acts its runs end in, what a fight costs it,
 * and the fights that end them. This is the way where the page before kept no runs: by the two counts of each thing.
 */
function changes(now: Facts, was: Before): string[] {
  const both = (was.drawn ?? now.players).flatMap((p) => was.players.filter((q) => q.who === p.who && Math.min(p.runs, q.runs) >= FEW).map((q) => ({ p, q })));
  if (both.length === 0) return [];
  const mended = noLongerBroken(now, was);
  const [since, drawn] = [theBuildBefore(was), was.drawn === null ? "" : DRAWN];
  const [long, longThen] = [whole(was.drawn ?? now.players), whole(was.players)];
  const grown = long !== null && longThen !== null && long !== longThen ? `a whole run is ${long} acts now, and was ${longThen}` : "";
  /** In an act only one of the builds has, nobody could die in the other. */
  const acted = grown === "" ? Infinity : Math.min(long!, longThen!);
  type Moved = { readonly who: Who; readonly kind: "wins" | "act" | "cost" | "end"; readonly act: number; readonly text: string; readonly p: number };
  const wins = both.map(({ p, q }): Moved => ({ who: p.who, kind: "wins", act: 0, text: `wins ${p.won * q.runs > q.won * p.runs ? "more" : "less"}, ${share(p)} runs against ${share(q)}`, p: fisher(p, q) }));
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
  if (out.length > 0) return out.map((l, i) => `${i === 0 ? `${bold(`Since ${since}:`)} ${grown === "" ? "" : `${grown}; `}${l.slice(0, 1).toLowerCase()}${l.slice(1)}` : l}.${i === 0 ? drawn : ""}${i === out.length - 1 ? mended : ""}`);
  return [`${bold(`${grown === "" ? `No change that shows since ${since}` : `Since ${since} ${grown}, and no other change shows`}:`)} ${both.map(({ p, q }) => `${PLAYER[p.who]} won ${share(p)} runs, and ${share(q)} then`).join("; ")}.${drawn}${mended}`];
}

const noLongerBroken = (now: Facts, was: Before): string => (was.broke > 0 && now.broken.length === 0 ? " The runs that broke there no longer do." : "");

// ---- what the fights take ------------------------------------------------------------------------------------------

/** The fewest runs that met a fight for its cost to be told, and that met a sort of fight: a reader sets those beside the build before, sure or not. */
const MET = 5;
const MET_SORT = 10;
/** Health a hard fight may take more than an ordinary one, for all these runs can tell, and still be called no harder. */
const NO_HARDER = 5;
/** Said where what these runs show beside the build before may be the player's doing: its judgement of a move changed too. */
const OR_THEY = "The test players' judgement changed too, so this may be how they fight.";
const whole100 = (x: number): number => Math.round(100 * x);
const health = (t: Took): number => Math.max(0, Math.round(t.takes));
const SORT: Readonly<Record<string, string>> = { normal: "ordinary fights", elite: "hard fights", boss: "boss" };
const ONE: Readonly<Record<string, string>> = { normal: "ordinary", elite: "hard", boss: "boss" };

/** The foes the build before did not have: the ones that bite, and those that take next to nothing. */
function freshLine(f: Fights): string | null {
  const fresh = f.foes.filter((x) => x.fresh && x.runs >= MET);
  if (fresh.length === 0) return null;
  const free = fresh.filter((x) => x.takes < FELT && x.ended === 0);
  const bite = fresh.filter((x) => !free.includes(x)).sort((a, b) => b.ended - a.ended || b.takes - a.takes);
  const [named, rest] = [bite.slice(0, 4), bite.length - 4];
  const first = named.map((x, i) => `${fightAt(x)} ${i === 0 ? "takes " : ""}${health(x)}${i === 0 ? " health" : ""}${x.ended === 0 ? "" : ` and ended ${x.ended} of the ${x.runs}${i === 0 ? " runs" : ""} that met it`}`);
  const others = rest > 0 ? `; ${number(rest)} more ${rest === 1 ? "takes" : "take"} ${fromTo(bite.slice(4).map(health))}` : "";
  const nothing = free.length === 0 ? "" : `${bite.length === 0 ? "" : ". "}${capital(list([...free.slice(0, 4).map((x) => `${x.name} (Act ${x.act})`), ...(free.length > 4 ? [`${number(free.length - 4)} more`] : [])]))} ${free.length === 1 ? "takes" : "take"} next to nothing`;
  return `${bold("New foes:")} ${list(first)}${others}${nothing}.`;
}
const fromTo = (xs: readonly number[]): string => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]!}` : `${Math.min(...xs)} to ${Math.max(...xs)}`);

const acts = (f: Fights): number[] => [...new Set(f.tolls.filter((t) => t.runs >= MET_SORT).map((t) => t.act))].sort((a, b) => a - b);
const tollOf = (f: Fights, act: number, tier: string): Beside<Toll> | undefined => f.tolls.find((t) => t.act === act && t.tier === tier && t.runs >= MET_SORT);

/** The sorts of fight, by act, and the single fights the build before had too, that take more or less than they did: each more than luck does, for as many as were looked at. */
function movedIn(f: Fights): { readonly sorts: readonly { readonly t: Beside<Toll>; readonly p: number }[]; readonly foes: readonly { readonly x: Beside<Foe>; readonly p: number }[] } {
  const felt = (t: Beside<Took>): boolean => t.then !== null && Math.abs(t.takes - t.then.takes) >= FELT;
  const sorts = f.tolls.filter((t) => t.tier !== "" && Math.min(t.runs, t.then?.runs ?? 0) >= MET_SORT);
  const ps = holm(sorts.map((t) => t.pTakes));
  const known = f.foes.filter((x) => x.then !== null && Math.min(x.runs, x.then.runs) >= MET);
  const own = holm(known.flatMap((x) => [x.pTakes, x.pEnds]));
  return {
    sorts: sorts.map((t, i) => ({ t, p: ps[i]! })).filter((m) => called(m.p) && felt(m.t)),
    foes: known
      .map((x, i) => ({ x, p: Math.min(own[2 * i]!, own[2 * i + 1]!) }))
      .filter((m) => called(m.p) && felt(m.x))
      .sort((a, b) => a.p - b.p),
  };
}

/** Shares of 100 that lie this far apart or more are worth setting side by side. */
const APART = 5;

/** What each sort of fight takes, act by act, and how many cost nothing or are over at once; the build before beside it where it differs. First the sorts that surely changed, and the acts whose hard fights take no more than the rest, or hardly. `judged`: the players' judgement of a move is not what it was on the build before. */
function actsLine(f: Fights, judged: boolean): string | null {
  const { sorts } = movedIn(f);
  const moved = [true, false].flatMap((up): string[] => {
    const its = sorts.filter((m) => m.t.takes > m.t.then!.takes === up);
    if (its.length === 0) return [];
    const one = its.length === 1 && its[0]!.t.tier === "boss";
    return [bold(`${capital(list(its.map(({ t, p }) => `Act ${t.act}'s ${SORT[t.tier] ?? t.tier} (${sureOf(p)})`)))} take${one ? "s" : ""} ${up ? "more" : "less"} than before.`)];
  });
  const near = acts(f).flatMap((act) => {
    const [normal, elite] = [tollOf(f, act, "normal"), tollOf(f, act, "elite")];
    if (normal === undefined || elite === undefined || elite.takes >= normal.takes + FELT) return [];
    return elite.takes - normal.takes + 1.96 * Math.hypot(elite.se, normal.se) > NO_HARDER ? [] : [{ act, hard: health(elite), rest: health(normal) }];
  });
  const [none, hardly] = [near.filter((x) => x.hard <= x.rest), near.filter((x) => x.hard > x.rest)];
  const flat = [
    ...(none.length === 0 ? [] : [bold(`The hard fights of ${list(none.map((x) => `Act ${x.act}`))} are no harder than ${none.length === 1 ? "its" : "their"} ordinary ones.`)]),
    ...(hardly.length === 0 ? [] : [bold(`The hard fights of ${list(hardly.map((x) => `Act ${x.act} (${x.hard} health against ${x.rest})`))} take hardly more than ${hardly.length === 1 ? "its" : "their"} ordinary ones.`)]),
  ];
  const then = (t: Beside<Took>, least: number): Took | null => (t.then !== null && t.then.runs >= MET_SORT && t.then.fights >= least ? t.then : null);
  const takes = acts(f).flatMap((act): string[] => {
    const its = Object.keys(SORT).flatMap((tier) => tollOf(f, act, tier) ?? []);
    const each = its.map((t) => {
      const was = then(t, 1);
      return `${ONE[t.tier]!} ${health(t)}${was === null || Math.abs(health(was) - health(t)) < FELT ? "" : ` (was ${health(was)})`}`;
    });
    return each.length === 0 ? [] : [`Act ${act} ${each.join(", ")}`];
  });
  const soft = acts(f).flatMap((act): string[] => {
    const t = tollOf(f, act, "");
    if (t === undefined || t.fights < FEW) return [];
    const was = then(t, FEW);
    const of = (x: Took): [number, number] => [whole100(x.free), whole100(x.short)];
    // Where next to none are, now or then, it is no news.
    if ([t, ...(was === null ? [] : [was])].every((x) => Math.max(...of(x)) < APART)) return [];
    const far = was !== null && of(was).some((x, i) => Math.abs(x - of(t)[i]!) >= APART);
    return [`Act ${act} ${of(t).join(" and ")}${far ? ` (was ${of(was).join(" and ")})` : ""}`];
  });
  const said = [...moved, ...(judged && moved.length > 0 ? [OR_THEY] : []), ...flat, ...(takes.length === 0 ? [] : [`${bold("Health a fight takes")}${f.tolls.some((t) => then(t, 1) !== null) ? " (was, where that is 2 or more apart)" : ""}: ${takes.join("; ")}.`]), ...(soft.length === 0 ? [] : [`Of 100 fights, those that cost nothing and those won by the second turn: ${soft.join("; ")}.`])];
  return said.length === 0 ? null : said.join(" ");
}

/** How many fights the line of the dearest names, and how many hard ones and bosses that were hardly a fight. */
const DEAREST = 4;
const SOFTEST = 3;
/** A hard fight or a boss that costs nothing, or is won by the second turn, this often is hardly one. */
const SOFT = 1 / 3;

/** The fights that take the most, and those the build before had too that surely take more or less than they did; then the hard ones and the bosses that were hardly a fight. A new one that is told of already is left out of the first. */
function dearestLine(f: Fights, judged: boolean): string | null {
  const moved = movedIn(f).foes.slice(0, 2);
  const dear = f.foes.filter((x) => !x.fresh && x.runs >= MET_SORT && x.takes >= FELT).sort((a, b) => b.takes - a.takes).slice(0, DEAREST);
  const others = moved.flatMap(({ x }) => (dear.includes(x) ? [] : [x]));
  const ease = (x: Took): number => Math.max(x.free, x.short);
  const soft = f.foes.filter((x) => TIER[x.tier] !== undefined && x.runs >= MET_SORT && ease(x) >= SOFT).sort((a, b) => ease(b) - ease(a)).slice(0, SOFTEST);
  /** The first that ended a run says what the numbers are of. */
  const names = [...dear, ...others].find((x) => x.ended > 0);
  const told = (x: Beside<Foe>, first: boolean): string => {
    const m = moved.find((y) => y.x === x);
    const now = `${fightAt(x)} takes ${health(x)}${first ? " health" : ""}`;
    const ends = ` and ended ${x.ended === 0 ? "none" : x.ended} of ${x === names || (names === undefined && first) ? `the ${x.runs} runs that met it` : x.runs}`;
    if (m === undefined || x.then === null) return `${now}${x.ended === 0 ? "" : ends}`;
    const none = x.ended + x.then.ended === 0;
    return `${now}${none ? "" : ends} (was ${health(x.then)}${none ? "" : ` and ${x.then.ended} of ${x.then.runs}`}, ${sureOf(m.p)})`;
  };
  const said = [
    ...(dear.length === 0 ? [] : [`${bold("The dearest fights:")} ${dear.map((x, i) => told(x, i === 0)).join("; ")}.`]),
    ...(others.length === 0 ? [] : [`${bold("Changed too:")} ${others.map((x, i) => told(x, i === 0)).join("; ")}.`]),
    ...(judged && moved.length > 0 && movedIn(f).sorts.length === 0 ? [OR_THEY] : []),
    ...(soft.length === 0 ? [] : [`${bold("Hardly a fight:")} ${soft.map((x, i) => `${fightAt(x)}, ${i === 0 ? "won for no health in " : ""}${Math.round(x.free * x.fights)} of ${x.fights}${i === 0 ? " fights" : ""} and by the second turn in ${Math.round(x.short * x.fights)}`).join("; ")}.`]),
  ];
  return said.length === 0 ? null : said.join(" ");
}

/** That the player may be what the counts show, and not the game. */
function signLine(s: Signs, worse: boolean, names: Readonly<Record<string, string>>): string | null {
  const name = (id: string): string => names[id] ?? id;
  const lost = s.gone === 0 ? "" : `The player lost ${s.gone} of the ${s.chose} cards it chose in a run${s.most.length === 0 ? "" : `, ${list(s.most.map(name))} the most`}.`;
  const parts = worse && s.parts.length > 0 ? `Nearly every run holds ${list(s.parts.slice(0, 2).map((x) => `${name(x.id)} (${share(x.now)}, and ${share(x.then)} on the build before)`))}.` : "";
  if (lost + parts === "") return null;
  return `${bold("Take these win rates lightly: it may be the player that fails here and not the game.")} ${[lost, parts].filter((x) => x !== "").join(" ")}`;
}

/** What the players left out to be quick, and what that did on the runs played both ways. */
const quickly = (p: Facts["pilot"]): string => {
  if (!p?.quick) return "";
  const both = p.strongestAlone + p.quickAlone === 0 ? `on ${number(p.runs)} seeds played both ways it changed no result` : `of ${number(p.runs)} seeds played both ways, ${number(p.strongestAlone)} ${p.strongestAlone === 1 ? "was" : "were"} won only by looking further and ${number(p.quickAlone)} only without`;
  return ` To fit more runs in, both players look less far ahead than they can, which takes ${Math.round(p.times)} times as long: ${both}.`;
};

/** Whether the player with habits is the strongest one but for them. Flags the strongest has taken up for this game (strongest.ts) are not laid on it, and then the two differ by those too. */
const likeStrongest = (f: Facts): boolean => {
  const kit = (who: Who): string | undefined => f.seeds?.find((s) => s.who === who && s.quick === (f.pilot?.quick ?? false))?.kit;
  return kit("habits") === undefined || kit("strongest") === undefined || kit("habits") === kit("strongest");
};

/** How the page was read, and what its two words mean. */
function howLine(f: Facts, { decks, cards, beside }: { readonly decks: Decks | null; readonly cards: Cards | null; /** The page says what changed since the build before. */ readonly beside: boolean }): string {
  const habits = f.players.some((p) => p.who === "habits") ? ` The player with habits is the strongest one made to choose as people do: it improves cards at most rests, takes most hard fights and every gift, passes more cards act by act, and learns a foe's own rule only by meeting it.${likeStrongest(f) ? "" : " It lacks a setting that the strongest one has for this game alone, so the two are not set beside each other."}` : "";
  const forced = forcedRuns(f.decks);
  const noDecks = decks === null && f.kinds.length > 1 && (f.decks === null || forcedLine(f.decks) === null);
  const unasked = [...(noDecks ? [forced === 0 ? "kinds of deck" : `enough runs of each kind of deck (${forced} played)`] : []), ...(cards === null ? ["single cards"] : [])];
  const none = cards !== null && cardLines(cards).length === 0 ? ` Of ${cards.pool} cards the ${cards.tried.length} likeliest to matter were tried, and none stands out.` : "";
  const older = !f.older ? "" : ` ${bold(`${f.older === f.runs ? "They" : `${capital(number(f.older))} of them`} were played by an earlier version of the test players`)}, whose faults mended since may be in these numbers.`;
  return `How: ${runs(f.runs)} on Hard in ${f.minutes} ${f.minutes === 1 ? "minute" : "minutes"}.${older}${unasked.length === 0 ? "" : ` There was no time for ${list(unasked, "or")}.`}${none}${quickly(f.pilot)}${habits} "Sure" is something luck does less than once in 1000, "likely" less than once in 20.${f.before === null ? " It is set beside no earlier build." : beside ? "" : ` There was no time for enough runs to say what changed since ${theBuildBefore(f.before)}.`}`;
}

/** Asked of the game's lead at the foot of the page, until the build states its kinds of deck itself. */
const askLine = (guessed: boolean): string =>
  `For this game's lead: the build does not say which kinds of deck it is meant to be won with.${guessed ? " Those above are a guess, from how its cards are marked or filed." : ""} List them in \`Game.deckKinds\`, each with its name and its cards, and the next reading forces those.`;

/** A line, and what it is worth: on a page with too many the least are left out, and stay in the facts beside it. */
type Said = { readonly text: string; readonly worth: number };

/** Where a line was read on an earlier build. */
const readOn = (f: Facts, q: Kept): string => {
  const on = f.kept?.[q];
  return on === undefined ? "" : ` (This was read on ${short(on.commit)}, the build of ${dayOf(on.built)}${on.older === true ? ", by an earlier version of the test players" : ""}; there was no time to ask it again.)`;
};

/** What opens the page of a build that plays as the one before: what broke in its own runs, which nothing read of that one tells, and that the rest is of that one. */
const sameLines = (same: NonNullable<Facts["same"]>): string[] => [
  ...brokenLines(same.broken ?? []),
  `The same game as ${short(same.commit)}, the build of ${dayOf(same.built)}: ${runs(same.runs ?? ALIKE.runs)} of both on the same seeds came out alike to the last card and point of health. So what follows was read of that one and stands.`,
];

/** What broke, on one line. */
const brokenLines = (bs: readonly Broken[]): string[] => (bs.length === 0 ? [] : [bs.slice(0, 2).map(brokenLine).join(" ")]);

/** How a line begins that a person put on a page to take back what it said. */
const PUT_RIGHT = /^(PUT RIGHT|CORRECTED)\b/i;

/** What a person put right on the page of the build before, which the lines on what changed since are set against. `old`: the words of the page there was. */
function putRight(f: Facts, old: string | null): string[] {
  const on = titled(old ?? "");
  if (old === null || on === null || f.before?.commit.startsWith(on) !== true) return [];
  const its = old.split("\n").flatMap((l) => (l.startsWith("- ") ? [l.slice(2).replaceAll("**", "")] : []));
  return its.filter((l) => PUT_RIGHT.test(l)).map((l) => `${bold(`On the page of ${theBuildBefore(f.before!)} a person put this right:`)} "${l}"`);
}

/** The lines of a page. `old`: the words of the page there was before it. */
export function lines(f: Facts, old: string | null = null): string[] {
  const broken = brokenLines(f.broken);
  if (f.runs === 0) return [...broken, "No run of this build came to an end, so there is nothing else to say about it."];
  const strongest = f.players.find((p) => p.who === "strongest");
  const [decks, cards] = [enoughDecks(f.decks), enoughCards(f.cards)];
  const since = f.before?.since ?? null;
  const fought = f.fights !== undefined && (freshLine(f.fights) !== null || movedIn(f.fights).sorts.length > 0);
  const told = since === null ? null : sinceLine(since, f.before!, f.pilot?.quick ?? false, fought);
  const verdict = since === null ? null : verdictOf(since);
  const out: Said[] = [];
  const say = (worth: number, ...texts: readonly (string | null)[]): void => texts.forEach((text) => text !== null && out.push({ text, worth }));
  if (f.same !== null) say(9, ...sameLines(f.same));
  say(9, ...broken);
  const changed = told !== null ? [`${told}${noLongerBroken(f, f.before!)}`] : f.before !== null ? changes(f, f.before) : [];
  say(9, ...changed);
  say(9, ...putRight(f, old));
  if (f.signs) say(9, signLine(f.signs, verdict !== null && fell(verdict), f.names ?? {}));
  const fights = (): void => {
    if (f.fights === undefined) return;
    const judged = (f.before?.judged ?? []).length > 0;
    const its = actsLine(f.fights, judged);
    say(8, freshLine(f.fights), its === null || !f.before?.drawn ? its : `With cards drawn at random: ${its}`);
    say(6, dearestLine(f.fights, judged));
  };
  for (const p of f.players) {
    const best = p.who === "strongest" && decks !== null && f.kept?.decks === undefined ? bestLine(p, decks) : null;
    say(p.who === "strongest" ? 9 : 7, best ?? playerLine(p, p.who === "strongest" || !likeStrongest(f) ? undefined : strongest));
  }
  fights();
  if (f.without.length > 0) say(3, `${capital(list(f.without.map((w) => PLAYER[w])))} cannot play this game yet, which is no fault of the build.`);
  const held = f.held === null || f.held.wins < WINNERS || f.held.cards.length === 0 ? null : heldLine(f.held);
  // Every page has the kinds of deck where they were played: asked for on 2026-12-22.
  if (decks !== null) say(9, `${deckLine(decks)}${readOn(f, "decks")}`);
  else if (f.decks !== null) say(5, forcedLine(f.decks));
  say(4, held);
  const blind = f.blind === null ? null : blindLine(f.blind);
  const choosing = [f.picks === null ? "" : `${picksLine(f.picks)}${readOn(f, "picks")}`, blind === null ? "" : `${blind}${readOn(f, "blind")}`].filter((x) => x !== "");
  if (choosing.length > 0) say(5, choosing.join(" "));
  if (cards !== null) say(8, ...cardLines(cards).map((l) => `${l}${readOn(f, "cards")}`));
  const foot = [howLine(f, { decks, cards, beside: changed.length > 0 || f.same !== null }), ...(f.stated ? [] : [askLine(decks !== null)])];
  while (out.length > MOST_LINES - foot.length) out.splice(out.map((l) => l.worth).lastIndexOf(Math.min(...out.map((l) => l.worth))), 1);
  return [...out.map((l) => l.text), ...foot];
}

const title = (f: Facts): string => `# ${f.title}: the build of ${dayOf(f.built)} (${short(f.commit)}), read on ${dayOf(f.read)}`;

/** The build a page's title names, in short, or null. A page a person wrote may have the facts of an earlier reading beside it, so the words say what was read. */
export const titled = (words: string): string | null => /^# .*\(([0-9a-f]{7,40})\)/.exec(words)?.[1] ?? null;

/** The line a page gets for each later build that has the rules of the one it was read on. */
export const standsFor = (commit: string): string => `The build ${short(commit)}, hosted after it, has the same rules, so this page stands for it: only what is seen or heard changed.`;
const STANDS = /^The build \S+, hosted after it, has the same rules/;

/** Whether a page says next to nothing: neither player has runs enough to be told of. */
const tooFew = (f: Facts): boolean => f.players.every((p) => p.runs < FEW);

/** How the line begins that a page gets on top for a build hosted after it, whose own reading had too few runs to be told. */
export const unreadOf = (commit: string): string => `The build ${short(commit)}, hosted after this one, is not read:`;
const UNREAD = /^The build \S+, hosted after this one, is not read:/;

/** The page there is, for a build whose reading had too few runs: its words stay, under a line that says so, and what broke in those few. `f`: what they came to. A reading of the page's own build changes nothing. */
function unread(f: Facts, last: Facts, words: string): string {
  if (last.commit === f.commit) return words;
  const line = [`${unreadOf(f.commit)} ${f.runs === 0 ? "no run of it came to an end" : `there was time for ${runs(f.runs)} only, too few to say anything of it`}. So this page stays.`, ...brokenLines(f.broken)].join(" ");
  const its = words.split("\n").filter((l) => !UNREAD.test(l.replace(/^- /, "")));
  const at = its.findIndex((l) => l.startsWith("- "));
  return its.toSpliced(at === -1 ? its.length : at, 0, `- ${line}`).join("\n");
}

/** How a line on the kinds of deck begins, or that there is none, on a page of today or of before. */
const DECKS = /^(\*\*.* kinds? of deck (there was time for )?wins? |\*\*(Runs with|Whether) a kind of deck forced |Each kind of deck forced|There was no time for enough runs)/;
/** The same in the line on how it was read. */
const NO_DECKS = /(kinds of deck|enough runs of each kind of deck \(\d+ played\))/;

/**
 * The page. `old`: the words of the page there was. Where this build plays as that one's its lines are kept word for word,
 * those a person wrote there too, under one that says so; else what a person put right there is told again.
 */
export function page(f: Facts, old: string | null = null): string {
  const its = f.same === null || old === null ? [] : old.split("\n").filter((l) => /^- \S/.test(l));
  if (its.length === 0) return bulleted(f, lines(f, old));
  const decks = enoughDecks(f.decks);
  const anew = f.same?.decks === true && decks !== null ? [deckLine(decks)] : [];
  const above = its
    .map((l) => l.slice(2))
    .filter((l) => !l.startsWith("The same game as ") && !STANDS.test(l) && !UNREAD.test(l) && !(anew.length > 0 && DECKS.test(l)))
    .map((l) => (anew.length > 0 && l.startsWith("How: ") ? l.replace(new RegExp(` There was no time for ${NO_DECKS.source}\\.`), "").replace(new RegExp(`no time for ${NO_DECKS.source} or `), "no time for ") : l));
  const foot = above.findIndex((l) => l.startsWith("How: "));
  const at = foot === -1 ? above.length : foot;
  const kept = [...above.slice(0, at), ...anew, ...above.slice(at)];
  const top = sameLines(f.same!);
  // A page that was full loses its last lines above the foot to the new ones on top.
  while (kept.length > MOST_LINES - top.length) kept.splice(Math.max(0, kept.findIndex((l) => l.startsWith("How: ")) - 1), 1);
  return bulleted(f, [...top, ...kept.filter((l) => !top.includes(l))]);
}

/**
 * What goes on file for a build that was read: its page and facts. Where neither player had runs enough to say anything of
 * it, and the page there is has more (`last` and its words), that one stays (`stays`), with a line for this build on top: a
 * machine too full to play on is no news of the game.
 */
export function filed(f: Facts, last: Facts | null, words: string | null): { readonly facts: Facts; readonly text: string; readonly stays: boolean } {
  if (last === null || words === null || last.v !== 2 || tooFew(last) || !tooFew(f)) return { facts: f, text: page(f, words), stays: false };
  return { facts: last, text: unread(f, last, words), stays: true };
}
const bulleted = (f: Facts, ls: readonly string[]): string => `${title(f)}\n\n${ls.map((l) => `- ${l}\n`).join("")}`;
