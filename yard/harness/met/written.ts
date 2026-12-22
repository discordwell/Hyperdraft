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
export const partsOf = (key: string): readonly string[] => key.replace(/\[\d+\]/g, "[]").split(/\.(?![^(]*\))/);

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
