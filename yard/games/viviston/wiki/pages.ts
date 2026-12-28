// Everything the wiki has a page for, and how a sentence finds it: every part, person, arm, ship, stop, signal and rule.
// A new one is here the day it is written. The pages themselves are drawn in client/handbook/.

import { rests } from "../content/parts/found.ts";
import { BEGIN_WORDS } from "../content/words.ts";
import { SPREAD } from "../rules/returns.ts";
import { groupOn, standsIn } from "../rules/reckon.ts";
import type { Difficulty, Rank, StopKind, Use } from "../rules/types.ts";
import { SIEGE } from "../rules/siege.ts";
import { findHits, formMatchers, nameMatchers } from "../../../packages/wiki/src/match.ts";
import { RULES as LAW } from "../fight/engine.ts";
import { EXACT_ARMS, EXACT_PARTS, EXACT_PEOPLE } from "./exact.ts";
import { FORMER } from "./former.ts";
import { BEGIN_MORE, MANY, WORDS } from "./fight.ts";
import { QUESTIONS } from "./questions.ts";
import { RULED_ARMS, RULED_PARTS, RULED_PEOPLE } from "./rulings.ts";
import { ACT_NAMES, BERTH, STOP_NAMES, TITLE, actsOf, besideLast, book, calledBy, exactOf, hardSheetOf, nameOf, sheetOf, signalName, tongue } from "./source.ts";
import { NEVER, type Sheet } from "./shape.ts";
import { STORIES } from "./signals.ts";
import type { Rule, Shelf } from "./words.ts";
import { BEGINS, FOLLOWS_SAY, HANDS_BY, PARTS_SAY, RULES, SHIPS_SAY, STOPS_SAY, STOP_LINES } from "./words.ts";

export type Kind = "part" | "person" | "arm" | "foe" | "stop" | "signal" | "rule";
export type Entry = {
  /** `c:` a part, `r:` a person, `a:` an arm, `e:` a foe, `t:` a stop or a rule, `u:` a signal. */
  readonly id: string;
  readonly kind: Kind;
  readonly shelf: Shelf;
  readonly title: string;
  /** What a hover says. */
  readonly short: string;
  /** Everything it says, to look in. */
  readonly text: string;
  /** How a sentence says it, beside its name; none for what no sentence should lead to. */
  readonly forms: readonly string[] | null;
  /** How the words of a fight say it, where other sentences mean something else by them. */
  readonly inFight: readonly string[];
  /** It comes only after a choice somewhere else: nobody is shown it before they ask. */
  readonly later: boolean;
};

const { numbers, cards, people, arms, foes, groups, signals } = book;
export const ACTS: readonly string[] = ACT_NAMES;
/** What a page is found by beside its own lines: its questions with their answers, and the other ways to ask them, which nobody sees. */
const asked = (page: string): string[] => (QUESTIONS[page] ?? []).flatMap((q) => [q.q, q.a, ...(q.also ?? [])]);

/** How many of this part she sets out with. */
export const startsWith = (id: string): number => book.starter.filter((x) => x === id).length;
export const RULE_LIST: readonly Rule[] = [
  ...RULES({
    start: numbers.start, eat: numbers.eat, strip: numbers.rules.strip, heal: numbers.heal, feed: numbers.feed, mend: numbers.mend.hard, otherwise: ["properDistance", "wipeYourFeet", "weDontDoThatHere"].map(nameOf), softer: numbers.foeHits.regular.map((x, i) => 1 - x / (numbers.foeHits.hard[i] ?? x)),
    crate: LAW.crate, shows: numbers.shows, stolen: numbers.stolen, weight: [numbers.weight.common, numbers.weight.uncommon, numbers.weight.rare], furthered: numbers.furthered, acts: ACTS, relights: numbers.relights, lifeboat: numbers.lifeboat, grown: numbers.rules.grown,
    arms: numbers.start.arms, armKinds: 3, noPerson: numbers.noPerson, home: numbers.port.home, starters: book.starter.length, outset: [...new Set(book.starter)].map((id) => `${nameOf(id)} ×${startsWith(id)}`).join(", "), strikes: numbers.strikes, hulls: numbers.hulls, siege: SIEGE.map(({ lights, harder }) => ({ lights, harder })), many: MANY,
  }),
];
/** The words of the fight, and how a fight can begin: rules too, under headings of their own. */
export const FIGHT_RULES = Object.entries(WORDS).map(([id, t]) => ({ id, name: t.name, forms: t.forms, inFight: t.inFight ?? [], short: t.short, more: t.more, brief: t.brief }));
/** Where such a beginning comes from: what a choice at a signal costs or gives, or what lies in a graveyard. */
const whence = (how: string): string[] => {
  const brings = (uses: readonly Use[]): boolean => uses.some((u) => (u.v === "next" && u["how"] === how) || (u.v === "know" && u["what"] === how));
  const choices = Object.values(signals).flatMap((s) => s.choices), cost = choices.filter((c) => brings(c.price)).length, give = choices.filter((c) => brings(c.gain)).length;
  const found = Object.keys(book.salvage).filter((id) => brings(book.salvage[id]?.does ?? [])).map(nameOf);
  return [...(cost > 0 ? [BEGINS.price(cost)] : []), ...(give > 0 ? [BEGINS.gain(give)] : []), ...(found.length > 0 ? [BEGINS.found(found)] : [])];
};
export const BEGIN_RULES = Object.entries(BEGIN_WORDS).map(([how, line]) => ({ id: `begin-${how}`, name: (BEGINS.names satisfies Readonly<Record<keyof typeof BEGIN_WORDS, string>>)[how as keyof typeof BEGIN_WORDS], short: `${line}.`, more: [...whence(how), ...BEGIN_MORE[how as keyof typeof BEGIN_WORDS], ...(how === "weak" ? [] : [BEGINS.twice])] }));

export type Stop = Exclude<StopKind, "gate">;
export const STOPS: readonly Stop[] = ["fight", "hard", "port", "quiet", "lifeboat", "graveyard", "signal", "boss"];
const STOP_FORMS: Readonly<Record<Stop, readonly string[]>> = { fight: ["fights?"], hard: ["hard fights?", "prison ships?"], port: ["docks?"], quiet: ["the drift"], lifeboat: ["escape pods?"], graveyard: ["wreck fields?"], signal: ["signals?"], boss: ["(?<!no other )ways? out", "boss(?:es)?", "berth"] };
const { shows, eat, rules, port, graveyard } = numbers;
/** The fewest days after which somebody comes back in the same act. */
const SOON = Math.min(...Object.values(signals).flatMap(({ back }) => (typeof back?.when === "number" ? [back.when] : [])));
export const linesOf: Readonly<Record<Stop, readonly string[]>> = {
  fight: STOP_LINES.fight(shows.fight, eat, rules.strip), hard: STOP_LINES.hard(shows.hard, numbers.noPerson), port: STOP_LINES.port(port, ACTS), quiet: STOP_LINES.quiet(numbers.heal, rules.grown),
  lifeboat: STOP_LINES.lifeboat(numbers.lifeboat), graveyard: [...STOP_LINES.graveyard(graveyard.parts, graveyard.salvage, numbers.start.arms, ACTS), HANDS_BY(graveyard.hands.common, graveyard.hands.uncommon, graveyard.hands.rare)],
  signal: STOP_LINES.signal(SOON, SOON + SPREAD), boss: STOP_LINES.boss(shows.boss, 3, numbers.relights, ACTS.at(-1) ?? "", BERTH),
};

/** The groups a kind of foe stands in, and of what rank: a ship that only stands alone and hard is a named one. */
export const groupsWith = (foe: string): string[] => Object.entries(groups).filter(([, g]) => standsIn(g, foe)).map(([id]) => id);
export const rankOf = (foe: string): Rank => {
  const ranks = groupsWith(foe).map((g) => groups[g]?.rank);
  return ranks.includes("fight") || ranks.length === 0 ? "fight" : ranks.includes("hard") ? "hard" : "boss";
};
/** The ships it only ever comes with: whoever calls it, or whoever it stands beside on the way out. */
export const onlyWith = (foe: string): readonly string[] => {
  const own = groupsWith(foe), leads = own.map((g) => groups[g]?.foes[0] ?? foe);
  return own.length === 0 ? calledBy(foe) : rankOf(foe) === "boss" && !leads.includes(foe) ? [...new Set(leads)] : [];
};
/** What stands behind a press: all of the last ship, down to its name, and the turns of whoever stands only beside it. The other ways out lie open (the lead, 2026-12-22). */
export const holdsBack = (foe: string): "all" | "turns" | null => (besideLast(foe) ? "turns" : sheetOf(foe).last ? "all" : null);
/** What the wiki calls a ship before anybody asked for its name. */
const calledOf = (foe: string): string => (holdsBack(foe) === "all" ? SHIPS_SAY.holdsLast(BERTH).replace(/^./, (c) => c.toUpperCase()) : nameOf(foe));
/** What a ship is on Hard where it is otherwise there, in a line: its size and its rule, each only where it is another one. */
export function onHardOf(foe: string, act?: number): string | null {
  const s = sheetOf(foe, act), hard = hardSheetOf(foe, act);
  if (hard === null) return null;
  const said = [...(sameSize(s, hard) ? [] : [`${SHIPS_SAY.size(hard.hull, hard.pull < NEVER ? hard.pull : null, hard.wreck)}.`]), ...(hard.rule === s.rule ? [] : [hard.rule])];
  return said.length === 0 ? null : `${SHIPS_SAY.on.hard}: ${said.join(" ")}`;
}
export const sameSize = (a: Sheet, b: Sheet): boolean => a.hull === b.hull && a.pull === b.pull;
/** Its rule in one line, and after it what is otherwise on Hard. */
const ruleOf = (foe: string): string => { const hard = onHardOf(foe), { rule } = sheetOf(foe); return hard === null ? rule : `${SHIPS_SAY.on.regular}: ${rule} ${hard}`; };
/** Everything a ship's page says without a press. */
const toldOf = (foe: string): string => {
  const sheets = [sheetOf(foe), hardSheetOf(foe)].filter((s) => s !== null), held = holdsBack(foe), where = actsOf(foe).map((a) => ACTS[a - 1]);
  if (held === "all") return where.join(" ");
  return [...(held === null ? [...exactOf(foe), ...sheets.flatMap((s) => [s.rule, ...s.always, ...s.rounds.flatMap((r) => r.moves.map((m) => m.words.hard))])] : []), ...(foes[foe]?.parts ?? []).map(nameOf), ...where, ...asked(`e:${foe}`)].join(" ");
};
/** The ship somebody is locked up in; undefined for whoever is met elsewhere. */
export const cellOf = (person: string): string | undefined => Object.keys(foes).find((f) => foes[f]?.frees === person);
/** What the wiki says beside a part's or a person's own words, in one string to look in. */
const exactly = (x: { readonly as?: string; readonly own?: string; readonly metal?: string } | undefined): string => [x?.as, x?.own, x?.metal].filter((l) => l !== undefined).join(" ");
export type Crew = readonly { readonly foe: string; readonly n: number }[];
/** A group as a line: "Two Steps Behind, twice". */
export const crewOf = (group: string, difficulty: Difficulty = "regular"): Crew => {
  const out = new Map<string, number>(), g = groups[group];
  for (const f of g === undefined ? [] : groupOn(g, difficulty).foes) out.set(f, (out.get(f) ?? 0) + 1);
  return [...out].map(([foe, n]) => ({ foe, n }));
};
/** Who stands there on Hard instead; null where they are the same ships. */
export const hardCrewOf = (group: string): Crew | null => { const crew = crewOf(group, "hard"), same = crewOf(group); return crew.length === same.length && crew.every(({ foe, n }) => same.some((x) => x.foe === foe && x.n === n)) ? null : crew; };
export const groupName = (group: string): string => crewOf(group).map(({ foe, n }) => `${nameOf(foe)}${n > 1 ? ` ×${n}` : ""}`).join(", ");
/** The parts that have a page: every one but the words a hand only learns from another (`content/parts/grown.ts`). */
export const PART_IDS: readonly string[] = Object.keys(cards).filter((id) => id !== "itStuck");
export { rests };
export const carriersOf = (card: string): string[] => Object.keys(foes).filter((f) => foes[f]?.parts.includes(card));
/** Signals that hand this very part over, or bring this very person, for a choice. */
export const signalsWith = (id: string): string[] => Object.keys(signals).filter((sig) => signals[sig]?.choices.some((c) => [...c.price, ...c.gain].some((u) => (u.v === "card" || u.v === "gain") && u["id"] === id)));

/** Made when somebody first asks for it: to write the pages every ship's turns are played through, and the game's first page does not wait for that. */
export const once = <T>(make: () => T): (() => T) => { let made: { readonly it: T } | null = null; return () => (made ??= { it: make() }).it; };
const entry = (e: Partial<Entry> & Pick<Entry, "id" | "kind" | "shelf" | "title" | "short">): Entry => ({ text: e.short, forms: [], inFight: [], later: false, ...e });
/** Each shelf by itself: they are made one after the other while a page is played on. */
const shelves: readonly (() => readonly Entry[])[] = [
  () => PART_IDS.map((id) => {
    const faces = [null, ...(tongue.more(id) ? (["own", "metal"] as const) : [])].map((way) => tongue.card(id, way).text);
    const c = cards[id] as (typeof cards)[string];
    return entry({ id: `c:${id}`, kind: "part", shelf: "parts", title: nameOf(id), short: faces[0] ?? "", text: [...faces, exactly(EXACT_PARTS[id]), ...Object.values(RULED_PARTS[id] ?? {}).flat(), PARTS_SAY.rarity[c.rarity], c.family, ...carriersOf(id).map(nameOf), ...(rests(id) ? [PARTS_SAY.rests] : []), ...asked(`c:${id}`)].join(" ") });
  }),
  () => Object.keys(people).map((id) => entry({ id: `r:${id}`, kind: "person", shelf: "people", title: nameOf(id), short: tongue.personWords(id), text: [tongue.personWords(id), EXACT_PEOPLE[id] ?? "", ...(RULED_PEOPLE[id] ?? []), ...asked(`r:${id}`)].join(" "), later: people[id]?.tier === "signal" && signalsWith(id).every((g) => signals[g]?.after !== undefined) })),
  () => Object.keys(arms).filter((id) => id !== "plain").map((id) => entry({ id: `a:${id}`, kind: "arm", shelf: "people", title: nameOf(id), short: tongue.personWords(id), text: [tongue.personWords(id), EXACT_ARMS[id] ?? "", ...(RULED_ARMS[id] ?? []), ...asked(`a:${id}`)].join(" ") })),
  () => Object.keys(foes).map((id) => entry({ id: `e:${id}`, kind: "foe", shelf: "ships", title: calledOf(id), short: holdsBack(id) === null ? ruleOf(id) : holdsBack(id) === "all" ? SHIPS_SAY.press : SHIPS_SAY.besideLast, text: toldOf(id), later: besideLast(id) })),
  () => STOPS.map((k) => entry({ id: `t:${k}`, kind: "stop", shelf: "stops", title: STOP_NAMES[k], short: linesOf[k][0] ?? "", text: [...linesOf[k], ...asked(`t:${k}`)].join(" "), forms: STOP_FORMS[k] })),
  // What a signal says, costs and gives is a surprise: it is found by its name, and read on its page.
  () => Object.keys(signals).map((id) => entry({ id: `u:${id}`, kind: "signal", shelf: "stops", title: signalName(id), short: STOPS_SAY.press, later: signals[id]?.after !== undefined })),
  () => RULE_LIST.map((r) => entry({ id: `t:${r.id}`, kind: "rule", shelf: "how", title: r.name, short: r.short, text: [r.short, ...r.more, ...asked(`t:${r.id}`)].join(" "), forms: r.forms })),
  () => FIGHT_RULES.map((r) => entry({ id: `t:${r.id}`, kind: "rule", shelf: "how", title: r.name, short: r.short, text: [r.short, ...r.more, ...asked(`t:${r.id}`)].join(" "), forms: r.forms, inFight: r.inFight })),
  () => BEGIN_RULES.map((r) => entry({ id: `t:${r.id}`, kind: "rule", shelf: "how", title: r.name, short: r.short, text: [r.short, ...r.more, ...asked(`t:${r.id}`)].join(" "), forms: null })),
].map(once);
export const entries = once((): readonly Entry[] => shelves.flatMap((made) => made()));
const byId = once(() => new Map(entries().map((e) => [e.id, e])));
export const entryAt = (id: string): Entry | undefined => byId().get(id);

// ---------------------------------------------------------------------------
// Words in a sentence.

type Item = { readonly to: string; readonly matchers: readonly RegExp[] };
const itemsOf = (inFight: boolean): readonly Item[] => [
  ...entries().flatMap((e) => { const forms = [...(e.forms ?? []), ...(inFight ? e.inFight : [])]; return forms.length === 0 ? [] : [{ to: e.id, matchers: formMatchers(forms, TITLE) }]; }),
  ...entries().filter((e) => ["part", "person", "arm", "foe"].includes(e.kind)).map((e) => ({ to: e.id, matchers: nameMatchers(nameOf(e.id.slice(2)), TITLE) })),
];
const items = once(() => itemsOf(false)), itemsInFight = once(() => itemsOf(true));
/** All of it a little at a time, for a page with nothing else to do: so the first card in a fight and the first look into the wiki do not wait either. */
export function* readAhead(): Generator<undefined, void> {
  for (const id of Object.keys(foes)) yield void sheetOf(id, 1);
  for (const id of Object.keys(foes)) { yield void sheetOf(id); yield void hardSheetOf(id); }
  for (const make of [...shelves, entries, items, itemsInFight]) yield void make();
}
/** What a sentence says, in pieces: words, and words that lead somewhere. `inFight`: it is about a fight, where "hold" and "place" are words of the game. */
export function pieces(text: string, own?: string, inFight = false): { readonly text: string; readonly to: string | null }[] {
  const out: { text: string; to: string | null }[] = [];
  let at = 0;
  for (const h of findHits(inFight ? itemsInFight() : items(), text)) {
    if (h.term.to === own) continue;
    if (h.start > at) out.push({ text: text.slice(at, h.start), to: null });
    out.push({ text: text.slice(h.start, h.end), to: h.term.to });
    at = h.end;
  }
  if (at < text.length) out.push({ text: text.slice(at), to: null });
  return out;
}
export const leadsTo = (text: string, own?: string, inFight = false): string[] => [...new Set(pieces(text, own, inFight).flatMap((p) => (p.to === null ? [] : [p.to])))];

// ---------------------------------------------------------------------------
// Looking something up.

const plain = (s: string): string => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "");
const wordsOf = (s: string): string[] => plain(s).split(/[^\p{L}\p{N}+]+/u).filter((w) => w !== "");
const hay = once(() => entries().map((e) => ({ e, title: wordsOf(e.title).join(" "), name: e.kind === "foe" ? wordsOf(nameOf(e.id.slice(2))).join(" ") : null, former: e.kind === "part" && FORMER[e.id.slice(2)] !== undefined ? wordsOf(FORMER[e.id.slice(2)] as string).join(" ") : null, text: plain(e.text), said: [...(e.forms ?? []), ...e.inFight].map((f) => new RegExp(`^(?:${f})$`, "i")) })));

const tales = once(() => [...STORIES].map(([id, story]) => ({ id: `u:${id}`, words: new Set(wordsOf(story)) })));
/** Signals whose story has all these words: said to be there, but not where, nor what comes of it. Short words have to be there as they are. */
const inStories = (words: readonly string[]): string[] => tales().filter((t) => words.every((w) => t.words.has(w) || (w.length > 3 && [...t.words].some((x) => x.startsWith(w))))).map((t) => t.id);

/** The words of somebody's name that nothing else here is called or says: "Wilf" is one of us, "first" is not. */
const ownNames = once((): ReadonlyMap<string, readonly string[]> => new Map(hay().filter((x) => x.e.kind === "person" && x.e.later).map((x) => [x.e.id, x.title.split(" ").filter((w) => !hay().some((y) => y !== x && ` ${y.title} ${y.text} `.includes(` ${w}`)))])));

/**
 * What was typed: things named so first, or that a sentence calls so, then those that begin so, then those that say it;
 * and last the signals that have it in their story. What only comes later answers to its name alone, with "The" or "A"
 * before it or without, and somebody to his own name alone: a choice says "Wilf" and no more. The last ship, looked up by its name, is shown by it, for the chart gives it; its page still
 * waits for a press (the lead, 2026-12-22). By its former name a part is found where that is asked for, begun or with a
 * word before it too ("Hauling"), but then after everything that is called or says so today.
 */
export function lookUp(typed: string, former = false): Entry[] {
  const words = wordsOf(typed);
  if (words.length === 0) return [];
  const all = words.join(" "), bare = (name: string): string => name.replace(/^(?:the|an?) /, "");
  const pages = hay(), own = ownNames();
  const rank = (x: (typeof pages)[number]): number => {
    if (x.title === all || x.name === all) return 0;
    if (x.e.later) return bare(x.title) === all || own.get(x.e.id)?.includes(all) ? 1 : 9;
    if (x.said.some((f) => f.test(all)) || (former && x.former === all)) return 1;
    if (x.title.startsWith(all) || x.name?.startsWith(all)) return 1.5;
    if (words.every((w) => x.title.includes(w))) return 2;
    if (words.every((w) => ` ${x.text}`.includes(` ${w}`))) return x.e.kind === "rule" || x.e.kind === "stop" ? 3 : 4;
    if (words.every((w) => `${x.title} ${x.text}`.includes(w))) return 5;
    return former && x.former !== null && ((all.length > 2 && x.former.startsWith(all)) || all.endsWith(` ${x.former}`)) ? 6 : 9;
  };
  const byName = (x: (typeof pages)[number]): boolean => x.name !== null && x.name !== x.title && x.name.startsWith(all);
  const found = pages.map((x) => ({ e: byName(x) ? { ...x.e, title: nameOf(x.e.id.slice(2)) } : own.has(x.e.id) ? { ...x.e, short: FOLLOWS_SAY.aboard } : x.e, r: rank(x) })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r).map((x) => x.e);
  const told = inStories(words).filter((id) => !found.some((e) => e.id === id)).flatMap((id) => { const e = entryAt(id); return e === undefined ? [] : [{ ...e, title: FOLLOWS_SAY.found(e.title), short: FOLLOWS_SAY.says(typed.trim()) }]; });
  return [...found, ...told];
}
