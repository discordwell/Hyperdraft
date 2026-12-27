// A set of pictures as a table (`yard picture --set`): the people, the cards, the foes. A set ordered in the same words with
// another thing in them came back as sixteen busts from the front with a smile, each of them good (2026-12-23), so every
// picture has its own row, and a column that says one thing too often is not ordered.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

export class Refused extends Error {}
export const refuse = (why: string): never => {
  throw new Refused(why);
};
export const oneLine = (s: string): string => s.trim().replace(/\s+/g, " ");
export function textOf(file: string): string {
  if (!existsSync(file)) return refuse(`there is no file ${file}`);
  return readFileSync(file, "utf8").trim() || refuse(`${file} is empty`);
}

export const NOTHING_WRITTEN = "nothing in the picture is written or an interface: no words, letters or numbers, no buttons, bars or panels.";
/** The end of every order. It is not in the name of its file: what was painted before it stood here is not painted again. */
export const NOTHING_ADDED = "What stands or lies about in it belongs to this very place, and somebody there uses it. Nothing is added to fill a shelf, a sill, a table or the air.";
/** That, and what he said does not belong in this game (own.md): a rule in a page of ours had not kept a mirror on a tripod out of space (2026-12-27). */
export const lastWords = (never: string | null): string => (never === null ? NOTHING_ADDED : `${NOTHING_ADDED} What this world does not have: ${stop(never)}`);
/** He counted too many teakettles in our games (2026-12-24). Painters and writers put one in wherever something had to stand. */
const KETTLE = /\b(?:tea|coffee)?[ -]?kettles?\b|\b(?:tea|coffee)[ -]?pots?\b|\bsamovars?\b/i;

const COLUMNS = ["name", "is", "does", "eye", "distance", "moment", "light", "format", "brush"] as const;
type Column = (typeof COLUMNS)[number];
export type Row = { readonly [C in Column]: string };
/** `same`: the columns that are meant to say one thing, each with its reason. */
export type Table = { readonly rows: readonly Row[]; readonly same: ReadonlyMap<Column, string> };
export type SetJob = { readonly row: string; readonly prompt: string; readonly out: string; readonly transparent?: true; readonly about_light?: true };

/** As often as this a column of a set may say one thing. */
const OFTEN = 4;
const isColumn = (s: string): s is Column => (COLUMNS as readonly string[]).includes(s);
const HEAD = `| ${COLUMNS.join(" | ")} |`;

export function tableOf(file: string): Table {
  const lines = textOf(file).split("\n").map((l) => l.trim());
  const cells = lines.filter((l) => l.startsWith("|")).map((l) => l.replace(/^\||\|$/g, "").split("|").map(oneLine));
  const [head = [], ...under] = cells.filter((r) => !r.every((c) => /^:?-+:?$/.test(c)));
  const lacks = COLUMNS.filter((c) => !head.includes(c));
  if (lacks.length > 0) return refuse(`${file} has no column ${lacks.map((c) => `"${c}"`).join(", ")}. Its head: ${HEAD}`);
  if (under.length === 0) return refuse(`${file} has no row`);
  const rows = under.map((r): Row => {
    const row = Object.fromEntries(COLUMNS.map((c) => [c, r[head.indexOf(c)] ?? ""])) as Row;
    const kettle = KETTLE.exec(Object.values(row).join(" | "));
    if (kettle !== null) return refuse(`${row.name} has a ${kettle[0].trim()} in it, and no game of ours has one: put there what only this place would have, or nothing`);
    const empty = COLUMNS.filter((c) => row[c] === "");
    return empty.length === 0 ? row : refuse(`${row.name || `row ${under.indexOf(r) + 1}`} does not say ${empty.map((c) => `"${c}"`).join(", ")}${empty.includes("does") ? ": the best picture of anybody is what they do in the game" : ""}`);
  });
  const twice = rows.find((r, i) => rows.findIndex((o) => slug(o.name) === slug(r.name)) !== i);
  if (twice !== undefined) return refuse(`two rows are called ${twice.name}`);
  const same = lines.flatMap((l): [Column, string][] => {
    const [, column, why] = /^same\s+(\w+)\s*:\s*(.*)$/i.exec(l) ?? [];
    if (column === undefined) return [];
    if (!isColumn(column)) return refuse(`"${l}": there is no column "${column}"`);
    return why === "" ? refuse(`"${l}" gives no reason`) : [[column, why!]];
  });
  return { rows, same: new Map(same) };
}

/** What a cell says before its first comma: "from below, over the rail" and "from below, at her feet" are one place of the eye. */
const upToComma = (cell: string): string => cell.split(/[,;:.(]/)[0]!.trim();
const gist = (cell: string): string => upToComma(cell).toLowerCase().replace(/\b(?:an?|the)\b/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/**
 * A line for each column that says one thing more often than a set may, and does not say why. Not for the light: where each picture had to
 * have another, lamps and beams were thought up for it, and he found that "agents do too much with light" (2026-12-25).
 */
export const samey = ({ rows, same }: Table): readonly string[] =>
  COLUMNS.filter((c) => c !== "name" && c !== "light" && !same.has(c)).flatMap((c) =>
    [...new Set(rows.map((r) => gist(r[c])))].flatMap((said) => {
      const of = rows.filter((r) => gist(r[c]) === said);
      return of.length > OFTEN ? [`${c}: "${upToComma(of[0]![c])}" ${of.length} times (${of.map((r) => r.name).join(", ")})`] : [];
    }));

const slug = (name: string): string => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
const stop = (s: string): string => (/[.!?]$/.test(s) ? s : `${s}.`);

/** The orders, a file named for its row and for all it is ordered from: a row that is changed is painted again, and no other. */
export const setJobs = (table: Table, folder: string, key: Buffer, never: string | null = null): readonly SetJob[] =>
  table.rows.map((r) => {
    const cut = /^cut out\b/i.test(r.format);
    // Every other order ends with the painting tool's sentence on plain light (tools/art/codex_image.py).
    const lit = /^the subject\b/i.test(r.light);
    const prompt = [
      `${r.name}: ${stop(r.is)}`,
      `What happens in the picture: ${stop(r.does)} The moment: ${stop(r.moment)}`,
      `Where the eye is: ${stop(r.eye)} How near: ${stop(r.distance)} The light: ${stop(r.light)}`,
      `The brush, within that hand: ${stop(r.brush)} Where the light or the brush here is another than the reference's, this one counts.`,
      `The format: ${stop(r.format)} In all of it, ${NOTHING_WRITTEN}`,
    ].join("\n\n");
    const name = createHash("sha256").update(prompt).update(key).digest("hex").slice(0, 8);
    return { row: r.name, prompt: `${prompt} ${lastWords(never)}`, out: `${folder}/${slug(r.name)}-${name}.png`, ...(cut ? { transparent: true } : {}), ...(lit ? { about_light: true } : {}) };
  });
