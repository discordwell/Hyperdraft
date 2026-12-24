// What became of each written line and picture of a game, and how it is told: what no code uses, what no run met, and how
// often the others came.

import type { Played } from "./plays.ts";
import type { Written } from "./unused.ts";
import type { Like, Line, Thing } from "./written.ts";
import { folderOf, likes, partsOf, thingsOf } from "./written.ts";
import { pictureThing } from "./pictures.ts";

/**
 * `unused`: no code asks for it, though its words may be heard from elsewhere. `tests`: only the makers' tests do. `wiki`:
 * only the wiki does. `no run`: nothing of its thing (a person, a scene, an ending) came in any run, and a page here would
 * have said it. `unsaid`: its thing came, and this line of it was not said: a choice nobody took, a card nobody pointed
 * at. `unseen`: no page drawn in Node says it or its like, so a canvas, a pointer or a press may. `standing`: on the
 * title, in the introduction or in a drawer, whoever plays. `met`: some run said it.
 */
export type Fate = "unused" | "tests" | "wiki" | "no run" | "unsaid" | "unseen" | "standing" | "met";
export type Told = {
  readonly line: Line;
  readonly fate: Fate;
  /** The runs that met it, of how many of their kind: the kind that met it most, for a fight's line comes only where fights are drawn. */
  readonly runs: number;
  readonly of: number;
  /** The most times it came in one run, and how many times a run on the whole. */
  readonly most: number;
  readonly mean: number;
  /** Counted over runs that play as a person does, not over those that take whatever is offered or are helped by nobody. */
  readonly played: boolean;
};

/** The least share of a line's like that a page here must say for its silence to tell of the runs, and not of Node. */
const LIKELY = 1 / 5;
/** The fewest runs of a kind that a share of them says something of. */
const ENOUGH = 20;
/** Whether a site is a function, and not a module as it loads or the game as it is handed over whole. */
const isFunction = (site: string): boolean => /#\d+$/.test(site);

export function fatesOf(w: Written, p: Played): readonly Told[] {
  const unused = new Set(w.unused);
  const kinds = new Map<string, number>();
  for (const r of p.runs) kinds.set(r.who, (kinds.get(r.who) ?? 0) + 1);
  const counts = w.lines.map(() => new Map<string, { runs: number; times: number; most: number }>());
  const seen = new Set(p.standing);
  for (const r of p.runs)
    for (const [i, times] of r.lines) {
      seen.add(i);
      if (times === 0) continue;
      const c = counts[i]!.get(r.who) ?? { runs: 0, times: 0, most: 0 };
      counts[i]!.set(r.who, { runs: c.runs + 1, times: c.times + times, most: Math.max(c.most, times) });
    }
  const met = new Set(w.lines.filter((_, i) => seen.has(i)));
  const like = likes(w.lines);
  /** The lines that stand as this one does: its field in other records, else the others of its function, its record, or its folder's records of the same field. */
  const ways = [(l: Line) => `${l.file} ${l.key}`, (l: Line) => `${l.file} ${partsOf(l.key).slice(0, -1).join(".")}.*`, (l: Line) => `${folderOf(l.file)} ${partsOf(l.key).length} ${partsOf(l.key).at(-1)}`];
  const stand = ways.map((way) => {
    const by = new Map<string, Line[]>();
    for (const l of w.lines) by.set(way(l), [...(by.get(way(l)) ?? []), l]);
    return (l: Line): readonly Line[] => by.get(way(l))!;
  });
  const kinOf = (l: Line): readonly Line[] | undefined => like(l)[0]?.lines ?? stand.map((f) => f(l)).find((ls) => ls.length >= 3);
  const { by, alone, madeIn } = w.asked;
  /** Whether what would say it never ran here: the function it is written in, with those of its like, or those that hand it to a page: all of them, or one where nothing is like it to go by. */
  const silent = (l: Line, kin: readonly Line[] | undefined): boolean => {
    if ([l, ...(kin ?? [])].every((x) => madeIn.has(x) && !p.ran.has(madeIn.get(x)!))) return true;
    const sites = [...(alone.get(l) ?? by.get(l) ?? [])];
    const still = sites.filter((s) => isFunction(s) && !p.ran.has(s)).length;
    return kin === undefined ? still > 0 : sites.length > 0 && still === sites.length;
  };
  const thing = thingsOf(w.lines);
  const came = new Set([...met].map((l) => thing(l).key));
  const fate = (l: Line, i: number): Fate => {
    // What the code says goes before what was heard: the same words may stand in two places, and one of them unused.
    if (unused.has(l)) return "unused";
    if (w.tests.has(l)) return "tests";
    if (w.wiki.has(l)) return "wiki";
    if (p.standing.has(i)) return "standing";
    if (met.has(l)) return "met";
    // The interface's own words answer a press or a pointer, and nobody here has one.
    if (p.tooShort.has(i) || /^client\//.test(l.file)) return "unseen";
    const kin = kinOf(l);
    if (silent(l, kin)) return "unseen";
    // Where a page here says many of its like, it would have said this one; where it says hardly any, they are said elsewhere.
    if (kin !== undefined && kin.filter((x) => met.has(x)).length < kin.length * LIKELY) return "unseen";
    const { key, id } = thing(l);
    return came.has(key) || (id !== null && p.came.has(id)) ? "unsaid" : "no run";
  };
  return w.lines.map((line, i): Told => {
    let best = { runs: 0, of: p.runs.length, most: 0, mean: 0, played: false };
    // A kind of which there were enough runs to count by goes before one that was hardly played.
    const rank = (x: { readonly of: number; readonly played: boolean }): number => (x.played ? 2 : 0) + (x.of >= ENOUGH ? 1 : 0);
    for (const [who, c] of counts[i]!) {
      const of = kinds.get(who)!;
      const next = { runs: c.runs, of, most: c.most, mean: c.times / of, played: who === "whole" || who === "fights" };
      if (best.runs === 0 || rank(next) > rank(best) || (rank(next) === rank(best) && next.runs / of > best.runs / best.of)) best = next;
    }
    return { line, fate: fate(line, i), ...best };
  });
}

export type PictureFate = { readonly unused: readonly string[]; readonly noRun: readonly string[]; readonly unsaid: readonly string[]; readonly unseen: readonly string[]; readonly met: ReadonlyMap<string, number>; readonly standing: ReadonlySet<string>; readonly away: number };
export function pictureFates(w: Written, p: Played): PictureFate {
  const unused = new Set(w.pictures.unused.map((x) => x.name));
  const met = new Map<string, number>();
  const named = new Set<string>();
  for (const r of p.runs) {
    for (const x of r.pictures) met.set(x, (met.get(x) ?? 0) + 1);
    for (const x of r.named) named.add(x);
  }
  const shows = new Set([...met.keys(), ...p.standingPictures].map(folderOf));
  const rest = w.pictures.all.filter((x) => x.here).map((x) => x.name).filter((x) => !unused.has(x) && !met.has(x) && !p.standingPictures.has(x));
  // A picture's kinds: what its name begins with and what it ends in (`char/.attack`), in its folder. Where the rules name
  // many of a kind that no page held, a canvas draws that kind, by whatever name the client gives the others.
  const kindsOf = (x: string): readonly string[] => {
    const id = x.slice(x.lastIndexOf("/") + 1).replace(/\.\w+$/, "");
    return /[.-]/.test(id) ? [`${folderOf(x)}${/^[^.-]*[.-]/.exec(id)![0]}`, `${folderOf(x)}${/[.-][^.-]*$/.exec(id)![0]}`] : [folderOf(x)];
  };
  const kinds = new Map<string, { all: number; named: number }>();
  for (const x of rest)
    for (const kind of kindsOf(x)) {
      const k = kinds.get(kind) ?? { all: 0, named: 0 };
      kinds.set(kind, { all: k.all + 1, named: k.named + (named.has(x) ? 1 : 0) });
    }
  const canvas = (x: string): boolean => named.has(x) || !shows.has(folderOf(x)) || kindsOf(x).some((k) => kinds.get(k)!.named >= kinds.get(k)!.all * LIKELY);
  // `part/crane.webp` came, so `part/crane-metal.webp` is another look of a thing that did.
  const stem = (x: string): string => `${folderOf(x)}${pictureThing(x)}`;
  const cameAs = new Set([...met.keys(), ...named, ...p.standingPictures].map(stem));
  const came = (x: string): boolean => cameAs.has(stem(x)) || p.came.has(pictureThing(x));
  const dry = rest.filter((x) => !canvas(x));
  return { unused: [...unused], noRun: dry.filter((x) => !came(x)), unsaid: dry.filter(came), unseen: rest.filter(canvas), met, standing: p.standingPictures, away: w.pictures.all.filter((x) => !x.here).length };
}

/** The things of a game by the list they stand in, each with its lines. */
function thingsIn(lines: readonly Line[], all: readonly Line[] = lines): readonly { readonly among: string; readonly things: ReadonlyMap<string, readonly Line[]> }[] {
  const thing = thingsOf(all);
  const by = new Map<string, Map<string, Line[]>>();
  for (const l of lines) {
    const { among, name } = thing(l);
    const had = by.get(among) ?? new Map<string, Line[]>();
    by.set(among, had.set(name, [...(had.get(name) ?? []), l]));
  }
  return [...by].map(([among, things]) => ({ among, things }));
}
/** A thing by its name; one that has only a number, by its first words too. */
const called = (name: string, lines: readonly Line[], n: number): string => (/^\[\d+\]$/.test(name) && lines.length > 0 ? `${name} "${words(lines[0]!.text, n)}"` : name.replace(/^\[\d+\]\((.*)\)$/, "$1"));

/** Lines that stand together, told in one row. `names`: the things they are all there is of, where the row is of some of many. */
export type Row = { readonly file: string; readonly key: string; readonly lines: readonly Line[]; readonly of: number | null; readonly names?: readonly string[] };

/** The lines in rows, the most first: a file all of whose lines these are, a record, some things of many, a field of many records, and then entry by entry. `idle`: what a run shows of a thing no more than it shows these lines. */
export function rowsOf(lines: readonly Line[], all: readonly Line[], idle: ReadonlySet<Line> = new Set(lines)): readonly Row[] {
  const left = new Set(lines);
  const rows: Row[] = [];
  const take = (file: string, key: string, group: readonly Line[], of: number | null): void => {
    for (const l of group) left.delete(l);
    rows.push({ file, key, lines: group, of });
  };
  const grouped = (id: (l: Line) => string): Map<string, Line[]> => {
    const by = new Map<string, Line[]>();
    for (const l of all) by.set(id(l), [...(by.get(id(l)) ?? []), l]);
    return by;
  };
  const whole = (group: readonly Line[]): boolean => group.length >= 3 && group.every((l) => left.has(l));
  for (const [file, group] of grouped((l) => l.file)) if (whole(group)) take(file, "the whole file", group, null);
  for (const group of grouped((l) => `${l.file} ${partsOf(l.key)[0]}`).values()) if (whole(group) && !partsOf(group[0]!.key)[0]!.includes("[")) take(group[0]!.file, partsOf(group[0]!.key)[0]!, group, null);
  const like = likes(all);
  const place = (group: readonly Line[]): string => (new Set(group.map((l) => l.file)).size === 1 ? group[0]!.file : folderOf(group[0]!.file));
  const thing = thingsOf(all);
  // A field that is so in each of the things that have it, before the things that are so whole.
  for (const f of new Set([...left].flatMap((l) => like(l)))) if (whole(f.lines) && new Set(f.lines.map((l) => thing(l).key)).size >= 3) take(place(f.lines), f.name, f.lines, null);
  for (const { among, things } of thingsIn(all)) {
    const dead = [...things].filter(([, ls]) => ls.every((l) => idle.has(l)) && ls.some((l) => left.has(l)));
    if (dead.length === 0) continue;
    const group = dead.flatMap(([, ls]) => ls.filter((l) => left.has(l)));
    for (const l of group) left.delete(l);
    rows.push({ file: group[0]!.file, key: `${among.slice(group[0]!.file.length + 1)}${among === group[0]!.file ? "" : ", "}${dead.length} of ${things.size}`, lines: group, of: null, names: dead.map(([name, ls]) => called(name, ls, 30)) });
  }
  // The field all of whose lines these are, before a wider one of which they are a part.
  const share = (x: Like): number => x.lines.filter((l) => left.has(l)).length / x.lines.length;
  const fields = [...new Set([...left].flatMap((l) => like(l).toSorted((a, b) => share(b) - share(a) || b.lines.length - a.lines.length).slice(0, 1)))].sort((a, b) => share(b) - share(a) || b.lines.length - a.lines.length);
  for (const f of fields) {
    const group = f.lines.filter((l) => left.has(l));
    if (group.length < 3) continue;
    take(place(group), f.name, group, group.length === f.lines.length ? null : f.lines.length);
  }
  const entries = new Map<string, Line[]>();
  for (const l of left) {
    const id = `${l.file} ${l.key.replace(/\[\d+\]$/, "")}`;
    entries.set(id, [...(entries.get(id) ?? []), l]);
  }
  for (const group of entries.values()) rows.push({ file: group[0]!.file, key: group[0]!.key.replace(/\[\d+\]$/, ""), lines: group, of: null });
  return rows.sort((a, b) => b.lines.length - a.lines.length);
}

const words = (text: string, n = 60): string => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length <= n ? flat : `${flat.slice(0, n).replace(/\s+\S*$/, "")} ...`;
};
const table = (rows: readonly (readonly string[])[]): string[] => {
  const wide = (rows[0] ?? []).map((_, i) => Math.min(64, Math.max(...rows.map((r) => r[i]!.length))));
  return rows.map((r) => `  ${r.map((c, i) => (i === r.length - 1 ? c : i === 0 ? c.padStart(wide[i]!) : c.padEnd(wide[i]!))).join("  ")}`);
};
const count = (n: number, what: string): string => `${n} ${what}${n === 1 ? "" : "s"}`;
type Copy = (l: Line) => Line | undefined;
/** The words of a row: those of its first line, or of the first that is no copy of a line the game does use. */
function shownOf(r: Row, copy: Copy): string {
  if (r.names !== undefined) return listed(r.names, 40);
  const own = r.lines.find((l) => copy(l) === undefined);
  const first = own ?? r.lines[0]!;
  return `"${words(first.text)}"${own === undefined ? `, said from ${copy(first)!.file} ${copy(first)!.key}` : ""}`;
}
/** The rows of a heading, no more than are read at once; the rest stand in the list. */
function rowed(rows: readonly Row[], most: number, copy: Copy = () => undefined): string[] {
  const shown = rows.slice(0, most);
  const rest = rows.slice(most);
  const out = table(shown.map((r) => [r.of === null ? String(r.lines.length) : `${r.lines.length} of ${r.of}`, `${r.file} ${r.key}`, shownOf(r, copy)]));
  if (rest.length > 0) out.push(`  and ${count(rest.reduce((n, r) => n + r.lines.length, 0), "line")} more in ${count(rest.length, "place")}`);
  return out;
}
/** Names after one another, as many as are read at once. */
const listed = (names: readonly string[], most: number): string => `${names.slice(0, most).join(", ")}${names.length > most ? `, and ${names.length - most} more` : ""}`;
const pictured = (names: readonly string[]): string => listed(names, 12);

/** What `pnpm yard playable` says of the lines no code uses, or null for a game whose every line is asked for. */
export const adviceOf = (id: string, w: Pick<Written, "lines" | "unused" | "pictures">): string | null => {
  const pictures = w.pictures.unused.length;
  if (w.unused.length === 0 && pictures === 0) return null;
  const lines = `${w.unused.length} of ${w.lines.length} written lines`;
  return `${w.unused.length === 0 ? count(pictures, "picture") : pictures === 0 ? lines : `${lines} and ${count(pictures, "picture")}`} ${w.unused.length + pictures === 1 ? "is" : "are"} used by no code. Nobody missed ${w.unused.length + pictures === 1 ? "it: delete it" : "them: delete them"} (pnpm yard met --game ${id})`;
};

/** Lines by the folder at the top of their files, the most first. */
function foldersOf(lines: readonly Line[]): [folder: string, lines: number][] {
  const n = new Map<string, number>();
  for (const { file } of lines) {
    const top = file.includes("/") ? file.slice(0, file.indexOf("/") + 1) : file;
    n.set(top, (n.get(top) ?? 0) + 1);
  }
  return [...n].sort((a, b) => b[1] - a[1]);
}
/** How much of each folder no code uses: a story half unused is lost among all the rest of a game's words. */
function foldersSaid(w: Written): string {
  const all = new Map(foldersOf(w.lines));
  return foldersOf(w.unused).map(([top, n]) => `${top} ${n} of ${all.get(top)!}`).join(", ");
}

/** Things none of whose lines came, by the list they stand in: what somebody says first, then the longest lists. */
function thingRows(lines: readonly Line[], all: readonly Line[], most: number, told: Set<string>): string[] {
  const of = new Map(thingsIn(all).map((x) => [x.among, x.things.size]));
  const rows = thingsIn(lines, all).map((x) => ({ ...x, said: [...x.things.values()].flat().filter(isSaid).length })).sort((a, b) => b.said - a.said || b.things.size - a.things.size).flatMap((x) => {
    // One person may have a record in the story and another in the rules: it is told once.
    const things = new Map([...x.things].filter(([name]) => !told.has(called(name, [], 0))));
    for (const name of things.keys()) told.add(called(name, [], 0));
    return things.size === 0 ? [] : [{ ...x, things }];
  });
  const out = table(rows.slice(0, most).map(({ among, things }) => {
    const [[name, ls]] = [...things] as [[string, readonly Line[]]];
    return [`${things.size} of ${of.get(among)!}`, among, things.size === 1 ? `${called(name, [], 0)} "${words(ls[0]!.text)}"` : listed([...things].map((x) => called(...x, 30)), 12)];
  }));
  if (rows.length > most) out.push(`  and ${count(rows.slice(most).reduce((k, x) => k + x.things.size, 0), "thing")} more in ${count(rows.length - most, "place")}`);
  return out;
}

/** A row of so few lines is told by its name alone. */
const FEW = 2;
const plain = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}{}]+/gu, " ").trim();
/** The line in use that has the same words as one that is not. */
function copiesIn(w: Written): Copy {
  const idle = new Set<Line>([...w.unused, ...w.tests, ...w.wiki]);
  const used = new Map(w.lines.filter((l) => !idle.has(l)).map((l) => [plain(l.text), l]));
  return (l) => used.get(plain(l.text));
}

/** The first part: what no code uses. */
export function unusedSaid(title: string, w: Written): string[] {
  const out = [`${title}: ${count(w.lines.length, "written line")} and ${count(w.pictures.all.length, "picture")}`, "", `USED BY NO CODE: ${count(w.unused.length, "line")}, ${count(w.pictures.unused.length, "picture")}`];
  if (w.unused.length > 0) out.push(`  by folder: ${foldersSaid(w)}`);
  const copy = copiesIn(w);
  const copies = w.unused.filter((l) => copy(l) !== undefined).length;
  if (copies > 0) out.push(`  ${copies} of them ${copies === 1 ? "is a copy" : "are copies"}: the same words are written elsewhere too, and said from there`);
  // What somebody says before names, rules and notes, which a maker may have written for other makers.
  const rows = rowsOf(w.unused, w.lines, new Set([...w.unused, ...w.tests, ...w.wiki]));
  const said = (r: Row): boolean => r.lines.filter(isSaid).length * 2 > r.lines.length;
  const isFew = (r: Row): boolean => r.lines.length <= FEW;
  const many = rows.filter((r) => !isFew(r));
  const [says, notes] = [many.filter(said), many.filter((r) => !said(r))];
  if (says.length > 0) out.push("  what somebody says:", ...rowed(says, 25, copy));
  if (notes.length > 0) out.push("  names, rules and notes:", ...rowed(notes, 15, copy));
  // One line that lost its place is the likeliest slip of all, and the easiest to lose here: each is named.
  const few = new Map<string, string[]>();
  for (const r of rows.filter(isFew)) few.set(r.file, [...(few.get(r.file) ?? []), ...(r.names === undefined ? [r.key] : r.lines.map((l) => l.key))]);
  if (few.size > 0) out.push("  by ones and twos:", ...[...few].map(([file, keys]) => `    ${file}: ${listed(keys, 40)}`));
  if (w.pictures.unused.length > 0) out.push(`  pictures: ${pictured(w.pictures.unused.map((x) => x.file))}`);
  const apart = (lines: readonly Line[], what: string): void => {
    if (lines.length > 0) out.push("", `${what}: ${count(lines.length, "line")}`, ...rowed(rowsOf(lines, w.lines), 6));
  };
  apart([...w.tests], "Read only by the game's own tests");
  // The wiki's own words are the wiki's; what the game's story and content leave to it alone is worth a look.
  // A game's table of terms is the wiki's wherever it stands.
  apart([...w.wiki].filter((l) => !/^wiki\/|(?:^|\/)terms\.ts$/.test(l.file)), "Read only by the wiki, of what stands outside its folder");
  return out;
}

/** Something somebody says: a sentence of the story, not a name, a rule's words or a button's. */
const isSaid = (l: Line): boolean => {
  const field = partsOf(l.key).at(-1)!.replace(/\[.*$/, "");
  if (!/[.?!…]["'”’)]*$/.test(l.text) || /\{\w*\}/.test(l.text)) return false;
  if (/^(?:client|wiki|mechanics|fight)\/(?!intro)|(?:^|\/)words\.tsx?$/.test(l.file) || /^(?:name|title|rule|rules|label|tip|short|does|asks|note)$/i.test(field) || /(?:^|\.)words\./.test(l.key)) return false;
  // Some games hand a card's maker its rules without a name for them.
  if (/^\d+$/.test(field) && /(?:^|\/)(?:cards|relics|statuses)(?:\/|\.ts)/.test(l.file)) return false;
  // What a story `says` is somebody's words, and what a card or a foe `says` is its rules.
  return /^(?:story|bible)\//.test(l.file) || !/^(?:text|says)$/.test(field);
};

const SELDOM = 1 / 50;
const WORN = 0.9;
/** The second and third parts: what no run met, and how often the others came. */
export function metSaid(w: Written, p: Played, told: readonly Told[], pictures: PictureFate): string[] {
  const of = (fate: Fate): Line[] => told.filter((t) => t.fate === fate).map((t) => t.line);
  const ends = new Map<string, number>();
  for (const r of p.runs) ends.set(r.end, (ends.get(r.end) ?? 0) + 1);
  const why = p.runs.flatMap((r) => (r.why === null ? [] : [`seed ${r.seed}, ${r.difficulty}: ${words(r.why, 160)}`]));
  const out = ["", `PLAYED: ${count(p.runs.length, "run")} in ${p.seconds} s, ${[...ends].map(([k, n]) => `${n} ${k}`).join(", ")}; ${p.by}`];
  for (const x of why.slice(0, 3)) out.push(`  a run stopped on an error, ${x}`);
  for (const [kind, x] of [...p.undrawn].slice(0, 5)) out.push(`  a page does not draw in Node, and what it says is not counted: ${kind}: ${words(x, 120)}`);
  const heard = told.filter((t) => t.fate === "unused" && t.runs > 0).length;
  if (heard > 0) out.push(`  the words of ${count(heard, "line")} that no code uses were heard all the same: something else says them (the list counts their runs)`);
  const n = p.runs.length;
  /** The runs that went as far as their players could take them. */
  const far = p.runs.filter((r) => r.who !== "any").length;
  const none = of("no run");
  /** The things told of there, by name. */
  const names = new Set<string>();
  out.push("", `MET IN NO RUN: ${count(none.length, "line")}, ${count(pictures.noRun.length, "picture")}, of things that came in none`);
  if (n < 1 / SELDOM) out.push(`  ${count(n, "run")} are too few to tell, so they stand in the list alone; --seconds ${Math.ceil((p.seconds * 300) / Math.max(1, n) / 100) * 100} would play about 300 at this pace`);
  else {
    out.push(`  what comes in fewer than 1 run in ${Math.floor(far / 3)} may stand here by chance: ${far} runs went far, and are no more to go by`, ...thingRows(none, w.lines, 25, names));
    const own = pictures.noRun.filter((x) => !names.has(pictureThing(x)));
    if (own.length > 0) out.push(`  pictures of none of these: ${pictured(own)}`);
  }
  if (pictures.away > 0) out.push(`  ${count(pictures.away, "picture")} not in this checkout: of those, nothing is known but whether code uses them`);
  const [unsaid, unseen] = [of("unsaid"), of("unseen")];
  const top = (lines: readonly Line[]): string => (lines.length === 0 ? "" : ` (${foldersOf(lines).slice(0, 4).map(([f, k]) => `${f} ${k}`).join(", ")})`);
  out.push("", "NOT JUDGED: Node has no pointer, no press and no canvas, and these may need one. They stand in the list");
  out.push(`  ${count(unsaid.length, "line")} and ${count(pictures.unsaid.length, "picture")} of things that did come: a choice nobody took, a way nothing grew, a card nobody pointed at${top(unsaid)}`);
  out.push(`  ${count(unseen.length, "line")} and ${count(pictures.unseen.length, "picture")} whose like no page here says${top(unseen)}`);

  const met = told.filter((t) => t.fate === "met" && t.runs > 0);
  const row = (t: Told): string[] => [`${t.runs} of ${t.of}`, `${t.line.file} ${t.line.key}`, `"${words(t.line.text)}"`];
  const seldom = met.filter((t) => t.runs / t.of < SELDOM).sort((a, b) => a.runs / a.of - b.runs / b.of);
  out.push("", far < 1 / SELDOM ? `SELDOM MET: ${count(far, "run")} that went far are too few to tell` : `SELDOM MET, under 1 run in ${1 / SELDOM}: ${count(seldom.length, "line")}`, ...(seldom.length === 0 ? [] : table(seldom.slice(0, 15).map(row))));
  const says = met.filter((t) => t.played && isSaid(t.line));
  const [counted, few] = [says.filter((t) => t.of >= ENOUGH), says.filter((t) => t.of < ENOUGH)];
  const worn = counted.filter((t) => t.runs / t.of >= WORN || t.most > 2).sort((a, b) => b.mean - a.mean);
  if (far < ENOUGH) return [...out, "", `WORN: ${count(far, "run")} that went far are too few to tell`];
  out.push("", `WORN, said in nearly every run or more than twice in one: ${count(worn.length, "line")} of the ${counted.length} somebody says`);
  if (few.length > 0) out.push(`  not judged: ${count(few.length, "line")} said only in the middle of a fight, of which too few were played whole to count by (${Math.max(...few.map((t) => t.of))} runs; ${ENOUGH} would do)`);
  if (worn.length > 0) out.push(...table(worn.slice(0, 15).map((t) => [`${t.runs} of ${t.of}, up to ${t.most} in one`, `${t.line.file} ${t.line.key}`, `"${words(t.line.text)}"`])));
  return out;
}

/** The whole list, a line each, tabs between: what became of it, how often, where it stands and its words. */
export function listOf(w: Written, told: readonly Told[] | null, pictures: PictureFate | null, lineAt: (l: Line) => number): string {
  const unused = new Set(w.unused);
  const order: readonly Fate[] = ["unused", "no run", "unsaid", "unseen", "met", "standing", "tests", "wiki"];
  const copy = copiesIn(w);
  const copied = (t: Told): string => (t.fate === "unused" && copy(t.line) !== undefined ? `${copy(t.line)!.file} ${copy(t.line)!.key}` : "");
  const rows = (told ?? w.lines.filter((l) => unused.has(l) || w.tests.has(l) || w.wiki.has(l)).map((line): Told => ({ line, fate: unused.has(line) ? "unused" : w.tests.has(line) ? "tests" : "wiki", runs: 0, of: 0, most: 0, mean: 0, played: false })))
    .toSorted((a, b) => order.indexOf(a.fate) - order.indexOf(b.fate) || (a.fate === "met" ? a.runs / a.of - b.runs / b.of : 0))
    .map((t) => [t.fate, t.runs > 0 ? `${t.runs}/${t.of}` : "", t.runs > 0 ? t.most : "", `${t.line.file}:${lineAt(t.line)}`, t.line.key, t.line.text.replace(/\s+/g, " "), copied(t)]);
  const shown = pictures === null ? [...w.pictures.unused].map((x) => ["unused", "", "", x.name, "picture", ""]) : [...pictures.unused.map((x) => ["unused", "", "", x, "picture", ""]), ...pictures.noRun.map((x) => ["no run", "", "", x, "picture", ""]), ...pictures.unsaid.map((x) => ["unsaid", "", "", x, "picture", ""]), ...pictures.unseen.map((x) => ["unseen", "", "", x, "picture", ""]), ...[...pictures.met].sort((a, b) => a[1] - b[1]).map(([x, n]) => ["met", String(n), "", x, "picture", ""])];
  return `${[["became", "runs", "most in one", "where", "key", "words", "also said from"], ...rows, ...shown].map((r) => r.join("\t")).join("\n")}\n`;
}
