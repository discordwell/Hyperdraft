// What is written in a game: every string of three words and more in its data modules (its story, its content, its words),
// each with the file and the path of keys that lead to it. `flow.ts` says which of them any code asks for, `plays.ts` which
// of them a run shows.

import type { Node } from "../../packages/shell/node/ast.ts";
import { textOf, under } from "../../packages/shell/node/ast.ts";

export type Line = {
  /** Its file, from the game's folder. */
  readonly file: string;
  /** Where in the file it begins, which names it to the reader of the code. */
  readonly at: number;
  /** The keys that lead to it: `SHE_SAYS.bigThrow[0]`. */
  readonly key: string;
  /** Its words, `{}` where the game puts something in. */
  readonly text: string;
};

/** A line's key in its parts: `SIGNALS.sister.choices[1].then` in four, its places in a list left open (`choices[]`). */
export const partsOf = (key: string): readonly string[] => splitOf(key.replace(/\[\d+\]/g, "[]"));
const splitOf = (key: string): readonly string[] => key.split(/\.(?![^(]*\))/);

export const folderOf = (file: string): string => file.slice(0, file.lastIndexOf("/") + 1);

/** The same field of other records, `PEOPLE.*.was`: each way to leave one of a line's parts but the last open, those over many records first. `part`: which of its parts that is. */
export type Like = { readonly name: string; readonly part: number; readonly lines: Line[]; readonly records: Set<string> };
export function likes(lines: readonly Line[]): (l: Line) => readonly Like[] {
  const by = new Map<string, Like>();
  const of = new Map<Line, Like[]>();
  for (const l of lines) {
    const parts = partsOf(l.key);
    const mine: Like[] = [];
    const into = (where: string, name: string, record: string, part: number): void => {
      const id = `${where} ${name}`;
      let like = by.get(id);
      if (like === undefined) by.set(id, (like = { name, part, lines: [], records: new Set() }));
      like.lines.push(l);
      like.records.add(record);
      mine.push(like);
    };
    for (let i = 0; i < parts.length - 1; i++) into(i === 0 ? folderOf(l.file) : l.file, parts.map((p, k) => (k === i ? "*" : p)).join("."), `${i === 0 ? l.file : ""} ${parts[i]}`, i);
    // The records of a list: `cast[3].want` is one of `cast[].want`.
    const list = parts.slice(0, -1).findIndex((p) => p.includes("[]"));
    if (list >= 0) into(l.file, parts.join("."), l.key.slice(0, l.key.lastIndexOf(".")), list);
    of.set(l, mine);
  }
  return (l) => (of.get(l) ?? []).filter((x) => x.records.size >= 3).sort((a, b) => b.records.size - a.records.size);
}

/** What a line is said of, among others like it: a person, a scene, a part. */
export type Thing = {
  readonly key: string;
  /** The list or the record it stands in, by its file. */
  readonly among: string;
  /** What it is called there: `maud`, `[14](a1-notice)`. */
  readonly name: string;
  /** The id the rules know it by, where its key has one. */
  readonly id: string | null;
};
/**
 * Of a line's key the first part that is one of many: an element of a list of records, or a key beside others that have
 * the same field (`PEOPLE.maud.was`). A name of its own in its file (`thickSkin.text`) is one where most of what it has
 * others have too. With no such part, the line's own entry is the thing: `SHE_SAYS.sailing`, whichever way it says it.
 */
export function thingsOf(lines: readonly Line[]): (l: Line) => Thing {
  const like = likes(lines);
  const top = (l: Line): string => `${l.file} ${splitOf(l.key)[0]}`;
  const share = new Map<string, { all: number; alike: number }>();
  for (const l of lines) {
    const n = share.get(top(l)) ?? { all: 0, alike: 0 };
    share.set(top(l), { all: n.all + 1, alike: n.alike + (like(l).some((x) => x.part === 0) ? 1 : 0) });
  }
  const prefix = (l: Line, parts: readonly string[], i: number): string => `${l.file} ${parts.slice(0, i + 1).join(".")}`;
  const isOne = (l: Line, parts: readonly string[], i: number): boolean =>
    /\[\d+\]/.test(parts[i]!) || (i === 0 ? share.get(top(l))!.alike * 2 >= share.get(top(l))!.all : like(l).some((x) => x.part === i));
  const known = new Set<string>();
  for (const l of lines) {
    const parts = splitOf(l.key);
    const i = parts.slice(0, -1).findIndex((_, k) => isOne(l, parts, k));
    if (i >= 0) known.add(prefix(l, parts, i));
  }
  const had = new Map<Line, Thing>();
  return (l) => {
    let t = had.get(l);
    if (t !== undefined) return t;
    const parts = splitOf(l.key);
    const at = parts.slice(0, -1).findIndex((_, k) => known.has(prefix(l, parts, k)));
    const upTo = at < 0 ? [...parts.slice(0, -1), parts.at(-1)!.replace(/\[\d+\]$/, "")] : parts.slice(0, at + 1);
    const last = upTo.at(-1)!;
    const [, list = "", name] = /^(.*?)((?:\[\d+\]|\().*)$/.exec(last) ?? [];
    const before = [...upTo.slice(0, -1), ...(list === "" ? [] : [list])].join(".");
    had.set(l, (t = { key: `${l.file} ${upTo.join(".")}`, among: `${l.file}${before === "" ? "" : ` ${before}`}`, name: name ?? last, id: /\(([^)]*)\)/.exec(last)?.[1] ?? (last.includes("[") ? null : last) }));
    return t;
  };
}

/** The modules whose strings are written to be read: a folder of story or content, or a file named for its words. */
const DATA = /(?:^|\/)(?:story|content|bible|words|wiki|deals)\/|(?:^|\/)(?:words|names|said|says|intro|lines|text|story|credits)\.tsx?$/;
/** Never what a game says: its tests, its players, its tools, and what is told to whoever paints and plays it in. */
const NOT = /(?:^|\/)(?:test|tests|players|tools|bench|examples|variants|art|audio|style|look|readers|fixtures)\/|^bible\/(?:plan|sync-.*|write-.*)\.ts$|\.test\.tsx?$|\.d\.ts$/;
export const isData = (file: string): boolean => /\.tsx?$/.test(file) && DATA.test(file) && !NOT.test(file);

/** Something the game puts into a line: a template's own, or a `{name}` that it fills later. */
const HOLE = /\{[^{}\s]{0,24}\}/g;
/** Marks of a string for the machine: markup, a style, a shader, a path, a list of classes. */
const CODE = /<\/?[a-z][^>]*>|\/>|[{};]\s*$|;\s*\w+\s*:|var\(--|\bvoid main|\buniform |^[MmLl][\d\s.,-]+|\b\d+(?:px|em|rem|vh|vw)\b|^[\w./@-]*\/[\w./@-]*$|^(?:[a-z]+-[a-z-]+ ?)+$|=>|\brgba?\(/;
/** Three words and more, or two that are a sentence: "Sign here." */
export const isLine = (text: string): boolean => {
  // Words stand apart: `cards.{}.{}.effect` and `dead_mans_switch` are names.
  const words = text.replace(HOLE, "0").split(/\s+/).filter((w) => /^[^\p{L}\p{N}]*\p{L}[\p{L}'’]*(?:-[\p{L}'’]+)*[^\p{L}\p{N}]*$/u.test(w)).length;
  return (words >= 3 || (words === 2 && /\S [\p{L}'’]+[.?!…]$/u.test(text))) && !CODE.test(text);
};

/** What a story bible keeps for its makers (packages/lint/src/story/types.ts): what drives its people, its stage directions and the facts its checks read. */
const NOTE = /(?:^|\.)(?:want|fear|voice|when|what|cover|because|place|held|away)(?:[.[(]|$)|^(?:story\.)?(?:facts|objects)\b/;

/** In place of the name of a parameter that a maker of records only puts into an error. */
const ERROR = "!";

const named = (n: Node | null | undefined): string | null => (n == null ? null : n.type === "Identifier" || n.type === "PrivateIdentifier" ? n["name"] : n.type === "Literal" ? String(n["value"]) : null);
/** The lines written in one module. */
export function linesOf(file: string, program: Node): Line[] {
  const out: Line[] = [];
  const add = (n: Node, key: string): void => {
    const text = textOf(n);
    if (text !== null && isLine(text) && !(file.startsWith("bible/") && NOTE.test(key))) out.push({ file, at: n.start, key, text });
  };
  // The module's own makers of records, by their parameters' names: `fight("a1-gate", 1, opening, close)` holds a close.
  const params = new Map<string, readonly (string | null)[]>();
  /** Whether a function says this name anywhere but in an error, which is the makers' to read. */
  const uses = (n: Node, name: string): boolean => {
    if (n.type === "ThrowStatement") return false;
    let used = n.type === "Identifier" && n["name"] === name;
    under(n, (c) => (used ||= uses(c, name)));
    return used;
  };
  const namesOf = (f: Node): readonly (string | null)[] =>
    (f["params"] as readonly Node[]).map((p) => {
      const name = named(p.type === "AssignmentPattern" ? p["left"] : p);
      return name !== null && f["body"] != null && !uses(f["body"], name) ? ERROR : name;
    });
  const makers = (n: Node): void => {
    if (n.type === "ExportNamedDeclaration" && n["declaration"] !== null) return makers(n["declaration"]);
    if (n.type === "FunctionDeclaration" && n["id"] !== null) params.set(n["id"].name, namesOf(n));
    if (n.type === "VariableDeclaration") for (const d of n["declarations"] as readonly Node[]) if (d["init"] != null && /Function/.test(d["init"].type) && named(d["id"]) !== null) params.set(named(d["id"])!, namesOf(d["init"]));
  };
  for (const n of program["body"] as readonly Node[]) makers(n);
  const walk = (n: Node, key: string): void => {
    switch (n.type) {
      case "Literal":
        return add(n, key);
      case "TemplateLiteral":
        add(n, key);
        break;
      case "VariableDeclarator":
      case "FunctionDeclaration":
      case "ClassDeclaration":
      case "TSEnumDeclaration": {
        const own = named(n["id"]);
        if (own !== null) key = key === "" ? own : `${key}.${own}`;
        break;
      }
      case "ExportDefaultDeclaration":
        key = "default";
        break;
      // An error is the makers' to read.
      case "ThrowStatement":
        return;
      case "NewExpression":
        if (/Error$/.test(named(n["callee"]) ?? "")) return;
        break;
      case "JSXAttribute":
        if (/^(?:className|style|key|id|href|src|d|data-(?!tip).*)$/.test(n["name"].name)) return;
        break;
      case "Property":
      case "PropertyDefinition":
      case "MethodDefinition": {
        const own = n["computed"] ? "[…]" : (named(n["key"]) ?? "?");
        if (n["value"] !== null) walk(n["value"], key === "" ? own : `${key}.${own}`);
        return;
      }
      case "ArrayExpression":
        for (const [i, x] of (n["elements"] as readonly (Node | null)[]).entries()) if (x !== null) walk(x, `${key}[${i}]`);
        return;
      case "CallExpression": {
        // `scene("the-gate", ...)`: what a maker of records is called with first is most often the record's name.
        const args = n["arguments"] as readonly Node[];
        const first = args[0] === undefined ? null : textOf(args[0]);
        const id = first !== null && /^[\w:.-]{1,40}$/.test(first) ? `(${first})` : "";
        const own = params.get(named(n["callee"]) ?? "");
        walk(n["callee"], key);
        for (const [i, x] of args.entries()) {
          if (own?.[i] === ERROR) continue;
          const part = own?.[i] ?? (args.length === 1 ? null : String(i));
          walk(x, part === null ? key : `${key}${id}${key === "" && id === "" ? "" : "."}${part}`);
        }
        return;
      }
      default:
    }
    under(n, (c) => walk(c, key));
  };
  walk(program, "");
  return out;
}
