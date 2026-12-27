// The report of `told.ts`: what was read of the page and of the interface, laid side by side state by state, and what the
// one has and the other lacks written down once each, with how many states show it, the nearest thing the other side says
// and where the page has it from. It is made to be gone through by a person in ten minutes, so what is said of one kind of
// thing by many of a kind (the better form of every card) is one finding with some of them named.

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import type { Said } from "../packages/shell/gfx/touch-page.ts";
import type { Box, PageRead } from "./told-page.ts";
import { knownOf, toldSo } from "./told-known.ts";
import type { Silent } from "./told-silent.ts";
import type { Answer, Fact, Unit } from "./told-match.ts";
import { inPlainWords, lookFor, masked, sameWords, sentencesOf, tokensIn, tokensOf, unitOf, unitsOf, weigher } from "./told-match.ts";

/**
 * One state as both sides have it. `tried`: what `try` said of each act the page foretold, `ends` what it said of each
 * way to end the turn, both with what is left to be worked out of it; `foes`: names by their figures' ids; `view`: what the page's
 * engine observes.
 */
export type StateRead = { readonly name: string; readonly how: string; readonly text: string; /** The part of it that the page of this moment has to have, where that is not all of it. */ readonly moment?: string; readonly page: PageRead; readonly tried: readonly (readonly string[] | null)[]; readonly ends: readonly { readonly act: string; readonly lines: readonly string[] }[]; readonly foes: Readonly<Record<string, string>>; readonly view: unknown };
/** Names of the game, in small letters. */
export type Names = { readonly cards: ReadonlySet<string>; readonly relics: ReadonlySet<string>; readonly foes: ReadonlySet<string>; /** The fights by their names: "Doctor Sulfur's Medicine Show". */ readonly fights: ReadonlySet<string>; readonly hero: string };
export type Report = { readonly text: string; readonly said: string; /** Everything that was taken as told, by the text and by the page, the weakest first, for whoever checks the matching. */ readonly told: string; /** Every sentence that is lacking, under its finding: the report shows the first few of each. */ readonly every: string; /** Whether every explanation found could be opened. */ readonly whole: boolean; /** What the lacks are said of and the text has the name of: a player can ask the interface's wiki about each. */ readonly asks: readonly string[] };

/** What a finding is about, in the order a reader wants them. */
const KINDS = ["foe", "hero", "fight", "foretold", "page", "thing", "better", "book"] as const;
type Kind = (typeof KINDS)[number];
const HEADS: Readonly<Record<Kind, string>> = {
  foe: "On a foe",
  hero: "On the hero",
  fight: "The rest of a fight",
  foretold: "What a card held over somebody would do",
  page: "Pages between fights",
  thing: "What a card, a relic or a word says",
  better: "What a card becomes when it is made better",
  book: "A foe's own page, a press on it away",
};

type Item = Fact & { readonly kind: Kind; readonly title: string; readonly state: number; /** The part of the page behind a press that it stands in. */ readonly part?: string | null; /** What a card costs: read off the head of its line. */ readonly cost?: string; /** The name of a sign and no sentence of it. */ readonly name?: true; /** A number the page draws for what will be: told wherever it stands in what `try` says. */ readonly alone?: string; /** Numbers beside signs, and no sentence. */ readonly row?: true; /** Numbers that a foe's box has without a word: any of its lines may tell each. */ readonly figures?: true; /** The card by its name with its plus. */ readonly card?: string };
/** One sentence that is lacking, whatever its numbers and names are, with all it was said of. */
type Gap = { readonly kind: Kind; readonly mask: string; readonly row: boolean; /** By the sentence and what it is said of, for one sentence with other numbers is said of two things at once: of a Highball, and of going Wide open. */ readonly said: Map<string, Quote>; readonly near: string | null; readonly missing: readonly string[]; readonly states: Set<number> };
type Quote = { readonly title: string; readonly text: string; readonly state: number; /** The name by which the interface's wiki tells it. */ readonly wiki: string | null };
const titlesOf = (g: { readonly said: ReadonlyMap<string, Quote> }): readonly string[] => [...new Map([...g.said.values()].map((q) => [masked(q.title), q.title])).values()];
const textsOf = (g: { readonly said: ReadonlyMap<string, Quote> }): readonly string[] => [...new Set([...g.said.values()].map((q) => q.text))];

const plainName = (s: string): string => s.replace(/[\u2060\u200b\u00ad]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
const has = (names: ReadonlySet<string>, title: string): boolean => names.has(plainName(title).replace(/\++$/, "").trim());

/** The key that does what is written beside it. */
const KEY = /^\p{Lu}$/u;

/** The words of a box under its title. */
function under(b: Box): readonly string[] {
  const lines = b.text.split("\n").map((l) => l.trim()).filter((l) => l !== "" && !KEY.test(l));
  return plainName(lines[0] ?? "") === plainName(b.title) ? lines.slice(1) : lines;
}

/** A bare number, a sign alone or a name again: nothing that is said of anything. */
const bare = (l: string): boolean => /^[^\p{L}]*$/u.test(l);

/**
 * The numbers a box draws beside pictures, without a word: what a foe does in the turns after this one, what an answer pays.
 * They were dropped as saying nothing, and so were Last Train's rows of moves in 28 fights (2026-12-26). What the box says
 * in words as well is told there. Several in a row are one fact (`row`); one alone is of the heading over it, of the
 * sentence that it begins ("5", "cards this turn"), or of the box (`its`).
 */
function figuresOf(lines: readonly string[]): readonly { readonly text: string; readonly what: "row" | "its" | "said" }[] {
  const worded = new Set(lines.filter((l) => !bare(l)).flatMap((l) => tokensOf(l)).filter((t) => t.n).map((t) => t.t));
  const out: { readonly text: string; readonly what: "row" | "its" | "said" }[] = [];
  for (let i = 0, j = 0; i < lines.length; i = Math.max(i + 1, j)) {
    for (j = i; j < lines.length && bare(lines[j]!); ) j++;
    const run = lines.slice(i, j).filter((l) => /\d/.test(l)), [first, ...more] = run.filter((l) => !tokensOf(l).every((t) => worded.has(t.t)));
    if (first === undefined) continue;
    const [over, next] = [lines[i - 1], lines[j]];
    if (more.length > 0) out.push({ text: run.join(", "), what: "row" });
    else if (over !== undefined && !/[.!?]$/.test(over)) out.push({ text: `${over}: ${first}`, what: "said" });
    else if (next !== undefined && /^\p{Ll}/u.test(next)) out.push({ text: `${first} ${sentencesOf(next)[0] ?? next}`, what: "said" });
    else out.push({ text: first, what: "its" });
  }
  return out;
}

/** The card a title is of: its own name, or what an act does with it ("Take Night Shift"). */
function cardOf(title: string, names: Names): string | null {
  const t = plainName(title).replace(/ for \d+(?: \p{L}+)?$/u, "").replace(/\++$/, "").trim();
  if (names.cards.has(t)) return t;
  return [...names.cards].filter((n) => t.endsWith(` ${n}`)).sort((a, b) => b.length - a.length)[0] ?? null;
}

/**
 * A card as it is drawn: "1 Rope Deal 6 damage." is its cost, its name and what it does. Before them may stand its size
 * ("1 / 4 2 Basket Star"), and a second cost ("3 or 1 Sixgill Shark", "2 + Frilled Shark"). How many of it a list has ("× 5") is no word of its
 * own: the text names each.
 */
function cardIn(text: string, names: Names): { readonly name: string; readonly cost: string | null; readonly rest: string } | null {
  const [, cost, rest = ""] = /^(?:\d+\s*\/\s*\d+\s+)?(\d+(?:\s*or\s*\d+|\s*\+)?|X)?\s*(.*)$/su.exec(text) ?? [];
  const name = [...names.cards].filter((n) => plainName(rest).startsWith(n)).sort((a, b) => b.length - a.length)[0];
  return name === undefined ? null : { name, cost: cost === undefined || !/^\d+$/.test(cost) ? null : cost, rest: rest.slice(name.length).replace(/^\s*\++/, "").replace(/^\s*×\s*\d+|\s*×\s*\d+\s*$/g, "") };
}

/** The numbers of a drawn line without words: "13 48 / 70" is a 13 and a 48 of 70. */
const groupsOf = (s: string): readonly string[] => s.match(/\d+\s*\/\s*\d+|\d+\s*[x\u00d7]\s*\d+|\d+/g) ?? [];

/** What the page says at one state, a fact each. */
function factsOf(r: StateRead, state: number, names: Names, openers: ReadonlySet<string>): readonly Item[] {
  const out: Item[] = [];
  const fight = r.page.kind === "fight";
  const foeOf = (figure: string | null): string | null => (figure === null ? null : (r.foes[figure] ?? null));
  let behind: string | null = null;
  // Which of several foes of one name it is, is no number of anything.
  const called = Object.values(r.foes).sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const nth = called.length === 0 ? null : new RegExp(`\\b(${called.join("|")}) \\d\\b(?! of| \\/)`, "g");
  const put = (kind: Kind, title: string, said: string, o: Partial<Item> = {}): void => {
    const text = nth === null ? said : said.replace(nth, "$1");
    out.push({ kind, title, text, state, part: behind, when: "any", of: null, under: title, ...o });
  };
  const kindOf = (figure: string | null, title: string, part: string | null): readonly [Kind, string | null] => {
    // "Stone Hound: 91 of 91 health" is the title over his health, and "Crawler 2" the second of them.
    const name = plainName(title.split(": ")[0]!).replace(/ \d$/, "");
    const foe = foeOf(figure) ?? (figure === null ? (Object.values(r.foes).find((n) => plainName(n) === name || plainName(n) === plainName(title)) ?? null) : null);
    return [part !== null || !fight ? "page" : foe !== null ? "foe" : figure !== null ? "hero" : "fight", foe];
  };

  /** A number in a fight is of this moment; words alone are what always holds. */
  const whenOf = (s: string): Fact["when"] => (!fight ? "any" : tokensOf(s).some((t) => t.n && t.t !== "1") ? "now" : "rule");

  const box = (b: Box, part: string | null): void => {
    behind = part;
    const lines = under(b);
    if (b.how === "in a box") {
      // A sign in a foe's box says what its move does then: "The Miracle Cure: gains 16 Block." is said of him, and is no meaning of a word.
      const whose = fight ? kindOf(b.stands.figure, b.inside ?? "", null)[1] : null;
      return lines.flatMap(sentencesOf).forEach((s) => (whose !== null && /^\p{Lu}[^:.]*: /u.test(s) ? put("foe", whose, s, { when: whenOf(s), of: whose }) : put("thing", b.title, s)));
    }
    const name = cardOf(b.title, names);
    if (name !== null) {
      const cut = lines.findIndex((l) => /^upgrade[ds]$/i.test(l));
      const own = cut < 0 ? lines : lines.slice(0, cut), better = cut < 0 ? [] : lines.slice(cut + 1);
      const held = fight && part === null && b.stands.region !== "in-play";
      const plain = (l: string): boolean => !bare(l) && plainName(l).replace(/\++$/, "").trim() !== name;
      for (const s of own.filter((l) => plain(l) && !/^no further upgrade/i.test(l)).flatMap(sentencesOf)) put("thing", name, s, { when: held ? "now" : "any", of: name, card: `${name}${/\+/.test(b.title) ? "+" : ""}` });
      for (const s of better.filter(plain).flatMap(sentencesOf)) put("better", name, s, { of: `${name}+` });
      const costs = better[better.findIndex((l) => !bare(l)) - 1];
      if (costs !== undefined && /^\d+$/.test(costs)) put("better", name, `${name}+ costs ${costs}`, { of: `${name}+`, cost: costs });
      return;
    }
    if (has(names.relics, b.title)) return lines.flatMap(sentencesOf).forEach((s) => put("thing", b.title, s));
    const [kind, foe] = kindOf(b.stands.figure, b.title, part);
    // The name of a sign is said too: that it is there is what it tells.
    if (/\p{L}{2}/u.test(b.title) && !((b.opens || openers.has(b.title)) && !/\d/.test(b.title)) && plainName(b.title) !== names.hero && !lines.some((l) => l.toLowerCase().includes(plainName(b.title)))) {
      // "In the way, Pricks, Won't fight alone": the names of three signs that have one box.
      const signs = b.title.split(", ");
      for (const name of signs.length > 1 && signs.every((s) => /^\p{Lu}[^.:\d]*$/u.test(s)) ? signs : [b.title]) put(kind, b.title, name, { when: fight ? "now" : "any", of: /\d/.test(name) ? foe : null, under: "", name: true });
    }
    for (const s of lines.filter((l) => !bare(l)).flatMap(sentencesOf)) {
      // "23 damage." under a foe's blow is of that blow.
      const its = foe !== null && plainName(b.title) !== plainName(foe) && s.split(" ").length <= 4 && /^\d/.test(s) ? `${b.title}: ${s}` : s;
      put(kind, b.title, its, { when: whenOf(s), of: foe });
    }
    for (const f of b.drawn === undefined || b.drawn.length === 0 ? figuresOf(lines) : b.drawn.map((text) => ({ text, what: "row" as const }))) {
      const its = f.what === "its";
      put(kind, b.title, its && !/\d/.test(b.title) ? `${b.title}: ${f.text}` : f.text, { when: fight ? "now" : "any", of: foe, ...(f.what === "row" ? { row: true as const } : {}), ...(foe !== null && f.what !== "said" ? { figures: true as const } : {}) });
    }
  };
  const drawn = (s: Said, boxes: readonly Box[], part: string | null): void => {
    behind = part;
    if (s.what === "place" || s.text.startsWith("(a picture")) return;
    // So many of one card in a list: the text names each.
    if (part !== null && /^×\s*\d+$/.test(s.text)) return;
    if (s.what === "card") {
      const card = cardIn(s.text, names);
      if (card === null) return sentencesOf(s.text).forEach((x) => put(fight ? "fight" : "page", part ?? "drawn on the page", x, { when: whenOf(x) }));
      const { name, cost, rest } = card;
      if (cost !== null) put("thing", name, `${name} costs ${cost}`, { of: name, when: fight && part === null ? "now" : "any", cost });
      if (!boxes.some((b) => cardOf(b.title, names) === name)) for (const x of sentencesOf(rest)) put("thing", name, x, { of: name, when: fight && part === null ? "now" : "any" });
      return;
    }
    // The key that plays a card of the hand stands beside it, and is the page's own.
    if (s.what === "button" && bare(s.text) && s.stands.tip !== null && cardOf(s.stands.tip, names) !== null) return;
    // What stands in something that explains itself is told in its box, with what it is; a number that the box has not is the page's own.
    const its = boxes.find((b) => b.title === s.stands.tip && (b.stands.figure === s.stands.figure || s.stands.figure === null));
    const all = its === undefined ? (s.stands.tip ?? "") : `${its.title} ${its.text}`;
    const boxed = new Set(tokensOf(all).map((t) => t.t));
    if (its !== undefined && tokensOf(s.text).every((t) => boxed.has(t.t))) return;
    // What only opens a part of the page is called by that part's name.
    if (s.what === "button" && !/\d/.test(s.text) && openers.has(s.runs.join("\n"))) return;
    const [kind, foe] = kindOf(s.stands.figure, s.stands.tip ?? "", part);
    const called = s.stands.tip ?? (s.what === "button" ? (s.runs.find((x) => !bare(x) && x.length > 1) ?? null) : null);
    const title = called ?? (part === null ? "drawn on the page" : `drawn in "${part}"`), none = called === null ? { under: "" } : {};
    // A count and what it counts: "12", "attacks".
    const runs = s.runs.reduce<string[]>((all, x) => (/^\d+$/.test(all.at(-1) ?? "") && /^\p{Ll}+(?: \p{Ll}+)?$/u.test(x) ? [...all.slice(0, -1), `${all.at(-1)!} ${x}`] : [...all, x]), []);
    runs.forEach((run, i) => {
      if (KEY.test(run)) return;
      if (runs[i - 1] === "→" && /^\d+$/.test(run)) return put(kind, title, `${title}: ${run}`, { when: whenOf(run), of: foe, alone: run });
      // Before a card's name at the head of a press stands its cost; further on, among what a choice gives, so many of it.
      const next = runs[i + 1], card = next === undefined || !/^\d+$/.test(run) ? null : cardOf(next, names);
      if (card !== null && runs.slice(0, i).some((x) => !bare(x))) return;
      if (card !== null) return put("thing", card, `${card} costs ${run}`, { of: card, cost: run });
      // Its first sentence is what the number is: "Might 13. Every hit deals ...".
      const is = bare(run) && s.stands.tip === null ? s.called?.split(/[.:] /)[0] : undefined;
      if (is !== undefined) return put(kind, is.replace(/ ?\d+$/, ""), is, { when: whenOf(is), of: foe });
      if (!bare(run)) return sentencesOf(run).forEach((x) => put(kind, title, x, { when: whenOf(x), of: foe, ...none }));
      const left = groupsOf(run).filter((g) => !tokensOf(g).every((t) => boxed.has(t.t)));
      // One of a pair or of several may be its neighbour's; one alone is said with the name of its sign.
      for (const g of left) put(kind, title, left.length > 1 || g.includes("/") || called === null ? g : `${called}: ${g}`, { when: fight ? "now" : "any", of: foe, ...(foe === null ? {} : { sign: true as const }) });
    });
  };

  for (const b of r.page.boxes) box(b, null);
  for (const s of r.page.said) drawn(s, r.page.boxes, null);
  // What the page offers at the end of a run (the title, another run) is no part of the run.
  for (const p of r.page.kind === "ending" ? [] : r.page.parts) {
    for (const b of p.boxes) box(b, p.name);
    for (const s of p.said) drawn(s, p.boxes, p.name);
  }
  for (const x of r.page.shut) if (x.line !== "") for (const s of sentencesOf(x.line)) put("thing", x.title, s);
  for (const w of r.page.wiki) for (const s of w.text.split("\n").slice(1).filter((l) => !bare(l)).flatMap(sentencesOf)) put("book", w.text.split("\n")[0]!, s);
  return out;
}

/** What a card's line says of its better form, as a line of that form by its own name: "Quick Fix+ (1): Deal 9 damage." A game has its own word for it: Upgraded, Practised. */
const betterLines = (text: string): readonly string[] =>
  text.split("\n").flatMap((l) => {
    const [, name, cost, does] = /^\s*(?:\d+\. )?(.+?)\+?(?: #\d+)? \([^)]*\)[^:]*: .*?\b[A-Z][a-z]+ed \(([^)]*)\): (.*)$/.exec(l) ?? [];
    return name === undefined ? [] : [`${name}+ (${cost!}): ${does!}`];
  });

/** What the page has at one state, as lines the text can be looked for in. What a card or a relic has in its box is of that alone, and so is what a foe has on its own page. */
function pageLines(r: StateRead, names: Names, same: ReadonlyMap<string, string>): readonly Unit[] {
  const lines = new Map<string, string | undefined>();
  /** The card or the relic that a title is of: "Time Clock costs 44" at a stall is Time Clock's. */
  const ownerOf = (title: string): string | undefined => [...names.relics].find((n) => plainName(title) === n || plainName(title).startsWith(`${n} `)) ?? cardOf(title, names) ?? undefined;
  const boxes = (xs: readonly Box[]): void => xs.forEach((b) => lines.set(`${b.title}. ${b.on.replaceAll("\n", " ")}. ${under(b).join(" ")}`, ownerOf(b.title)));
  const said = (xs: readonly Said[]): void => xs.forEach((s) => lines.set([s.stands.figure === null ? "" : (r.foes[s.stands.figure] ?? ""), s.stands.tip ?? "", s.text].filter((x) => x !== "").join(" "), s.what === "card" ? cardIn(s.text, names)?.name : ownerOf(s.stands.tip ?? "")));
  boxes(r.page.boxes), said(r.page.said);
  for (const x of r.page.shut) lines.set(`${x.title}. ${x.line}`, undefined);
  for (const p of r.page.parts) boxes(p.boxes), said(p.said);
  for (const w of r.page.wiki) lines.set(w.text.replaceAll("\n", " "), w.text.split("\n")[0]!);
  for (const f of r.page.foretold) f.said.forEach((s) => lines.set(s.text, undefined));
  return [...lines].map(([line, of]) => unitOf(line, "now", same, undefined, of));
}

const clausesOf = (text: string): readonly string[] => text.replace(/(?<=\d \p{Ll}+): (?=\p{Lu})/gu, "; ").split(/;\s|\s\|\s|\s\(|\)[,;.]?\s?|(?<=[.!?])\s|,\s/).map((s) => s.replace(/^\d+ [\p{Ll} ]{3,14}: (?=\p{Lu})/u, "").replace(/^\[?cannot play: |\]$|^\p{Ll}+: (?=\p{Lu})/gu, "").trim()).filter((s) => tokensOf(s).length > 0);
/**
 * The parts a line of the text is made of: a foe's line has its health, its rules and what it means to do. The word that a
 * line at the margin (`label`) begins with is the text's own heading, and is left out; but what is counted stays with a
 * number alone: of "Repeats this turn: 4." a 4 was looked for, and every page has one somewhere (2026-12-26).
 */
function partsOf(line: string, label: boolean): readonly string[] {
  const plain = line.replace(/^\d+\. /, "").replace(/#\d+/g, "");
  const [, head, after] = /^([^:]{1,40}): (.*)$/su.exec(plain) ?? [];
  if (head === undefined) return clausesOf(plain);
  const [first, ...more] = clausesOf(after!);
  if (first !== undefined && bare(first)) return [`${head}: ${first}`, ...more];
  const parts = first === undefined ? more : [first, ...more];
  return label && !head.includes(".") ? parts : [...clausesOf(head), ...parts];
}

/** Where in the sources a sentence of the page stands, by its words three at a time; a number and what a template puts in are one. */
class Sources {
  private readonly at = new Map<string, Set<number>>();
  /** What stands whole between quotes or tags: a name or a word of two is found there or nowhere. */
  private readonly whole = new Map<string, number>();
  private readonly lines: { readonly file: string; readonly line: number; readonly order: number }[] = [];
  constructor(root: string, id: string) {
    const own = join(root, "yard/games", id), pk = join(root, "yard/packages");
    const dirs = ["content", "mechanics", "wiki", "client"].map((d) => join(own, d)).concat(["mechanics/src", "core/src", "protocol/src", "run/src", "shell/src"].map((d) => join(pk, d)));
    dirs.forEach((d, order) => {
      for (const f of filesIn(d))
        readFileSync(f, "utf8").split("\n").forEach((text, i) => {
          if (/^\s*(?:\/\/|\*|\/\*|import )/.test(text)) return;
          const n = this.lines.push({ file: relative(join(root, "yard"), f), line: i + 1, order }) - 1;
          for (const q of text.matchAll(/"([^"]{2,60})"|`([^`]{2,60})`|>([^<>{}]{2,60})</g)) {
            const m = masked((q[1] ?? q[2] ?? q[3]!).replace(/\$\{[^}]*\}/g, "0"));
            if (m !== "" && !this.whole.has(m)) this.whole.set(m, n);
          }
          for (const g of grams(text.replace(/\$\{[^}]*\}/g, " # "))) this.at.set(g, (this.at.get(g) ?? new Set()).add(n));
        });
    });
  }
  find(sentence: string): { readonly file: string; readonly line: number } | null {
    const whole = this.whole.get(masked(sentence));
    if (whole !== undefined) return this.lines[whole]!;
    if (masked(sentence).split(" ").length < 4) return null;
    const want = grams(sentence), hits = new Map<number, number>();
    for (const g of want) for (const n of this.at.get(g) ?? []) hits.set(n, (hits.get(n) ?? 0) + 1);
    const [best] = [...hits].sort((a, b) => b[1] - a[1] || this.lines[a[0]]!.order - this.lines[b[0]]!.order);
    return best === undefined || best[1] < Math.max(1, want.length * 0.3) ? null : this.lines[best[0]]!;
  }
}
function filesIn(dir: string): readonly string[] {
  try {
    return readdirSync(dir, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? (/^(?:test|node_modules|dist)$/.test(x.name) ? [] : filesIn(join(dir, x.name))) : /\.tsx?$/.test(x.name) ? [join(dir, x.name)] : []));
  } catch {
    return [];
  }
}
const grams = (s: string): readonly string[] => {
  const w = s.toLowerCase().replace(/\d+/g, "#").match(/[\p{L}’']+|#/gu) ?? [];
  const n = Math.min(3, w.length);
  return n === 0 ? [] : [...new Set(w.slice(0, w.length - n + 1).map((_, i) => w.slice(i, i + n).join(" ")))].filter((g) => /[\p{L}]{3}/u.test(g));
};

/** The part of the view that has a sentence word for word (numbers aside), as a path in it. */
function inView(view: unknown, sentence: string): string | null {
  const want = masked(sentence);
  if (want.length < 8) return null;
  let found: string | null = null;
  const read = (x: unknown, at: string): void => {
    if (found !== null) return;
    if (typeof x === "string") return void ((masked(x).includes(want) || (x.length > 14 && want.includes(masked(x)))) && (found = at));
    if (Array.isArray(x)) return x.forEach((y) => read(y, `${at}[]`));
    if (typeof x === "object" && x !== null) for (const [k, y] of Object.entries(x)) read(y, `${at}${at === "" ? "" : "."}${/^\d+$/.test(k) ? "#" : k}`);
  };
  read(view, "");
  return found;
}

const quote = (s: string, most = 240): string => `"${s.length > most ? `${s.slice(0, most - 3)}...` : s}"`;
/** A card's cost is told by the head of its line: "Quick Fix #2 (1): ...". One that uses all there is has no number there. */
function costTold(x: Item, units: readonly Unit[]): Answer {
  const heads = units.flatMap((u) => {
    const m = /^(?:\d+\. )?(.+?)\+?(?: #\d+)? \(([^)]*)\)/.exec(u.line);
    return m !== null && plainName(m[1]!).replace(/\++$/, "") === x.of ? [{ cost: m[2]!, line: u.line, section: u.section }] : [];
  });
  const those = heads.filter((h) => x.when !== "now" || (h.section !== "things" && h.section !== "words"));
  const told = those.length === 0 ? heads.length > 0 || x.when !== "now" : those.some((h) => !/\d/.test(h.cost) || h.cost === x.cost);
  return { told, score: 1, missing: told ? [] : [x.cost!], near: those[0]?.line ?? null };
}

/**
 * The numbers in a foe's box are told by all its lines together: Delve! has the blow that comes now in the foe's own line, and
 * the others in the line of its moves under it.
 */
function figuresTold(x: Item, units: readonly Unit[]): Answer {
  const its = units.filter((u, i) => u.section === "now" && (u.line.toLowerCase().includes(x.of!.toLowerCase()) || (u.nobodys && ownerAbove(units, i)?.line.toLowerCase().includes(x.of!.toLowerCase()) === true)));
  const has = new Set(its.flatMap((u) => tokensIn(u)).filter((t) => t.n).map((t) => t.t));
  const missing = [...new Set(tokensOf(x.text.startsWith(`${x.title}: `) ? x.text.slice(x.title.length) : x.text).filter((t) => t.n && !has.has(t.t)).map((t) => t.t))];
  return { told: missing.length === 0, score: 1, missing, near: (its.find((u) => u.nobodys) ?? its.find((u) => u.line.startsWith(`${x.of!}: `)) ?? its[0])?.line ?? null };
}
/** The line that one in from the margin, which names nobody, stands under. */
const ownerAbove = (units: readonly Unit[], i: number): Unit | undefined => units.slice(0, i).findLast((u) => !u.nobodys);

/** From how many of its sentences, and from what share of them, a part of the page that the text has not is lacking whole. */
const WHOLE = { least: 8, share: 0.6 } as const;
/** A finding's lines: sentences that begin alike are one, with how many there are. */
const ALIKE = 4;
const wordsAlike = (mask: string): string => mask.split(" ").slice(0, ALIKE).join(" ");

export function reportOf(o: { readonly id: string; readonly title: string; readonly root: string; readonly build: string; readonly reads: readonly StateRead[]; readonly runs: number; readonly won: number; readonly missing: readonly string[]; readonly names: Names; /** What the interface's wiki says of the things whose own page was read, by its title. */ readonly wiki: ReadonlyMap<string, string>; readonly silent: readonly Silent[]; readonly same: readonly (readonly [string, string])[]; readonly plant: readonly string[] }): Report {
  const same = sameWords(o.same);
  const pairs = knownOf(o.id);
  const plain = inPlainWords(o.same);
  const things = new Set([...o.names.cards, ...o.names.relics]);
  const texts = o.reads.map((r) => unitsOf(r.text, same, { foes: Object.values(r.foes), things }));
  const better = o.reads.map((r) => betterLines(r.text).map((l) => unitOf(l, "things", same)));
  // Ending the turn is an act that the page foretells all the time, and the interface when it is asked.
  const ends = o.reads.map((r) => r.ends.flatMap((e) => e.lines.map((l): Unit => ({ ...unitOf(`(try) ${e.act}: ${l}`, "now", same), head: tokensOf(e.act) }))));
  const pages = o.reads.map((r) => pageLines(r, o.names, same));
  // All that the wiki says to a name is of that name.
  const wiki = new Map([...o.wiki].map(([title, text]) => [title, text.split("\n").filter((l) => l.trim() !== "").map((l) => unitOf(l, "words", same, undefined, ""))] as const));
  const lower = o.reads.map((r) => ` ${masked(r.text)} `);
  /** Whether the text of a state has a name: one it has can be asked about, and who is named nowhere can not. */
  const hasName = (title: string, i: number): boolean => masked(title) !== "" && lower[i]!.includes(` ${masked(title)} `);
  const weight = weigher([...new Map([...texts, ...pages].flat().map((u) => [u.line, tokensIn(u)])).values()]);

  // What opens a part of the page in one state is the same thing in another, where it is pressed in or lies under something.
  const openers = new Set(o.reads.flatMap((r) => [...r.page.openers, ...r.page.boxes.filter((b) => b.opens).map((b) => b.title)]).filter((x) => x !== ""));
  const facts = o.reads.map((r, i) => {
    const items = [...factsOf(r, i, o.names, openers)];
    o.plant.forEach((p, k) => k % o.reads.length === i && items.push({ kind: "fight", title: "PLANTED", text: p, state: i, when: "now", of: null, under: "" }));
    return items;
  });
  // A name in a sentence is one of many: the foe, the card or the sleeper that this state has.
  const called = [...new Set(facts.flat().filter((x) => /^\p{Lu}[^\d.,:]{2,}$/u.test(x.title) && x.title.split(" ").length <= 4).map((x) => x.title))];
  const sources = new Sources(o.root, o.id);
  const titles = called.filter((t) => sources.find(t)?.file.startsWith("packages/shell") !== true && !called.some((n) => n !== t && ` ${t} `.includes(` ${n} `)));
  const every = [...new Set([...titles, ...[...o.names.cards, ...o.names.relics, ...o.names.foes, ...o.names.fights].map((n) => n.replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase()))])].sort((a, b) => b.length - a.length);
  const names = every.length === 0 ? undefined : new RegExp(`(?<![\\p{L}])(?:${every.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}])\\+?(?: \\d+\\b)?`, "gu");
  /** A sentence with its names left out; a name alone is what it is. */
  const maskOf = (s: string): string => (/^\u00a7(?: \u00a7)*$/.test(masked(s, names)) ? masked(s) : masked(s, names));
  // What is said with the same numbers wherever it is said is a rule, and no fact of the moment: a rule may be told among the words.
  const forms = new Map<string, { readonly texts: Set<string>; readonly states: Set<number> }>();
  for (const x of facts.flat()) {
    const f = forms.get(masked(x.text)) ?? { texts: new Set(), states: new Set() };
    forms.set(masked(x.text), (f.texts.add(x.text), f.states.add(x.state), f));
  }
  const lasting = (x: Item): boolean => {
    const f = forms.get(masked(x.text));
    return x.kind !== "thing" && x.kind !== "foretold" && x.name !== true && x.sign !== true && x.when === "now" && f !== undefined && f.texts.size === 1 && f.states.size >= 3;
  };

  // Whom the page names and the text of that state does not: a boss who waits at the end of the act was named by the map from the first day, and stood in the report as three words of a painted sign (2026-12-26).
  const nameless = new Map<string, Set<number>>();
  for (const x of facts.flat()) {
    const name = x.title.split(": ")[0]!;
    if ((o.names.foes.has(plainName(name)) || o.names.fights.has(plainName(name))) && !hasName(name, x.state)) nameless.set(name, (nameless.get(name) ?? new Set()).add(x.state));
  }

  // What the page says and the text lacks.
  const gaps = new Map<string, Gap>();
  const told: { readonly score: number; readonly line: string }[] = [];
  let asked = 0;
  type Near = { readonly near: string | null; readonly missing: readonly string[]; readonly wiki: string | null };
  const missed: { readonly x: Item; readonly a: Near }[] = [];
  const untried = new Set<string>();
  /** How much each part of the page behind a press says in a state, by both their names. */
  const says = new Map<string, number>();
  const partOf = (x: Item): string => `${x.state}|${x.part ?? ""}`;
  const note = (x: Item, a: Near): void => {
    const mask = maskOf(x.text);
    // A sentence that two places have is one. So are the rows of one kind, whoever they are of: what is in them is another each time.
    const key = x.row === true ? `row|${x.kind}` : x.kind === "better" || x.kind === "book" || x.kind === "foretold" ? `${x.kind}|${mask}` : mask;
    const g = gaps.get(key) ?? { kind: x.kind, mask, row: x.row === true, said: new Map(), near: a.near, missing: a.missing, states: new Set() };
    const said = `${x.title}|${x.text}`;
    gaps.set(key, (g.said.has(said) || g.said.set(said, { title: x.title, text: x.text, state: x.state, wiki: a.wiki }), g.states.add(x.state), g));
  };
  /** Of how many kinds of thing it is said: a card that is bought at 15 and one at 20 are of one kind. */
  const kindsOf = (g: Gap): number => new Set([...g.said.values()].map((q) => titleMask(q.title))).size;
  const titleMask = maskOf;
  /** The name to which the wiki tells it, of those that the text of the state has. */
  const askedFor = (x: Item, i: number): string | null => [x.title, x.of].find((n) => n != null && wiki.has(n) && hasName(n, i) && lookFor({ ...x, when: "any", of: null, explains: true }, wiki.get(n)!, weight, same).told) ?? null;
  o.reads.forEach((r, i) => {
    const units = [...texts[i]!, ...ends[i]!];
    const whole = plain([r.text, ...r.ends.flatMap((e) => e.lines)].join("\n"));
    const known = new Set<string>();
    const ask = (x: Item, those: readonly Unit[], all: string): void => {
      const key = `${x.text}|${x.when}|${x.of}|${x.under}`;
      if (known.has(key)) return;
      known.add(key);
      asked++;
      if (x.part != null) says.set(partOf(x), (says.get(partOf(x)) ?? 0) + 1);
      // In the hand a card has its numbers of this moment; one that lies on the table does if played what the deck's own line says.
      const onTable = x.card !== undefined && x.when === "now" && !those.some((u) => u.section === "now" && u.owner !== null && [" #", " ("].some((after) => u.line.toLowerCase().startsWith(`${x.card!}${after}`)));
      const look = (): Answer => {
        if (x.cost !== undefined) return costTold(x, those);
        if (x.figures === true) return figuresTold(x, those);
        if (x.alone !== undefined && lookFor({ text: x.alone, when: "now", of: null, sign: true }, ends[i]!, weight, same).told) return { told: true, score: 0.5, missing: [], near: "what `try` says" };
        const said = lookFor({ ...x, ...(lasting(x) ? { when: "rule" } : onTable ? { when: "any" } : {}), ...(x.kind === "book" ? { explains: true } : {}) }, those, weight, same);
        // "7/18" over the Queen's head is the bet, which stands in a line of its own under hers.
        const under = !said.told && x.sign === true && x.of !== null ? figuresTold(x, those) : said;
        return under.told ? under : said;
      };
      const a = look();
      if (a.told) told.push({ score: a.score, line: `${a.score.toFixed(2)} ${r.name} | ${x.title} | ${x.text} | ${a.near ?? ""}` });
      else if (!toldSo(plain(x.text), all, pairs.page)) missed.push({ x, a: { near: a.near, missing: a.missing, wiki: askedFor(x, i) } });
    };
    // A thing's own page is a press away, and at the interface its wiki is a question away; so is who waits at the end of the act, over whom the map says it.
    for (const x of facts[i]!) (x.kind === "book" || (x.kind === "page" && hasName(x.title, i))) && wiki.has(x.title) ? ask(x, [...units, ...wiki.get(x.title)!], `${whole}\n${plain(o.wiki.get(x.title)!)}`) : ask(x, x.kind === "better" ? [...better[i]!, ...units] : units, whole);
    if (r.page.kind === "fight") r.page.foretold.forEach((f, k) => {
      const tried = r.tried[k] ?? null;
      const foe = f.foe === null ? null : (/^.* on (.+)$/.exec(f.foe)?.[1] ?? f.foe);
      const lines = tried ?? [];
      const those = [...units, ...lines.map((l): Unit => unitOf(`(try) ${l}`, "now", same))];
      for (const { text: s, figure } of new Map(f.said.map((x) => [`${x.text}|${x.figure}`, x])).values()) {
        // A row of numbers that a card lets one choose from is the acts' own, a line each.
        if (bare(s) && !s.includes("→")) continue;
        // What it goes from stands on the page already: what it comes to is foretold.
        const [, to, of] = /→\s*(\d+)(?:\s*\/\s*(\d+))?/.exec(s) ?? [];
        // "6 / 7 → 9 / 9" is the size of a figure, and no health that is left.
        const left = to === undefined ? s : of === undefined ? `${to} left` : `${to}/${of}`;
        const on = figure === null || figure === "player" ? null : (r.foes[figure] ?? foe), its = on !== null && / left$/.test(left);
        // An act of another name at the interface was not tried: what the page foretells of it was compared with nothing.
        if (tried === null) {
          untried.add(f.card);
          continue;
        }
        ask({ kind: "foretold", title: `${f.card} held${foe === null ? "" : ` over ${foe}`}`, text: its ? `${on}: ${left}` : left, ...(its || to === undefined ? {} : { sign: true as const }), state: i, when: "now", of: its ? on.toLowerCase() : null, under: foe ?? "" }, to === undefined ? those : those.slice(units.length), [whole, ...lines.map(plain)].join("\n"));
      }
    });
  });

  // A drawer of which the text has next to nothing (the map, in a fight) is one lack and not one for each of its lines.
  const lacks = new Map<string, number>();
  for (const { x } of missed) if (x.part != null) lacks.set(partOf(x), (lacks.get(partOf(x)) ?? 0) + 1);
  const inLost = (x: Item): boolean => x.part != null && x.kind !== "better" && (lacks.get(partOf(x)) ?? 0) >= WHOLE.least && lacks.get(partOf(x))! >= WHOLE.share * says.get(partOf(x))!;
  const order = (x: Item): number => KINDS.indexOf(x.kind);
  const parts = new Map<string, { readonly states: Set<number>; readonly texts: Set<string>; readonly fight: boolean }>();
  for (const { x, a } of missed.sort((p, q) => order(p.x) - order(q.x))) {
    if (!inLost(x)) {
      note(x, a);
      continue;
    }
    const fight = o.reads[x.state]!.page.kind === "fight", key = `${x.part}|${fight}`;
    const p = parts.get(key) ?? { states: new Set(), texts: new Set(), fight };
    parts.set(key, (p.states.add(x.state), p.texts.add(x.text), p));
  }

  // What the text says and the page lacks. A pile or a drawer is opened in some states alone, so what no page of this state has may stand on another's.
  const back = new Map<string, { readonly text: string; readonly line: string; readonly near: string | null; readonly states: Set<number> }>();
  const elsewhere = new Set<string>();
  const anywhere = [...new Map(pages.flat().map((u) => [u.line, u])).values()];
  const seen = anywhere.map((u) => u.line.toLowerCase());
  const pageSays = plain(anywhere.map((u) => u.line).join("\n"));
  const met = new Map<string, boolean>();
  /** Whether some page read has this card with most of its words: of one in no drawer that was opened nobody can say what the page would tell. */
  const metCard = (line: string): boolean => {
    const its = line.replace(/^\d+\. /, "");
    const head = plainName(its.split(/ #\d| \(|: /)[0]!).replace(/\++$/, "");
    if (!o.names.cards.has(head) && !o.names.relics.has(head)) return true;
    if (!met.has(its)) {
      const words = new Set(tokensOf(its.replace(/^[^:]*: /, "").replace(/\s*\[cannot play.*$/, "")).map((t) => t.t));
      met.set(its, anywhere.some((u, i) => seen[i]!.includes(head) && [...words].filter((w) => anywhereWords(i).has(w)).length >= 0.6 * words.size));
    }
    return met.get(its)!;
  };
  /** The cards of the draw pile stand in a drawer that a few states had opened: what they would be in another nobody read. */
  const drawn = (r: StateRead): boolean => r.page.parts.some((p) => /\bdraw\b/.test(p.id)), someDrawn = o.reads.some(drawn);
  const wordsAt = new Map<number, ReadonlySet<string>>();
  const anywhereWords = (i: number): ReadonlySet<string> => wordsAt.get(i) ?? (wordsAt.set(i, new Set(anywhere[i]!.parts.flat().map((t) => t.t))), wordsAt.get(i)!);
  const wide = new Map<string, Answer>();
  /** Whether each number of a foe's move is drawn: the page has a sign for each part of it, and no sentence of the whole. */
  const drawsMove = (part: string, i: number): boolean => {
    const its = tokensOf(part).filter((t) => t.n).map((t) => t.t);
    return its.length > 0 && its.every((n) => pages[i]!.some((u) => u.parts.some((q) => q.some((t) => t.n && t.t === n))));
  };
  /** What the drawers said that were opened, their numbers out: each is opened in a few states only, and there it has the numbers of that state. */
  const drawers = [...new Set(o.reads.flatMap((r) => r.page.parts.flatMap((p) => [...p.said.flatMap((s) => s.runs), ...p.boxes.flatMap((b) => b.text.split("\n"))]).map((l) => masked(l))))].filter((l) => l !== "").join("\n");
  o.reads.forEach((r, i) => {
    const pileShut = someDrawn && !drawn(r);
    for (const u of r.moment === undefined ? texts[i]! : unitsOf(r.moment, same)) {
      if (pileShut && /^Draw pile, /.test(u.line)) continue;
      // The map is drawn, and its lines are places and the ways between them.
      // Nor is the name of the fight, at the head of the text, a fact of it.
      if (u.section === "acts" || /^[^:]+, turn \d+$/.test(u.line) || /^Map \(|(?:^|\| )\d+[a-z] .*>|^\d+[a-z] /.test(u.line) || !metCard(u.line)) continue;
      const move = u.line.search(/\bintends /);
      for (const part of partsOf(u.line, u.label)) {
        const key = masked(part);
        // What somebody says is cut in two by its own full stops, and stands on the page whole.
        if (key === "" || /[\u201c\u201d]/.test(part) || toldSo(plain(part), pageSays, pairs.text)) continue;
        const fact: Fact = { text: part, when: "any", of: null, under: u.line.split(":")[0]!, ...(/^[^:]{1,40}: [^\p{L}]*$/u.test(part) ? { counted: true as const } : {}) };
        const all = wide.get(part) ?? lookFor(fact, anywhere, weight, same);
        const by = all.told ? (all.near ?? "") : key.split(" ").length >= 3 && drawers.includes(key) ? "a drawer that was opened" : move >= 0 && u.line.indexOf(part) >= move && drawsMove(part, i) ? "the signs of the move" : null;
        if (by !== null && !wide.has(part)) told.push({ score: all.score, line: `${all.score.toFixed(2)} ${r.name} | the text, looked for on the page | ${part} | ${by}` });
        wide.set(part, all);
        if (by !== null) {
          elsewhere.add(key);
          continue;
        }
        const g = back.get(key) ?? { text: part, line: u.line, near: all.near, states: new Set() };
        back.set(key, (g.states.add(i), g));
      }
    }
  });
  // The page has a place for a number that it told in another state: that this one had its page covered is no lack.
  for (const k of elsewhere) back.delete(k);

  /** `at`: the place itself, where a sentence of some words was found in it: what one place lacks is mended there at once. */
  const fromOf = (text: string, state: number): { readonly said: string; readonly file: string | null; readonly at: string | null; readonly shell: boolean } => {
    const some = masked(text).split(" ").length >= 3;
    const path = inView(o.reads[state]!.view, text);
    if (path !== null) return { said: `the view, \`${path}\``, file: null, at: some ? path : null, shell: false };
    const at = sources.find(text);
    if (at === null) return { said: "not found word for word", file: null, at: null, shell: false };
    const shell = at.file.startsWith("packages/shell");
    return { said: `${/\/client\//.test(at.file) ? "only the page's own code" : /^games\//.test(at.file) ? "the game's words" : shell ? "the shell" : "the rules' packages"}, ${at.file}:${at.line}`, file: at.file, at: some ? `${at.file}:${at.line}` : null, shell };
  };

  const n = o.reads.length;
  const stateList = (s: ReadonlySet<number>): string => `${s.size} ${s.size === 1 ? "state" : "states"}: ${[...new Set([...s].map((i) => o.reads[i]!.name))].slice(0, 2).join("; ")}${s.size > 2 ? "; ..." : ""}`;
  /** "enemy=ant, enemy=car" as one list under its word. */
  const listed = (xs: readonly string[]): string => {
    const by = new Map<string, Set<string>>();
    for (const x of xs) {
      const [, key, value] = /^(?:[^=]*\.)?([^=.]*)=(.*)$/.exec(x) ?? [null, "", x];
      by.set(key!, (by.get(key!) ?? new Set()).add(value!));
    }
    // What has no name for its value is a number or a flag of the view that no state had set.
    return [...by].map(([k, vs]) => `${k === "" ? "of the view " : `${k}: `}${some([...vs], 12)}`).join("; ");
  };
  const short = (t: string): string => (t.length > 60 ? `${t.slice(0, 57)}...` : t);
  const some = (xs: readonly string[], most: number): string => `${xs.slice(0, most).join(", ")}${xs.length > most ? ` and ${xs.length - most} more` : ""}`;
  const firstOf = (g: Gap): readonly [string, number] => [textsOf(g)[0]!, [...g.states][0]!];
  /** The better form of a card stands in more places than its box: a stall sells it, and an event makes it. */
  const kindNow = (g: Gap): Kind => (g.kind !== "foretold" && /\bupgrade\b/.test(fromOf(...firstOf(g)).at ?? "") ? "better" : g.kind);
  const lines: string[] = [];
  const allOf: string[] = [];
  const handling: string[] = [];
  let findings = 0;
  for (const kind of KINDS) {
    const all: { readonly g: Gap; readonly from: ReturnType<typeof fromOf>; readonly others: number }[] = [];
    // Sentences of one beginning are one: "Only one way leads on from here, to ...".
    const alike = new Map<string, Gap[]>();
    for (const g of gaps.values()) if (kindNow(g) === kind) alike.set(wordsAlike(g.mask), [...(alike.get(wordsAlike(g.mask)) ?? []), g]);
    for (const those of alike.values()) {
      const one = those.length >= 3 && those[0]!.mask.split(" ").length > ALIKE;
      for (const [i, g] of those.sort((a, b) => b.states.size - a.states.size).entries()) {
        if (one && i > 0) continue;
        const states = one ? new Set(those.flatMap((x) => [...x.states])) : g.states;
        const its = one ? { ...g, states, said: new Map(those.flatMap((x) => [...x.said])) } : g;
        const from = fromOf(...firstOf(g));
        // What the shell says of its own signs and presses, in every game alike, is no fact of this one.
        if (from.shell && !/\d/.test(g.mask.replace(/#/g, "0")) && kind !== "foretold") {
          if (kind !== "book") handling.push(`- ${quote(textsOf(g)[0]!)} (${states.size}), ${from.file}`);
          continue;
        }
        all.push({ g: its, from, others: one ? those.length - 1 : 0 });
      }
    }
    const lost = [...parts].filter(([, p]) => kind === (p.fight ? "fight" : "page"));
    const unnamed = [...nameless].map(([name, states]) => ({ name, states: new Set([...states].filter((i) => kind === (o.reads[i]!.page.kind === "fight" ? "fight" : "page"))) })).filter((x) => x.states.size > 0);
    if (all.length + lost.length + unnamed.length === 0) continue;
    // A sentence that many things have is a finding by itself; what one thing lacks is one finding, and so is a kind that lacks the same way in thing after thing.
    const groups = new Map<string, { title: string; readonly has: typeof all }>();
    const byFile = new Map<string, Set<string>>();
    const byPlace = new Map<string, typeof all>();
    for (const x of all) if (x.from.at !== null) byPlace.set(x.from.at, [...(byPlace.get(x.from.at) ?? []), x]);
    for (const x of all) if (x.from.file !== null && !x.from.file.includes("/client/") && kindsOf(x.g) < 3) byFile.set(x.from.file, (byFile.get(x.from.file) ?? new Set()).add(titleMask(titlesOf(x.g)[0]!)));
    for (const x of all) {
      const own = titlesOf(x.g);
      const file = x.from.file !== null && (kind === "page" || kind === "thing") && kindsOf(x.g) < 3 && (byFile.get(x.from.file)?.size ?? 0) >= 4 ? x.from.file : null;
      const [key, title] =
        x.g.row ? [`row|${kind}`, `Rows of signs with their numbers: ${some(own.map(short), 3)}`]
        : kind === "better" ? [kind, "The better form of a card"]
        : kind === "book" ? [kind, "What a foe's page adds"]
        : kind === "foretold" ? [wordsAlike(x.g.mask.replace(/\u00a7 ?/g, "")), some(own, 3)]
        : file !== null ? [file, `${byFile.get(file)!.size} things: ${some([...new Set(all.filter((y) => y.from.file === file && kindsOf(y.g) < 3).flatMap((y) => titlesOf(y.g)))], 3)}`]
        : x.from.at !== null && byPlace.get(x.from.at)!.length > 1 ? [x.from.at, some([...new Set(byPlace.get(x.from.at)!.flatMap((y) => titlesOf(y.g)))].map(short), 3)]
        : kindsOf(x.g) >= 3 ? [`${x.g.mask}!`, some(own.map(short), own.some((t) => t.length > 40) ? 1 : 3)]
        : [titleMask(own[0]!), own.length > 1 ? some(own.map(short), 3) : own[0]!];
      const g = groups.get(key!) ?? { title: title!, has: [] };
      groups.set(key!, (g.has.push(x), g));
    }
    const sorted = [...groups.values()].map((g) => ({ ...g, states: new Set(g.has.flatMap((x) => [...x.g.states])) })).sort((a, b) => b.states.size - a.states.size);
    lines.push("", `### ${HEADS[kind]}`);
    if (unnamed.length > 0) {
      findings++;
      allOf.push(`${findings}. Whom the page names and the text does not`, ...unnamed.map((x) => `   ${x.name} (${[...x.states].map((i) => o.reads[i]!.name).join("; ")})`));
      lines.push("", `**${findings}. Whom the page names and the text does not** (${stateList(new Set(unnamed.flatMap((x) => [...x.states])))})`, `- page: ${unnamed.sort((a, b) => b.states.size - a.states.size).map((x) => `${quote(x.name)} (${x.states.size})`).join(", ")}`, "  - text: the name is nowhere in it");
    }
    for (const [key, p] of lost) {
      findings++;
      allOf.push(`${findings}. All of "${key.split("|")[0]}"`, ...[...p.texts].map((t) => `   ${t}`));
      lines.push("", `**${findings}. All of "${key.split("|")[0]}"** (${stateList(p.states)})`, `- page: ${some([...p.texts].slice(0, 5).map((t) => quote(t, 90)), 5)}${p.texts.size > 5 ? ` and ${p.texts.size - 5} more` : ""}`, `  - text: next to nothing of it in ${p.fight ? "a fight" : "these states"}`);
    }
    // A name or a sign without a sentence says little by itself: they stand together. So do those of one state, a line each.
    const isName = (g: (typeof sorted)[number]): boolean => kind !== "foretold" && g.has.every((x) => !x.g.row && textsOf(x.g).every((t) => bare(t) || (!/\d|[.!?:]$/.test(t) && t.split(" ").length <= 4)));
    const names = sorted.filter(isName);
    const once = sorted.filter((g) => !isName(g) && g.states.size === 1);
    const keep = (title: string, has: (typeof sorted)[number]["has"]): void => void allOf.push(`${findings}. ${title}`, ...has.flatMap((x) => [...x.g.said.values()].map((q) => `   ${q.text} (${q.title}; ${o.reads[q.state]!.name}${q.wiki === null ? "" : `; \`wiki ${q.wiki}\` has it`})`)));
    /** A sentence with what it is said of, where the heading does not say that. */
    const quoted = (q: Quote, title: string, most: number): string => `${q.title === title || q.title.startsWith("drawn ") || q.text.startsWith(`${q.title}:`) ? "" : `${short(q.title)}: `}${quote(q.text, most)}`;
    const inWiki = (qs: readonly Quote[]): string => {
      const asked = [...new Set(qs.flatMap((q) => (q.wiki === null ? [] : [`\`wiki ${q.wiki}\``])))];
      return asked.length === 0 ? "" : `; asked for it, ${some(asked, 3)} ${asked.length === 1 ? "has" : "have"} it`;
    };
    for (const group of sorted.filter((g) => !isName(g) && g.states.size > 1)) {
      findings++;
      keep(group.title, group.has);
      const own = group.has.sort((a, b) => b.g.states.size - a.g.states.size);
      const most = Math.max(3, own.filter((x) => x.g.states.size > 2).length > 6 ? 6 : own.filter((x) => x.g.states.size > 2).length + 2);
      lines.push("", `**${findings}. ${group.title}** (${stateList(group.states)})`);
      for (const { g, from, others } of own.slice(0, most)) {
        // Of each sentence what it is first said of, and of one sentence said of several things the several.
        const all = [...g.said.values()], texts = [...new Map(all.map((q) => [q.text, q])).values()], of = texts.length === 1 ? all.slice(0, 2) : texts;
        lines.push(`- page: ${quoted(of[0]!, group.title, 240)}${of.length > 1 ? `, ${quoted(of[1]!, group.title, 120)}${texts.length > 2 ? ` and ${texts.length - 2} more like it` : ""}` : others > 0 ? ` and ${others} more like it` : ""}${g.states.size === group.states.size ? "" : ` (${g.states.size})`}`);
        lines.push(`  - text: ${g.near === null ? "nothing like it" : `${quote(g.near, 180)}${g.missing.length === 0 ? "" : `, without ${g.missing.join(", ")}`}`}${inWiki(all)}`);
        lines.push(`  - from: ${from.said}`);
      }
      if (own.length > most) lines.push(`- and ${own.length - most} more sentences`);
    }
    if (once.length > 0) lines.push("", "In one state each:");
    for (const { title, has } of once) {
      findings++;
      keep(title, has);
      const [first] = has, all = has.flatMap((x) => [...x.g.said.values()]), texts = [...new Map(all.map((q) => [q.text, q])).values()];
      const near = first!.g.near;
      lines.push(`- page: **${findings}. ${short(title)}**: ${texts.slice(0, 2).map((q) => quoted(q, title, 160)).join(", ")}${texts.length > 2 ? ` and ${texts.length - 2} more` : ""} | text: ${near === null ? "nothing like it" : quote(near, 100)}${first!.g.missing.length === 0 || near === null ? "" : `, without ${first!.g.missing.join(", ")}`}${inWiki(all)} | from: ${first!.from.said} | ${o.reads[[...first!.g.states][0]!]!.name}`);
    }
    if (names.length > 0) {
      findings++;
      lines.push("", `**${findings}. Names and signs that the text does not have**`, `- page: ${names.map((g) => `${[...new Set(g.has.flatMap((x) => textsOf(x.g)))].slice(0, 3).map((t) => quote(t, 60)).join(", ")} (${g.states.size})`).join(", ")}`);
    }
  }
  const ofPage = findings;
  const backLines: string[] = [];
  for (const g of [...back.values()].sort((a, b) => b.states.size - a.states.size)) {
    findings++;
    if (g.states.size === 1) backLines.push(`- **${findings}.** ${quote(g.text, 160)} | page: ${g.near === null ? "nothing like it" : quote(g.near, 100)} | ${o.reads[[...g.states][0]!]!.name}`);
    else backLines.push(`- **${findings}.** ${quote(g.text)} (${stateList(g.states)})${g.text === g.line ? "" : `\n  - in: ${quote(g.line, 160)}`}\n  - page: ${g.near === null ? "nothing like it" : quote(g.near, 160)}`);
  }

  // One card, however many of it were tried.
  const quiet = new Map<string, Silent>();
  for (const x of o.silent) {
    const it = x.act.replace(/ ?#\d+.*$/, "").replace(/ \(\d\)$/, "");
    if (!quiet.has(it)) quiet.set(it, x);
  }
  const quietLines = [...quiet.values()].map((x) => `- **${++findings}.** "${x.act}": ${some(x.changes, 3)} | ${o.reads[x.state]!.name}`);

  const opened = o.reads.reduce((s, r) => s + r.page.boxes.length + r.page.parts.reduce((k, p) => k + p.boxes.length, 0), 0);
  // A thing opened in one place says in another what it says there; one that no place let open was not read.
  const open = new Set(o.reads.flatMap((r) => [...r.page.boxes, ...r.page.parts.flatMap((p) => p.boxes)].flatMap((b) => [plainName(b.title).replace(/\++$/, ""), plainName(b.on)])));
  const shut = o.reads.flatMap((r) => [...r.page.shut, ...r.page.parts.flatMap((p) => p.shut)]).filter((x) => !open.has(plainName(x.title).replace(/\++$/, "")));
  const shutNames = [...new Set(shut.map((x) => x.title))];
  const whole = shut.length === 0 && opened > 0;
  const text = [
    `# ${o.title}: what the page tells and the interface does not, and the other way round`,
    "",
    `\`node loops/told.ts --game ${o.id}\`, build ${o.build}. ${n} states out of ${o.runs} runs by the quick test player${o.won > 0 ? `, ${o.won} of them won` : ""}. ${opened} explanations opened${shut.length === 0 ? "" : `, **${shutNames.length} not opened in any state** (${some(shutNames, 8)})`}. ${asked} things the page says were looked for in the text and in what \`try\` says.`,
    "",
    "A number in brackets is how many states show it. `text` is the nearest line of the interface. `from` is where the page has it: the view (then the interface can have it at once), the game's words, or the page's own code alone.",
    "",
    ...(untried.size === 0 ? [] : [`Not compared: what the page foretells while one of ${untried.size} cards is held (${some([...untried], 4)}), for the interface has no act of that name to try.`, ""]),
    `Not reached by any state: ${o.missing.length === 0 ? "nothing the game is known to have" : listed(o.missing)}.`,
    "",
    `## The interface lacks (${ofPage})`,
    ...lines,
    "",
    `## The page lacks (${backLines.length})`,
    "",
    ...backLines,
    "",
    `## \`try\` says that nothing would change, and something does (${quiet.size})`,
    "",
    "Each act of a fight was tried in the first states that have it. What follows is what the interface itself shows after it, beside the card that is gone and the energy that is paid.",
    "",
    ...quietLines,
    "",
    `## What the shell says of its own signs, and the interface does not (${handling.length})`,
    "",
    "How a thing on the page is pressed or drawn, the same in every game. Not counted above.",
    "",
    ...handling,
    "",
  ].join("\n");
  const asks = [...new Set(missed.flatMap(({ x }) => [x.title, ...(x.of === null ? [] : [x.of])].filter((n) => !/\d/.test(n) && n.split(" ").length <= 4 && hasName(n, x.state))))];
  return { asks, text, said: `the interface lacks ${ofPage}, the page lacks ${backLines.length}, \`try\` is silent about ${quiet.size} acts`, told: told.sort((a, b) => a.score - b.score).map((t) => t.line).join("\n"), every: `${allOf.join("\n")}\n`, whole };
}
