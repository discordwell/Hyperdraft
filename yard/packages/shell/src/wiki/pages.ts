// The wiki pages the game's build holds, for an explanation's way to the wiki (the kit's GRAMMAR.md rule 4; ui/Tip.tsx):
// the ids of `wiki/ask.json` once it is read (wiki/ask.ts `askFile`, asked for behind the title, main.tsx), and
// before that, or where no file stands beside the page, the pages of the game's terms (`termPages`), the
// pages the panel draws then. A thing or a word whose page is not among them has no Wiki control and a click inside its
// explanation does nothing: never a dead link or an empty page. One for the page, as the tooltips' store is.
//
// The file holds some pages back, a later act's foes (registry.ts `LaterPage`): each opens once a run in this browser has
// come to its act (`reachAct`, wiki/reached.ts), or when the player asks for it by name and then presses to see it
// (`showHeld`; Panel.tsx). Some are held back past their act (registry.ts `MetPage`): what a foe comes back as when it
// falls has its page once it has stood in front of the player (`foesStood`), and nothing says there is one before that.

import type { Entries, Reached } from "../../../wiki/src/entries.ts";
import { allEntries, isOpen } from "../../../wiki/src/entries.ts";
import type { AskFile, AskPage, CompiledTerms, GameTerms } from "../../../wiki/src/registry.ts";
import { ownPage, pageOf, pagesAt } from "../../../wiki/src/registry.ts";
import type { CardFace } from "../game.ts";
import type { MapStopFacts } from "../page.ts";
import { askFile } from "./ask.ts";
import { ENTRIES } from "./entries.ts";
import { compiledTerms, termNamed, termPage } from "./terms.ts";

/** The pages known now. */
export type Pages = {
  readonly ids: ReadonlySet<string>;
  /** Each card's page, by its title in lower case. */
  readonly cards: ReadonlyMap<string, string>;
  /**
   * The page of whatever else has a name of its own in the entries, by that name in lower case: a foe, a relic, an event, a
   * stop, a fight (its foremost foe's). A name two of them share is none of them's.
   */
  readonly named: ReadonlyMap<string, string>;
  /** Of the run's map: a stop's page by its kind's id and by its name with no article before it, and the foe an act ends with by its fight's id. */
  readonly stops: ReadonlyMap<string, string>;
  readonly cases: ReadonlyMap<string, string>;
};

const NONE: Pages = { ids: new Set(), cards: new Map(), named: new Map(), stops: new Map(), cases: new Map() };

const low = (name: string): string => name.trim().toLowerCase();
/** A name without its article: a map says "Undercity" on the stop the wiki calls "The undercity". */
const plain = (name: string): string => low(name).replace(/^(the|an?) /, "");

/**
 * A line of a foe's page as a player on Hard needs it: Hard's own numbers and no others, where the file gives both
 * ("Health 179, 210 on Hard.", "Swing: 16 damage. On Hard: 18 damage."; packages/wiki/src/ask.ts `foeText`).
 * Regression (a player's run on Hard, 2026-12-23): the page led with Regular's, and its sign said 16 beside a foe about to
 * hit for 18.
 */
export const onHard = (line: string): string => line.replace(/^(Health) .+?, (.+?) on Hard\b/, "$1 $2").replace(/^([^:]+: ).*? On Hard: /, "$1");

/** The pages the panel can draw from the game's terms alone (no wiki file beside the page, or not here yet): one per term, and the game's own. */
export function termPages(terms: GameTerms): AskPage[] {
  // One that tells of a later act waits for the file, which knows how far a run has come.
  const own = (terms.pages ?? []).filter((p) => (p.act ?? 1) === 1).map((p): AskPage => ({ id: ownPage(p), kind: "rule", title: p.title, text: p.text, links: [], asks: p.asks }));
  return [...terms.terms.map((t) => ({
    id: `t:${t.id}`,
    kind: "term" as const,
    title: t.name,
    short: t.short,
    text: [t.short, ...t.page].join("\n"),
    links: t.rules.map((r) => `u:${r}`),
    // A foe a term names is left out with no file: the file's writer leaves out the foes a player has not met yet.
    makes: t.makes.filter((r) => r.kind !== "foe").map(pageOf),
    reads: t.reads.filter((r) => r.kind !== "foe").map(pageOf),
    ...(terms.asks?.[`t:${t.id}`] === undefined ? {} : { asks: terms.asks[`t:${t.id}`]! }),
    ...(terms.questions?.[`t:${t.id}`] === undefined ? {} : { questions: terms.questions[`t:${t.id}`]! }),
  })), ...own];
}

/** The pages of a wiki file, else of the game's terms alone. */
export function pagesOf(file: AskFile | null, terms: GameTerms | undefined): Pages {
  const pages = file?.pages ?? (terms === undefined ? [] : termPages(terms));
  return { ...NONE, ids: new Set(pages.map((p) => p.id)), cards: new Map(pages.filter((p) => p.kind === "card").map((p) => [low(p.title), p.id])) };
}

/** The furthest act a run in this browser has come to, the foes that have stood in one (as pages), and the pages pressed open before theirs. */
let reached = 1;
let stood: ReadonlySet<string> = new Set();
let pressed: ReadonlySet<string> = new Set();

/** A wiki file as this player may read it: the pages open to them, and in `later` those still held back. */
export function openPages(f: AskFile): AskFile {
  const { pages, held } = pagesAt(f, reached);
  const shown = held.filter((p) => pressed.has(p.id));
  const { later: _, met: __, ...rest } = f;
  const met = new Map((f.met ?? []).filter((p) => p.met.every((id) => stood.has(id))).map((p) => [p.id, p]));
  const later = held.filter((p) => !pressed.has(p.id) && !met.has(p.id));
  const open = [...pages, ...shown];
  return { ...rest, pages: met.size === 0 ? open : [...open.filter((p) => !met.has(p.id)), ...met.values()], ...(later.length === 0 ? {} : { later }) };
}

/** These foes (by id) have stood in front of the player: the pages that waited for them open. */
export function foesStood(ids: readonly string[]): void {
  const fresh = ids.map((id) => `e:${id}`).filter((id) => !stood.has(id));
  if (fresh.length === 0) return;
  stood = new Set([...stood, ...fresh]);
  emit();
}

/** The foes that have stood in front of the player, as pages. */
export const stoodNow = (): ReadonlySet<string> => stood;

/** How far the player has come over all their runs here, as an entry's `waits` asks it. */
export const reachedNow = (): Reached => ({ act: reached, met: new Set([...stood].map((id) => id.slice(2))) });

/** The pages of the entries every game's frame is filled with: all of them but the ones nobody is told of yet. */
export function entryPages(e: Entries, at: Reached): Pages {
  const all = allEntries(e).filter(({ it }) => it.waits?.unsaid !== true || isOpen(it.waits, at));
  const ids = new Set<string>(all.map(({ to }) => to));
  // Regression (2026-12-24): a sign that led to a page another entry tells now ("Hits a carriage", once a rule's) had no way to the wiki.
  for (const [was, to] of Object.entries(e.moved)) if (to !== undefined && ids.has(to)) ids.add(was);
  // A fight is looked up at whoever leads it, for a fight has no page of its own; one told as an event, at the event.
  const roles = new Map(e.foes.map((f) => [f.id, f.role]));
  const fights = e.fights.flatMap((f) => {
    const lead = f.rows.find((r) => roles.get(r.foe) === f.kind) ?? f.rows[0];
    const to = f.event !== undefined ? `v:${f.event}` : lead === undefined ? "" : `e:${lead.foe}`;
    return ids.has(to) ? [{ id: f.id, name: f.name, to }] : [];
  });
  const named = new Map<string, string | null>();
  const say = (name: string, to: string): void => {
    const was = named.get(low(name));
    named.set(low(name), was === undefined || was === to ? to : null);
  };
  for (const { kind, to, it } of all) if (kind === "e" || kind === "r" || kind === "v" || kind === "s") say(it.name, to);
  const own = new Set(named.keys());
  for (const f of fights) if (!own.has(low(f.name))) say(f.name, f.to);
  return {
    ids,
    cards: new Map(e.cards.map((c) => [low(c.name), `c:${c.id}`])),
    named: new Map([...named].flatMap(([name, to]) => (to === null ? [] : [[name, to] as const]))),
    stops: new Map([...e.stops.map((s) => [plain(s.name), `s:${s.id}`] as const), ...e.stops.map((s) => [s.id, `s:${s.id}`] as const)]),
    cases: new Map(fights.map((f) => [f.id, f.to])),
  };
}

/** A run has come to this act: its pages open, and those of the acts before it. */
export function reachAct(act: number): void {
  if (!(act > reached)) return;
  reached = act;
  emit();
}

/** How far this player's runs have come. */
export const actReached = (): number => reached;

/** Opens one page before its act, on the player's own press. */
export function showHeld(id: string): void {
  pressed = new Set([...pressed, id]);
  emit();
}

let file: AskFile | null = null;
/** The game has the frame every game's wiki has (game.ts `WikiParts.frame`): its pages are the ones of `ENTRIES`, once they are here. */
let framed = false;
let asking = false;
let terms: GameTerms | undefined;
let title: string | undefined;
let now: Pages = NONE;
const listeners = new Set<() => void>();

function emit(): void {
  const entries = framed ? ENTRIES.now().it : null;
  now = entries !== null ? entryPages(entries, reachedNow()) : pagesOf(file === null ? null : openPages(file), terms);
  for (const l of [...listeners]) l();
}

/** The game's terms, handed in by the page's tooltip layer (ui/Tip.tsx `TipLayer`), and its title. */
export function setGameTerms(next: GameTerms | undefined, gameTitle?: string): void {
  if (next === terms && gameTitle === title) return;
  terms = next;
  title = gameTitle;
  emit();
}

let unheard: () => void = () => {};
/**
 * Whether the game has the frame every game's wiki has, handed in with its terms. Its pages are known as the entries come,
 * whoever asked for them. Regression (2026-12-24): they were read only where this file had asked, and of a page of offered
 * cards the wiki lit the money and the health and none of the cards.
 */
export function setFramed(on: boolean): void {
  if (on === framed) return;
  framed = on;
  unheard();
  unheard = on ? ENTRIES.subscribe(emit) : () => {};
  emit();
}

/**
 * Reads the wiki file if it is not read yet (once; a read lost on the way is asked again next time). A game that gives no
 * terms has no file beside its page (packages/shell/bin/build.ts `writeShellAsk`), so none is asked for.
 */
export function wantPages(): void {
  if (framed && typeof fetch === "function") return void ENTRIES.want();
  if (file !== null || asking || terms === undefined || typeof fetch !== "function") return;
  asking = true;
  void askFile().then((f) => {
    asking = false;
    if (f === null) return;
    file = f;
    emit();
  });
}

/** The pages known now. */
export const pagesNow = (): Pages => now;

export const subscribePages = (l: () => void): (() => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Whether the build holds a page of this id. */
export const hasPage = (id: string | null | undefined): id is string => id != null && now.ids.has(id);

/**
 * Whether a press on a thing opens this page: the build holds it, or what it holds is still on its way, and the wiki says so
 * until it is here (Framed.tsx). Regression (2026-12-24, somebody new): for the first seconds of a visit nothing on the map
 * but the kinds of its stops had a page, and a boss led to the word Boss.
 */
export const opensPage = (id: string | null | undefined): id is string => hasPage(id) || (id != null && framed && ENTRIES.now().it === null);

/** A card's page: `c:<id>` where the face names its id, else the card page of its title (an upgrade's "+" left off). */
export function cardPage(face: CardFace, pages: Pages = now): string | null {
  if (face.id !== undefined) return `c:${face.id}`;
  const t = low(face.title);
  return pages.cards.get(t) ?? pages.cards.get(t.replace(/\s*\++$/, "")) ?? null;
}

/** The term a thing's title names whole ("Cracks 2"), as its page, or null. */
export function termPageNamed(word: string): string | null {
  const c: CompiledTerms | null = compiledTerms(terms, title);
  const t = termNamed(c, word);
  return t === null ? null : termPage(t.id);
}

let thingPage: ((title: string) => string | null) | undefined;

/** How the game names its things' pages by their tooltips' titles (game.ts `WikiParts.thingPage`), handed in with its terms. */
export function setThingPages(next: ((title: string) => string | null) | undefined): void {
  thingPage = next;
}

/** The page of the thing a tooltip's title names: the term it names whole, else what the game says of it, else the one entry of that name; null for none. */
export const thingPageNamed = (word: string): string | null => termPageNamed(word) ?? thingPage?.(word) ?? now.named.get(low(word)) ?? null;

/**
 * The page of a stop of the run's map (page.ts `MapStopFacts`), `word` its kind's word there. Where the map says what
 * stands at it, that thing's own page: the foe an act ends with, an event or a fight a relic or a rider has shown, one the
 * run has been through. Else its kind's. An unknown stop has the page of its kind, with all that can stand at one: which
 * of them it will be is told no sooner than the map tells it.
 *
 * The owner's Mac, 2026-12-24: "whatever says a name on the page can be looked up from there, the map included."
 */
export function stopPage(stop: Pick<MapStopFacts, "kind" | "name" | "case">, word: string, pages: Pages = now): string | null {
  const ways = [pages.cases.get(stop.case ?? ""), pages.named.get(low(stop.name ?? "")), pages.stops.get(stop.kind), pages.stops.get(plain(word)), thingPageNamed(word)];
  return ways.find((to) => to != null && pages.ids.has(to)) ?? null;
}

/** Forgets the file, the terms and how far the player has come, for tests. */
export function forgetPages(): void {
  file = null;
  framed = false;
  asking = false;
  terms = undefined;
  title = undefined;
  thingPage = undefined;
  reached = 1;
  stood = new Set();
  pressed = new Set();
  now = NONE;
}

/** Sets the file read, for tests. */
export function setPagesFile(f: AskFile | null): void {
  file = f;
  emit();
}
