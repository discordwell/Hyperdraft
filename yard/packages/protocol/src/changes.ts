// What of the page is another after an act, for `try` (ahead.ts): the page before it laid beside the page after it, and what
// differs told in the page's own words, each thing with what it was. So nothing that a card does goes unsaid because no
// event has a word for it, and no game says which of its cards do something.
// Regression (careful runs of Santa Claude, 2026-12-25): "Nothing would change." stood under some fifteen cards that send
// somebody away, set an alarm or change every later blow, and under a hit that took the blow to come from 12 to 9.
//
// Left out is what the player who asks knows: that the card he plays leaves his hand and is paid for. And what the
// narration of the step has told already (`told`).

import type { Card, Fight, Foe, HandCard, Incoming, Move, Page, Status, Thing } from "./page.ts";

/** One thing that is otherwise. `what`: which thing it is, the same in every way the act could go. The smaller `rank`, the more it weighs. `fresh`: nothing stood in its place before. */
export type Change = { readonly what: string; readonly says: string; readonly rank: number; readonly fresh?: true };

/** What an act is and what was told of it: the card played, by its number, and those that whoever asks has `named` for it; the step's narration; the cards nobody has seen; those that `left` the hand, one that came back to it too; whether the page after it is the next turn's, whose hand, moves and end are none of its doing. */
export type Told = { readonly card?: number; readonly named?: readonly number[]; readonly lines: readonly string[]; readonly unseen?: readonly number[]; readonly left?: readonly number[]; readonly over?: boolean };
/** What a turn has of its own. */
const OF_THE_TURN = /^(?:end|hand|asks|goal|pointed|foe \S+ move)/;
/** What a module says the end of the turn comes to. */
const OF_THE_END = /^If you end the turn/;
/** Whether it is told of an act that ended the turn. What it laid down or took away the narration has said; a count that it moved, Noise or Heat or a debt, and a line that is new stand nowhere else. */
const lasts = (c: Change): boolean => !OF_THE_TURN.test(c.what) && !OF_THE_END.test(c.says) && (c.rank < RANK.stands || c.fresh === true || /\bwas [^)]*\)/.test(c.says));

const RANK = { end: 0, move: 1, rule: 2, foe: 3, you: 4, asks: 5, stands: 6, cards: 7, run: 8 } as const;

const of = <T>(xs: readonly T[] | undefined): readonly T[] => xs ?? [];
const capital = (s: string): string => s.slice(0, 1).toUpperCase() + s.slice(1);
const stopped = (s: string): string => ((x) => (/[.!?]”?$/.test(x) ? x : `${x}.`))(s.replace(/;$/, ""));
const unstopped = (s: string): string => s.replace(/[.;]$/, "");
const listed = (xs: readonly string[]): string => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);
const plain = (s: string): string => s.toLowerCase().replace(/[^\p{L}\p{N}+-]+/gu, " ").trim();
/** A text without its numbers: two that differ in nothing else say the same of another moment. */
const masked = (s: string): string => s.replace(/\d+/g, "#");

const sentencesOf = (s: string): readonly string[] => s.split(/(?<=[.!?]”?) (?=[\p{Lu}\d“])|\n/u);

/**
 * A sentence with what each number that is another now was, after the words that go with it: "Heat 28 (was 12), Drag 0".
 * The words are the same in both, or the new sentence stands alone.
 */
function withWas(was: string, is: string): string {
  if (masked(was) !== masked(is)) return is;
  // A number with what stands at it, "4x2", "+3", "$4", and the words after it up to the next stop.
  const token = /[^\s,;:.()“”]*\d[^\s,;:()“”]*/g, end = (x: string): string => x.replace(/[.]+$/, ""), before = was.match(token) ?? [];
  let k = -1;
  return is.replace(/[^,;:()|]+(?:[,;:|]|\)|(?=\()|$)/g, (part) => {
    const here = [...part.matchAll(token)].map((m) => ({ at: m.index + end(m[0]).length, now: end(m[0]), old: end(before[++k] ?? "") })).filter((x) => x.now !== x.old);
    const inside = part.endsWith(")"), said = (x: { old: string }): string => (inside ? `; was ${x.old}` : ` (was ${x.old})`);
    // Where another number comes after it in the clause, "4 damage and you draw 1 card fewer", it stands before that one's part.
    const [x, more] = here, joint = x === undefined ? -1 : part.slice(x.at).search(/ and (?=\D*\d)/);
    if (x !== undefined && more === undefined) return joint >= 0 ? part.slice(0, x.at + joint) + said(x) + part.slice(x.at + joint) : part.replace(/(?:[.!?]?”?\s*[,;:)|]?\s*)$/, (stop) => said(x) + stop);
    return here.reduceRight((s, x) => s.slice(0, x.at) + ` (was ${x.old})` + s.slice(x.at), part);
  });
}

/** The part of a sentence that a changed number stands in, up to the commas around it: a card's text is known, and what moved in it is short. */
function partWithWas(was: string, is: string): string {
  const [a, b] = [was, is].map((x) => x.split(/(?<=[,:;]) /)) as [string[], string[]];
  if (masked(was) !== masked(is) || a.length !== b.length) return unstopped(is);
  return b.flatMap((x, i) => (x === a[i] ? [] : [withWas(unstopped(a[i]!).replace(/[,:;]$/, ""), unstopped(x).replace(/[,:;]$/, ""))])).join(", ");
}

/** Of a list of counts, "Heat 4, Drag 0, 3 of 5 carriages empty", those that moved. */
const countsWithWas = (was: string, is: string): string => (is.split(/(?<=[,:]) /).slice(1).every((x) => /\d/.test(x) && x.split(" ").length < 9) ? partWithWas(was, is) : withWas(was, is));

/** The clauses of a line, each a thing of its own: "Fright 6 of 14; loose; in the cage it would push 4.", and those of a list in brackets, "Ghost 2, 1/4 (grown 1; strikes)". */
const clausesOf = (s: string): readonly string[] => sentencesOf(s.replace(/ \(([^()]*;[^()]*)\)(:?)/g, (_, list: string, more: string) => `; ${list}${more === "" ? "" : ";"}`)).flatMap((x) => x.split(/(?<=;) /));
/** Of two clauses one can have the word that the first of its line stands under, "Couple: Generate 2 Heat": it moves on when that one goes. */
const same = (a: string, b: string): boolean => ((x, y) => x === y || x.replace(/^\p{Lu}\p{L}+: /u, "") === y || x === y.replace(/^\p{Lu}\p{L}+: /u, ""))(unstopped(a), unstopped(b));
const without = (xs: readonly string[], ys: readonly string[]): readonly string[] => xs.filter((x) => !ys.some((y) => same(x, y)));

/** The word a clause stands under and the rest of it: "Couple for 0: Deal 2 damage". */
const labelled = (s: string): readonly [string, string] => ((m) => (m === null ? ["", s] : [m[1]!, m[2]!]))(/^(\p{Lu}[^:]{0,24}): (.*)$/su.exec(s));

/** What a text says now that it did not say before, clause by clause. */
function clausesNow(was: string, is: string, say: (was: string, is: string) => string = withWas): readonly string[] {
  const left = [...without(clausesOf(was), clausesOf(is))];
  return without(clausesOf(is), clausesOf(was)).map((s) => {
    const at = left.findIndex((x) => masked(x).replace(/[.;]$/, "") === masked(s).replace(/[.;]$/, ""));
    const [label, rest] = labelled(s), under = at >= 0 || label === "" ? -1 : left.findIndex((x) => ((old) => old[0] !== "" && old[1] === rest)(labelled(x)));
    if (under >= 0) return `${label} (was ${labelled(left.splice(under, 1)[0]!)[0]})`;
    return at < 0 ? s : say(left.splice(at, 1)[0]!.replace(/[.;]$/, ""), s.replace(/[.;]$/, "")) + (/[.;]$/.exec(s)?.[0] ?? "");
  });
}

/** "Haiku: ..." and "SCP-531 (class Safe): ..." say of whom a line is, where it begins so. */
const headOf = (line: string): string => /^[^:.(]{1,80}(?: \([^)]*\))?(?=: )/.exec(line)?.[0] ?? "";
/** Whose a line is where no colon says it: "Ghost 2" of "Ghost 2, 1/4 (grown 1; strikes)". */
const leadOf = (line: string): string => /^[^,.;:(]{1,40}(?=[,;(]| \()/.exec(line)?.[0].trim() ?? "";
/** What is gone the player has just read: its first sentence brings it back. */
const goneSaid = (line: string): string => stopped(sentencesOf(line)[0]!);

/** What somebody says while he stands there, "Harlan Dunne: “...”": that he has said it is no loss of anybody's. */
const spoken = (line: string): boolean => /^[^:“]{1,80}: “[^“”]*”$/u.test(line);

/** A list of the cards played this turn, by their names: whoever tries a card knows that it is on it then (the Beast's page has it, and it stood under nearly every try). */
const ofThePlayed = (line: string): boolean => /^[^:]*\bplayed this turn: (?!\d)/.test(line);

/** What a line begins with, where that is a thing: "Shell 15 of 30" and "Shell 0 of 35, an old shell lies there" are of one, "Ghost 2, 1/4" and "Ghost 3, 1/4" of two (`wide`). */
const subject = (line: string): string => (/^(?!(?:The|You|Your|This|Next|Each|When|With|Win|Its?|At|In|If|To|An?|No)\b)\p{Lu}\p{L}{3,}(?: \p{Lu}[\p{L}+’'-]*)*(?: #?[\uff10-\uff19]+)?/u.exec(line)?.[0] ?? "");
/** A head without its numbers, and one present as several: "2 presents" and "1 present" are the same thing. */
const headKey = (line: string): string => masked(headOf(line)).replace(/s\b/g, "");

/** Lines that a page has one under the other: those that are another now, those that are new (`fresh`) and those that are gone. */
function linesNow(before: readonly string[], after: readonly string[]): readonly Pick<Change, "says" | "fresh">[] {
  // A module's lines are set in under its heading, and here each stands alone.
  const [was, is] = [before, after].map((ls) => ls.map((l) => l.trim())) as [string[], string[]], heading = (l: string): boolean => l.endsWith(":");
  const gone = was.filter((l) => !is.includes(l)), news = is.filter((l) => !was.includes(l)), out: Pick<Change, "says" | "fresh">[] = [];
  const alike = [(a: string, b: string): boolean => masked(a) === masked(b), (a: string, b: string): boolean => headKey(a) !== "" && headKey(a) === headKey(b), (a: string, b: string): boolean => subject(a) !== "" && subject(a) === subject(b)];
  const pairs = new Map<string, string>();
  for (const same of alike) for (const l of news) if (!pairs.has(l)) {
    const at = gone.findIndex((g) => same(g, l));
    if (at >= 0) pairs.set(l, gone.splice(at, 1)[0]!);
  }
  for (const l of news) {
    const old = pairs.get(l);
    if (old === undefined) {
      if (!heading(l)) out.push({ says: stopped(l), fresh: true });
      continue;
    }
    if (heading(l)) {
      out.push({ says: stopped(withWas(old.slice(0, -1), l.slice(0, -1))) });
      continue;
    }
    const head = headOf(l), oldHead = headOf(old);
    // Its count alone is another, and what it says of it is known.
    if (head !== oldHead && !head.includes(";") && l.slice(head.length) === old.slice(oldHead.length)) {
      out.push({ says: `${masked(head) === masked(oldHead) ? withWas(oldHead, head) : `${head} (was ${oldHead})`}.` });
      continue;
    }
    const now = clausesNow(old, l, countsWithWas), lost = without(clausesOf(old), clausesOf(l)), who = head.includes("; ") ? "" : head.replace(/ \(.*$/, "");
    const lead = who === "" && ![...now, ...lost.slice(0, now.length === 0 ? 1 : 0)].some((x) => clausesOf(l)[0] === x || clausesOf(old)[0] === x || l.startsWith(x.slice(0, 8))) ? leadOf(l) : who;
    // A head that is a count, "2 presents", stands in what is said of it already: "2 presents (was 3): ...".
    const says = (xs: readonly string[]): string => ((rest) => (lead === "" || rest.startsWith(`${lead} (was `) ? rest : `${lead}: ${rest}`))(xs.join(" ").replace(head === "" ? "" : `${head}: `, ""));
    if (now.length > 0) out.push({ says: stopped(says(now)) });
    else if (lost.length > 0) out.push({ says: `No longer: ${goneSaid(says(lost.slice(0, 1)))}` });
  }
  return [...out, ...gone.filter((l) => !heading(l) && !spoken(l)).map((l) => ({ says: `No longer: ${goneSaid(l)}` }))];
}

/** Whether one line of the narration has every word and number of it; or, where a number alone is another, that number and what it is of: "You gain 7 Shell, to 22." has "Shell 22 of 30 (was 15)". */
function isTold(lines: readonly string[], ...parts: readonly string[]): boolean {
  const said = parts.join(" "), words = plain(said).split(" ").filter((w) => w !== ""), counts = [...said.matchAll(/(\p{L}+)?\W*?(\d+)(?: (\p{L}+))?[^()]*\(was \d+\)/gu)];
  return lines.some((l) => {
    const has = new Set(plain(l).split(" "));
    return words.every((w) => has.has(w)) || (counts.length > 0 && counts.length === (said.match(/\(was /g) ?? []).length && counts.every(([, before, n, after]) => has.has(n!) && [before, after].some((w) => w !== undefined && w.length > 2 && has.has(w.toLowerCase()))));
  });
}

function moveSaid(m: Move): string {
  const stop = "stop" in m && m.stop !== undefined ? ` (${m.stop})` : "";
  switch (m.is) {
    case "hidden":
      return `its intent is hidden${stop}`;
    case "none":
      return "does nothing";
    case "lost":
      return m.says;
    case "idle":
      return `${m.says} does nothing${m.when === undefined ? "" : ` ${m.when}`}: ${m.why}`;
    case "meant":
      return `intends ${m.says}${m.counts === undefined ? "" : ` (${m.counts})`}${m.stopped === true ? " (you have stopped it)" : stop}${m.or === undefined ? "" : `; ${m.or}`}`;
  }
}

const statusSaid = (s: Status): string => `${s.name}${s.n === undefined ? "" : ` ${s.adds === true ? "+" : ""}${s.n}`}`;

/** Statuses that are more, fewer or gone. */
function statusesNow(who: string, was: readonly Status[] | undefined, is: readonly Status[] | undefined, told: Told): readonly string[] {
  const names = [...new Set([...of(is), ...of(was)].map((s) => s.name))];
  return names.flatMap((name) => {
    const [a, b] = [was, is].map((xs) => of(xs).find((s) => s.name === name));
    if (a?.n === b?.n && (a === undefined) === (b === undefined)) return [];
    if (isTold(told.lines, who, name)) return [];
    return [b === undefined ? `no more ${name}` : `${statusSaid(b)}${a?.n === undefined ? "" : ` (was ${a.n})`}`];
  });
}

/** A foe's rules, each by its name without its number; of several with one name ("Steps after that") the one that stands as it did is itself. */
function rulesNow(was: readonly Thing[] | undefined, is: readonly Thing[] | undefined): readonly string[] {
  const key = (t: Thing): string => t.name.replace(/,? ?[+-]?\d+/g, ""), one = (a: Thing, b: Thing): boolean => a.name === b.name && a.says === b.says;
  const old = of(was).filter((t) => !of(is).some((x) => one(x, t)));
  const news = of(is).filter((t) => !of(was).some((x) => one(x, t))).map((t) => ({ t, a: ((k) => (k < 0 ? undefined : old.splice(k, 1)[0]))(old.findIndex((x) => key(x) === key(t))) }));
  return [
    ...news.flatMap(({ t, a }) => {
      if (a === undefined) return [`${t.name}: ${unstopped(t.says)}`];
      const now = clausesNow(a.says, t.says), name = a.name === t.name ? t.name : masked(a.name) === masked(t.name) ? withWas(a.name, t.name) : `${t.name} (was ${a.name})`;
      // A rule that has its number in its name says no more by saying it again.
      return a.name !== t.name && masked(a.says) === masked(t.says) ? [name] : now.length === 0 && a.name === t.name ? [] : [`${name}${now.length === 0 ? "" : `: ${unstopped(now.join(" "))}`}`];
    }),
    ...old.map((t) => `no more ${t.name}`),
  ];
}

/** What stood on one foe and stands on another now, as Last Train's sight does: each such sentence with who had it. One with a number in it, its later moves, is each foe's own. */
function handedOn(was: readonly Foe[], is: readonly Foe[]): ReadonlyMap<string, string> {
  const notes = (foes: readonly Foe[], id: Foe["id"]): readonly string[] => of(foes.find((e) => e.id === id)?.notes);
  const lost = was.filter((a) => is.some((b) => b.id === a.id)).flatMap((a) => of(a.notes).filter((s) => !/\d/.test(s) && !notes(is, a.id).includes(s)).map((s) => [s, a.name] as const));
  return new Map(lost.filter(([s]) => is.some((b) => was.some((a) => a.id === b.id) && of(b.notes).includes(s) && !notes(was, b.id).includes(s))));
}

/** Of one foe, without its name. `from`: what it has now that another had. Its notes are of the turn, its later moves among them, so of one that ended they are not told. */
function foeNow(a: Foe, b: Foe, told: Told, from: ReadonlyMap<string, string>): readonly Change[] {
  const who = b.name, line = (part: string, rank: number, says: readonly string[]): readonly Change[] => (says.length === 0 ? [] : [{ what: `foe ${b.id} ${part}`, rank, says: stopped(says.join("; ")) }]);
  const [was, is] = [a, b].map((e) => moveSaid(e.move)) as [string, string], [wasNext, isNext] = [a, b].map((e) => (e.next === undefined ? "" : moveSaid(e.next))) as [string, string];
  // A move that comes to nothing is named with why, and has what it was or will be in it.
  const moved = (x: string, y: string): string => (masked(x) === masked(y) ? withWas(x, y) : x.startsWith("“") || y.startsWith("“") ? y : `${y} (was ${x})`);
  const about = told.lines.filter((l) => l.includes(who)), own = (e: Foe): readonly string[] => (told.over === true ? [] : of(e.notes).filter((s) => !from.has(s)));
  const move = [
    ...(was === is || (b.move.is === "meant" && isTold(about, b.move.says)) || (b.move.is === "lost" && isTold(about, b.move.says)) ? [] : [moved(was, is)]),
    ...(b.waits === a.waits ? [] : [b.waits ?? "acts this turn"]),
    ...(wasNext === isNext || isNext === "" ? [] : [`next turn ${moved(wasNext, isNext)}`]),
  ];
  const count = (what: string, x: number | undefined, y: number | undefined): readonly string[] => (x === y || y === undefined || about.some((l) => /\d/.test(l)) ? [] : [`${what} ${y}${x === undefined ? "" : ` (was ${x})`}`]);
  return [
    ...line("move", RANK.move, move),
    ...line("rules", RANK.rule, [...rulesNow(a.rules, b.rules), ...[...linesNow(a.now === undefined ? [] : [a.now], b.now === undefined ? [] : [b.now]), ...linesNow(own(a), own(b))].map((x) => unstopped(x.says)), ...of(b.notes).filter((s) => from.has(s) && !of(a.notes).includes(s)).map((s) => `${unstopped(s)} (was ${from.get(s)!})`)]),
    ...line("body", RANK.foe, [...count("health", a.health?.now, b.health?.now), ...(a.health?.most === b.health?.most ? [] : [`its full health is ${b.health?.most ?? "gone"} (was ${a.health?.most ?? "none"})`]), ...(a.body === b.body || b.body === undefined || about.some((l) => /\d/.test(l)) ? [] : [withWas(a.body ?? "", b.body)]), ...count("Block", a.block, b.block), ...statusesNow(who, a.statuses, b.statuses, told)]),
  ];
}

/** What the end of the turn would cost after it, where that is another sum: only what moved. */
function endNow(was: Incoming | undefined, is: Incoming | undefined): string {
  if (is === undefined || was === undefined) return "";
  const also = linesNow(of(was.also), of(is.also)).map((x) => unstopped(x.says)).filter((s) => !s.startsWith("No longer: "));
  if ("unknown" in is || "unknown" in was) return [...("unknown" in is ? ("unknown" in was ? [] : [`what hits you is unknown, ${is.unknown}`]) : [`${is.damage} would hit you, ${is.past} ${is.after}`]), ...also].join("; ");
  const n = (now: number, before: number): string => (now === before ? "" : ` (was ${before})`), own = of(is.fromHand).map((x) => `${x.damage} from the ${x.card} in your hand`).join(", ");
  const all = is.damage === is.past && was.damage === was.past;
  return [
    ...(is.damage === was.damage && is.past === was.past ? [] : [`${is.damage === 0 ? "nothing" : is.damage} would hit you${own === "" ? "" : `, ${own}`}${n(is.damage, was.damage)}${all || is.damage === 0 ? "" : `, ${is.past} ${is.after.replace(/ if you end the turn and /, " if you ")}${n(is.past, was.past)}`}`]),
    ...of(is.hidden).filter((x) => !of(was.hidden).includes(x)),
    ...(is.and === undefined || is.and === was.and ? [] : [`and ${is.and}`]),
    ...also,
  ].join("; ");
}

function cardNow(a: HandCard, b: HandCard, energy: number | undefined): readonly string[] {
  // That less is left to pay with is known. What a game counts in its own way says itself that it is short of it.
  const short = (c: HandCard): boolean => c.cannot !== undefined && ((typeof c.cost === "number" && energy !== undefined && c.cost > energy) || /\bshort\b/.test(c.cannot));
  const says = a.says === undefined || b.says === undefined ? [] : clausesNow(a.says, b.says, partWithWas).map(unstopped);
  const [had, has] = [a, b].map((c) => `[${of(c.symbols).join(", ")}]`);
  const lost = says.length > 0 ? [] : without(clausesOf(a.says ?? ""), clausesOf(b.says ?? "")).map((x) => `no longer: ${unstopped(x)}`);
  return [
    ...(a.cost === b.cost ? [] : [`costs ${b.cost ?? "nothing"} (was ${a.cost ?? "nothing"})`]),
    ...(had === has ? [] : [`${has} (was ${had})`]),
    ...says,
    ...lost,
    ...of(b.marks).filter((x) => !of(a.marks).includes(x)),
    ...of(a.marks).filter((x) => !of(b.marks).some((y) => masked(x) === masked(y))).map((x) => `no longer: ${x}`),
    ...(a.cannot === b.cannot || short(b) || (b.cannot === undefined && short(a)) ? [] : [b.cannot === undefined ? "you can play it" : `you cannot play it: ${b.cannot}`]),
  ];
}

const named = (c: Card): string => `${c.name}${c.id === undefined ? "" : ` #${c.id}`}`;

function handNow(was: Fight, is: Fight, told: Told): readonly Change[] {
  const line = (part: string, says: readonly string[], lead: string): readonly Change[] => (says.length === 0 ? [] : [{ what: `hand ${part}`, rank: RANK.cards, says: stopped(`${lead}${says.join("; ")}`) }]);
  const old = new Map(was.hand.map((c) => [c.id, c])), now = new Set(is.hand.map((c) => c.id));
  const heard = (c: Card): boolean => told.lines.some((l) => l.includes(c.name));
  // While a question is open every card of the hand is out of reach, and that is the question's.
  const asked = is.asks !== undefined || was.asks !== undefined, bare = (c: HandCard): HandCard => (asked ? { ...c, cannot: undefined as never } : c);
  const same = is.hand.flatMap((c) => ((a) => (a === undefined ? [] : [{ c, now: cardNow(bare(a), bare(c), is.you.energy?.now) }]))(old.get(c.id))).filter((x) => x.now.length > 0);
  // What is the same of several cards is told once.
  const groups = new Map<string, Card[]>();
  for (const { c, now: says } of same) groups.set(says.join(", "), [...(groups.get(says.join(", ")) ?? []), c]);
  // What was thrown away and shuffled in can be among those drawn, so with new ones in the hand it goes by what the step did.
  // Regression (a check of these words, 2026-12-26): of a present of Santa Claude's it was told what one draws, and not that the hand goes for it.
  const drew = is.hand.some((c) => !old.has(c.id)), others = was.hand.filter((c) => c.id !== told.card);
  const left = others.filter((c) => (drew ? of(told.left).includes(c.id ?? -1) : !now.has(c.id)) && !of(told.named).includes(c.id ?? -1) && !heard(c));
  const who = (cards: readonly Card[]): string => listed([...new Set(cards.map((c) => (cards.filter((x) => x.name === c.name).length > 1 ? c.name : named(c))))]);
  return [
    ...line("numbers", [...groups].map(([says, cards]) => `${who(cards)}: ${says}`), "In your hand: "),
    ...line("comes", is.hand.filter((c) => !old.has(c.id) && !of(told.unseen).includes(c.id ?? -1) && !heard(c)).map(named), "Comes to your hand: "),
    ...(left.length > 1 && left.length === others.length ? line("goes", [`The ${left.length}${others.length < was.hand.length ? " other" : ""} cards you hold now leave your hand`], "") : line("goes", left.map(named), "Leaves your hand: ")),
  ];
}

function fightNow(was: Fight, is: Fight, told: Told, energy: string): readonly Change[] {
  const [paid, left] = [was, is].map((f) => f.you.energy?.now), played = was.hand.find((c) => c.id === told.card)?.name;
  // What is left to pay with is known, wherever the page counts it, and so is that what held of the card in the hand is over.
  const word = energy.replace(/s$/, ""), counter = (l: string, n: number | undefined): boolean => n !== undefined && new RegExp(`^${n}(?: of \\d+)? ${word}`, "i").test(l);
  // A card's price is told with the card (`handNow`), and what holds of one that was drawn is nobody's to know before.
  const ofCard = (l: string, hand: Fight, other: Fight): boolean => hand.hand.some((c) => l.startsWith(`${c.name}: `) && ((o) => o?.cost !== c.cost && (/\bcosts?\b/.test(l) || (o === undefined && hand === is)))(other.hand.find((x) => x.id === c.id)));
  const pays = new RegExp(`\\b${word}`, "i"), counts = (l: string): string => (paid !== undefined && left !== undefined && pays.test(l) ? l.replace(new RegExp(`\\b${left}\\b`), String(paid)) : l);
  // Who sinks or falls the narration has said, and what stood there of him goes with him.
  const goneKnown = (says: string): boolean => {
    const thing = /^No longer: (.*)/.exec(says)?.[1], who = thing === undefined ? "" : subject(thing);
    return thing !== undefined && ((played !== undefined && (thing.startsWith(`${played}: `) || thing.startsWith(`${played} #`))) || (who !== "" && told.lines.some((l) => l.includes(who))));
  };
  const line = (what: string, rank: number, old: readonly string[], now: readonly string[]): readonly Change[] =>
    linesNow(old.filter((l) => now.includes(l) || (!counter(l, paid) && !ofCard(l, was, is))), now.filter((l) => old.includes(l) || (!counter(l, left) && !ofCard(l, is, was))).map((l) => (old.includes(counts(l)) ? counts(l) : l))).filter(({ says }) => !isTold(told.lines, says) && !goneKnown(says)).map((x) => ({ what: `${what} ${masked(x.says).slice(0, 60)}`, rank: OF_THE_END.test(x.says) ? RANK.end : rank, ...x }));
  const out: Change[] = [];
  const end = endNow(was.incoming, is.incoming);
  if (end !== "") out.push({ what: "end", rank: RANK.end, says: stopped(`If you then end the turn: ${end}`) });
  const from = told.over === true ? new Map<string, string>() : handedOn(was.foes, is.foes);
  for (const b of is.foes) {
    const a = was.foes.find((e) => e.id === b.id);
    // With how much health a newcomer stands there and what it is about to do the narration has; its signs are read when it is there.
    const now = a !== undefined ? foeNow(a, b, told, from) : of(b.rules).length === 0 ? [] : [{ what: `foe ${b.id} comes`, rank: RANK.foe, says: stopped(of(b.rules).map((t) => t.name).join("; ")) }];
    out.push(...now.map((c) => ({ ...c, says: `${b.name}: ${c.says}` })));
  }
  const you: string[] = [];
  const [e, f] = [was.you, is.you];
  if (e.energy !== undefined && f.energy !== undefined && e.energy.turn !== f.energy.turn) you.push(`each turn ${f.energy.adds === true ? "adds" : "starts with"} ${f.energy.turn} (was ${e.energy.turn})`);
  if (e.spends?.n !== f.spends?.n && !told.lines.some((l) => /^Spend limit/.test(l))) you.push(`spend limit ${f.spends?.n ?? 0} (was ${e.spends?.n ?? 0})`);
  if (e.block !== f.block && f.block !== undefined && !told.lines.some((l) => /\d/.test(l) && /\byou\b/i.test(l))) you.push(`${f.block} left of your ${e.block ?? 0} Block`);
  you.push(...statusesNow("you", e.statuses, f.statuses, { ...told, lines: told.lines.map((l) => l.replace(/\byour\b/gi, "you")) }));
  if (you.length > 0) out.push({ what: "you", rank: RANK.you, says: stopped(`You: ${you.join("; ")}`) });
  if (is.asks !== undefined && was.asks === undefined) out.push({ what: "asks", rank: RANK.asks, says: `Then you are asked: ${is.asks.says.replace(/:$/, ".")}` });
  const asked = is.asks !== undefined || was.asks !== undefined;
  const parts: readonly (readonly [string, (f: Fight) => readonly string[]])[] = [
    ["steps", (x) => [...of(x.steps).flatMap((b) => b.steps), ...(x.optional === undefined ? [] : [x.optional])].flatMap((s) => [`${s.name}: ${[s.asks, ...(s.progress === undefined ? [] : [s.progress]), s.state].join(", ")}`, ...of(s.then)])],
    ["held", (x) => (x.held === undefined ? [] : [x.held])],
    ["rival", (x) => (x.rival === undefined ? [] : [`${x.rival.name}: ${x.rival.says} ${x.rival.filled}${x.rival.of === undefined ? "" : ` of ${x.rival.of}`}`])],
    ["room", (x) => (x.room === undefined ? [] : [`${x.room.name}: ${moveSaid(x.room.move)}`, ...(x.room.next === undefined ? [] : [`${x.room.name}, next turn: ${moveSaid(x.room.next)}`])])],
    ["comes", (x) => (x.comes === undefined ? [] : [`At the end of the enemy turn, ${x.comes.says}`])],
    ["around", (x) => of(x.around)],
    ["caught", (x) => of(x.caught)],
    ["down", (x) => of(x.down).map((d) => `${d.name} is down and gets up as turn ${d.upOnTurn} starts, with ${d.with.now} of ${d.with.most}`)],
    ["pays", (x) => (x.pays === undefined ? [] : [x.pays])],
    ["also", (x) => of(x.also)],
  ];
  // How many are still to be beaten follows from who fell.
  out.push(...line("goal", RANK.stands, of(was.goal), of(is.goal)).filter((c) => !/\(was \d+\)/.test(c.says)));
  for (const [what, read] of parts) out.push(...line(what, RANK.stands, read(was), read(is)));
  for (const id of new Set([...Object.keys(is.own ?? {}), ...Object.keys(was.own ?? {})])) out.push(...line(`own ${id}`, RANK.stands, of(was.own?.[id]), of(is.own?.[id])).filter((c) => !ofThePlayed(c.says)));
  // While a question is asked the page's other sentences are not told (views.ts).
  if (!asked) out.push(...line("pointed", RANK.stands, of(was.pointed), of(is.pointed)));
  for (const c of of(is.inPlay)) if (!of(was.inPlay).some((x) => x.id === c.id)) out.push({ what: `play ${c.id ?? c.name}`, rank: RANK.stands, says: stopped(`${c.name} stays in play${c.says === undefined ? "" : `: ${c.says}`}`) });
  return [...out, ...handNow(was, is, told)];
}

/** The number in a name, "Squid 4" or "#18", is no count that could be another: while two pages are compared it stands there in other digits. */
const WIDE = 0xff10;
const wide = (s: string): string => s.replace(/\d/g, (d) => String.fromCharCode(WIDE + Number(d)));
const narrow = (s: string): string => s.replace(/[\uff10-\uff19]/g, (d) => String(d.charCodeAt(0) - WIDE));
/** What a module has on the board under a name and a number: "Ghost 2, 1/4" beside "Ghost 3, 1/4", or a carriage. A count has no second one of its name. */
function numbered(own: Fight["own"]): readonly string[] {
  const starts = Object.values(own ?? {}).flatMap((ls) => ls.flatMap((l) => /^\s*(\p{Lu}[^\d,.:;(]* \d+)(?=[,:] )/u.exec(l)?.[1] ?? [])), of = (n: string): string => n.replace(/ \d+$/, "");
  return starts.filter((n) => starts.some((x) => x !== n && of(x) === of(n)));
}
/** What of a page is compared: not the list of what can be done, which is as long as the hand has ways to be answered. */
type Compared = Pick<Page, "calls" | "run" | "at">;
const compared = ({ calls, run, at }: Page): Compared => ({ calls, run, at });
function namesAside<T>(xs: T, pages: readonly Pick<Page, "at">[]): T {
  const names = new Set(pages.flatMap((p) => (p.at.place === "fight" ? [...p.at.foes.map((e) => e.name).filter((n) => /\d/.test(n)), ...numbered(p.at.own)] : [])));
  const all = [...names].sort((a, b) => b.length - a.length).map((n) => `${JSON.stringify(n).slice(1, -1).replace(/[\\^$.*+?()[\]{}|]/g, "\\$&")}(?!\\d)`);
  return JSON.parse(JSON.stringify(xs).replace(new RegExp(["#\\d+", ...all].join("|"), "g"), wide)) as T;
}

/** What is the same of several foes is said once: "Pipe Eel 2 and Pipe Eel 3: ..." */
export function together(says: readonly string[], page: Page): readonly string[] {
  const names = page.at.place === "fight" ? page.at.foes.map((e) => e.name) : [];
  const whose = new Map<string, string[]>();
  for (const s of says) {
    const name = names.find((n) => s.startsWith(`${n}: `)), rest = name === undefined ? s : s.slice(name.length);
    whose.set(rest, [...(whose.get(rest) ?? []), ...(name === undefined ? [] : [name])]);
  }
  return [...whose].map(([rest, who]) => `${listed(who)}${rest}`);
}

/** Everything that is otherwise on the page after an act, the most weighty first. */
export function changesOf(before: Page, after: Page, heard: Told): readonly string[] {
  const [was, is, told] = namesAside([compared(before), compared(after), heard] as const, [before, after]);
  const out: Change[] = [];
  // What a won fight brings the narration has, and the page after it is another place.
  if (is.at.place !== was.at.place) return [];
  if (was.at.place === "fight" && is.at.place === "fight") out.push(...fightNow(was.at, is.at, told, is.calls.energy));
  for (const x of linesNow(of(was.run.carried), of(is.run.carried))) if (!isTold(told.lines, x.says)) out.push({ what: `carried ${masked(x.says)}`, rank: RANK.run, ...x });
  // An answer that does nothing more is no act that does nothing: one can go on.
  if (out.length === 0 && told.lines.length === 0 && was.at.place === "fight" && was.at.asks !== undefined && !(is.at.place === "fight" && is.at.asks !== undefined)) return ["The choice is made, and nothing else changes."];
  return out.filter((c) => told.over !== true || lasts(c)).sort((a, b) => a.rank - b.rank).map((c) => narrow(capital(c.says)));
}
