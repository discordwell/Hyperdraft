// What became of each written line and picture of a game, and how it is told: what no code uses, what no run met, and how
// often the others came.

import type { Played } from "./plays.ts";
import type { Written } from "./unused.ts";
import type { Line } from "./written.ts";
import { partsOf } from "./written.ts";

/**
 * `unused`: no code asks for it. `tests`: only the makers' tests do. `wiki`: only the wiki does. `no run`: a page would
 * have said it here, and none did. `unseen`: no page drawn in Node says it or its like, so a canvas, a pointer or a press
 * may. `standing`: on the title, in the introduction or in a drawer, whoever plays. `met`: some run said it.
 */
export type Fate = "unused" | "tests" | "wiki" | "no run" | "unseen" | "standing" | "met";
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

const folderOf = (file: string): string => file.slice(0, file.lastIndexOf("/") + 1);

/** The same field of other records, `PEOPLE.*.was`: each way to leave one of a line's parts but the last open, those over many records first. */
type Like = { readonly name: string; readonly lines: Line[]; readonly records: Set<string> };
function likes(lines: readonly Line[]): (l: Line) => readonly Like[] {
  const by = new Map<string, Like>();
  const of = new Map<Line, Like[]>();
  for (const l of lines) {
    const parts = partsOf(l.key);
    const mine: Like[] = [];
    const into = (where: string, name: string, record: string): void => {
      const id = `${where} ${name}`;
      let like = by.get(id);
      if (like === undefined) by.set(id, (like = { name, lines: [], records: new Set() }));
      like.lines.push(l);
      like.records.add(record);
      mine.push(like);
    };
    for (let i = 0; i < parts.length - 1; i++) into(i === 0 ? folderOf(l.file) : l.file, parts.map((p, k) => (k === i ? "*" : p)).join("."), `${i === 0 ? l.file : ""} ${parts[i]}`);
    // The records of a list: `cast[3].want` is one of `cast[].want`.
    if (parts.slice(0, -1).some((p) => p.endsWith("[]"))) into(l.file, parts.join("."), l.key.slice(0, l.key.lastIndexOf(".")));
    of.set(l, mine);
  }
  return (l) => (of.get(l) ?? []).filter((x) => x.records.size >= 3).sort((a, b) => b.records.size - a.records.size);
}

/** The least share of a line's like that a page here must say for its silence to tell of the runs, and not of Node. */
const LIKELY = 1 / 5;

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
  const fate = (l: Line, i: number): Fate => {
    if (p.standing.has(i)) return "standing";
    if (met.has(l)) return "met";
    if (unused.has(l)) return "unused";
    if (w.tests.has(l)) return "tests";
    if (w.wiki.has(l)) return "wiki";
    // The interface's own words answer a press or a pointer, and nobody here has one.
    if (p.tooShort.has(i) || /^client\//.test(l.file)) return "unseen";
    // Where a page here says many of its like, it would have said this one; where it says hardly any, they are said elsewhere.
    const kin = kinOf(l);
    if (kin !== undefined) return kin.filter((x) => met.has(x)).length >= kin.length * LIKELY ? "no run" : "unseen";
    return [...(w.asked.by.get(l) ?? [])].some((s) => p.ran.has(s)) ? "no run" : "unseen";
  };
  return w.lines.map((line, i): Told => {
    let best = { runs: 0, of: p.runs.length, most: 0, mean: 0, played: false };
    for (const [who, c] of counts[i]!) {
      const of = kinds.get(who)!;
      const played = who === "whole" || who === "fights";
      if (played === best.played ? c.runs / of > best.runs / best.of : played) best = { runs: c.runs, of, most: c.most, mean: c.times / of, played };
    }
    return { line, fate: fate(line, i), ...best };
  });
}

export type PictureFate = { readonly unused: readonly string[]; readonly noRun: readonly string[]; readonly unseen: readonly string[]; readonly met: ReadonlyMap<string, number>; readonly standing: ReadonlySet<string>; readonly away: number };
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
  return { unused: [...unused], noRun: rest.filter((x) => !canvas(x)), unseen: rest.filter(canvas), met, standing: p.standingPictures, away: w.pictures.all.filter((x) => !x.here).length };
}

/** Lines that stand together, told in one row. */
export type Row = { readonly file: string; readonly key: string; readonly lines: readonly Line[]; readonly of: number | null };

/** The lines in rows, the most first: a file all of whose lines these are, a record, a field of many records, and then entry by entry. */
export function rowsOf(lines: readonly Line[], all: readonly Line[]): readonly Row[] {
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
  for (const group of grouped((l) => `${l.file} ${partsOf(l.key)[0]}`).values()) if (whole(group)) take(group[0]!.file, partsOf(group[0]!.key)[0]!, group, null);
  const like = likes(all);
  // The field all of whose lines these are, before a wider one of which they are a part.
  const share = (x: Like): number => x.lines.filter((l) => left.has(l)).length / x.lines.length;
  const fields = [...new Set([...left].flatMap((l) => like(l).toSorted((a, b) => share(b) - share(a) || b.lines.length - a.lines.length).slice(0, 1)))].sort((a, b) => share(b) - share(a) || b.lines.length - a.lines.length);
  for (const f of fields) {
    const group = f.lines.filter((l) => left.has(l));
    if (group.length < 3) continue;
    const files = new Set(group.map((l) => l.file));
    take(files.size === 1 ? group[0]!.file : folderOf(group[0]!.file), f.name, group, group.length === f.lines.length ? null : f.lines.length);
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
/** The rows of a heading, no more than are read at once; the rest stand in the list. */
function rowed(rows: readonly Row[], most: number): string[] {
  const shown = rows.slice(0, most);
  const rest = rows.slice(most);
  const out = table(shown.map((r) => [r.of === null ? String(r.lines.length) : `${r.lines.length} of ${r.of}`, `${r.file} ${r.key}`, `"${words(r.lines[0]!.text)}"`]));
  if (rest.length > 0) out.push(`  and ${count(rest.reduce((n, r) => n + r.lines.length, 0), "line")} more in ${count(rest.length, "place")}`);
  return out;
}
const pictured = (names: readonly string[], most = 12): string => `${names.slice(0, most).join(", ")}${names.length > most ? `, and ${names.length - most} more` : ""}`;

/** What `pnpm yard playable` says of the lines no code uses, or null for a game whose every line is asked for. */
export const adviceOf = (id: string, w: Pick<Written, "lines" | "unused" | "pictures">): string | null => {
  const pictures = w.pictures.unused.length;
  if (w.unused.length === 0 && pictures === 0) return null;
  const lines = `${w.unused.length} of ${w.lines.length} written lines`;
  return `${w.unused.length === 0 ? count(pictures, "picture") : pictures === 0 ? lines : `${lines} and ${count(pictures, "picture")}`} ${w.unused.length + pictures === 1 ? "is" : "are"} used by no code: pnpm yard met --game ${id}`;
};

/** How much of each folder no code uses: a story half unused is lost among all the rest of a game's words. */
function foldersSaid(w: Written): string {
  const topOf = (l: Line): string => (l.file.includes("/") ? l.file.slice(0, l.file.indexOf("/") + 1) : l.file);
  const counted = (lines: readonly Line[]): Map<string, number> => {
    const n = new Map<string, number>();
    for (const l of lines) n.set(topOf(l), (n.get(topOf(l)) ?? 0) + 1);
    return n;
  };
  const all = counted(w.lines);
  return [...counted(w.unused)].sort((a, b) => b[1] - a[1]).map(([top, n]) => `${top} ${n} of ${all.get(top)!}`).join(", ");
}

/** The first part: what no code uses. */
export function unusedSaid(title: string, w: Written): string[] {
  const out = [`${title}: ${count(w.lines.length, "written line")} and ${count(w.pictures.all.length, "picture")}`, "", `USED BY NO CODE: ${count(w.unused.length, "line")}, ${count(w.pictures.unused.length, "picture")}`];
  if (w.unused.length > 0) out.push(`  by folder: ${foldersSaid(w)}`);
  out.push(...rowed(rowsOf(w.unused, w.lines), 30));
  if (w.pictures.unused.length > 0) out.push(`  pictures: ${pictured(w.pictures.unused.map((x) => x.file))}`);
  const apart = (lines: readonly Line[], what: string): void => {
    if (lines.length > 0) out.push("", `${what}: ${count(lines.length, "line")}`, ...rowed(rowsOf(lines, w.lines), 6));
  };
  apart([...w.tests], "Read only by the game's own tests");
  // The wiki's own words are the wiki's; what the game's story and content leave to it alone is worth a look.
  apart([...w.wiki].filter((l) => !l.file.startsWith("wiki/")), "Read only by the wiki, of what stands outside its folder");
  return out;
}

/** Something somebody says: a sentence of the story, not a name, a rule's words or a button's. */
const isSaid = (l: Line): boolean => {
  const field = partsOf(l.key).at(-1)!.replace(/\[.*$/, "");
  if (!/[.?!…]["'”’)]*$/.test(l.text) || /\{\w*\}/.test(l.text)) return false;
  if (/^(?:client|wiki|mechanics|fight)\/(?!intro)|(?:^|\/)words\.tsx?$/.test(l.file) || /^(?:name|title|rule|rules|label|tip|short|does|asks|note)$/i.test(field) || /(?:^|\.)words\./.test(l.key)) return false;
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
  const none = of("no run");
  out.push("", `MET IN NO RUN: ${count(none.length, "line")}, ${count(pictures.noRun.length, "picture")}`, ...rowed(rowsOf(none, w.lines), 25));
  if (pictures.noRun.length > 0) out.push(`  pictures: ${pictured(pictures.noRun)}`);
  if (pictures.away > 0) out.push(`  ${count(pictures.away, "picture")} not in this checkout: of those, nothing is known but whether code uses them`);
  const unseen = of("unseen");
  out.push("", `NOT SEEN FROM HERE (a canvas, a pointer or a press may show them, and Node has none): ${count(unseen.length, "line")}, ${count(pictures.unseen.length, "picture")}`, ...rowed(rowsOf(unseen, w.lines), 8));

  const met = told.filter((t) => t.fate === "met" && t.runs > 0);
  const row = (t: Told): string[] => [`${t.runs} of ${t.of}`, `${t.line.file} ${t.line.key}`, `"${words(t.line.text)}"`];
  const seldom = met.filter((t) => t.runs / t.of < SELDOM).sort((a, b) => a.runs / a.of - b.runs / b.of);
  out.push("", p.runs.length < 1 / SELDOM ? `SELDOM MET: ${p.runs.length} runs are too few to tell` : `SELDOM MET, under 1 run in ${1 / SELDOM}: ${count(seldom.length, "line")}`, ...(seldom.length === 0 ? [] : table(seldom.slice(0, 15).map(row))));
  const worn = met.filter((t) => t.played && isSaid(t.line) && (t.runs / t.of >= WORN || t.most > 2)).sort((a, b) => b.mean - a.mean);
  out.push("", `WORN, said in nearly every run or more than twice in one: ${count(worn.length, "line")} of the ${met.filter((t) => isSaid(t.line)).length} somebody says`);
  if (worn.length > 0) out.push(...table(worn.slice(0, 15).map((t) => [`${t.runs} of ${t.of}, up to ${t.most} in one`, `${t.line.file} ${t.line.key}`, `"${words(t.line.text)}"`])));
  return out;
}

/** The whole list, a line each, tabs between: what became of it, how often, where it stands and its words. */
export function listOf(w: Written, told: readonly Told[] | null, pictures: PictureFate | null, lineAt: (l: Line) => number): string {
  const unused = new Set(w.unused);
  const order: readonly Fate[] = ["unused", "no run", "unseen", "met", "standing", "tests", "wiki"];
  const rows = (told ?? w.lines.filter((l) => unused.has(l) || w.tests.has(l) || w.wiki.has(l)).map((line): Told => ({ line, fate: unused.has(line) ? "unused" : w.tests.has(line) ? "tests" : "wiki", runs: 0, of: 0, most: 0, mean: 0, played: false })))
    .toSorted((a, b) => order.indexOf(a.fate) - order.indexOf(b.fate) || (a.fate === "met" ? a.runs / a.of - b.runs / b.of : 0))
    .map((t) => [t.fate, t.fate === "met" ? `${t.runs}/${t.of}` : "", t.fate === "met" ? t.most : "", `${t.line.file}:${lineAt(t.line)}`, t.line.key, t.line.text.replace(/\s+/g, " ")]);
  const shown = pictures === null ? [...w.pictures.unused].map((x) => ["unused", "", "", x.name, "picture", ""]) : [...pictures.unused.map((x) => ["unused", "", "", x, "picture", ""]), ...pictures.noRun.map((x) => ["no run", "", "", x, "picture", ""]), ...pictures.unseen.map((x) => ["unseen", "", "", x, "picture", ""]), ...[...pictures.met].sort((a, b) => a[1] - b[1]).map(([x, n]) => ["met", String(n), "", x, "picture", ""])];
  return `${[["became", "runs", "most in one", "where", "key", "words"], ...rows, ...shown].map((r) => r.join("\t")).join("\n")}\n`;
}
