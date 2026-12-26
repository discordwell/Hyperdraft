// What the game's own wiki says of one thing: a foe with its turns, a card and what it becomes, a word, an event. The page
// opens it at any time, and a player at the interface asks for it by name (`session wiki`). The same as data and as text,
// and the text is made of the data alone, as the screen is (protocol page.ts).
//
// The entries are the file that the wiki in the game is drawn from (packages/wiki src/entries.ts).

import type { AnyEntry, Course, Entries, FightRow, Marked, Reached, Turn } from "../../wiki/src/entries.ts";
import { allEntries, bare, isOpen } from "../../wiki/src/entries.ts";
import { find, indexOf, shownOf } from "../../wiki/src/find.ts";

export type WikiPage = {
  readonly kind: "card" | "foe" | "relic" | "word" | "event" | "stop" | "deck" | "page";
  readonly name: string;
  /** What tells it from another of the same name. */
  readonly beside?: string;
  /** The act one meets it in. */
  readonly act?: number;
  /** A foe's, on this run's difficulty. */
  readonly health?: string;
  /** A card's kind by the game's word: "Attack". */
  readonly type?: string;
  readonly rarity?: string;
  /** What it costs in a shop. */
  readonly price?: string;
  /** What it is and what it does. */
  readonly says: readonly string[];
  /** A card as it is found, and as it becomes. */
  readonly forms?: readonly { readonly name: string; readonly cost?: string; readonly says: string }[];
  /** The fights a foe stands in, as many as its page has: the one under way first, then the likeliest. */
  readonly fights?: readonly WikiFight[];
  readonly ways?: readonly { readonly name: string; readonly asks?: string; readonly gives: string }[];
  /** The page keeps this behind a press of its own: a second life, a last form. */
  readonly later?: readonly string[];
  readonly asked?: readonly Asked[];
};
type Asked = { readonly question: string; readonly answer: string };

/** What each foe of a fight does on its first turns, on this run's difficulty and if nobody falls. */
export type WikiFight = { readonly name: string; readonly act: number; /** It can open in several ways, and this is one of them. */ readonly way?: string; readonly foes: readonly WikiFoe[]; readonly says?: readonly string[] };
type WikiFoe = {
  readonly name: string;
  readonly health?: string;
  /** When it comes in, where it does not stand there from the first. */
  readonly comes?: string;
  readonly turns: readonly string[];
  /** After those it picks one of these. */
  readonly then?: { readonly says: string; readonly moves: readonly string[] };
};

export type WikiAnswer = {
  readonly version: 1;
  /** What is called so. */
  readonly pages: readonly WikiPage[];
  /** That there is more, which the wiki's page keeps behind a press until the run has come to it, and how to read it now. */
  readonly ahead?: string;
  /** With no such name: the questions that the wiki answers, and the names that come nearest. */
  readonly asked?: readonly Asked[];
  readonly near?: readonly string[];
};

const KIND: Readonly<Record<AnyEntry["kind"], WikiPage["kind"]>> = { c: "card", e: "foe", r: "relic", t: "word", v: "event", s: "stop", d: "deck", u: "page" };

const some = <T>(xs: readonly T[] | undefined): readonly T[] | undefined => (xs === undefined || xs.length === 0 ? undefined : xs);
const said = (xs: readonly (Marked | undefined)[]): string[] => [...new Set(xs.flatMap((x) => (x === undefined || x === "" ? [] : [bare(x)])))];
const only = <T extends object>(x: { readonly [K in keyof T]: T[K] | undefined }): T => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined)) as T;

const turnSaid = (t: Turn): string => {
  const does = t.signs.map((s) => bare(s.say)).join(" ");
  return t.name === undefined ? (does === "" ? "Nothing." : does) : does === "" ? t.name : `${t.name}: ${does}`;
};

function foeIn(e: Entries, row: Omit<FightRow, "foe"> & { readonly foe: string }, hard: boolean): WikiFoe {
  const course: Course = (hard ? row.hard : undefined) ?? row.regular;
  return only<WikiFoe>({
    name: bare(e.foes.find((f) => f.id === row.foe)?.name ?? row.foe),
    health: (hard ? row.health?.hard : undefined) ?? row.health?.regular,
    comes: row.when ?? ((row.from ?? 1) > 1 ? `on turn ${row.from}` : undefined),
    turns: course.turns.map(turnSaid),
    then: course.then === undefined ? undefined : { says: bare(course.then.line), moves: course.then.moves.map((m) => `${turnSaid(m)}${m.chance === undefined ? "" : ` (${Math.round(100 * m.chance)}%)`}`) },
  });
}

/** How many of a foe's fights its page has. */
const FIGHTS = 4;

/** For whom the wiki is read: the run's difficulty, the fight under way, how far the run has come. `anyway`: what is still ahead is told too. */
export type WikiReader = { readonly hard: boolean; readonly fight?: string | undefined; readonly reached: Reached; readonly anyway?: boolean };

function pageOfEntry(e: Entries, x: AnyEntry, by: WikiReader): WikiPage {
  const asked = e.asks.filter((a) => a.on === x.to).map((a) => ({ question: a.q, answer: bare(a.a) })), page = entrySaid(e, x, by);
  return asked.length === 0 ? page : { ...page, asked };
}

function entrySaid(e: Entries, x: AnyEntry, { hard, fight }: WikiReader): WikiPage {
  const base = { kind: KIND[x.kind], name: bare(x.it.name), beside: x.it.beside };
  switch (x.kind) {
    case "c": {
      const c = x.it;
      return only<WikiPage>({
        ...base, type: c.kind, rarity: c.rarity, price: c.price, says: said(c.exact ?? []),
        forms: c.tiers.map((t) => only({ name: t.name ?? c.name, cost: t.cost, says: t.text.map((s) => `${s.side === undefined ? "" : `${s.side}${s.cost === undefined ? "" : ` (${s.cost})`}: `}${bare(s.text)}`).join(" ") })),
      });
    }
    case "e": {
      const f = x.it, fights = [...f.fights].sort((a, b) => Number(b === fight) - Number(a === fight)).slice(0, FIGHTS).flatMap((id) => e.fights.filter((y) => y.id === id));
      const met = fights.flatMap((y): WikiFight[] => {
        const ways = [y.rows, ...(y.or ?? [])];
        return ways.map((rows, i) => only<WikiFight>({ name: bare(y.name), act: y.act, way: ways.length === 1 ? undefined : `${i + 1} of ${ways.length}`, foes: rows.map((r) => foeIn(e, r, hard)), says: some(said(y.lines ?? [])) }));
      });
      const alone = f.alone === undefined ? [] : [{ name: bare(f.name), act: f.act, foes: [foeIn(e, { foe: f.id, ...f.alone }, hard)] }];
      return only<WikiPage>({ ...base, act: f.act, health: (hard ? f.health.hard : undefined) ?? f.health.regular, says: said([f.rule, f.hint, ...(f.exact ?? []), ...(f.told ?? [])]), fights: some([...met, ...alone]), later: some(said(f.later ?? [])) });
    }
    case "r":
      return only<WikiPage>({ ...base, rarity: x.it.rarity, price: x.it.price, says: said([x.it.text, x.it.rarity === undefined ? undefined : e.say.relicHow?.[x.it.rarity], ...(x.it.exact ?? []), ...(x.it.told ?? [])]) });
    case "t":
      return only<WikiPage>({ ...base, says: said([x.it.plain, x.it.short, ...(x.it.exact ?? [])]), later: some(said(x.it.later ?? [])) });
    case "v":
      return only<WikiPage>({ ...base, act: x.it.act, says: said([x.it.says?.text, x.it.text, x.it.note]), ways: x.it.ways?.map((w) => only({ name: w.when === undefined ? w.name : `${w.when}: ${w.name}`, asks: w.asks === undefined ? undefined : bare(w.asks), gives: bare(w.gives) })) });
    case "s":
      return only<WikiPage>({ ...base, says: said([x.it.line, ...(x.it.text ?? [])]) });
    case "d":
      return only<WikiPage>({ ...base, says: said([x.it.line, ...(x.it.text ?? []), x.it.cards.map((c) => `${c.n} ${e.cards.find((y) => y.id === c.id)?.name ?? c.id}`).join(", ")]) });
    case "u":
      return only<WikiPage>({ ...base, says: said(x.it.text) });
  }
}

/** A name as it is typed: without capitals, an article, a number behind it or the mark of its level. */
const plain = (s: string): string => s.toLowerCase().replace(/^the /, "").replace(/( #?\d+|\++)$/, "").trim();

const ANYWAY = "wiki --anyway tells it now.";

/**
 * What the wiki says to `line`: the pages of what is called so; else what its search finds. What waits until it is met
 * (entries.ts `Waits`) is kept back as the page keeps it (shell wiki/frame made.ts); what waits for its act alone is
 * told, for its act stands beside its name. Regression (a check of the data, 2026-12-25): the last fight of Moult was told
 * in act 1, and nothing said that its page keeps it to itself.
 */
export function wikiOf(e: Entries, line: string, by: WikiReader): WikiAnswer {
  const all = allEntries(e), open = (x: AnyEntry | null | undefined): boolean => by.anyway === true || isOpen(x?.it.waits, by.reached);
  const untold = (x: AnyEntry | null | undefined): boolean => x?.it.waits?.unsaid === true && !open(x);
  const kept = (x: AnyEntry): boolean => !open(x) && (untold(x) || x.it.waits?.secret === true || x.it.waits?.met !== undefined);
  const called = all.filter((x) => plain(bare(x.it.name)) === plain(line)), back = called.filter(kept);
  if (called.length > 0) {
    const ahead = back.length === 0 ? undefined : back.some((x) => untold(x) || x.it.waits?.secret === true) ? `Something in the last fight. You may want to meet it there first; ${ANYWAY}` : `You have not met it yet; ${ANYWAY}`;
    return only<WikiAnswer>({ version: 1, pages: called.filter((x) => !back.includes(x)).map((x) => pageOfEntry(e, x, by)), ahead });
  }
  const found = find(indexOf(e), line), shown = found === null ? null : shownOf(found), at = new Map(all.map((x) => [x.to as string, x]));
  const hits = shown?.groups.flatMap((g) => g.hits) ?? [], near = hits.filter((h) => !untold(h.doc.entry));
  const asks = shown?.asks ?? [], asked = asks.filter(({ ask, itself }) => (itself ? !untold(at.get(ask.on)) : open(at.get(ask.on))));
  return only<WikiAnswer>({
    version: 1,
    pages: [],
    ahead: near.length === hits.length && asked.length === asks.length ? undefined : `Some of what it has on this is still ahead of you; ${ANYWAY}`,
    asked: some(asked.map(({ ask }) => ({ question: ask.q, answer: bare(ask.a) }))),
    near: some([...new Set(near.map((h) => bare(h.doc.name)))]),
  });
}

/** Turns alike that follow each other are told once: "2 to 8. Pricks: Hits you for 3." */
function turnsTold(turns: readonly string[]): string {
  const runs: { from: number; to: number; says: string }[] = [];
  for (const [i, says] of turns.entries()) {
    const last = runs.at(-1);
    if (last?.says === says) last.to = i + 1;
    else runs.push({ from: i + 1, to: i + 1, says });
  }
  return runs.map((r) => `${r.from}${r.to === r.from ? "" : ` to ${r.to}`}. ${r.says}`).join(" ");
}

/** A fight's foes, those that do the same all the way told once with how many they are. */
function foesTold(foes: readonly WikiFoe[]): string[] {
  const alike = new Map<string, { readonly of: WikiFoe; n: number }>();
  for (const x of foes) {
    const as = JSON.stringify(x), had = alike.get(as);
    if (had === undefined) alike.set(as, { of: x, n: 1 });
    else had.n += 1;
  }
  return [...alike.values()].flatMap(({ of: x, n }) => [
    `  ${n === 1 ? "" : `${n} x `}${x.name}${x.health === undefined ? "" : `, health ${x.health}`}${x.comes === undefined ? "" : `, ${x.comes.slice(0, 1).toLowerCase()}${x.comes.slice(1)}`}: ${turnsTold(x.turns)}`,
    ...(x.then === undefined ? [] : [`    ${x.then.says} ${x.then.moves.join("; ")}`]),
  ]);
}

const askedTold = (xs: readonly Asked[] | undefined): string[] => (xs ?? []).map((x) => `  ${x.question} ${x.answer}`);

function pageTold(p: WikiPage): string[] {
  const head = [p.kind, ...(p.type === undefined ? [] : [p.type]), ...(p.act === undefined ? [] : [`act ${p.act}`]), ...(p.health === undefined ? [] : [`health ${p.health}`]), ...(p.rarity === undefined ? [] : [p.rarity]), ...(p.price === undefined ? [] : [p.price])];
  return [
    `${p.name}${p.beside === undefined ? "" : ` ${p.beside}`} (${head.join(", ")})`,
    ...p.says.map((x) => `  ${x}`),
    ...(p.forms ?? []).map((f) => `  ${f.name}${f.cost === undefined ? "" : ` (${f.cost})`}: ${f.says}`),
    ...(p.ways ?? []).map((w) => `  ${w.name}${w.asks === undefined ? "" : `, for ${w.asks}`}: ${w.gives}`),
    ...(p.fights ?? []).flatMap((f) => [
      `In ${f.name}, act ${f.act}${f.way === undefined ? "" : `, way ${f.way}`}, turn by turn if nobody falls:`,
      ...foesTold(f.foes),
      ...(f.says ?? []).map((x) => `  ${x}`),
    ]),
    ...(p.later === undefined ? [] : ["What comes later in it:", ...p.later.map((x) => `  ${x}`)]),
    ...(p.asked === undefined ? [] : ["Asked about it:", ...askedTold(p.asked)]),
  ];
}

/** An answer of the wiki in words. */
export function tellWiki(a: WikiAnswer): string {
  const ahead = a.ahead === undefined ? [] : [a.ahead];
  if (a.pages.length > 0) return [...a.pages.map((p) => pageTold(p).join("\n")), ...ahead].join("\n\n");
  if (a.asked === undefined && a.near === undefined) return ahead[0] ?? "The wiki has nothing by that name.";
  return [...ahead, ...askedTold(a.asked).map((x) => x.trim()), ...(a.near === undefined ? [] : [`${a.asked === undefined ? "Nothing is called so. " : ""}Near it: ${a.near.join(", ")}`])].join("\n");
}
